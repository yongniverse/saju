// 입력 처리와 결과 출력. 디자인 규칙은 DESIGN.md를 따릅니다.

import { calculateSaju, yearPillarAt, ipchunOf } from './saju/pillars.js';
import { lunarToSolar, isValidSolar, leapMonthOf } from './saju/calendar.js';
import { STEMS, STEMS_HANJA, BRANCHES, BRANCHES_HANJA, ELEMENTS, ELEMENTS_HANJA, stemElement, branchElement } from './saju/ganji.js';
import { JIJANGGAN, sipsin, sipsinOfBranch, unsung, elementCount, sipsinCount, YINYANG } from './saju/analysis.js';
import { composeReading } from './saju/compose.js';
import { GRADE_LABEL, HEALTH_GRADE_LABEL, EL_NAME } from './saju/texts.js';

const form = document.getElementById('saju-form');
const errorEl = document.getElementById('error');
const resultEl = document.getElementById('result');
const loading = document.getElementById('loading');
loading?.addEventListener('cancel', (event) => event.preventDefault());
// 예전 버전이 이 기기에 남긴 입력 저장값. 저장 기능을 없앴으므로 찾으면 지운다
const OLD_STORAGE_KEYS = ['saju.savedInput', 'saju.profiles'];
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOTIF_FILES = ['crane.webp', 'turtle.webp', 'pine.webp', 'peony.webp', 'clouds.webp', 'pouch.webp'];

function scatterMotifs() {
  const layer = document.querySelector('.motif-layer');
  if (!layer) return;

  const base = layer.dataset.motifBase;
  const remaining = [...MOTIF_FILES];
  while (remaining.length) {
    const [file] = remaining.splice(Math.floor(Math.random() * remaining.length), 1);
    const motif = document.createElement('img');
    motif.src = `${base}${file}`;
    motif.alt = '';
    motif.decoding = 'async';
    motif.style.setProperty('--motif-x', `${Math.random() * 6 - 3}vw`);
    motif.style.setProperty('--motif-y', `${Math.random() * 6 - 3}dvh`);
    motif.style.setProperty('--motif-scale', 0.75 + Math.random() * 0.25);
    motif.style.setProperty('--motif-opacity', 0.09 + Math.random() * 0.05);
    motif.style.setProperty('--motif-rotation', `${Math.random() * 30 - 15}deg`);
    layer.append(motif);
  }
}

scatterMotifs();

const pad = (n) => String(n).padStart(2, '0');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ganjiKo = (p) => `${STEMS[p.stem]}${BRANCHES[p.branch]}`;
const ganjiHanja = (p) => `${STEMS_HANJA[p.stem]}${BRANCHES_HANJA[p.branch]}`;
// 자개 조각처럼 글자마다 다른 빛이 걸리도록 그라데이션 위치를 어긋나게 둠
const NACRE_POS = [6, 58, 34, 88, 72, 20, 48, 96];
// 이 사이트가 보는 해. 입춘부터 그해 세운이 시작됨
const TARGET_YEAR = 2027;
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
const dateEl = form?.elements.date;
const timeEl = form?.elements.time;
const dateMsg = document.getElementById('date-msg');
const calMsg = document.getElementById('cal-msg');
const timeMsg = document.getElementById('time-msg');
const SIJIN_NAMES = ['자시', '축시', '인시', '묘시', '진시', '사시', '오시', '미시', '신시', '유시', '술시', '해시'];

// 숫자만 받아 1990.05.15 / 14:30 형태로 서식
function formatDate(v) {
  const d = v.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 4) return d;
  if (d.length <= 6) return `${d.slice(0, 4)}.${d.slice(4)}`;
  return `${d.slice(0, 4)}.${d.slice(4, 6)}.${d.slice(6)}`;
}
function formatTime(v) {
  const d = v.replace(/\D/g, '').slice(0, 4);
  return d.length <= 2 ? d : `${d.slice(0, 2)}:${d.slice(2)}`;
}

