import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateSaju } from '../assets/js/saju/pillars.js';
import { lunarToSolar } from '../assets/js/saju/calendar.js';
import { pillarName } from '../assets/js/saju/ganji.js';
import { sipsin, unsung } from '../assets/js/saju/analysis.js';

const base = { calendar: 'solar', gender: 'M', longitude: 126.98, ziRule: 'jeong' };
const names = (r) => ['year', 'month', 'day', 'hour'].map((k) => r.pillars[k] ? pillarName(r.pillars[k].stem, r.pillars[k].branch).slice(0, 2) : '-').join(' ');
const run = (o) => names(calculateSaju({ ...base, ...o }));

test('기준일: 2000-01-01 12:00 → 기묘 병자 무오 무오', () => {
  assert.equal(run({ year: 2000, month: 1, day: 1, hour: 12, minute: 0 }), '기묘 병자 무오 무오');
});

test('입춘 경계 2024-02-04 17:27 KST', () => {
  assert.equal(run({ year: 2024, month: 2, day: 4, hour: 17, minute: 26 }).slice(0, 5), '계묘 을축');
  assert.equal(run({ year: 2024, month: 2, day: 4, hour: 17, minute: 28 }).slice(0, 5), '갑진 병인');
});

test('시간 모름 → 삼주만', () => {
  const r = calculateSaju({ ...base, year: 1990, month: 5, day: 5, hour: null });
  assert.equal(r.pillars.hour, null);
});

test('정자시/야자시', () => {
  // 23:40 KST → 경도 보정 후 약 23:08 → 자시
  assert.equal(run({ year: 2000, month: 1, day: 1, hour: 23, minute: 40 }), '기묘 병자 기미 갑자');
  assert.equal(run({ year: 2000, month: 1, day: 1, hour: 23, minute: 40, ziRule: 'ya' }), '기묘 병자 무오 갑자');
});

test('경도 보정: 12:00 → 11:28 (오시), 보정 없음 12:00', () => {
  const r = calculateSaju({ ...base, year: 2000, month: 1, day: 1, hour: 13, minute: 15 });
  assert.equal(r.pillars.hour.branch, 6); // 12:43 → 오시
  const r2 = calculateSaju({ ...base, longitude: null, year: 2000, month: 1, day: 1, hour: 13, minute: 15 });
  assert.equal(r2.pillars.hour.branch, 7); // 13:15 → 미시
});

test('서머타임: 1988-07-01 12:00(UTC+10) → 사시', () => {
  const r = calculateSaju({ ...base, year: 1988, month: 7, day: 1, hour: 12, minute: 0 });
  assert.equal(r.offsetMinutes, 600);
  assert.equal(r.pillars.hour.branch, 5);
});

test('1954~1961 UTC+8:30', () => {
  const r = calculateSaju({ ...base, year: 1958, month: 1, day: 10, hour: 9, minute: 0 });
  assert.equal(r.offsetMinutes, 510);
});

test('음력 변환', () => {
  assert.deepEqual(lunarToSolar(2024, 1, 1, false), { y: 2024, m: 2, d: 10 });
  assert.deepEqual(lunarToSolar(2023, 2, 1, true), { y: 2023, m: 3, d: 22 });
  assert.deepEqual(lunarToSolar(2020, 4, 1, true), { y: 2020, m: 5, d: 23 });
  assert.throws(() => lunarToSolar(2024, 3, 1, true));
});

test('대운 방향', () => {
  // 기묘년(음) 남자 → 역행, 여자 → 순행
  assert.equal(calculateSaju({ ...base, year: 2000, month: 1, day: 1, hour: 12, minute: 0 }).daeun.forward, false);
  assert.equal(calculateSaju({ ...base, gender: 'F', year: 2000, month: 1, day: 1, hour: 12, minute: 0 }).daeun.forward, true);
});

