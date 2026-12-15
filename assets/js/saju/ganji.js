// 천간·지지·오행 기본 상수

export const STEMS = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
export const STEMS_HANJA = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
export const BRANCHES = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
export const BRANCHES_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

export const ELEMENTS = ['목', '화', '토', '금', '수'];
export const ELEMENTS_HANJA = ['木', '火', '土', '金', '水'];

// 천간 오행: 갑을=목, 병정=화, 무기=토, 경신=금, 임계=수
export const stemElement = (s) => Math.floor(s / 2);
// 지지 오행
const BRANCH_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
export const branchElement = (b) => BRANCH_EL[b];

// 60갑자 번호(0=갑자) → [천간, 지지]
export const ganjiOf = (i) => [((i % 60) + 60) % 60 % 10, ((i % 60) + 60) % 60 % 12];

export const mod = (n, m) => ((n % m) + m) % m;

export function pillarName(stem, branch) {
  return `${STEMS[stem]}${BRANCHES[branch]}(${STEMS_HANJA[stem]}${BRANCHES_HANJA[branch]})`;
}