// 붙여 넣거나 자동완성으로 들어온 여러 형식을 1990.05.15로 바꿈. 두 자리 연도는 추정하고 알려 줌
let yearGuessNote = '';
function normalizeDateText(raw) {
  yearGuessNote = '';
  const t = raw.trim();
  const m = /^(\d{2}|\d{4})\s*(?:[.\-/년]\s*)(\d{1,2})\s*(?:[.\-/월]\s*)(\d{1,2})\s*일?\.?$/.exec(t);
  if (!m) return formatDate(t);
  let y = +m[1];
  if (m[1].length === 2) {
    const nowYY = new Date().getFullYear() % 100;
    y += y > nowYY ? 1900 : 2000;
    yearGuessNote = `${m[1]}년을 ${y}년으로 읽었어요. 다르면 네 자리로 고쳐 주세요.`;
  }
  return `${y}.${String(+m[2]).padStart(2, '0')}.${String(+m[3]).padStart(2, '0')}`;
}
// 오후 2시 30분, 2:30 PM, 14시 30분, 14시 같은 표현을 14:30으로
function normalizeTimeText(raw) {
  const t = raw.trim().toLowerCase();
  const m = /^(오전|오후|am|pm)?\s*(\d{1,2})\s*(?:[:시]\s*(\d{1,2})?\s*분?)?\s*(am|pm)?$/.exec(t);
  if (!m || (!m[1] && !m[4] && !/[:시]/.test(t))) return formatTime(t);
  let h = +m[2];
  const mi = m[3] ? +m[3] : 0;
  const pm = m[1] === '오후' || m[1] === 'pm' || m[4] === 'pm';
  const am = m[1] === '오전' || m[1] === 'am' || m[4] === 'am';
  if (pm && h < 12) h += 12;
  if (am && h === 12) h = 0;
  if (h > 23 || mi > 59) return formatTime(t);
  return `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
}

function bindMask(el, fmt, normalize, onChange) {
  el.addEventListener('input', (e) => {
    const pasted = !e.inputType || /insertFromPaste|insertReplacementText|insertFromDrop/.test(e.inputType);
    if (el === dateEl && !pasted) yearGuessNote = '';
    const atEnd = el.selectionStart === el.value.length;
    el.value = pasted ? normalize(el.value) : fmt(el.value);
    if (atEnd) el.setSelectionRange(el.value.length, el.value.length);
    setMsg(el, el === dateEl ? dateMsg : timeMsg, '');
    onChange(e.inputType && e.inputType.startsWith('insert'));
  });
  el.addEventListener('blur', () => {
    if (/[^\d.:]/.test(el.value)) { el.value = normalize(el.value); onChange(false); }
  });
}

// 생년월일이 실제 날짜인지 확인. 문제가 있으면 칸 아래에 고치는 법을 쓰고 null
function checkDate() {
  const d = parseDate(dateEl.value);
  const cal = form.elements.calendar.value;
  updateCalendarHint(d);
  if (!d) { if (!dateMsg.classList.contains('is-error')) setInfo(dateMsg, yearGuessNote); return null; }
  if (d.year < 1900 || d.year > 2100) return null;
  try {
    let solar;
    if (cal === 'solar') {
      if (!isValidSolar(d.year, d.month, d.day)) { setMsg(dateEl, dateMsg, '달력에 없는 날짜예요. 월과 일을 확인해 주세요.'); return null; }
      solar = { y: d.year, m: d.month, d: d.day };
    } else {
      solar = lunarToSolar(d.year, d.month, d.day, cal === 'lunar-leap');
    }
    setInfo(dateMsg, yearGuessNote);
    dateEl.removeAttribute('aria-invalid');
    return solar;
  } catch (err) {
    setMsg(dateEl, dateMsg, err.message);
    return null;
  }
}

// 달력 아래: 음력이면 그해 윤달 안내. 윤달이 없는 해에는 '음력 윤달'을 고를 수 없게
function updateCalendarHint(d) {
  const leapInput = form.querySelector('input[name="calendar"][value="lunar-leap"]');
  const cal = form.elements.calendar.value;
  const y = d ? d.year : (/^\d{4}/.test(dateEl.value) ? +dateEl.value.slice(0, 4) : null);
  const leap = y ? leapMonthOf(y) : null;
  leapInput.disabled = leap === 0 && cal !== 'lunar-leap';
  leapInput.closest('label').classList.toggle('is-disabled', leap === 0);
  if (cal === 'solar' || y === null) { setInfo(calMsg, ''); return; }
  if (leap === null) setInfo(calMsg, '음력은 1900~2049년만 계산할 수 있어요.');
  else if (leap === 0) setInfo(calMsg, `${y}년 음력에는 윤달이 없어요.${cal === 'lunar-leap' ? ' "음력"을 골라 주세요.' : ''}`);
  else setInfo(calMsg, `${y}년 음력은 ${leap}월에 윤달이 있어요.`);
}

function setInfo(msgEl, text) {
  msgEl.textContent = text;
  msgEl.classList.remove('is-error');
}


function setMsg(el, msgEl, text) {
  msgEl.textContent = text;
  msgEl.classList.toggle('is-error', !!text);
  if (text) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
}

function parseDate(v) {
  const m = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(v);
  return m ? { year: +m[1], month: +m[2], day: +m[3] } : null;
}
function parseTime(v) {
  const m = /^(\d{2}):(\d{2})$/.exec(v);
  if (!m) return null;
  const h = +m[1], mi = +m[2];
  return h <= 23 && mi <= 59 ? { hour: h, minute: mi } : null;
}

function readInput(f) {
  const cal = f.get('calendar');
  const mode = f.get('timeMode');
  const date = parseDate(f.get('date'));
  const time = mode === 'exact' ? parseTime(f.get('time')) : null;
  if (!date || (mode === 'exact' && !time)) throw new Error('생년월일과 태어난 시를 다시 확인해 주세요.');
  const lon = f.get('longitude');
  return {
    calendar: cal === 'solar' ? 'solar' : 'lunar',
    isLeapMonth: cal === 'lunar-leap',
    year: date.year, month: date.month, day: date.day,
    timeMode: mode,
    hour: time ? time.hour : null,
    minute: time ? time.minute : null,
    sijin: mode === 'sijin' ? Number(f.get('sijin')) : null,
    gender: f.get('gender'),
    longitude: lon === 'none' ? null : Number(lon),
    city: f.get('city'),
    ziRule: f.get('ziRule') === 'ya' ? 'ya' : 'jeong', // 화면에서는 정자시로 고정. 예전 링크의 야자시는 그대로 존중
  };
}

// 입력 칸 바로 아래에 알려주고, 문제가 있으면 false
function validate() {
  let ok = true;
  const d = parseDate(dateEl.value);
  if (!dateEl.value) { setMsg(dateEl, dateMsg, '생년월일을 숫자 8자리로 넣어 주세요. 예: 19900515'); ok = false; }
  else if (!d) { setMsg(dateEl, dateMsg, '연도 4자리, 월 2자리, 일 2자리로 넣어 주세요. 예: 1990.05.15'); ok = false; }
  else if (d.month < 1 || d.month > 12) { setMsg(dateEl, dateMsg, '월은 01에서 12 사이로 넣어 주세요.'); ok = false; }
  else if (d.day < 1 || d.day > 31) { setMsg(dateEl, dateMsg, '일은 01에서 31 사이로 넣어 주세요.'); ok = false; }
  else if (!checkDate()) ok = false;
  if (form.elements.timeMode.value === 'exact' && !parseTime(timeEl.value)) {
    setMsg(timeEl, timeMsg, '시각을 24시간 4자리로 넣어 주세요. 예: 오후 2시 30분은 1430');
    ok = false;
  }
  if (!ok) form.querySelector('[aria-invalid="true"]')?.focus();
  return ok;
}

function formToParams() {
  const params = new URLSearchParams(new FormData(form));
  params.set('city', form.elements.longitude.selectedOptions[0].text);
  return params;
}

function paramsToForm(params) {
  // 예전 시진 링크를 고칠 때는 그 시진의 가운데 시각을 넣어 둔다
  if (params.get('timeMode') === 'sijin' && params.has('sijin')) {
    params = new URLSearchParams(params);
    params.set('timeMode', 'exact');
    params.set('time', `${String((Number(params.get('sijin')) * 2) % 24).padStart(2, '0')}:30`);
  }
  for (const el of form.elements) {
    if (!el.name || !params.has(el.name)) continue;
    if (el.type === 'radio') el.checked = el.value === params.get(el.name);
    else el.value = params.get(el.name);
  }
  syncForm();
}

function syncForm() {
  const mode = form.elements.timeMode.value;
  form.querySelectorAll('.sub[data-mode]').forEach((el) => { el.hidden = el.dataset.mode !== mode; });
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
  } else if (r.bySijin) {
    notes.push(`${SIJIN_NAMES[input.sijin]}를 골라 시주를 ${SIJIN_NAMES[input.sijin]}로 정했어요. 대운수는 그 시진의 가운데 시각으로 계산했어요.`);
    const day = 36 * 3600e3;
    if (r.utcMs - r.terms.prev.ms < day || r.terms.next.ms - r.utcMs < day) notes.push('절입일 무렵이라 정확한 시각에 따라 월주가 달라질 수 있어요. 시각을 알면 "시각 입력"으로 다시 계산해 보세요.');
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
        ? '23시 이후 출생이라 다음 날 일주로 계산했어요(정자시 기준). 학파에 따라 자정까지는 그날로 보기도 해요(야자시).'
        : '야자시 기준이라 일주는 그날 그대로 두고, 시주는 다음 날 일간으로 정했어요.');
    }
  }
  return notes;
}

// ---------- 풀이 ----------
const gradeChip = (grade, label = GRADE_LABEL[grade]) => `<span class="grade grade-${grade === '기회' ? 'good' : grade === '조심' ? 'care' : 'even'}">${label}</span>`;
const paras = (lines) => lines.map((l) => `<p>${esc(l)}</p>`).join('');
const why = (items) => `<details class="why"><summary>이렇게 계산했어요</summary><ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></details>`;
const monthLine = (label, months) => (months.length ? `<p class="pick"><span>${label}</span>${esc(months.join(', '))}</p>` : '');

function renderReading(R) {
  const y = R.year;
  const monthRows = y.months.map((m) => `
    <li class="month">
      <span class="m-when"><strong>${esc(m.label)}</strong><small>${esc(m.range)}</small></span>
      <span class="m-name">${esc(m.name)}</span>
      ${gradeChip(m.eval.grade)}
      <span class="m-kw">${esc(m.keywords.join(', '))}</span>
    </li>`).join('');
  const topicBlock = (title, grade, yearLines, months, pickLabel, label) => `
    <div class="year-block">
      <div class="sec-head"><h3>${title}</h3>${gradeChip(grade, label)}</div>
      ${paras(yearLines)}
      ${monthLine(pickLabel, months)}
    </div>`;
  return `
    <section class="reading" aria-labelledby="h-me">
      <h2 id="h-me">타고난 성향</h2>
      <p class="lead">${esc(R.personality.lead)}</p>
      ${paras(R.personality.lines)}
      ${why(R.personality.basis)}
    </section>

    <section class="reading" aria-labelledby="h-year">
      <div class="sec-head"><h2 id="h-year">${esc(y.title)} 흐름</h2>${gradeChip(y.grade)}</div>
      ${paras(y.lines)}
      <ol class="months">${monthRows}</ol>
      <p class="section-lede">사주에서 한 해는 1월 1일이 아니라 입춘(${esc(y.months[0].range.split('~')[0])})부터 시작하고, 달도 절기에 맞춰 바뀌어요.</p>
      ${why(y.basis)}
    </section>

    <section class="reading" aria-labelledby="h-money">
      <h2 id="h-money">재물</h2>
      ${paras(R.wealth.lines)}
      ${topicBlock('2027년 재물운', R.wealth.grade, R.wealth.yearLines, R.wealth.months, '돈 흐름이 좋은 달')}
      ${why(R.wealth.basis)}
    </section>

    <section class="reading" aria-labelledby="h-job">
      <h2 id="h-job">직업과 이직</h2>
      <p class="lead">${esc(R.career.type.title)}</p>
      ${paras(R.career.lines)}
      ${topicBlock('2027년 직업운', R.career.grade, R.career.yearLines, R.career.months, '일이 잘 풀리는 달')}
      <div class="verdict">
        <h3>2027년에 이직해도 될까요?</h3>
        <p class="lead">${esc(R.career.move.title)}</p>
        <p>${esc(R.career.move.text)}</p>
      </div>
      ${why(R.career.basis)}
    </section>

    <section class="reading" aria-labelledby="h-love">
      <h2 id="h-love">연애와 결혼</h2>
      ${paras(R.love.lines)}
      ${topicBlock('2027년 연애운', R.love.grade, R.love.yearLines, R.love.months, '인연이 가까워지는 달')}
      ${why(R.love.basis)}
    </section>

    <section class="reading" aria-labelledby="h-health">
      <h2 id="h-health">건강 관리</h2>
      ${paras(R.health.lines)}
      ${topicBlock('2027년 건강', R.health.grade, R.health.yearLines, [], '', HEALTH_GRADE_LABEL[R.health.grade])}
      <p class="section-lede">${esc(R.health.note)}</p>
      ${why(R.health.basis)}
    </section>

    <section class="reading" aria-labelledby="h-do">
      <h2 id="h-do">해볼 일과 피할 일</h2>
      <h3>기운을 채우는 일</h3>
      <ul class="do-list">
        ${R.advice.doList.map((d) => `
          <li>
            <strong>${EL_NAME[d.el]} 기운</strong>
            <dl>
              <div><dt>색</dt><dd>${esc(d.color)}</dd></div>
              <div><dt>방향</dt><dd>${esc(d.direction)}</dd></div>
              <div><dt>장소</dt><dd>${esc(d.place)}</dd></div>
              <div><dt>할 일</dt><dd>${esc(d.act)}</dd></div>
            </dl>
          </li>`).join('')}
      </ul>
      ${R.advice.reduce.length ? `<h3>줄일 일</h3>${paras(R.advice.reduce)}` : ''}
      ${R.advice.calmMonths.length ? `<p class="pick"><span>쉬어 갈 달</span>${esc(R.advice.calmMonths.join(', '))}</p>` : ''}
      ${why(R.advice.basis)}
    </section>

    <section class="reading basis" aria-labelledby="h-basis">
      <h2 id="h-basis">풀이의 기준</h2>
      ${paras(R.basis.lines)}
    </section>`;
}

// ---------- 결과 ----------
function render(input, r) {
  const { pillars, daeun } = r;
  const dayStem = pillars.day.stem;
  const cols = [['時', '시주', pillars.hour, 'hour'], ['日', '일주', pillars.day, 'day'], ['月', '월주', pillars.month, 'month'], ['年', '연주', pillars.year, 'year']];
  const sd = r.solarDate, ld = r.lunarDate;
  const g = input.gender === 'M' ? '남자' : '여자';
  const timeText = r.bySijin ? SIJIN_NAMES[input.sijin] : r.timeKnown ? `${pad(input.hour)}:${pad(input.minute)}` : '시각 모름';
  const dateLine = `양력 ${sd.y}년 ${sd.m}월 ${sd.d}일` + (ld ? `, 음력 ${ld.y}년 ${ld.isLeap ? '윤' : ''}${ld.m}월 ${ld.d}일` : '');

  const boardLabel = cols.map(([, n, p]) => `${n} ${p ? ganjiKo(p) : '모름'}`).join(', ');
  const board = `
    <div class="plate is-new" role="img" aria-label="명식: ${boardLabel}">
      ${cols.map(([h, n, p, key], i) => `
        <div class="pillar${key === 'day' ? ' is-day' : ''}">
          <span class="pillar-name">${n}</span>
          ${p ? `<span class="glyph" style="--pos: ${NACRE_POS[i * 2]}%">${STEMS_HANJA[p.stem]}</span><span class="glyph" style="--pos: ${NACRE_POS[i * 2 + 1]}%">${BRANCHES_HANJA[p.branch]}</span><span class="reading">${ganjiKo(p)}</span>`
              : `<span class="glyph is-empty">-</span><span class="glyph is-empty">-</span><span class="reading">모름</span>`}
        </div>`).join('')}
    </div>`;

  const cell = (fn) => cols.map(([, , p]) => `<td>${p ? fn(p) : '<span class="dim">모름</span>'}</td>`).join('');
  const table = `
    <div class="table-wrap"><table class="table">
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
          <span class="el-track" aria-hidden="true"><span class="el-bar" style="width: ${(counts[i] / 8) * 100}%"></span></span>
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
  const daeunLede = r.timeKnown && !r.bySijin
    ? `${daeun.forward ? '순행' : '역행'}, 대운수 ${daeun.daeunSu}. ${daeun.forward ? '다음' : '이전'} 절입까지 ${daeun.days.toFixed(1)}일을 3으로 나눈 값(${daeun.exactYears.toFixed(2)}년)을 반올림했어요. 시작 연도는 출생 연도에 나이를 더한 값이에요.`
    : r.bySijin
      ? `${daeun.forward ? '순행' : '역행'}, 대운수 ${daeun.daeunSu}. ${SIJIN_NAMES[input.sijin]} 가운데 시각 기준이라 1년 정도 차이가 날 수 있어요.`
      : `${daeun.forward ? '순행' : '역행'}, 대운수 ${r.unknownTime.daeunSuRange.join('~')}(시각 모름). 아래 나이는 정오 출생 기준이에요.`;

  const sy = yearPillarAt(ipchunOf(TARGET_YEAR) + 3600e3);
  const notes = buildNotes(input, r).map((n) => `<p>※ ${esc(n)}</p>`).join('');
  const R = composeReading(r, input, TARGET_YEAR);
  const dm = pillars.day.stem;

  resultEl.innerHTML = `
    <article class="result">
      <header class="result-head">
        <h1>명식</h1>
        <p>${dateLine}, ${timeText}, ${g} <a class="edit-link" id="edit-link" href="./">입력 수정</a></p>
      </header>
      <div class="notes">${notes}</div>
      ${board}
      <p class="daymaster">일간은 <strong>${STEMS[dm]}${ELEMENTS[stemElement(dm)]}(${STEMS_HANJA[dm]}${ELEMENTS_HANJA[stemElement(dm)]})</strong>, ${YINYANG(dm)}의 ${ieyo(ELEMENTS[stemElement(dm)])}. 아래 십성과 12운성은 모두 일간을 기준으로 셉니다.</p>

      ${renderReading(R)}

      <h2 class="part-title" id="h-detail">명식 자세히</h2>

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


      <section class="export" aria-labelledby="h-export">
        <h2 id="h-export">공유</h2>
        <div class="export-actions">
          <button type="button" class="btn" data-action="share">링크 만들기</button>
          <button type="button" class="btn" data-action="copy-text">결과를 글로 복사</button>
          <button type="button" class="btn" data-action="print">인쇄 또는 PDF</button>
        </div>
        <div class="share" id="share" hidden>
          <p>이 링크에는 생년월일시와 성별이 그대로 들어가요. 링크를 받은 사람은 그 정보를 볼 수 있어요.</p>
          <div class="share-row">
            <input class="text" id="share-url" type="text" readonly aria-label="결과 링크">
            <button type="button" class="btn btn-primary" data-action="copy-link">링크 복사</button>
          </div>
        </div>
        <p class="status" id="status" role="status"></p>
      </section>
    </article>`;

  resultEl.dataset.text = plainText(input, r, dateLine, timeText, g, counts, sy, R);
}

