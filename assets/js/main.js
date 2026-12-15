// 입력 처리와 결과 출력. 디자인 규칙은 DESIGN.md를 따릅니다.

import { calculateSaju, yearPillarAt } from './saju/pillars.js';
import { STEMS, STEMS_HANJA, BRANCHES, BRANCHES_HANJA, ELEMENTS, ELEMENTS_HANJA, stemElement, branchElement } from './saju/ganji.js';
import { JIJANGGAN, sipsin, sipsinOfBranch, unsung, elementCount, sipsinCount, YINYANG } from './saju/analysis.js';

const form = document.getElementById('saju-form');
const errorEl = document.getElementById('error');
const resultEl = document.getElementById('result');
const leapWrap = document.getElementById('leap-wrap');
const savedNote = document.getElementById('saved-note');
const STORAGE_KEY = 'saju.savedInput';

const pad = (n) => String(n).padStart(2, '0');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ganjiKo = (p) => `${STEMS[p.stem]}${BRANCHES[p.branch]}`;
const ganjiHanja = (p) => `${STEMS_HANJA[p.stem]}${BRANCHES_HANJA[p.branch]}`;
const EL_VAR = ['--wood', '--fire', '--earth', '--metal', '--water'];
// 글자마다 자개 빛이 다르게 걸리도록 그라데이션 위치를 어긋나게 둠
const NACRE_POS = [6, 58, 34, 88, 72, 20, 48, 96];
const SIPSIN_ORDER = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];

// 받침 유무에 따라 '이에요/예요'
function ieyo(word) {
  const ch = word.replace(/\([^)]*\)$/, '').slice(-1).charCodeAt(0) - 0xac00;
  return word + (ch >= 0 && ch < 11172 && ch % 28 !== 0 ? '이에요' : '예요');
}

function kst(ms) {
  const d = new Date(ms + 9 * 3600e3);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

// ---------- 입력 ----------
function readForm() {
  const f = new FormData(form);
  const timeUnknown = f.get('timeUnknown') === 'on';
  const [hh, mm] = (f.get('time') || '12:00').split(':').map(Number);
  const lon = f.get('longitude');
  const lonSelect = form.elements.longitude;
  return {
    calendar: f.get('calendar'),
    isLeapMonth: f.get('calendar') === 'lunar' && f.get('leap') === 'on',
    year: Number(f.get('year')),
    month: Number(f.get('month')),
    day: Number(f.get('day')),
    hour: timeUnknown ? null : hh,
    minute: timeUnknown ? null : mm,
    gender: f.get('gender'),
    longitude: lon === 'none' ? null : Number(lon),
    city: lonSelect.options[lonSelect.selectedIndex].text,
    ziRule: f.get('ziRule'),
  };
}

function formToParams() {
  const params = new URLSearchParams();
  for (const [k, v] of new FormData(form)) params.set(k, v);
  return params;
}

function paramsToForm(params) {
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.type === 'radio') { if (params.has(el.name)) el.checked = el.value === params.get(el.name); }
    else if (el.type === 'checkbox') el.checked = params.get(el.name) === 'on';
    else if (params.has(el.name)) el.value = params.get(el.name);
  }
  syncForm();
}

function syncForm() {
  leapWrap.hidden = form.elements.calendar.value !== 'lunar';
  form.elements.time.disabled = form.elements.timeUnknown.checked;
}

function validate(input) {
  if (!input.year || !input.month || !input.day) return '생년월일을 모두 입력해 주세요.';
  if (input.month < 1 || input.month > 12) return '월은 1에서 12 사이로 입력해 주세요.';
  if (input.hour !== null && Number.isNaN(input.hour)) return '태어난 시각을 입력하거나 "모름"을 골라 주세요.';
  return null;
}

