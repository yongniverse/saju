// 사주 원국(연·월·일·시주)과 대운 계산

import { TERMS, TERM_START_YEAR } from '../data/solarterms.js';
import { toJdn, fromJdn, lunarToSolar, isValidSolar, seoulWallTimeToUtc } from './calendar.js';
import { mod } from './ganji.js';

const TERM_NAMES = ['소한', '입춘', '경칩', '청명', '입하', '망종', '소서', '입추', '백로', '한로', '입동', '대설'];
export const SUPPORTED_YEARS = [TERM_START_YEAR + 1, TERM_START_YEAR + TERMS.length - 2];

function termsAround(year) {
  const list = [];
  for (let y = year - 1; y <= year + 1; y++) {
    const row = TERMS[y - TERM_START_YEAR];
    row.forEach((min, i) => list.push({ ms: min * 60000, idx: i, name: TERM_NAMES[i], year: y }));
  }
  return list;
}

/**
 * @param {object} input
 *  calendar: 'solar' | 'lunar', isLeapMonth: boolean
 *  year, month, day: 숫자
 *  hour, minute: 숫자 (시간을 모르면 hour = null)
 *  gender: 'M' | 'F'
 *  longitude: 출생지 경도(도). null이면 경도 보정 없이 입력 시각을 그대로 사용
 *  ziRule: 'jeong' (23시에 날짜 변경, 기본) | 'ya' (야자시: 자정에 날짜 변경)
 */
export function calculateSaju(input) {
  const { calendar, isLeapMonth, gender, longitude = 126.98, ziRule = 'jeong' } = input;
  let { year: y, month: m, day: d } = input;
  const timeKnown = input.hour !== null && input.hour !== undefined;
  const hour = timeKnown ? input.hour : 12;
  const minute = timeKnown ? (input.minute ?? 0) : 0;

  if (calendar === 'lunar') {
    ({ y, m, d } = lunarToSolar(y, m, d, isLeapMonth));
  } else if (!isValidSolar(y, m, d)) {
    throw new Error('존재하지 않는 양력 날짜입니다.');
  }
  if (y < SUPPORTED_YEARS[0] || y > SUPPORTED_YEARS[1]) {
    throw new Error(`${SUPPORTED_YEARS[0]}~${SUPPORTED_YEARS[1]}년 출생만 지원합니다.`);
  }
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) throw new Error('시각이 올바르지 않습니다.');

  // 1) 출생 순간(UTC). 역사적 시간대와 서머타임 반영
  const { utcMs, offsetMinutes } = seoulWallTimeToUtc(y, m, d, hour, minute);

  // 2) 시주·일주에 쓸 현지 시각: 경도 보정 시 지방평균시(UTC + 경도×4분)
  const localMs = longitude === null ? Date.UTC(y, m - 1, d, hour, minute) : utcMs + longitude * 240000;
  const local = new Date(localMs);
  const ly = local.getUTCFullYear(), lm = local.getUTCMonth() + 1, ld = local.getUTCDate();
  const lh = local.getUTCHours(), lmin = local.getUTCMinutes();

  // 3) 연주: 입춘 기준
  const kstYear = new Date(utcMs + 9 * 3600e3).getUTCFullYear();
  const ipchun = TERMS[kstYear - TERM_START_YEAR][1] * 60000;
  const sajuYear = utcMs >= ipchun ? kstYear : kstYear - 1;
  const yearStem = mod(sajuYear - 4, 10);
  const yearBranch = mod(sajuYear - 4, 12);

  // 4) 월주: 12절 기준, 월간은 오호둔(연간 기준)
  const terms = termsAround(kstYear);
  let prevTerm = null, nextTerm = null;
  for (const t of terms) {
    if (t.ms <= utcMs) prevTerm = t;
    else if (!nextTerm) nextTerm = t;
  }
  const monthBranch = (prevTerm.idx + 1) % 12;
  const inStem = (yearStem % 5) * 2 + 2; // 인월의 천간
  const monthStem = mod(inStem + mod(monthBranch - 2, 12), 10);

  // 5) 일주: 현지 날짜 기준. 정자시면 23시부터 다음 날
  let dayJdn = toJdn(ly, lm, ld);
  if (timeKnown && ziRule === 'jeong' && lh >= 23) dayJdn += 1;
  const dayIdx = mod(dayJdn + 49, 60);
  const dayStem = dayIdx % 10, dayBranch = dayIdx % 12;

  // 6) 시주: 오서둔(일간 기준). 야자시 23시대는 다음 날 일간으로 시간을 정함
  let hourPillar = null;
  if (timeKnown) {
    const hourBranch = Math.floor(((lh * 60 + lmin) + 60) / 120) % 12;
    const baseStem = (ziRule === 'ya' && lh >= 23) ? (dayStem + 1) % 10 : dayStem;
    const hourStem = mod((baseStem % 5) * 2 + hourBranch, 10);
    hourPillar = { stem: hourStem, branch: hourBranch };
  }

  // 7) 대운: 양남음녀 순행, 음남양녀 역행. 절입까지 3일 = 1년
  const forward = (yearStem % 2 === 0) === (gender === 'M');
  const refTerm = forward ? nextTerm : prevTerm;
  const days = Math.abs(refTerm.ms - utcMs) / 86400000;
  const exactYears = days / 3;
  const daeunSu = Math.max(1, Math.round(exactYears));
  const monthIdx = sixtyIndex(monthStem, monthBranch);
  const daeun = [];
  for (let k = 1; k <= 10; k++) {
    const idx = mod(monthIdx + (forward ? k : -k), 60);
    const age = daeunSu + (k - 1) * 10;
    daeun.push({ stem: idx % 10, branch: idx % 12, age, startYear: y + age });
  }

  const sd = fromJdn(toJdn(y, m, d));
  return {
    solarDate: sd,
    timeKnown,
    utcMs,
    offsetMinutes,
    localTime: timeKnown ? { y: ly, m: lm, d: ld, h: lh, min: lmin } : null,
    pillars: {
      year: { stem: yearStem, branch: yearBranch },
      month: { stem: monthStem, branch: monthBranch },
      day: { stem: dayStem, branch: dayBranch },
      hour: hourPillar,
    },
    terms: { prev: prevTerm, next: nextTerm },
    daeun: { forward, days, exactYears, daeunSu, list: daeun },
  };
}

// 천간·지지 → 60갑자 번호
export function sixtyIndex(stem, branch) {
  for (let i = 0; i < 60; i++) if (i % 10 === stem && i % 12 === branch) return i;
  throw new Error('잘못된 간지 조합');
}