function plainText(input, r, dateLine, timeText, g, counts, sy, R) {
  const p = r.pillars;
  const line = (n, x) => `${n} ${x ? `${ganjiHanja(x)}(${ganjiKo(x)})` : '모름'}`;
  return [
    `SAJU 명식: ${dateLine}, ${timeText}, ${g}`,
    [line('시주', p.hour), line('일주', p.day), line('월주', p.month), line('연주', p.year)].join(' / '),
    `오행: ${ELEMENTS.map((e, i) => `${e} ${counts[i]}`).join(', ')}`,
    `대운(${r.daeun.forward ? '순행' : '역행'}): ${r.daeun.list.map((d) => `${d.age}세 ${ganjiKo(d)}`).join(', ')}`,
    `${R.year.title} 흐름: ${R.year.grade}`,
    `재물 ${R.wealth.grade}, 직업 ${R.career.grade}, 연애 ${R.love.grade}, 건강 ${HEALTH_GRADE_LABEL[R.health.grade]}`,
    `이직: ${R.career.move.title}`,
    `달별: ${R.year.months.map((m) => `${m.label} ${m.eval.grade}`).join(', ')}`,
    new URL('./', location.href).href,
  ].join('\n');
}

async function calculate({ showLoading = false } = {}) {
  if (loading.open) return;
  errorEl.hidden = true;
  if (!validate()) return;
  try {
    const params = formToParams();
    calculateSaju(readInput(params));
    const url = new URL('result.html', location.href);
    url.hash = params.toString();
    if (showLoading && !reduceMotion()) {
      loading.showModal();
      await new Promise((resolve) => setTimeout(resolve, 1000));
      loading.close();
      location.assign(url);
    } else if (showLoading) {
      location.assign(url);
    } else {
      location.replace(url);
    }
  } catch (e) {
    // 날짜 자체가 문제면 생년월일 칸 아래에, 그 밖은 폼 아래에
    if (/날짜|음력|윤|출생만/.test(e.message)) { setMsg(dateEl, dateMsg, e.message); dateEl.focus(); }
    else showError(e.message);
  }
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.hidden = false;
}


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

