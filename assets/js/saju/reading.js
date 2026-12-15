// 해석 엔진: 신강·신약, 용신, 합충형파해, 신살, 기간(세운·월운) 판정.
// AI를 쓰지 않고 정해진 규칙으로만 계산한다. 같은 입력이면 항상 같은 결과.

import { TERMS, TERM_START_YEAR } from '../data/solarterms.js';
import { stemElement, branchElement, mod } from './ganji.js';
import { sipsin, sipsinOfBranch, mainStemOfBranch } from './analysis.js';

// ---------- 오행 관계 ----------
export const genOf = (e) => (e + 1) % 5;    // e가 생하는 오행
export const ctrlOf = (e) => (e + 2) % 5;   // e가 극하는 오행
export const motherOf = (e) => (e + 4) % 5; // e를 생하는 오행
export const killerOf = (e) => (e + 3) % 5; // e를 극하는 오행

// 일간 기준 십성 묶음의 오행
export function groupElements(dm) {
  return { 비겁: dm, 식상: genOf(dm), 재성: ctrlOf(dm), 관성: killerOf(dm), 인성: motherOf(dm) };
}
export const GROUP_OF = { 비견: '비겁', 겁재: '비겁', 식신: '식상', 상관: '식상', 편재: '재성', 정재: '재성', 편관: '관성', 정관: '관성', 편인: '인성', 정인: '인성' };
export const GROUPS = ['비겁', '식상', '재성', '관성', '인성'];

// ---------- 지지 관계표 ----------
const pairKey = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
const set = (pairs) => new Set(pairs.map(([a, b]) => pairKey(a, b)));
const YUKHAP = set([[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]]);
const CHUNG = set([[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]]);
const HYEONG = set([[2, 5], [5, 8], [2, 8], [1, 10], [10, 7], [1, 7], [0, 3]]);
const JAHYEONG = new Set([4, 6, 9, 11]); // 진진·오오·유유·해해
const PA = set([[0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]]);
const HAE = set([[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]]);
// 삼합: 가운데 글자(왕지)와 결과 오행
const SAMHAP = [
  { members: [8, 0, 4], center: 0, el: 4 },  // 신자진 수국
  { members: [11, 3, 7], center: 3, el: 0 }, // 해묘미 목국
  { members: [2, 6, 10], center: 6, el: 1 }, // 인오술 화국
  { members: [5, 9, 1], center: 9, el: 3 },  // 사유축 금국
];
const STEM_HAP = set([[0, 5], [1, 6], [2, 7], [3, 8], [4, 9]]);
const STEM_CHUNG = set([[0, 6], [1, 7], [2, 8], [3, 9]]);

export function branchRelations(a, b) {
  const k = pairKey(a, b);
  const out = [];
  if (YUKHAP.has(k)) out.push('육합');
  const sam = SAMHAP.find((g) => g.members.includes(a) && g.members.includes(b) && a !== b && (a === g.center || b === g.center));
  if (sam) out.push('반합');
  if (CHUNG.has(k)) out.push('충');
  if (HYEONG.has(k) || (a === b && JAHYEONG.has(a))) out.push('형');
  if (PA.has(k)) out.push('파');
  if (HAE.has(k)) out.push('해');
  return out;
}
export const stemRelation = (a, b) => (STEM_HAP.has(pairKey(a, b)) ? '합' : STEM_CHUNG.has(pairKey(a, b)) ? '충' : null);

// ---------- 신살 ----------
const groupOfBranch = (b) => SAMHAP.findIndex((g) => g.members.includes(b));
const DOHWA = [9, 0, 3, 6];   // 신자진→유, 해묘미→자, 인오술→묘, 사유축→오
const YEOKMA = [2, 5, 8, 11]; // 신자진→인, 해묘미→사, 인오술→신, 사유축→해
const HWAGAE = [4, 7, 10, 1]; // 신자진→진, 해묘미→미, 인오술→술, 사유축→축
const CHEONEUL = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [5, 3], [5, 3]];
const MUNCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
const YANGIN = { 0: 3, 2: 6, 4: 6, 6: 9, 8: 0 };

