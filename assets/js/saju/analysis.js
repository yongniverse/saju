// 규칙 기반 분석: 십신, 지장간, 12운성, 오행 분포

import { stemElement, branchElement, mod } from './ganji.js';

// 지장간 (여기 → 중기 → 정기 순, 마지막이 정기)
export const JIJANGGAN = [
  [8, 9],        // 자: 임 계
  [9, 7, 5],     // 축: 계 신 기
  [4, 2, 0],     // 인: 무 병 갑
  [0, 1],        // 묘: 갑 을
  [1, 9, 4],     // 진: 을 계 무
  [4, 6, 2],     // 사: 무 경 병
  [2, 5, 3],     // 오: 병 기 정
  [3, 1, 5],     // 미: 정 을 기
  [4, 8, 6],     // 신: 무 임 경
  [6, 7],        // 유: 경 신
  [7, 3, 4],     // 술: 신 정 무
  [4, 0, 8],     // 해: 무 갑 임
];
export const mainStemOfBranch = (b) => JIJANGGAN[b][JIJANGGAN[b].length - 1];

const SIPSIN = [['비견', '겁재'], ['식신', '상관'], ['편재', '정재'], ['편관', '정관'], ['편인', '정인']];

// 일간 기준 대상 천간의 십신
export function sipsin(dayStem, targetStem) {
  const rel = mod(stemElement(targetStem) - stemElement(dayStem), 5);
  const samePolarity = dayStem % 2 === targetStem % 2;
  return SIPSIN[rel][samePolarity ? 0 : 1];
}

// 지지의 십신은 정기(본기) 천간으로 판단
export const sipsinOfBranch = (dayStem, branch) => sipsin(dayStem, mainStemOfBranch(branch));

const UNSUNG = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];
const JANGSAENG = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3]; // 각 천간의 장생 지지

// 12운성: 양간은 순행, 음간은 역행
export function unsung(stem, branch) {
  const start = JANGSAENG[stem];
  const step = stem % 2 === 0 ? mod(branch - start, 12) : mod(start - branch, 12);
  return UNSUNG[step];
}

// 오행 분포 (천간·지지 각 1개로 셈)
export function elementCount(pillars) {
  const count = [0, 0, 0, 0, 0];
  for (const p of Object.values(pillars)) {
    if (!p) continue;
    count[stemElement(p.stem)]++;
    count[branchElement(p.branch)]++;
  }
  return count;
}

// 십성 분포: 일간을 뺀 천간 3개(시간을 모르면 2개)와 지지 정기
export function sipsinCount(pillars) {
  const dayStem = pillars.day.stem;
  const count = {};
  const add = (name) => { count[name] = (count[name] || 0) + 1; };
  for (const [key, p] of Object.entries(pillars)) {
    if (!p) continue;
    if (key !== 'day') add(sipsin(dayStem, p.stem));
    add(sipsinOfBranch(dayStem, p.branch));
  }
  return count;
}

export const YINYANG = (stem) => (stem % 2 === 0 ? '양' : '음');