test('십신·12운성', () => {
  assert.equal(sipsin(0, 0), '비견');
  assert.equal(sipsin(0, 3), '상관');
  assert.equal(sipsin(0, 7), '정관');
  assert.equal(sipsin(0, 8), '편인');
  assert.equal(unsung(0, 11), '장생'); // 갑 해
  assert.equal(unsung(0, 3), '제왕');  // 갑 묘
  assert.equal(unsung(1, 6), '장생');  // 을 오
  assert.equal(unsung(1, 2), '제왕');  // 을 인
});

test('시간 모름 + 입춘일 → 연주·월주가 달라질 수 있음 표시', async () => {
  const { calculateSaju } = await import('../assets/js/saju/pillars.js');
  const r = calculateSaju({ ...base, year: 2024, month: 2, day: 4, hour: null });
  assert.equal(r.pillars.hour, null);
  assert.equal(r.unknownTime.yearMonthVaries, true);
  const r2 = calculateSaju({ ...base, year: 2024, month: 2, day: 20, hour: null });
  assert.equal(r2.unknownTime.yearMonthVaries, false);
});

test('양력→음력, 세운', async () => {
  const { solarToLunar } = await import('../assets/js/saju/calendar.js');
  const { yearPillarAt } = await import('../assets/js/saju/pillars.js');
  assert.deepEqual(solarToLunar(2024, 2, 10), { y: 2024, m: 1, d: 1, isLeap: false });
  assert.deepEqual(solarToLunar(2023, 3, 22), { y: 2023, m: 2, d: 1, isLeap: true });
  assert.deepEqual(solarToLunar(2024, 2, 9), { y: 2023, m: 12, d: 30, isLeap: false });
  const p = yearPillarAt(Date.UTC(2026, 11, 15));
  assert.deepEqual([p.year, p.stem, p.branch], [2026, 2, 6]); // 병오
});

test('시진 선택: 오시를 고르면 시주 지지는 오', async () => {
  const { calculateSaju } = await import('../assets/js/saju/pillars.js');
  const r = calculateSaju({ ...base, year: 2000, month: 1, day: 1, hour: null, sijin: 6 });
  assert.equal(r.pillars.hour.branch, 6);
  assert.equal(names(r), '기묘 병자 무오 무오');
  const z = calculateSaju({ ...base, year: 2000, month: 1, day: 1, hour: null, sijin: 0 });
  assert.equal(names(z), '기묘 병자 무오 임자');
});

test('지역 없는 시진은 표시한 구간의 중앙 시각을 사용한다', async () => {
  const { calculateSaju } = await import('../assets/js/saju/pillars.js');
  const input = { ...base, year: 2000, month: 1, day: 1, longitude: null };
  for (const [sijin, hour] of [[0, 0], [2, 4], [11, 22]]) {
    const r = calculateSaju({ ...input, hour: null, sijin });
    const midpoint = calculateSaju({ ...input, hour, minute: 30 });
    assert.equal(r.utcMs, midpoint.utcMs);
    assert.equal(r.pillars.hour.branch, sijin);
    assert.deepEqual(r.pillars.day, midpoint.pillars.day);
  }
});

// ---------- 해석 엔진 ----------
import { analyzeChart, branchRelations, stemRelation, sinsalOf, evaluatePeriod, monthsOfYear } from '../assets/js/saju/reading.js';
import { composeReading } from '../assets/js/saju/compose.js';

test('지지 관계표: 합·충·형·파·해', () => {
  assert.deepEqual(branchRelations(0, 1), ['육합']);           // 자축
  assert.deepEqual(branchRelations(0, 6), ['충']);             // 자오
  assert.ok(branchRelations(2, 5).includes('형'));             // 인사
  assert.ok(branchRelations(2, 5).includes('해'));             // 인사 해
  assert.deepEqual(branchRelations(0, 3), ['형']);             // 자묘 상형
  assert.deepEqual(branchRelations(4, 4), ['형']);             // 진진 자형
  assert.ok(branchRelations(8, 0).includes('반합'));           // 신자 반합
  assert.deepEqual(branchRelations(8, 4), []);                 // 신진은 왕지 없는 반합이라 제외
  assert.equal(stemRelation(0, 5), '합');                      // 갑기합
  assert.equal(stemRelation(0, 6), '충');                      // 갑경충
});