function handleResultAction(e, params) {
  const action = e.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  if (action === 'share') {
    const box = document.getElementById('share');
    const url = `${new URL('./', location.href)}#${params}`;
    document.getElementById('share-url').value = url;
    box.hidden = false;
    setStatus('');
  } else if (action === 'copy-link') {
    copy(document.getElementById('share-url').value, '링크를 복사했어요.');
  } else if (action === 'copy-text') {
    copy(resultEl.dataset.text, '결과를 글로 복사했어요.');
  } else if (action === 'print') {
    window.print();
  }
}

function initResult() {
  const query = location.hash.slice(1) || history.state?.query;
  if (!query) {
    showError('조회할 정보가 없어요. 생년월일을 입력해 주세요.');
    return;
  }
  history.replaceState({ query }, '', location.pathname);
  const params = new URLSearchParams(query);
  try {
    const input = readInput(params);
    render(input, calculateSaju(input));
    document.querySelector('.retry').hash = `edit&${params}`;
    document.getElementById('edit-link').hash = `edit&${params}`;
    resultEl.addEventListener('click', (e) => handleResultAction(e, params));
  } catch (e) {
    showError(e.message);
  }
}

function advanceFromDate() {
  // 시각 칸에 이전 값이 있으면 선택해 두어 새로 치면 바로 바뀌게
  if (form.elements.timeMode.value === 'exact') { timeEl.focus(); timeEl.select(); }
  else form.querySelector('button[type="submit"]').focus();
}