// ---------- 안내 문구(※) ----------
function buildNotes(input, r) {
  const notes = [];
  const monthName = `${BRANCHES[r.pillars.month.branch]}월(${BRANCHES_HANJA[r.pillars.month.branch]}月)`;
  if (!r.timeKnown) {
    notes.push('태어난 시각을 몰라 시주 없이 세 기둥으로 계산했어요.');
    const u = r.unknownTime;
    if (u.yearMonthVaries) {
      const t = Math.abs(r.terms.prev.ms - r.utcMs) < Math.abs(r.terms.next.ms - r.utcMs) ? r.terms.prev : r.terms.next;
      notes.push(`이날은 ${t.name} 절입일(${kst(t.ms)})이라 태어난 시각에 따라 기둥이 달라져요. 0시 출생이면 ${ganjiKo(u.early.year)}년 ${ganjiKo(u.early.month)}월, 23시 59분 출생이면 ${ganjiKo(u.late.year)}년 ${ganjiKo(u.late.month)}월이에요. 아래 결과는 정오 기준이에요.`);
    }
    if (u.daeunSuRange[0] !== u.daeunSuRange[1]) notes.push(`대운수는 태어난 시각에 따라 ${u.daeunSuRange[0]}~${u.daeunSuRange[1]} 사이예요.`);
    if (u.directionVaries) notes.push('연주가 바뀌면 대운 방향(순행/역행)도 바뀌어요.');
  } else {
    const off = r.offsetMinutes;
    if (off === 570 || off === 600) notes.push(`서머타임 기간(당시 UTC+${Math.floor(off / 60)}:${pad(off % 60)})이라 시계 시각에서 1시간을 빼고 계산했어요.`);
    else if (off === 510) notes.push('당시 한국 표준시(UTC+8:30)를 적용했어요.');
    if (input.longitude === null) {
      notes.push('경도 보정 없이 입력한 시각 그대로 시주를 정했어요.');
    } else {
      const lt = r.localTime;
      notes.push(`${input.city} 경도(${input.longitude}°)로 태양 기준 시각을 구해 시주를 정했어요. 입력 시각 ${pad(input.hour)}:${pad(input.minute)}, 보정 시각 ${pad(lt.h)}:${pad(lt.min)}.`);
    }
    const day = 36 * 3600e3;
    if (r.utcMs - r.terms.prev.ms < day) notes.push(`${r.terms.prev.name} 절입(${kst(r.terms.prev.ms)}) 뒤에 태어나 ${monthName}로 계산했어요.`);
    if (r.terms.next.ms - r.utcMs < day) notes.push(`${r.terms.next.name} 절입(${kst(r.terms.next.ms)}) 전에 태어나 아직 ${ieyo(monthName)}.`);
    if (r.localTime.h === 23) {
      notes.push(input.ziRule === 'jeong'
        ? '23시 이후 출생이라 다음 날 일주로 계산했어요(정자시). 자정에 날짜를 바꾸려면 "계산 기준 바꾸기"에서 야자시를 고르세요.'
        : '야자시 기준이라 일주는 그날 그대로 두고, 시주는 다음 날 일간으로 정했어요.');
    }
  }
  return notes;
}

