// 계산 결과 + 문장표 → 화면에 보일 풀이 묶음. 문장을 새로 지어내지 않고 고르기만 한다.

import { STEMS, STEMS_HANJA, BRANCHES } from './ganji.js';
import { analyzeChart, evaluatePeriod, topicGrade, jobMoveAdvice, monthsOfYear, GROUPS, GROUP_OF, PALACE } from './reading.js';
import {
  DAY_MASTER, STRENGTH, GROUP_STRONG, GROUP_MISSING, GROUP_REDUCE, DAY_BRANCH_GOD,
  EL_NAME, EL_HANJA, ELEMENT_MISSING, ELEMENT_OVER, HEALTH, HEALTH_NOTE, BOOST,
  WEALTH, CAREER_TYPE, JOB_MOVE, LOVE, YEAR_TOPIC, MONTH_KEYWORD, MONTH_ADVICE, BASIS_NOTE,
  DAY_OVERALL, DAY_DO, DAY_TAG, DAY_TAG_ORDER, DAY_TAG_TONE, DAY_TOPIC,
} from './texts.js';
import { STEMS_HANJA as SH, BRANCHES_HANJA } from './ganji.js';
import { dayPillarOf } from './pillars.js';
import { toJdn, fromJdn } from './calendar.js';

// "일·책임"을 문장 속에서 읽히게 "일과 책임"으로
const batchim = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 !== 0; };
const andPhrase = (kw) => kw.replace(/(.+)·(.+)/, (_, a, b) => `${a}${batchim(a) ? '과' : '와'} ${b}`);
import { sipsinOfBranch } from './analysis.js';
import { mod } from './ganji.js';