function initForm() {
  try { OLD_STORAGE_KEYS.forEach((k) => localStorage.removeItem(k)); } catch { /* 저장소를 쓸 수 없는 환경 */ }
  bindMask(dateEl, formatDate, normalizeDateText, (typed) => {
    const solar = checkDate();
    if (typed && solar && dateEl.value.length === 10) advanceFromDate();
  });
  bindMask(timeEl, formatTime, normalizeTimeText, (typed) => {
    if (typed && parseTime(timeEl.value) && timeEl.value.length === 5) form.querySelector('button[type="submit"]').focus();
  });
  dateEl.addEventListener('blur', () => { if (dateEl.value && !parseDate(dateEl.value)) setMsg(dateEl, dateMsg, '연도 4자리, 월 2자리, 일 2자리로 넣어 주세요. 예: 1990.05.15'); });
  // 생년월일에서 Enter는 제출 대신 다음 칸으로
  dateEl.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (checkDate()) advanceFromDate();
    else if (!dateMsg.classList.contains('is-error')) setMsg(dateEl, dateMsg, '생년월일을 숫자 8자리로 넣어 주세요. 예: 19900515');
  });
  form.addEventListener('change', () => { syncForm(); checkDate(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calculate({ showLoading: true });
  });

  if (location.hash.length > 1) {
    const params = new URLSearchParams(location.hash.slice(1));
    // 시진 선택이 있던 때 만든 링크는 입력 화면에 그 칸이 없으니 결과 화면이 바로 읽는다
    if (params.get('timeMode') === 'sijin' && !params.has('edit')) {
      location.replace(`${new URL('result.html', location.href)}#${params}`);
      return;
    }
    history.replaceState(null, '', location.pathname);
    paramsToForm(params);
    if (!params.has('edit')) calculate();
  }
  syncForm();
  checkDate();
}

if (form) initForm();
else initResult();
