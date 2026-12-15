// 날짜 변환: 율리우스 일수, 음력→양력, 한국 표준시(역사적 시간대·서머타임 포함)→UTC

import { LUNAR, LUNAR_START_YEAR } from '../data/lunar.js';

// 그레고리력 날짜 → 율리우스 일수(JDN)
export function toJdn(y, m, d) {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4)
    - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}

// 율리우스 일수 → 그레고리력 날짜
export function fromJdn(j) {
  const a = j + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor(146097 * b / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor(1461 * d / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return {
    y: 100 * b + d - 4800 + Math.floor(m / 10),
    m: m + 3 - 12 * Math.floor(m / 10),
    d: e - Math.floor((153 * m + 2) / 5) + 1,
  };
}

export function isValidSolar(y, m, d) {
  if (m < 1 || m > 12 || d < 1) return false;
  const r = fromJdn(toJdn(y, m, d));
  return r.y === y && r.m === m && r.d === d;
}

export const LUNAR_RANGE = [LUNAR_START_YEAR, LUNAR_START_YEAR + LUNAR.length - 1];

// 음력 → 양력. 존재하지 않는 날짜면 오류를 던집니다.
export function lunarToSolar(y, m, d, isLeap) {
  const row = LUNAR[y - LUNAR_START_YEAR];
  if (!row) throw new Error(`음력은 ${LUNAR_RANGE[0]}~${LUNAR_RANGE[1]}년만 계산할 수 있어요. 양력 날짜로 넣어 주세요.`);
  const [newYear, leap, bits] = row;
  if (isLeap && leap !== m) throw new Error(`${y}년에는 음력 윤${m}월이 없어요. ${leap ? `이해 윤달은 ${leap}월이에요.` : '이해에는 윤달이 없어요.'} 달력에서 "음력"과 "음력 윤달" 중 무엇을 골랐는지 확인해 주세요.`);

  let offset = 0;
  let i = 0;
  for (let month = 1; month <= 12; month++) {
    for (const leapFlag of leap === month ? [false, true] : [false]) {
      const days = bits[i++] === '1' ? 30 : 29;
      if (month === m && leapFlag === !!isLeap) {
        if (d < 1 || d > days) throw new Error(`음력 ${y}년 ${isLeap ? '윤' : ''}${m}월은 ${days}일까지 있어요. 날짜를 확인해 주세요.`);
        const ny = toJdn(Math.floor(newYear / 10000), Math.floor(newYear / 100) % 100, newYear % 100);
        return fromJdn(ny + offset + d - 1);
      }
      offset += days;
    }
  }
  throw new Error('음력 월은 1에서 12 사이로 넣어 주세요.');
}

// 양력 → 음력. 범위 밖이면 null
export function solarToLunar(y, m, d) {
  const target = toJdn(y, m, d);
  for (let ly = y; ly >= y - 1; ly--) {
    const row = LUNAR[ly - LUNAR_START_YEAR];
    if (!row) continue;
    const [newYear, leap, bits] = row;
    let jdn = toJdn(Math.floor(newYear / 10000), Math.floor(newYear / 100) % 100, newYear % 100);
    if (target < jdn) continue;
    let i = 0;
    for (let month = 1; month <= 12; month++) {
      for (const isLeap of leap === month ? [false, true] : [false]) {
        const days = bits[i++] === '1' ? 30 : 29;
        if (target < jdn + days) return { y: ly, m: month, d: target - jdn + 1, isLeap };
        jdn += days;
      }
    }
  }
  return null;
}

// Asia/Seoul의 특정 순간 UTC 오프셋(ms). 브라우저 내장 시간대 DB를 사용하므로
// 1954~1961년 UTC+8:30, 1948~1960·1987~1988년 서머타임이 자동 반영됩니다.
const fmt = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Seoul', hourCycle: 'h23',
  year: 'numeric', month: 'numeric', day: 'numeric',
  hour: 'numeric', minute: 'numeric', second: 'numeric',
});

function seoulOffsetAt(utcMs) {
  const p = {};
  for (const { type, value } of fmt.formatToParts(new Date(utcMs))) p[type] = Number(value);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

// 한국에서 시계에 표시된 시각(벽시계 시각) → UTC 밀리초
export function seoulWallTimeToUtc(y, m, d, h, mi) {
  const naive = Date.UTC(y, m - 1, d, h, mi);
  let t = naive - seoulOffsetAt(naive - 9 * 3600e3);
  const off2 = seoulOffsetAt(t);
  t = naive - off2;
  return { utcMs: t, offsetMinutes: off2 / 60000 };
}

// 음력 연도의 윤달(없으면 0, 지원 범위 밖이면 null)
export function leapMonthOf(y) {
  const row = LUNAR[y - LUNAR_START_YEAR];
  return row ? row[1] : null;
}