// ---------- 결과 ----------
function render(input, r) {
  const { pillars, daeun } = r;
  const dayStem = pillars.day.stem;
  const cols = [['時', '시주', pillars.hour, 'hour'], ['日', '일주', pillars.day, 'day'], ['月', '월주', pillars.month, 'month'], ['年', '연주', pillars.year, 'year']];
  const sd = r.solarDate, ld = r.lunarDate;
  const g = input.gender === 'M' ? '남' : '여';
  const timeText = r.timeKnown ? `${pad(input.hour)}:${pad(input.minute)}` : '시각 모름';
  const dateLine = `양력 ${sd.y}년 ${sd.m}월 ${sd.d}일` + (ld ? `, 음력 ${ld.y}년 ${ld.isLeap ? '윤' : ''}${ld.m}월 ${ld.d}일` : '');

  const boardLabel = cols.map(([, n, p]) => `${n} ${p ? ganjiKo(p) : '모름'}`).join(', ');
  const board = `
    <div class="board is-new" role="img" aria-label="명식: ${boardLabel}">
      <span class="corner c-tl"></span><span class="corner c-tr"></span><span class="corner c-bl"></span><span class="corner c-br"></span>
      ${cols.map(([h, n, p, key], i) => `
        <div class="pillar${key === 'day' ? ' is-day' : ''}">
          <span class="pillar-name">${h}<small>${n}</small></span>
          ${p ? `<span class="glyph" style="--pos: ${NACRE_POS[i * 2]}%">${STEMS_HANJA[p.stem]}</span><span class="glyph" style="--pos: ${NACRE_POS[i * 2 + 1]}%">${BRANCHES_HANJA[p.branch]}</span><span class="reading">${ganjiKo(p)}</span>`
              : `<span class="glyph is-empty">·</span><span class="glyph is-empty">·</span><span class="reading">모름</span>`}
        </div>`).join('')}
    </div>`;

  const cell = (fn) => cols.map(([, , p]) => `<td>${p ? fn(p) : '<span class="dim">모름</span>'}</td>`).join('');
  const table = `
    <div class="ruled-wrap"><table class="ruled">
      <thead><tr><th scope="col"><span class="sr-only">항목</span></th>${cols.map(([h, n]) => `<th scope="col">${n}</th>`).join('')}</tr></thead>
      <tbody>
        <tr><th scope="row">천간 십성</th>${cell((p) => (p === pillars.day ? '일간' : sipsin(dayStem, p.stem)))}</tr>
        <tr><th scope="row">천간</th>${cell((p) => `<span class="hanja">${STEMS_HANJA[p.stem]}</span><span class="sub">${STEMS[p.stem]} ${ELEMENTS[stemElement(p.stem)]}</span>`)}</tr>
        <tr><th scope="row">지지</th>${cell((p) => `<span class="hanja">${BRANCHES_HANJA[p.branch]}</span><span class="sub">${BRANCHES[p.branch]} ${ELEMENTS[branchElement(p.branch)]}</span>`)}</tr>
        <tr><th scope="row">지지 십성</th>${cell((p) => sipsinOfBranch(dayStem, p.branch))}</tr>
        <tr><th scope="row">지장간</th>${cell((p) => JIJANGGAN[p.branch].map((s) => STEMS[s]).join(' '))}</tr>
        <tr><th scope="row">12운성</th>${cell((p) => unsung(dayStem, p.branch))}</tr>
      </tbody>
    </table></div>`;

  const counts = elementCount(pillars);
  const total = counts.reduce((a, b) => a + b, 0);
  const elements = `
    <ul class="elements">
      ${ELEMENTS.map((e, i) => `
        <li>
          <span class="el-name">${ELEMENTS_HANJA[i]}<small>${e}</small></span>
          <span class="el-track" aria-hidden="true"><span class="el-bar" style="--c: var(${EL_VAR[i]}); width: ${(counts[i] / 8) * 100}%"></span></span>
          <span class="el-count">${counts[i]}</span>
        </li>`).join('')}
    </ul>`;
  const missing = ELEMENTS.filter((_, i) => counts[i] === 0);

  const sc = sipsinCount(pillars);
  const tenGods = `
    <dl class="gods-grid">
      ${SIPSIN_ORDER.map((n) => `<div class="${sc[n] ? '' : 'zero'}"><dt>${n}</dt><dd>${sc[n] || 0}</dd></div>`).join('')}
    </dl>`;

  const now = Date.now();
  const thisYear = new Date(now + 9 * 3600e3).getUTCFullYear();
  const age = thisYear - sd.y;
  const daeunItems = daeun.list.map((d) => {
    const isNow = age >= d.age && age < d.age + 10;
    return `
      <li class="${isNow ? 'is-now' : ''}">
        <span class="age">${d.age}세</span>
        <span class="stack"><span>${STEMS_HANJA[d.stem]}</span><span>${BRANCHES_HANJA[d.branch]}</span></span>
        <span class="ko">${ganjiKo(d)}</span>
        <span class="gods">${sipsin(dayStem, d.stem)}<br>${sipsinOfBranch(dayStem, d.branch)}</span>
        <span class="yr">${d.startYear}년</span>
        ${isNow ? '<span class="now">지금</span>' : ''}
      </li>`;
  }).join('');
  const daeunLede = r.timeKnown
    ? `${daeun.forward ? '순행' : '역행'}, 대운수 ${daeun.daeunSu}. ${daeun.forward ? '다음' : '이전'} 절입까지 ${daeun.days.toFixed(1)}일을 3으로 나눈 값(${daeun.exactYears.toFixed(2)}년)을 반올림했어요. 시작 연도는 출생 연도에 나이를 더한 값이에요.`
    : `${daeun.forward ? '순행' : '역행'}, 대운수 ${r.unknownTime.daeunSuRange.join('~')}(시각 모름). 아래 나이는 정오 출생 기준이에요.`;

  const sy = yearPillarAt(now);
  const seun = `
    <p class="seun"><span class="hanja">${STEMS_HANJA[sy.stem]}${BRANCHES_HANJA[sy.branch]}</span>${sy.year}년은 ${ieyo(ganjiKo(sy) + '년')}. 일간 기준으로 천간은 ${sipsin(dayStem, sy.stem)}, 지지는 ${ieyo(sipsinOfBranch(dayStem, sy.branch))}.</p>`;

  const notes = buildNotes(input, r).map((n) => `<p>※ ${esc(n)}</p>`).join('');
  const dm = pillars.day.stem;

  resultEl.innerHTML = `
    <article class="result">
      <header class="result-head">
        <h2>명식</h2>
        <p>${dateLine}, ${timeText}, ${g}</p>
      </header>
      <div class="notes">${notes}</div>
      ${board}
      <p class="daymaster">일간은 <strong>${STEMS[dm]}${ELEMENTS[stemElement(dm)]}(${STEMS_HANJA[dm]}${ELEMENTS_HANJA[stemElement(dm)]})</strong>, ${YINYANG(dm)}의 ${ieyo(ELEMENTS[stemElement(dm)])}. 아래 십성과 12운성은 모두 일간을 기준으로 셉니다.</p>

      <section aria-labelledby="h-wonguk"><h3 id="h-wonguk">원국</h3>${table}</section>

      <section aria-labelledby="h-el">
        <h3 id="h-el">오행</h3>
        <p class="section-lede">천간과 지지 ${total}글자를 오행별로 셌어요.${missing.length ? ` ${missing.join(', ')} 기운은 한 글자도 없어요.` : ''}</p>
        ${elements}
      </section>

      <section aria-labelledby="h-sip">
        <h3 id="h-sip">십성</h3>
        <p class="section-lede">일간을 뺀 천간과 지지 정기로 셌어요.</p>
        ${tenGods}
      </section>

      <section aria-labelledby="h-daeun">
        <h3 id="h-daeun">대운</h3>
        <p class="section-lede">${daeunLede}</p>
        <div class="daeun-scroll"><ol class="daeun">${daeunItems}</ol></div>
      </section>

      <section aria-labelledby="h-seun"><h3 id="h-seun">올해 세운</h3>${seun}</section>

      <section class="export" aria-labelledby="h-export">
        <h3 id="h-export">보관과 공유</h3>
        <div class="export-actions">
          <button type="button" class="btn" data-action="share">링크 만들기</button>
          <button type="button" class="btn" data-action="copy-text">결과를 글로 복사</button>
          <button type="button" class="btn" data-action="print">인쇄 또는 PDF</button>
          <button type="button" class="btn" data-action="save">이 기기에 저장</button>
        </div>
        <div class="share" id="share" hidden>
          <p>이 링크에는 생년월일시와 성별이 그대로 들어가요. 링크를 받은 사람은 그 정보를 볼 수 있어요.</p>
          <div class="share-row">
            <input class="share-url" id="share-url" type="text" readonly aria-label="결과 링크">
            <button type="button" class="btn btn-primary" data-action="copy-link">링크 복사</button>
          </div>
        </div>
        <p class="status" id="status" role="status"></p>
      </section>
    </article>`;

  resultEl.dataset.text = plainText(input, r, dateLine, timeText, g, counts, sy);
}

