// 사주 원국(연·월·일·시주)과 대운 계산

import { TERMS, TERM_START_YEAR } from '../data/solarterms.js';
import { toJdn, fromJdn, lunarToSolar, solarToLunar, isValidSolar, seoulWallTimeToUtc } from './calendar.js';
import { mod } from './ganji.js';

const TERM_NAMES = ['소한', '입춘', '경칩', '청명', '입하', '망종', '소서', '입추', '백로', '한로', '입동', '대설'];
// 율리우스 일수 → 60갑자 순번(일진). 2000-01-01은 무오일
export const dayIndexOfJdn = (jdn) => mod(jdn + 49, 60);

// 양력 날짜의 일진(그날 0시부터 24시까지)
export function dayPillarOf(y, m, d) {
  const i = dayIndexOfJdn(toJdn(y, m, d));
  return { stem: i % 10, branch: i % 12 };
}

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
function computeCore(input) {
  const { calendar, isLeapMonth, gender, longitude = 126.98, ziRule = 'jeong' } = input;
  let { year: y, month: m, day: d } = input;
  const bySijin = Number.isInteger(input.sijin);
  const timeKnown = bySijin || (input.hour !== null && input.hour !== undefined);
  const hour = timeKnown ? input.hour : 12;
  const minute = timeKnown ? (input.minute ?? 0) : 0;

  if (calendar === 'lunar') {
    ({ y, m, d } = lunarToSolar(y, m, d, isLeapMonth));
  } else if (!isValidSolar(y, m, d)) {
    throw new Error('달력에 없는 날짜예요. 월과 일을 확인해 주세요.');
  }
  if (y < SUPPORTED_YEARS[0] || y > SUPPORTED_YEARS[1]) {
    throw new Error(`${SUPPORTED_YEARS[0]}~${SUPPORTED_YEARS[1]}년 출생만 계산할 수 있어요.`);
  }
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) throw new Error('태어난 시각을 00:00~23:59 사이로 넣어 주세요.');

  // 1) 출생 순간(UTC)과 2) 시주·일주에 쓸 현지 태양시
  let utcMs, offsetMinutes, localMs;
  if (bySijin) {
    const midpointHour = input.sijin * 2;
    if (longitude === null) {
      // 지역 보정이 없으면 선택창에 표시된 구간의 중앙 시각(자시는 그날 00:30)을 쓴다.
      localMs = Date.UTC(y, m - 1, d, midpointHour, 30);
      ({ utcMs, offsetMinutes } = seoulWallTimeToUtc(y, m, d, midpointHour, 30));
    } else {
      // 출생지 경도가 담긴 예전 링크는 기존 태양시 기준을 유지한다.
      localMs = Date.UTC(y, m - 1, d, midpointHour, 0);
      utcMs = localMs - longitude * 240000;
      offsetMinutes = null;
    }
  } else {
    // 역사적 시간대와 서머타임 반영 후, 경도 보정 시 지방평균시(UTC + 경도×4분)
    ({ utcMs, offsetMinutes } = seoulWallTimeToUtc(y, m, d, hour, minute));
    localMs = longitude === null ? Date.UTC(y, m - 1, d, hour, minute) : utcMs + longitude * 240000;
  }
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
  if (timeKnown && !bySijin && ziRule === 'jeong' && lh >= 23) dayJdn += 1;
  const dayIdx = dayIndexOfJdn(dayJdn);
  const dayStem = dayIdx % 10, dayBranch = dayIdx % 12;

  // 6) 시주: 오서둔(일간 기준). 야자시 23시대는 다음 날 일간으로 시간을 정함
  let hourPillar = null;
  if (timeKnown) {
    const hourBranch = Math.floor(((lh * 60 + lmin) + 60) / 120) % 12;
    const baseStem = (!bySijin && ziRule === 'ya' && lh >= 23) ? (dayStem + 1) % 10 : dayStem;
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
    lunarDate: solarToLunar(sd.y, sd.m, sd.d),
    timeKnown,
    bySijin,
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

/**
 * 사주 계산. 시간을 모르면 시주를 만들지 않고, 그날 0시와 23시 59분 사이에
 * 연주·월주·대운수가 달라질 수 있는지 함께 알려줍니다.
 */
export function calculateSaju(input) {
  const result = computeCore(input);
  if (!result.timeKnown) {
    const at = (hour, minute) => computeCore({ ...input, hour, minute, ziRule: 'ya' });
    const early = at(0, 0), late = at(23, 59);
    const same = (a, b) => a.stem === b.stem && a.branch === b.branch;
    const yearMonthVaries = !same(early.pillars.year, late.pillars.year) || !same(early.pillars.month, late.pillars.month);
    const sus = [early.daeun.daeunSu, late.daeun.daeunSu];
    result.unknownTime = {
      yearMonthVaries,
      early: { year: early.pillars.year, month: early.pillars.month },
      late: { year: late.pillars.year, month: late.pillars.month },
      daeunSuRange: [Math.min(...sus), Math.max(...sus)],
      directionVaries: early.daeun.forward !== late.daeun.forward,
    };
  }
  return result;
}

// 특정 순간의 세운(연주). 입춘 기준
export function yearPillarAt(ms) {
  const kstYear = new Date(ms + 9 * 3600e3).getUTCFullYear();
  const ipchun = TERMS[kstYear - TERM_START_YEAR][1] * 60000;
  const year = ms >= ipchun ? kstYear : kstYear - 1;
  return { year, stem: mod(year - 4, 10), branch: mod(year - 4, 12) };
}

// 특정 해의 입춘 시각(UTC ms)
export function ipchunOf(year) {
  return TERMS[year - TERM_START_YEAR][1] * 60000;
}