test('신살: 도화·역마·화개·천을귀인·문창·양인', () => {
  const natal = { yearBranch: 0, dayBranch: 0, dayStem: 0 }; // 자년 자일, 갑일간
  assert.ok(sinsalOf(9, natal).includes('도화'));   // 신자진 → 유
  assert.ok(sinsalOf(2, natal).includes('역마'));   // 신자진 → 인
  assert.ok(sinsalOf(4, natal).includes('화개'));   // 신자진 → 진
  assert.ok(sinsalOf(1, natal).includes('천을귀인')); // 갑 → 축미
  assert.ok(sinsalOf(5, natal).includes('문창'));   // 갑 → 사
  assert.ok(sinsalOf(3, natal).includes('양인'));   // 갑 → 묘
});

test('2027년 열두 달: 임인월(입춘)부터 계축월까지, 날짜가 이어짐', () => {
  const ms = monthsOfYear(2027);
  assert.equal(ms.length, 12);
  assert.deepEqual([ms[0].stem, ms[0].branch], [8, 2]);   // 임인
  assert.deepEqual([ms[11].stem, ms[11].branch], [9, 1]); // 계축
  for (let i = 1; i < 12; i++) assert.equal(ms[i].startMs, ms[i - 1].endMs);
  const ip = new Date(ms[0].startMs + 9 * 3600e3);
  assert.deepEqual([ip.getUTCMonth() + 1, ip.getUTCDate()], [2, 4]);
});

test('신강·신약과 용신: 같은 입력이면 항상 같은 결과', () => {
  const input = { ...base, year: 1990, month: 5, day: 15, hour: 14, minute: 30 };
  const c1 = analyzeChart(calculateSaju(input).pillars, 'M');
  const c2 = analyzeChart(calculateSaju(input).pillars, 'M');
  assert.deepEqual([c1.strength.pct, c1.yong.el, c1.favor], [c2.strength.pct, c2.yong.el, c2.favor]);
  assert.equal(c1.strength.pct, 55);
  assert.equal(c1.yong.group, '식상');
  assert.equal(c1.yong.johu.season, '여름');
});

test('풀이 조립: 모든 섹션이 채워지고 등급은 세 가지 중 하나', () => {
  const input = { ...base, year: 1995, month: 12, day: 3, hour: 7, minute: 10, gender: 'F' };
  const R = composeReading(calculateSaju(input), input, 2027);
  for (const k of ['wealth', 'career', 'love', 'health']) assert.ok(['기회', '보통', '조심'].includes(R[k].grade));
  assert.ok(R.personality.lines.length >= 4);
  assert.equal(R.year.months.length, 12);
  assert.ok(R.career.move.title);
  assert.ok(R.advice.doList.length >= 1);
  const e = evaluatePeriod(3, 7, R.chart);
  assert.ok(e.factors.length >= 2);
});

// ---------- 오늘·내일 운세 ----------
import { dayPillarOf } from '../assets/js/saju/pillars.js';
import { composeDay, composeDays, kstDate } from '../assets/js/saju/compose.js';
import { fromJdn } from '../assets/js/saju/calendar.js';

test('일진: 명식 계산의 일주와 같고, 2000-01-01은 무오일', () => {
  assert.deepEqual(dayPillarOf(2000, 1, 1), { stem: 4, branch: 6 });
  for (const [y, m, d] of [[1950, 3, 9], [1988, 7, 1], [2024, 2, 4], [2026, 12, 16], [2049, 12, 31]]) {
    const r = calculateSaju({ ...base, longitude: null, year: y, month: m, day: d, hour: 12, minute: 0 });
    assert.deepEqual(dayPillarOf(y, m, d), r.pillars.day, `${y}-${m}-${d}`);
  }
});