// 특정 지지가 이 사주에서 어떤 신살에 해당하는지 (연지·일지 기준 삼합 신살 + 일간 기준 귀인)
export function sinsalOf(branch, natal) {
  const { yearBranch, dayBranch, dayStem } = natal;
  const out = [];
  for (const base of new Set([yearBranch, dayBranch])) {
    const gi = groupOfBranch(base);
    if (DOHWA[gi] === branch && !out.includes('도화')) out.push('도화');
    if (YEOKMA[gi] === branch && !out.includes('역마')) out.push('역마');
    if (HWAGAE[gi] === branch && !out.includes('화개')) out.push('화개');
  }
  if (CHEONEUL[dayStem].includes(branch)) out.push('천을귀인');
  if (MUNCHANG[dayStem] === branch) out.push('문창');
  if (YANGIN[dayStem] === branch) out.push('양인');
  return out;
}

// ---------- 원국 분석 ----------
const POSITIONS = [
  { key: 'day', part: 'stem', w: 10, label: '일간' },
  { key: 'year', part: 'stem', w: 10, label: '연간' },
  { key: 'month', part: 'stem', w: 10, label: '월간' },
  { key: 'hour', part: 'stem', w: 10, label: '시간' },
  { key: 'year', part: 'branch', w: 10, label: '연지' },
  { key: 'month', part: 'branch', w: 30, label: '월지' },
  { key: 'day', part: 'branch', w: 15, label: '일지' },
  { key: 'hour', part: 'branch', w: 15, label: '시지' },
];
export const PALACE = { year: '연주', month: '월주', day: '일주', hour: '시주' };