function plainText(input, r, dateLine, timeText, g, counts, sy) {
  const p = r.pillars;
  const line = (n, x) => `${n} ${x ? `${ganjiHanja(x)}(${ganjiKo(x)})` : '모름'}`;
  return [
    `사주 명식: ${dateLine}, ${timeText}, ${g}`,
    [line('시주', p.hour), line('일주', p.day), line('월주', p.month), line('연주', p.year)].join(' / '),
    `오행: ${ELEMENTS.map((e, i) => `${e} ${counts[i]}`).join(', ')}`,
    `대운(${r.daeun.forward ? '순행' : '역행'}): ${r.daeun.list.map((d) => `${d.age}세 ${ganjiKo(d)}`).join(', ')}`,
    `${sy.year}년 세운: ${ganjiKo(sy)}`,
    location.origin + location.pathname,
  ].join('\n');
}

function calculate() {
  errorEl.hidden = true;
  const input = readForm();
  const problem = validate(input);
  if (problem) return showError(problem);
  try {
    render(input, calculateSaju(input));
    resultEl.querySelector('.result').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  } catch (e) {
    showError(e.message);
  }
}

function showError(message) {
  resultEl.innerHTML = '';
  errorEl.textContent = message;
  errorEl.hidden = false;
}

// ---------- 보관과 공유 ----------
function setStatus(text) {
  const el = document.getElementById('status');
  if (el) el.textContent = text;
}