// 받침에 따라 조사 고르기
const hasBatchim = (w) => { const c = w.replace(/\([^)]*\)$/, '').slice(-1).charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 && c % 28 !== 0; };
const iga = (w) => w + (hasBatchim(w) ? '이' : '가');
const ieyo = (w) => w + (hasBatchim(w) ? '이에요' : '예요');
const ganji = (s, b) => `${STEMS[s]}${BRANCHES[b]}`;
const md = (ms) => { const d = new Date(ms + 9 * 3600e3); return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`; };

export function composeReading(r, input, targetYear) {
  const chart = analyzeChart(r.pillars, input.gender);
  const { groupCount, elCount, strength, yong } = chart;
  const dm = DAY_MASTER[chart.dayStem];

  // ---------- 성향 ----------
  const strongGroups = GROUPS.filter((g) => groupCount[g] >= 3).sort((a, b) => groupCount[b] - groupCount[a]).slice(0, 2);
  const missingGroups = GROUPS.filter((g) => groupCount[g] === 0).slice(0, 2);
  const missingEls = [0, 1, 2, 3, 4].filter((e) => elCount[e] === 0);
  const overEls = [0, 1, 2, 3, 4].filter((e) => elCount[e] >= 4);
  const dayGod = sipsinOfBranch(chart.dayStem, r.pillars.day.branch);
  const personality = {
    lead: `${dm.name}(${STEMS_HANJA[chart.dayStem]}${EL_HANJA[chart.dm]}) 일간, ${dm.image}에 비유되는 사람이에요.`,
    lines: [
      `${dm.core} ${dm.good}`,
      dm.care,
      STRENGTH[strength.level],
      ...strongGroups.map((g) => GROUP_STRONG[g]),
      ...missingGroups.map((g) => GROUP_MISSING[g]),
      `속마음과 가까운 관계를 뜻하는 일지에 ${iga(dayGod)} 있어요. ${DAY_BRANCH_GOD[dayGod]}`,
      ...missingEls.map((e) => ELEMENT_MISSING[e]),
      ...overEls.map((e) => ELEMENT_OVER[e]),
    ],
    basis: [
      `일간 ${STEMS[chart.dayStem]}${EL_NAME[chart.dm]}`,
      `일간 세력 ${strength.pct}% (${strength.level}${strength.deukryeong ? ', 월지의 도움을 받음' : ', 월지의 도움은 받지 못함'})`,
      `십성 개수: ${GROUPS.map((g) => `${g} ${groupCount[g]}`).join(', ')}`,
      `오행 개수: ${EL_NAME.map((e, i) => `${e} ${elCount[i]}`).join(', ')}`,
    ],
  };

  // ---------- 2027년 ----------
  const yStem = mod(targetYear - 4, 10), yBranch = mod(targetYear - 4, 12);
  const seun = evaluatePeriod(yStem, yBranch, chart);
  const age = targetYear - r.solarDate.y;
  const dIdx = r.daeun.list.findIndex((d) => age >= d.age && age < d.age + 10);
  const daeun = dIdx >= 0 ? r.daeun.list[dIdx] : null;
  const daeunEval = daeun ? evaluatePeriod(daeun.stem, daeun.branch, chart) : null;
  const yearScore = Math.round((seun.score + (daeunEval ? daeunEval.score * 0.5 : 0)) * 10) / 10;
  const yearGrade = yearScore >= 1.6 ? '기회' : yearScore <= -2.2 ? '조심' : '보통';
  const topics = {};
  for (const t of ['money', 'career', 'love', 'health']) topics[t] = topicGrade(seun, chart, t);

  const months = monthsOfYear(targetYear).map((m) => {
    const e = evaluatePeriod(m.stem, m.branch, chart);
    const kw = [...new Set([GROUP_OF[e.stemGod], GROUP_OF[e.branchGod]])].map((g) => MONTH_KEYWORD[g]);
    const sm = new Date(m.startMs + 9 * 3600e3);
    const label = `${sm.getUTCFullYear() !== targetYear ? `${sm.getUTCFullYear()}년 ` : ''}${sm.getUTCMonth() + 1}월`;
    return { ...m, eval: e, label, range: `${md(m.startMs)}~${md(m.endMs - 60000)}`, name: `${ganji(m.stem, m.branch)}월`, keywords: kw, advice: MONTH_ADVICE[e.grade] };
  });
  const byTime = (a, b) => a.index - b.index;
  const best = months.filter((m) => m.eval.grade === '기회').sort((a, b) => b.eval.score - a.eval.score).slice(0, 3).sort(byTime);
  const worst = months.filter((m) => m.eval.grade === '조심').sort((a, b) => a.eval.score - b.eval.score).slice(0, 2).sort(byTime);
  // 주제에 맞는 달: 조심 달은 빼고 점수 높은 순으로 3개 고른 뒤 달력 순서로
  const monthsWith = (pred) => months.filter((m) => m.eval.grade !== '조심' && pred(m)).sort((a, b) => b.eval.score - a.eval.score).slice(0, 3).sort(byTime).map((m) => m.label);
  const hasGroup = (m, g) => GROUP_OF[m.eval.stemGod] === g || GROUP_OF[m.eval.branchGod] === g;

  const year = {
    title: `${targetYear}년 ${ganji(yStem, yBranch)}년`,
    grade: yearGrade,
    lines: [
      YEAR_TOPIC.overall[yearGrade],
      `올해 천간은 ${seun.stemGod}, 지지는 ${ieyo(seun.branchGod)}. 올해의 화두는 ${ieyo([...new Set([GROUP_OF[seun.stemGod], GROUP_OF[seun.branchGod]])].map((g) => andPhrase(MONTH_KEYWORD[g])).join(', '))}.`,
      daeun ? (daeun.age === age ? `${targetYear}년에 ${ganji(daeun.stem, daeun.branch)} 대운이 새로 시작돼요. 10년 흐름이 바뀌는 해라 생활의 큰 틀을 다시 짜기 좋아요.` : `${targetYear}년은 ${daeun.age}세부터 이어지는 ${ganji(daeun.stem, daeun.branch)} 대운 안에 있어요.`) : null,
      best.length ? `힘을 모으기 좋은 달은 ${best.map((m) => m.label).join(', ')} 무렵이에요.` : '뚜렷하게 튀는 기회 달은 없어, 한 해를 고르게 쓰는 편이 좋아요.',
      worst.length ? `속도를 늦출 달은 ${worst.map((m) => m.label).join(', ')} 무렵이에요.` : null,
    ].filter(Boolean),
    basis: [
      ...seun.factors.map((f) => `세운: ${f.rule}`),
      ...(daeunEval ? daeunEval.factors.map((f) => `대운(${ganji(daeun.stem, daeun.branch)}): ${f.rule}`) : []),
      `세운 점수 ${seun.score}, 대운 점수 ${daeunEval ? daeunEval.score : '-'} (대운은 절반만 반영) → 합계 ${yearScore}`,
    ],
    months,
  };

  // ---------- 재물 ----------
  const jae = groupCount.재성;
  const jaePalaces = [...new Set(chart.placed.filter((p) => p.group === '재성').map((p) => p.key))];
  const wealth = {
    grade: topics.money.grade,
    lines: [
      jae === 0 ? WEALTH.none : jae === 1 ? WEALTH.weak : jae === 2 ? WEALTH.normal : WEALTH.strong,
      jae >= 3 && !strength.strong ? WEALTH.heavyWeak : null,
      groupCount.식상 >= 1 && jae >= 1 ? WEALTH.sikSaeng : null,
      groupCount.비겁 >= 3 && groupCount.비겁 > jae ? WEALTH.leak : null,
      ...jaePalaces.slice(0, 2).map((k) => WEALTH.palace[k]),
    ].filter(Boolean),
    yearLines: [YEAR_TOPIC.money[topics.money.grade], ...topics.money.notes.map((n) => `${n}.`)],
    months: monthsWith((m) => hasGroup(m, '재성') || hasGroup(m, '식상')),
    basis: [`재성 ${jae}개, 식상 ${groupCount.식상}개, 비겁 ${groupCount.비겁}개`, `재성 오행(${EL_NAME[chart.ge.재성]})의 유불리: ${favorWord(chart.favor[chart.ge.재성])}`],
  };

  // ---------- 직업 ----------
  const gc = groupCount;
  let typeKey;
  if (gc.관성 >= 1 && gc.인성 >= 1 && gc.관성 + gc.인성 >= gc.식상 + gc.재성) typeKey = 'gwanin';
  else if (gc.식상 >= 1 && gc.재성 >= 1 && gc.식상 + gc.재성 > gc.관성 + gc.인성) typeKey = 'siksaeng';
  else {
    const top = GROUPS.slice().sort((a, b) => chart.groupWeight[b] - chart.groupWeight[a])[0];
    typeKey = { 인성: 'insung', 비겁: 'bigup', 식상: 'siksang', 관성: 'gwansung', 재성: 'jaesung' }[top];
  }
  const move = jobMoveAdvice(seun, chart);
  const career = {
    grade: topics.career.grade,
    type: CAREER_TYPE[typeKey],
    lines: [CAREER_TYPE[typeKey].text],
    move: JOB_MOVE[move.key],
    yearLines: [YEAR_TOPIC.career[topics.career.grade], ...topics.career.notes.map((n) => `${n}.`)],
    months: monthsWith((m) => hasGroup(m, '관성') || hasGroup(m, '인성') || m.eval.tags.has('move')),
    basis: [`관성 ${gc.관성}, 인성 ${gc.인성}, 식상 ${gc.식상}, 재성 ${gc.재성}, 비겁 ${gc.비겁}`, `변화 신호(역마 또는 월지 충): ${move.change ? '있음' : '없음'}`, `직업 흐름 점수 ${topics.career.score}`],
  };

  // ---------- 연애·결혼 ----------
  const sg = chart.spouseGroup;
  const sp = groupCount[sg];
  const mixed = input.gender === 'M' ? chart.godCount.정재 && chart.godCount.편재 : chart.godCount.정관 && chart.godCount.편관;
  const natalDohwa = chart.sinsal.some((s) => s.name === '도화');
  const dayChung = chart.relations.some((x) => x.rel === '충' && (x.a === 'day' || x.b === 'day'));
  const love = {
    grade: topics.love.grade,
    lines: [
      sp === 0 ? LOVE.spouseNone(sg) : sp === 1 ? LOVE.spouseWeak(sg) : sp === 2 ? LOVE.spouseNormal(sg) : LOVE.spouseStrong(sg),
      `배우자궁인 일지에 ${iga(dayGod)} 있어요. ${DAY_BRANCH_GOD[dayGod]}`,
      mixed ? (input.gender === 'M' ? LOVE.mixedM : LOVE.mixedF) : null,
      natalDohwa ? LOVE.dohwa : null,
      dayChung ? LOVE.dayChung : null,
    ].filter(Boolean),
    yearLines: [YEAR_TOPIC.love[topics.love.grade], ...topics.love.notes.map((n) => `${n}.`)],
    months: monthsWith((m) => hasGroup(m, sg) || m.eval.tags.has('dohwa') || m.eval.tags.has('spouseBond')),
    basis: [`배우자성(${input.gender === 'M' ? '남자는 재성' : '여자는 관성'}, 전통 기준) ${sp}개`, `일지 ${dayGod}`, `원국 도화 ${natalDohwa ? '있음' : '없음'}, 일지 충 ${dayChung ? '있음' : '없음'}`],
  };

  // ---------- 건강 ----------
  const careEls = [...new Set([...missingEls, ...overEls])];
  const health = {
    grade: topics.health.grade,
    lines: careEls.length
      ? careEls.map((e) => `${EL_NAME[e]} 기운이 ${elCount[e] === 0 ? '없어' : '많아'} ${HEALTH[e].organs} 쪽을 챙기면 좋아요. ${HEALTH[e].care}`)
      : ['오행이 한쪽으로 크게 치우치지 않아 특별히 약한 곳이 두드러지지 않아요. 기본 생활 리듬을 지키는 것으로 충분해요.'],
    yearLines: [YEAR_TOPIC.health[topics.health.grade], ...topics.health.notes.map((n) => `${n}.`)],
    note: HEALTH_NOTE,
    basis: [`오행 개수: ${EL_NAME.map((e, i) => `${e} ${elCount[i]}`).join(', ')}`],
  };

  // ---------- 해볼 일·피할 일 ----------
  const boostEls = [yong.el, yong.hee].filter((e, i, a) => a.indexOf(e) === i);
  const overGroups = GROUPS.filter((g) => groupCount[g] >= 4 || chart.groupWeight[g] >= 45);
  const advice = {
    doList: boostEls.map((e) => ({ el: e, ...BOOST[e] })),
    reduce: overGroups.map((g) => GROUP_REDUCE[g]),
    calmMonths: worst.map((m) => m.label),
    basis: [`용신 ${EL_NAME[yong.el]}(${yong.group}), 희신 ${EL_NAME[yong.hee]}${yong.johu ? `, 조후 ${EL_NAME[yong.johu.el]}(${yong.johu.season}생)` : ''}`, ...overGroups.map((g) => `${iga(g)} 많음`)],
  };

  // ---------- 계산 근거 ----------
  const basis = {
    lines: [
      `일간 세력 ${strength.pct}%: 일간과 같은 오행(비겁)과 일간을 생하는 오행(인성)이 차지하는 비율이에요. 자리별로 월지 30, 일지·시지 15, 나머지 10으로 셌어요.`,
      `판정: ${strength.level}`,
      `용신 ${EL_NAME[yong.el]}(${yong.group}): ${yong.reason}`,
      `희신 ${EL_NAME[yong.hee]}(용신을 생함), 기신 ${EL_NAME[yong.gi]}(용신을 극함)`,
      yong.johu ? `조후: ${yong.johu.season}에 태어나 ${EL_NAME[yong.johu.el]} 기운이 계절을 고르게 해 줘요${yong.johu.el === yong.el ? '. 억부 용신과 같은 오행이라 더 확실해요' : '. 보조로 반영했어요'}.` : null,
      BASIS_NOTE,
    ].filter(Boolean),
  };

  return { chart, personality, year, wealth, career, love, health, advice, basis };
}

function favorWord(v) {
  return v >= 2 ? '용신' : v === 1 ? '희신' : v <= -2 ? '기신' : v < 0 ? '부담' : '중립';
}

// ---------- 오늘·내일 운세 ----------
// 그날의 일진을 세운·월운과 같은 규칙(evaluatePeriod)으로 판정하고, 그날이 속한 월운을 조금 더한다.
// 하루는 한국 시간 0시에 바뀐다(정자시 기준과 같음).
export const DAY_MONTH_WEIGHT = 0.3;
export const DAY_CUT = { good: 1.6, care: -2.6 };
export const DAY_TOPIC_CUT = { good: 1.5, care: -1.8 };
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const gradeOf = (s, cut) => (s >= cut.good ? '기회' : s <= cut.care ? '조심' : '보통');
const pick = (list, seed) => list[mod(seed, list.length)];

// 한국 시간 기준 그 순간의 날짜
export function kstDate(ms) {
  const d = new Date(ms + 9 * 3600e3);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() };
}

// 그 날짜(한국 시간 정오)가 속한 사주 달
function monthAt(y, m, d) {
  const ms = Date.UTC(y, m - 1, d, 3); // KST 12:00
  for (const yy of [y, y - 1]) {
    const hit = monthsOfYear(yy).find((x) => ms >= x.startMs && ms < x.endMs);
    if (hit) return hit;
  }
  return null;
}

export function composeDay(chart, date, word = '오늘') {
  const jdn = toJdn(date.y, date.m, date.d);
  const { stem, branch } = dayPillarOf(date.y, date.m, date.d);
  const day = evaluatePeriod(stem, branch, chart);
  const mon = monthAt(date.y, date.m, date.d);
  const monEval = mon ? evaluatePeriod(mon.stem, mon.branch, chart) : null;
  const score = Math.round((day.score + (monEval ? monEval.score * DAY_MONTH_WEIGHT : 0)) * 10) / 10;
  const grade = gradeOf(score, DAY_CUT);

  const groups = [...new Set([GROUP_OF[day.stemGod], GROUP_OF[day.branchGod]])];
  const tags = DAY_TAG_ORDER.filter((t) => day.tags.has(t))
    // 같은 뜻의 충 문장이 겹치지 않게
    .filter((t, _, all) => !(t === 'shake' && all.includes('spouseShake')))
    .slice(0, 2);
  // 총평과 반대 방향의 신호는 첫 번째 것에만 이음말을 붙여 흐름을 잇는다
  const against = grade === '기회' ? -1 : grade === '조심' ? 1 : 0;
  const turn = against && tags.find((t) => DAY_TAG_TONE[t] === against);
  const tagLines = tags.map((t) => (t === turn ? `${against < 0 ? '다만' : '그래도'} ${DAY_TAG[t]}` : DAY_TAG[t]));
  const period = { ...day, score };
  const topics = {};
  ['money', 'career', 'love', 'health'].forEach((t, i) => {
    const tg = topicGrade(period, chart, t);
    const g = gradeOf(tg.score, DAY_TOPIC_CUT);
    topics[t] = { grade: g, line: pick(DAY_TOPIC[t][g], jdn + i) };
  });

  return {
    date,
    jdn,
    label: `${date.m}월 ${date.d}일 ${WEEKDAYS[mod(jdn + 1, 7)]}요일`,
    name: `${ganji(stem, branch)}일`,
    hanja: `${SH[stem]}${BRANCHES_HANJA[branch]}日`,
    stem, branch,
    grade,
    score,
    lead: pick(DAY_OVERALL[grade], jdn),
    lines: [
      `${word}은 ${groups.map((g) => andPhrase(MONTH_KEYWORD[g])).join(', ')}에 기운이 모여요. ${pick(DAY_DO[groups[0]], jdn + 2)}`,
      ...tagLines,
    ],
    topics,
    basis: { day: day.factors, month: monEval ? { name: `${ganji(mon.stem, mon.branch)}월`, score: monEval.score } : null },
  };
}

// 지금 시각 기준 오늘과 내일
export function composeDays(chart, nowMs) {
  const today = kstDate(nowMs);
  const tomorrow = fromJdn(toJdn(today.y, today.m, today.d) + 1);
  return { today: composeDay(chart, today, '오늘'), tomorrow: composeDay(chart, tomorrow, '내일') };
}