export function analyzeChart(pillars, gender) {
  const dm = stemElement(pillars.day.stem);
  const dayStem = pillars.day.stem;
  const ge = groupElements(dm);
  const groupOfEl = (el) => GROUPS.find((g) => ge[g] === el);

  // 1) 신강·신약: 자리별 가중치로 일간을 돕는(비겁·인성) 글자의 비율
  let support = 0, total = 0;
  const groupWeight = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 };
  const placed = []; // 자리별 십성 기록
  for (const pos of POSITIONS) {
    const p = pillars[pos.key];
    if (!p) continue;
    const el = pos.part === 'stem' ? stemElement(p.stem) : branchElement(p.branch);
    const g = groupOfEl(el);
    total += pos.w;
    if (pos.label !== '일간') groupWeight[g] += pos.w;
    if (g === '비겁' || g === '인성') support += pos.w;
    if (pos.label === '일간') continue;
    const god = pos.part === 'stem' ? sipsin(dayStem, p.stem) : sipsinOfBranch(dayStem, p.branch);
    placed.push({ ...pos, god, group: GROUP_OF[god], el });
  }
  const pct = Math.round((support / total) * 100);
  const deukryeong = ['비겁', '인성'].includes(groupOfEl(branchElement(pillars.month.branch)));
  // 비겁·인성은 다섯 묶음 중 두 묶음이라 평균이 45% 안팎이 되므로, 중화의 가운데를 46에 둔다
  const strong = pct > 46 || (pct === 46 && deukryeong);
  let level;
  if (pct >= 75) level = '매우 강함';
  else if (pct >= 57) level = '강함';
  else if (pct >= 36) level = strong ? '중화(조금 강함)' : '중화(조금 약함)';
  else if (pct >= 18) level = '약함';
  else level = '매우 약함';

  // 2) 용신(억부): 강하면 덜어내고, 약하면 보탠다
  let yongGroup, yongReason;
  if (pct >= 57) {
    if (groupWeight.인성 > groupWeight.비겁) { yongGroup = '재성'; yongReason = '인성의 힘이 커서 일간이 강하니 인성을 누르는 재성을 써요.'; }
    else if (groupWeight.관성 > 0) { yongGroup = '관성'; yongReason = '비겁의 힘이 커서 일간이 강하니 비겁을 다스리는 관성을 써요.'; }
    else { yongGroup = '식상'; yongReason = '비겁의 힘이 커서 일간이 강하고 관성이 없으니, 기운을 흘려보내는 식상을 써요.'; }
  } else if (pct < 36) {
    const heavy = ['식상', '재성', '관성'].sort((a, b) => groupWeight[b] - groupWeight[a])[0];
    if (heavy === '재성') { yongGroup = '비겁'; yongReason = '재성의 힘이 커서 일간이 약하니 재성을 감당할 비겁을 써요.'; }
    else if (heavy === '관성') { yongGroup = '인성'; yongReason = '관성의 힘이 커서 일간이 약하니 관성의 압박을 받아 일간을 살리는 인성을 써요.'; }
    else { yongGroup = '인성'; yongReason = '식상으로 기운이 많이 빠져 일간이 약하니 식상을 누르고 일간을 돕는 인성을 써요.'; }
  } else if (strong) {
    yongGroup = '식상'; yongReason = '강약이 거의 균형인데 조금 강한 편이라, 기운을 부드럽게 흘려보내는 식상을 써요.';
  } else {
    yongGroup = '인성'; yongReason = '강약이 거의 균형인데 조금 약한 편이라, 일간을 부드럽게 받쳐 주는 인성을 써요.';
  }
  const yong = ge[yongGroup];
  const hee = motherOf(yong);
  const gi = killerOf(yong);

  // 3) 조후: 겨울생(해·자·축월)은 화, 여름생(사·오·미월)은 수가 필요
  const mb = pillars.month.branch;
  let johu = null;
  if ([11, 0, 1].includes(mb)) johu = { el: 1, season: '겨울' };
  else if ([5, 6, 7].includes(mb)) johu = { el: 4, season: '여름' };

  // 오행별 유불리 점수(-2~+2)
  const favor = [0, 0, 0, 0, 0];
  const badSide = strong ? ['비겁', '인성'] : ['식상', '재성', '관성'];
  for (const g of badSide) favor[ge[g]] -= 1;
  favor[yong] = 2;
  favor[hee] = Math.max(favor[hee], 1);
  if (johu && johu.el !== yong) favor[johu.el] = Math.max(favor[johu.el], 1);
  favor[gi] = Math.min(favor[gi], -2);
  if (johu && gi === johu.el) favor[gi] = -1; // 기신이라도 조후로 필요하면 완화

  // 4) 원국 안의 관계와 신살
  const natal = { yearBranch: pillars.year.branch, dayBranch: pillars.day.branch, dayStem };
  const keys = ['year', 'month', 'day', 'hour'].filter((k) => pillars[k]);
  const relations = [];
  for (let i = 0; i < keys.length; i++) {
    for (let j = i + 1; j < keys.length; j++) {
      for (const rel of branchRelations(pillars[keys[i]].branch, pillars[keys[j]].branch)) {
        relations.push({ a: keys[i], b: keys[j], rel });
      }
    }
  }
  const sinsal = [];
  for (const k of keys) {
    for (const name of sinsalOf(pillars[k].branch, natal)) sinsal.push({ key: k, name });
  }

  // 5) 개수(등급용)
  const elCount = [0, 0, 0, 0, 0];
  const groupCount = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 };
  const godCount = {};
  for (const k of keys) {
    const p = pillars[k];
    elCount[stemElement(p.stem)]++;
    elCount[branchElement(p.branch)]++;
    if (k !== 'day') { const g = sipsin(dayStem, p.stem); godCount[g] = (godCount[g] || 0) + 1; groupCount[GROUP_OF[g]]++; }
    const g2 = sipsinOfBranch(dayStem, p.branch); godCount[g2] = (godCount[g2] || 0) + 1; groupCount[GROUP_OF[g2]]++;
  }

  // 배우자성(전통 기준): 남자는 재성, 여자는 관성
  const spouseGroup = gender === 'M' ? '재성' : '관성';

  return {
    dm, dayStem, ge, strength: { pct, level, strong, deukryeong, support, total },
    yong: { group: yongGroup, el: yong, reason: yongReason, hee, gi, johu },
    favor, groupWeight, groupCount, godCount, elCount, placed, relations, sinsal, natal,
    spouseGroup, hasHour: !!pillars.hour, pillars,
  };
}