async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    setStatus(done);
  } catch {
    setStatus('복사하지 못했어요. 직접 선택해서 복사해 주세요.');
  }
}

resultEl.addEventListener('click', (e) => {
  const action = e.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  if (action === 'share') {
    const box = document.getElementById('share');
    const url = `${location.origin}${location.pathname}#${formToParams()}`;
    document.getElementById('share-url').value = url;
    box.hidden = false;
    setStatus('');
  } else if (action === 'copy-link') {
    copy(document.getElementById('share-url').value, '링크를 복사했어요.');
  } else if (action === 'copy-text') {
    copy(resultEl.dataset.text, '결과를 글로 복사했어요.');
  } else if (action === 'print') {
    window.print();
  } else if (action === 'save') {
    try {
      localStorage.setItem(STORAGE_KEY, formToParams().toString());
      setStatus('이 기기에 입력을 저장했어요. 다음에 열면 자동으로 채워져요. 공용 기기라면 위쪽 "저장 지우기"로 지워 주세요.');
      savedNote.hidden = false;
    } catch {
      setStatus('이 브라우저에서는 저장할 수 없어요.');
    }
  }
});

savedNote.addEventListener('click', (e) => {
  if (e.target.closest('[data-action="forget"]')) {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* 저장소를 쓸 수 없는 환경 */ }
    savedNote.hidden = true;
    setStatus('저장한 입력을 지웠어요.');
  }
});

form.addEventListener('change', syncForm);
form.addEventListener('submit', (e) => {
  e.preventDefault();
  calculate();
});

// 첫 화면: 공유 링크가 있으면 그 값으로 계산, 없으면 저장한 입력만 채움
if (location.hash.length > 1) {
  paramsToForm(new URLSearchParams(location.hash.slice(1)));
  history.replaceState(null, '', location.pathname);
  calculate();
} else {
  let saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch { /* 저장소를 쓸 수 없는 환경 */ }
  if (saved) {
    paramsToForm(new URLSearchParams(saved));
    savedNote.hidden = false;
  }
}
syncForm();