test('오늘 운세: 한국 시간 0시에 날짜가 바뀌고, 내일은 다음 일진', () => {
  const chart = analyzeChart(calculateSaju({ ...base, year: 1990, month: 5, day: 15, hour: 14, minute: 30 }).pillars, 'M');
  // 2026-12-16 23:59 KST와 2026-12-17 00:00 KST
  assert.deepEqual(kstDate(Date.UTC(2026, 11, 16, 14, 59)), { y: 2026, m: 12, d: 16 });
  assert.deepEqual(kstDate(Date.UTC(2026, 11, 16, 15, 0)), { y: 2026, m: 12, d: 17 });
  const days = composeDays(chart, Date.UTC(2026, 11, 16, 3));
  assert.equal(days.today.label, '12월 16일 수요일');
  assert.equal(days.tomorrow.label, '12월 17일 목요일');
  assert.equal((days.tomorrow.stem - days.today.stem + 10) % 10, 1);
  assert.equal((days.tomorrow.branch - days.today.branch + 12) % 12, 1);
  assert.ok(days.tomorrow.lines[0].startsWith('내일은 '));
  // 내일 탭에 '오늘'이라는 말이 섞이지 않음
  const text = (D) => [D.lead, ...D.lines, ...Object.values(D.topics).map((t) => t.line)].join(' ');
  assert.ok(!text(days.tomorrow).includes('오늘'));
});

test('오늘 운세: 같은 날이면 같은 결과, 등급과 네 분야가 모두 채워짐', () => {
  const input = { ...base, year: 1995, month: 12, day: 3, hour: 7, minute: 10, gender: 'F' };
  const chart = analyzeChart(calculateSaju(input).pillars, 'F');
  const grades = new Set();
  for (let d = 1; d <= 60; d++) {
    const date = { y: 2027, m: 1 + Math.floor((d - 1) / 30), d: ((d - 1) % 30) + 1 };
    const a = composeDay(chart, date), b = composeDay(chart, date);
    assert.deepEqual(a, b);
    assert.ok(['기회', '보통', '조심'].includes(a.grade));
    for (const k of ['money', 'career', 'love', 'health']) {
      assert.ok(['기회', '보통', '조심'].includes(a.topics[k].grade));
      assert.ok(a.topics[k].line.endsWith('요.'));
    }
    assert.ok(a.lead && a.lines.length >= 1 && a.lines.length <= 3);
    grades.add(a.grade);
  }
  assert.ok(grades.size >= 2, '60일 동안 등급이 한 가지만 나오지 않음');
});

test('오늘 운세 문장: 날짜 말을 박지 않고, 한 카드에 "날이에요"는 총평 한 번', async () => {
  const T = await import('../assets/js/saju/texts.js');
  const rest = [...Object.values(T.DAY_DO).flat(), ...Object.values(T.DAY_TAG), ...Object.values(T.DAY_TOPIC).flatMap((o) => Object.values(o).flat())];
  for (const line of [...Object.values(T.DAY_OVERALL).flat(), ...rest]) {
    assert.ok(!/오늘|내일/.test(line), line);
    assert.ok(/요\.$/.test(line), line);
  }
  for (const line of rest) assert.ok(!/날이(에요|라)/.test(line), line);
});

test('오늘 운세: 등급과 반대 방향 신호에는 이음말이 붙음', () => {
  const chart = analyzeChart(calculateSaju({ ...base, year: 1990, month: 5, day: 15, hour: 14, minute: 30 }).pillars, 'M');
  let seen = 0;
  for (let k = 0; k < 365; k++) {
    const D = composeDay(chart, fromJdn(2461000 + k));
    const tagLines = D.lines.slice(1);
    if (D.grade === '보통') assert.ok(tagLines.every((l) => !/^(다만|그래도) /.test(l)));
    if (tagLines.some((l) => /^(다만|그래도) /.test(l))) seen++;
    assert.ok(tagLines.filter((l) => /^(다만|그래도) /.test(l)).length <= 1);
  }
  assert.ok(seen > 0);
});