// ---------- 기간(세운·월운·대운) 판정 ----------
// 들어오는 천간·지지가 원국과 어떤 관계를 맺는지 근거 목록과 점수로 돌려준다.
export function evaluatePeriod(stem, branch, chart) {
  const { pillars, favor, dayStem, natal } = chart;
  const factors = [];
  const add = (score, rule, tags = []) => factors.push({ score, rule, tags });
  const stemGod = sipsin(dayStem, stem);
  const branchGod = sipsinOfBranch(dayStem, branch);
  const sEl = stemElement(stem), bEl = branchElement(branch);

  const favorWord = (v) => (v >= 2 ? '용신' : v === 1 ? '희신' : v <= -2 ? '기신' : v < 0 ? '부담되는 기운' : '중립');
  if (favor[sEl] !== 0) add(favor[sEl], `천간 ${stemGod}(${['목', '화', '토', '금', '수'][sEl]})은 ${favorWord(favor[sEl])}`, [GROUP_OF[stemGod]]);
  else add(0, `천간 ${stemGod}`, [GROUP_OF[stemGod]]);
  if (favor[bEl] !== 0) add(favor[bEl] * 1.2, `지지 ${branchGod}(${['목', '화', '토', '금', '수'][bEl]})은 ${favorWord(favor[bEl])}`, [GROUP_OF[branchGod]]);
  else add(0, `지지 ${branchGod}`, [GROUP_OF[branchGod]]);

  const weight = { day: 1.5, month: 1.2, year: 0.6, hour: 0.6 };
  for (const k of ['day', 'month', 'year', 'hour']) {
    const p = pillars[k];
    if (!p) continue;
    for (const rel of branchRelations(branch, p.branch)) {
      const w = weight[k];
      const place = { day: '일지(배우자궁)', month: '월지(사회궁)', year: '연지', hour: '시지' }[k];
      if (rel === '충') add(-1.5 * w, `${place}와 충`, [k === 'day' ? 'spouseShake' : k === 'month' ? 'move' : 'shake']);
      else if (rel === '형') add(-0.8 * w, `${place}와 형`, ['friction']);
      else if (rel === '파' || rel === '해') add(-0.3 * w, `${place}와 ${rel}`, ['friction']);
      else if (rel === '육합' || rel === '반합') add(0.6 * w, `${place}와 ${rel}`, [k === 'day' ? 'spouseBond' : 'bond']);
    }
  }
  const sr = stemRelation(stem, dayStem);
  if (sr === '합') add(0.5, '일간과 천간합', ['bond']);
  if (sr === '충') add(-0.8, '일간과 천간충', ['shake']);
  for (const name of sinsalOf(branch, natal)) {
    if (name === '천을귀인') add(1, '천을귀인이 들어옴', ['helper']);
    else if (name === '도화') add(0, '도화가 들어옴', ['dohwa']);
    else if (name === '역마') add(0, '역마가 들어옴', ['move']);
    else if (name === '문창') add(0.3, '문창귀인이 들어옴', ['study']);
    else if (name === '화개') add(0, '화개가 들어옴', ['inner']);
    else if (name === '양인') add(-0.3, '양인이 들어옴', ['friction']);
  }
  const score = Math.round(factors.reduce((a, f) => a + f.score, 0) * 10) / 10;
  const grade = score >= 1.6 ? '기회' : score <= -2.2 ? '조심' : '보통';
  const tags = new Set(factors.flatMap((f) => f.tags));
  return { stem, branch, stemGod, branchGod, factors, score, grade, tags };
}

