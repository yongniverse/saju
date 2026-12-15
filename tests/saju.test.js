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
