// 입력 폼 처리와 결과 출력 (디자인 없이 기본 HTML만 사용)

import { calculateSaju } from './saju/pillars.js';
import { STEMS, STEMS_HANJA, BRANCHES, BRANCHES_HANJA, ELEMENTS, ELEMENTS_HANJA, stemElement, branchElement } from './saju/ganji.js';
import { JIJANGGAN, sipsin, sipsinOfBranch, unsung, elementCount } from './saju/analysis.js';

const form = document.getElementById('saju-form');
const errorEl = document.getElementById('error');
const resultEl = document.getElementById('result');

const pad = (n) => String(n).padStart(2, '0');
const stemLabel = (s) => `${STEMS_HANJA[s]} ${STEMS[s]} (${ELEMENTS[stemElement(s)]})`;
const branchLabel = (b) => `${BRANCHES_HANJA[b]} ${BRANCHES[b]} (${ELEMENTS[branchElement(b)]})`;
const ganji = (p) => `${STEMS_HANJA[p.stem]}${BRANCHES_HANJA[p.branch]} ${STEMS[p.stem]}${BRANCHES[p.branch]}`;

function kstString(ms) {
  const d = new Date(ms + 9 * 3600e3);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

function readForm() {
  const f = new FormData(form);
  const timeUnknown = f.get('timeUnknown') === 'on';
  const [hh, mm] = (f.get('time') || '12:00').split(':').map(Number);
  const lon = f.get('longitude');
  return {
    calendar: f.get('calendar'),
    isLeapMonth: f.get('leap') === 'on',
    year: Number(f.get('year')),
    month: Number(f.get('month')),
    day: Number(f.get('day')),
    hour: timeUnknown ? null : hh,
    minute: timeUnknown ? null : mm,
    gender: f.get('gender'),
    longitude: lon === 'none' ? null : Number(lon),
    ziRule: f.get('ziRule'),
  };
}

function render(input, r) {
  const { pillars, daeun } = r;
  const dayStem = pillars.day.stem;
  const cols = [['시주', pillars.hour], ['일주', pillars.day], ['월주', pillars.month], ['연주', pillars.year]];
  const cell = (fn) => cols.map(([, p]) => `<td>${p ? fn(p) : '-'}</td>`).join('');

  const rows = [
    ['천간 십신', cell((p) => (p === pillars.day ? '일간(나)' : sipsin(dayStem, p.stem)))],
    ['천간', cell((p) => stemLabel(p.stem))],
    ['지지', cell((p) => branchLabel(p.branch))],
    ['지지 십신', cell((p) => sipsinOfBranch(dayStem, p.branch))],
    ['지장간', cell((p) => JIJANGGAN[p.branch].map((s) => STEMS[s]).join(' '))],
    ['12운성', cell((p) => unsung(dayStem, p.branch))],
  ];

  const counts = elementCount(pillars);
  const sd = r.solarDate;
  const lt = r.localTime;
  const inputDesc = input.calendar === 'lunar'
    ? `음력 ${input.year}년 ${input.isLeapMonth ? '윤' : ''}${input.month}월 ${input.day}일 → 양력 ${sd.y}-${pad(sd.m)}-${pad(sd.d)}`
    : `양력 ${sd.y}-${pad(sd.m)}-${pad(sd.d)}`;
  const offset = r.offsetMinutes;
  const timeDesc = r.timeKnown
    ? `입력 ${pad(input.hour)}:${pad(input.minute)} (당시 UTC+${Math.floor(offset / 60)}:${pad(offset % 60)})`
      + (input.longitude === null ? ' / 경도 보정 없음' : ` → 경도 보정 후 ${lt.y}-${pad(lt.m)}-${pad(lt.d)} ${pad(lt.h)}:${pad(lt.min)}`)
    : '시각 모름 (시주 제외, 대운수는 정오 기준 근사)';

  resultEl.innerHTML = `
    <h2>사주 원국</h2>
    <p>${inputDesc}<br>${timeDesc}<br>${input.gender === 'M' ? '남' : '여'}</p>
    <p><strong>${cols.map(([, p]) => (p ? ganji(p) : '-')).join(' / ')}</strong> (시 / 일 / 월 / 연)</p>
    <table border="1" cellpadding="4">
      <thead><tr><th></th>${cols.map(([n]) => `<th>${n}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([n, c]) => `<tr><th>${n}</th>${c}</tr>`).join('')}</tbody>
    </table>

    <h2>오행 분포</h2>
    <p>${ELEMENTS.map((e, i) => `${ELEMENTS_HANJA[i]} ${e} ${counts[i]}`).join(' · ')}</p>

    <h2>대운</h2>
    <p>${daeun.forward ? '순행' : '역행'} · 대운수 ${daeun.daeunSu}
      (${daeun.forward ? '다음' : '이전'} 절입까지 ${daeun.days.toFixed(1)}일 ÷ 3 = ${daeun.exactYears.toFixed(2)}년)</p>
    <table border="1" cellpadding="4">
      <thead><tr><th>나이</th>${daeun.list.map((d) => `<th>${d.age}세</th>`).join('')}</tr></thead>
      <tbody>
        <tr><th>대운</th>${daeun.list.map((d) => `<td>${ganji(d)}</td>`).join('')}</tr>
        <tr><th>천간 십신</th>${daeun.list.map((d) => `<td>${sipsin(dayStem, d.stem)}</td>`).join('')}</tr>
        <tr><th>지지 십신</th>${daeun.list.map((d) => `<td>${sipsinOfBranch(dayStem, d.branch)}</td>`).join('')}</tr>
        <tr><th>시작 연도</th>${daeun.list.map((d) => `<td>${d.startYear}</td>`).join('')}</tr>
      </tbody>
    </table>

    <h2>절입 정보</h2>
    <p>이전 절: ${r.terms.prev.name} ${kstString(r.terms.prev.ms)} (KST)<br>
       다음 절: ${r.terms.next.name} ${kstString(r.terms.next.ms)} (KST)</p>
    <p><a href="${location.href}">이 결과 링크</a></p>
  `;
}

function calculate() {
  errorEl.hidden = true;
  const input = readForm();
  try {
    const r = calculateSaju(input);
    render(input, r);
  } catch (e) {
    resultEl.innerHTML = '';
    errorEl.textContent = e.message;
    errorEl.hidden = false;
  }
}

// 결과 공유: 입력값을 URL 해시에 저장 (서버로 전송되지 않음)
function saveToHash() {
  const params = new URLSearchParams();
  for (const [k, v] of new FormData(form)) params.set(k, v);
  history.replaceState(null, '', `#${params}`);
}

function loadFromHash() {
  if (location.hash.length < 2) return false;
  const params = new URLSearchParams(location.hash.slice(1));
  for (const el of form.elements) {
    if (!el.name || !params.has(el.name) && el.type !== 'checkbox') continue;
    if (el.type === 'radio') el.checked = el.value === params.get(el.name);
    else if (el.type === 'checkbox') el.checked = params.get(el.name) === 'on';
    else el.value = params.get(el.name);
  }
  return params.has('year');
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  saveToHash();
  calculate();
});

if (loadFromHash()) calculate();