// 주제별 판정: 기간의 십성과 관계를 주제 규칙에 맞춰 다시 점수화
export function topicGrade(period, chart, topic) {
  const g = new Set([GROUP_OF[period.stemGod], GROUP_OF[period.branchGod]]);
  const fav = (group) => chart.favor[chart.ge[group]];
  const notes = [];
  let s = period.score * 0.5;
  const t = period.tags;
  if (topic === 'money') {
    if (g.has('재성')) { const v = chart.strength.strong || fav('재성') > 0 ? 1.5 : -0.5; s += v; notes.push(v > 0 ? '재성이 들어와 돈을 다룰 일이 늘어요' : '재성이 들어오지만 일간이 약해 감당이 관건이에요'); }
    if (g.has('식상')) { s += 0.5; notes.push('식상이 들어와 일이 수입으로 이어지기 쉬워요'); }
    if (g.has('비겁') && chart.strength.strong) { s -= 1; notes.push('비겁이 들어와 나가는 돈과 경쟁이 늘 수 있어요'); }
  } else if (topic === 'career') {
    if (g.has('관성')) { const v = fav('관성') >= 0 ? 1.5 : -0.5; s += v; notes.push(v > 0 ? '관성이 들어와 직책과 책임이 커지는 흐름이에요' : '관성이 들어와 일의 압박이 커질 수 있어요'); }
    if (g.has('인성')) { s += 0.5; notes.push('인성이 들어와 계약·자격·문서 일이 따라요'); }
    if (g.has('식상') && chart.strength.strong) { s += 0.5; notes.push('식상이 들어와 새 일을 벌이고 실력을 드러내기 좋아요'); }
    if (t.has('move')) notes.push('이동·변화의 신호(역마 또는 월지 충)가 있어요');
  } else if (topic === 'love') {
    if (g.has(chart.spouseGroup)) { s += 1.5; notes.push(`배우자성인 ${chart.spouseGroup}이 들어와요`); }
    if (t.has('dohwa')) { s += 1; notes.push('도화가 들어와 사람을 끄는 힘이 커져요'); }
    if (t.has('spouseBond')) { s += 1; notes.push('배우자궁(일지)과 합이 들어 관계가 가까워지기 쉬워요'); }
    if (t.has('spouseShake')) { s -= 1.5; notes.push('배우자궁(일지)과 충이라 관계에 변화나 마찰이 생기기 쉬워요'); }
    if (g.has('비겁') && chart.spouseGroup === '재성') { s -= 0.5; notes.push('비겁이 들어와 경쟁자나 주변 개입이 생길 수 있어요'); }
  } else if (topic === 'health') {
    if (t.has('spouseShake') || t.has('shake')) { s -= 1; notes.push('충이 들어와 몸과 생활 리듬이 흔들리기 쉬워요'); }
    const over = chart.elCount.map((n, i) => (n >= 4 ? i : -1)).filter((i) => i >= 0);
    if (over.includes(stemElement(period.stem)) || over.includes(branchElement(period.branch))) { s -= 1; notes.push('이미 많은 오행이 더 들어와 그쪽 관리가 필요해요'); }
  }
  s = Math.round(s * 10) / 10;
  return { score: s, grade: s >= 1.5 ? '기회' : s <= -1.5 ? '조심' : '보통', notes };
}

// 이직 판단: 직업 흐름 + 변화 신호
export function jobMoveAdvice(period, chart) {
  const career = topicGrade(period, chart, 'career');
  const change = period.tags.has('move');
  let key;
  if (career.grade === '기회' && change) key = 'goMove';
  else if (career.grade === '기회') key = 'growHere';
  else if (career.grade === '조심') key = 'holdOn';
  else key = change ? 'prepareMove' : 'steady';
  return { key, career, change };
}

// ---------- 2027년 같은 사주 연도의 열두 달 ----------
const MONTH_TERM_NAMES = ['입춘', '경칩', '청명', '입하', '망종', '소서', '입추', '백로', '한로', '입동', '대설', '소한'];
export function monthsOfYear(year) {
  const yearStem = mod(year - 4, 10);
  const inStem = (yearStem % 5) * 2 + 2;
  const out = [];
  for (let i = 0; i < 12; i++) {
    // 입춘(인월)부터: 이해 행의 1~11번(입춘~대설), 다음 해 0번(소한), 끝은 다음 절
    const startMin = i < 11 ? TERMS[year - TERM_START_YEAR][i + 1] : TERMS[year + 1 - TERM_START_YEAR][0];
    const endMin = i < 10 ? TERMS[year - TERM_START_YEAR][i + 2] : TERMS[year + 1 - TERM_START_YEAR][i === 10 ? 0 : 1];
    out.push({
      index: i,
      branch: (i + 2) % 12,
      stem: mod(inStem + i, 10),
      term: MONTH_TERM_NAMES[i],
      startMs: startMin * 60000,
      endMs: endMin * 60000,
    });
  }
  return out;
}
