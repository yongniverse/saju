// 입력 처리와 결과 출력. 디자인 규칙은 DESIGN.md를 따릅니다.

import { calculateSaju } from './saju/pillars.js';
import { lunarToSolar, isValidSolar, leapMonthOf } from './saju/calendar.js';
import { BRANCHES_HANJA, ELEMENTS, ELEMENTS_HANJA } from './saju/ganji.js';
import { elementCount } from './saju/analysis.js';
import { composeReading, composeDays, kstDate } from './saju/compose.js';
import { analyzeChart } from './saju/reading.js';

const form = document.getElementById('saju-form');
const errorEl = document.getElementById('error');
const resultEl = document.getElementById('result');
const loading = document.getElementById('loading');
loading?.addEventListener('cancel', (event) => event.preventDefault());
// 예전 버전이 이 기기에 남긴 입력 저장값. 저장 기능을 없앴으므로 찾으면 지운다
const OLD_STORAGE_KEYS = ['saju.savedInput', 'saju.profiles'];
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function scatterMotifs() {
  const layer = document.querySelector('.motif-layer');
  const files = ['crane.webp', 'turtle.webp', 'pine.webp', 'peony.webp', 'clouds.webp', 'pouch.webp'];
  while (files.length) {
    const [file] = files.splice(Math.floor(Math.random() * files.length), 1);
    const image = new Image();
    image.src = `${layer.dataset.motifBase}${file}`;
    image.alt = '';
    image.decoding = 'async';
    image.style.setProperty('--tilt', `${Math.random() * 16 - 8}deg`);
    layer.append(image);
  }
}

const pad = (n) => String(n).padStart(2, '0');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// 이 사이트가 보는 해. 입춘부터 그해 세운이 시작됨
const TARGET_YEAR = 2027;

// ---------- 입력 ----------
const dateParts = [...document.querySelectorAll('.date-picker select')];
const timeEl = document.getElementById('f-time');
const viewEl = document.getElementById('f-view');
const submitEl = document.getElementById('f-submit');
const dateMsg = document.getElementById('date-msg');
const calMsg = document.getElementById('cal-msg');
const timeMsg = document.getElementById('time-msg');
const SIJIN_NAMES = ['자시', '축시', '인시', '묘시', '진시', '사시', '오시', '미시', '신시', '유시', '술시', '해시'];

function selectedDate() {
  return dateParts.map((el) => el.value).join('.');
}

function restoreDate(values) {
  dateParts.forEach((el, i) => {
    el.value = values[i] || '';
    if (el.selectedIndex < 0) el.selectedIndex = 0;
  });
}

// 붙여 넣은 숫자를 1990.05.15 형식으로 바꿈
function formatDate(v) {
  const d = v.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 4) return d;
  if (d.length <= 6) return `${d.slice(0, 4)}.${d.slice(4)}`;
  return `${d.slice(0, 4)}.${d.slice(4, 6)}.${d.slice(6)}`;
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
    yearGuessNote = `${m[1]}년을 ${y}년으로 읽었어요. 다르면 연도를 다시 선택해 주세요.`;
  }
  return `${y}.${String(+m[2]).padStart(2, '0')}.${String(+m[3]).padStart(2, '0')}`;
}
function bindDatePaste() {
  dateParts[0].parentElement.addEventListener('paste', (e) => {
    e.preventDefault();
    const values = normalizeDateText(e.clipboardData.getData('text')).split('.');
    const valid = values.length === dateParts.length && dateParts.every((el, i) =>
      values[i] && Array.from(el.options).some((option) => option.value === values[i]));
    if (!valid) {
      setMsg(dateParts[0], dateMsg, '붙여 넣은 값을 확인하고 목록에서 골라 주세요.');
      return;
    }
    restoreDate(values);
    dateParts.forEach((el) => el.removeAttribute('aria-invalid'));
    checkDate();
  });
}

// 생년월일이 실제 날짜인지 확인. 문제가 있으면 칸 아래에 고치는 법을 쓰고 null
function checkDate() {
  const d = parseDate(selectedDate());
  const dateEl = dateParts[2];
  const cal = form.elements.calendar.value;
  updateCalendarHint();
  if (!d) return null;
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
function updateCalendarHint() {
  const leapOption = form.querySelector('option[value="lunar-leap"]');
  const cal = form.elements.calendar.value;
  const y = Number(dateParts[0].value) || null;
  const leap = y ? leapMonthOf(y) : null;
  leapOption.disabled = leap === 0 && cal !== 'lunar-leap';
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
  const sijin = f.get('sijin');
  if (mode === 'sijin' && !/^(?:[0-9]|1[01])$/.test(sijin)) throw new Error('태어난 시를 다시 확인해 주세요.');
  return {
    calendar: cal === 'solar' ? 'solar' : 'lunar',
    isLeapMonth: cal === 'lunar-leap',
    year: date.year, month: date.month, day: date.day,
    timeMode: mode,
    hour: time ? time.hour : null,
    minute: time ? time.minute : null,
    sijin: mode === 'sijin' ? Number(sijin) : null,
    gender: f.get('gender'),
    longitude: lon === 'none' ? null : lon === null ? 126.98 : Number(lon),
    city: f.get('city'),
    ziRule: f.get('ziRule') === 'ya' ? 'ya' : 'jeong', // 화면에서는 정자시로 고정. 예전 링크의 야자시는 그대로 존중
  };
}

// 입력 칸 바로 아래에 알려주고, 문제가 있으면 false
function validate() {
  const missingDate = dateParts.find((el) => !el.value);
  const missingTime = !timeEl.value;
  if (missingDate) setMsg(missingDate, dateMsg, '연도, 월, 일을 모두 골라 주세요.');
  if (missingTime) setMsg(timeEl, timeMsg, '태어난 시를 고르거나 “입력 안함”을 선택해 주세요.');
  const invalidDate = missingDate || (!checkDate() && dateParts[2]);
  const invalid = invalidDate || (missingTime ? timeEl : null);
  if (invalid) invalid.focus();
  return !invalid;
}

function formToParams() {
  const params = new URLSearchParams(new FormData(form));
  params.delete('view'); // 보기 종류는 주소(페이지)로 정하고 입력 정보에는 넣지 않는다
  params.set('date', selectedDate());
  const time = timeEl.value;
  params.set('longitude', 'none');
  if (time === 'unknown') params.set('timeMode', 'unknown');
  else if (parseTime(time)) {
    params.set('timeMode', 'exact');
    params.set('time', time);
  } else {
    params.set('timeMode', 'sijin');
    params.set('sijin', time);
  }
  return params;
}

function paramsToForm(params) {
  restoreDate((params.get('date') || '').split('.'));
  const mode = params.get('timeMode');
  const time = params.get('time');
  if (mode === 'exact' && parseTime(time)) {
    timeEl.add(new Option(`${time} (이전 입력)`, time, false, true));
  } else {
    timeEl.value = mode === 'sijin' ? params.get('sijin') : mode === 'unknown' ? mode : '';
    if (timeEl.selectedIndex < 0) timeEl.selectedIndex = 0;
  }
  for (const name of ['gender', 'calendar', 'view']) {
    const select = form.elements[name];
    if (Array.from(select.options).some((option) => option.value === params.get(name))) select.value = params.get(name);
  }
}

// ---------- 풀이 ----------
// 등급 태그는 쓰지 않는다. '기회'인 멘트만 자개빛 글씨(.good-text)로 구분한다
const good = (grade) => (grade === '기회' ? ' class="good-text"' : '');
const paras = (lines) => lines.map((l) => `<p>${esc(l)}</p>`).join('');
const monthLine = (label, months) => (months.length ? `<p class="pick"><span>${label}</span>${esc(months.join(', '))}</p>` : '');

// ---------- 오늘·내일 운세 ----------
const DAY_TOPICS = [['money', '재물'], ['career', '일'], ['love', '연애'], ['health', '건강']];
let todayChart = null;
let todayKey = '';

function dayPanel(D) {
  return `
    <div class="day-panel">
      <p class="day-date"><strong>${esc(D.label)}</strong><span>${esc(D.name)}(${esc(D.hanja)})</span></p>
      <p class="day-lead${D.grade === '기회' ? ' good-text' : ''}">${esc(D.lead)}</p>
      ${paras(D.lines)}
      <ul class="day-topics">
        ${DAY_TOPICS.map(([k, name]) => `
          <li>
            <p class="dt-head"><strong>${name}</strong></p>
            <p${good(D.topics[k].grade)}>${esc(D.topics[k].line)}</p>
          </li>`).join('')}
      </ul>
    </div>`;
}

function renderToday(chart) {
  const { today } = composeDays(chart, Date.now());
  return `
    <section class="reading prose card today" id="today" aria-labelledby="h-today">
      <h2 id="h-today">오늘의 운세</h2>
      ${dayPanel(today)}
      <p class="section-lede day-note">하루는 한국 시간 0시에 바뀌어요. 그날의 일진이 내 사주와 어떻게 어울리는지 보고, 그달의 흐름을 조금 더했어요.</p>
    </section>`;
}

// 페이지를 연 채 날짜가 바뀌면 다시 계산
function refreshToday() {
  const d = kstDate(Date.now());
  const key = `${d.y}-${d.m}-${d.d}`;
  if (!todayChart || key === todayKey) return;
  todayKey = key;
  const box = document.getElementById('today');
  if (box) box.outerHTML = renderToday(todayChart);
}

function renderElements(pillars) {
  const counts = elementCount(pillars);
  const total = counts.reduce((a, b) => a + b, 0);
  const missing = ELEMENTS.filter((_, i) => counts[i] === 0);
  return `
    <section class="card" aria-labelledby="h-el">
      <h2 id="h-el">오행</h2>
      <p class="section-lede">천간과 지지 ${total}글자를 오행별로 셌어요.${missing.length ? ` ${missing.join(', ')} 기운은 한 글자도 없어요.` : ''}</p>
      <ul class="elements">
        ${ELEMENTS.map((e, i) => `
          <li>
            <span class="el-name">${ELEMENTS_HANJA[i]}<small>${e}</small></span>
            <span class="el-track" aria-hidden="true"><span class="el-bar" style="width: ${(counts[i] / 8) * 100}%"></span></span>
            <span class="el-count">${counts[i]}</span>
          </li>`).join('')}
      </ul>
    </section>`;
}

function renderReading(R, pillars) {
  const y = R.year;
  const topic = (id, title, data, pickLabel, extra = '') => `
    <section class="topic" id="${id}" aria-labelledby="${id}-title">
      <h3 id="${id}-title">${title}</h3>
      <p class="topic-line${data.grade === '기회' ? ' good-text' : ''}">${esc(data.yearLines[0])}</p>
      <div class="topic-body">
        ${pickLabel ? monthLine(pickLabel, data.months) : ''}
        ${data.type ? `<h4>${esc(data.type.title)}</h4>` : ''}
        ${paras(data.lines)}${paras(data.yearLines.slice(1))}
        ${extra}
      </div>
    </section>`;

  return `
    <section class="reading prose card year" aria-labelledby="h-year">
      <h2 id="h-year">${esc(y.title)}</h2>
      <p class="year-lead${y.grade === '기회' ? ' good-text' : ''}">${esc(y.lines[0])}</p>
      ${paras(y.lines.slice(1))}
    </section>

    <section class="reading prose card" aria-labelledby="h-me">
      <h2 id="h-me">타고난 성향</h2>
      <p class="lead">${esc(R.personality.lines[0])}</p>
      ${paras([R.personality.lead, ...R.personality.lines.slice(1)])}
    </section>

    ${renderElements(pillars)}

    <section class="reading card" aria-labelledby="h-topics">
      <h2 id="h-topics">분야별 2027년</h2>
      <div class="topics">
        ${topic('t-money', '재물', R.wealth, '돈 흐름이 좋은 달')}
        ${topic('t-job', '직업과 이직', R.career, '일이 잘 풀리는 달', `
          <div class="verdict">
            <h4>2027년에 이직해도 될까요?</h4>
            <p class="lead">${esc(R.career.move.title)}</p>
            <p>${esc(R.career.move.text)}</p>
          </div>`)}
        ${topic('t-love', '연애와 결혼', R.love, '인연이 가까워지는 달')}
        ${topic('t-health', '건강', R.health)}
      </div>
      ${R.health.note ? `<p class="section-lede topics-note">${esc(R.health.note)}</p>` : ''}
    </section>

    <section class="reading prose card" aria-labelledby="h-do">
      <h2 id="h-do">올해 해볼 일</h2>
      <ul class="do-list">
        ${R.advice.doList.map((d) => `
          <li>
            <strong>${esc(d.act)}</strong>
            <dl>
              <div><dt>색</dt><dd>${esc(d.color)}</dd></div>
              <div><dt>방향</dt><dd>${esc(d.direction)}</dd></div>
              <div><dt>장소</dt><dd>${esc(d.place)}</dd></div>
            </dl>
          </li>`).join('')}
      </ul>
      ${R.advice.reduce.length ? `<h3>줄일 일</h3>${paras(R.advice.reduce)}` : ''}
      ${R.advice.calmMonths.length ? `<p class="pick"><span>쉬어 갈 달</span>${esc(R.advice.calmMonths.join(', '))}</p>` : ''}
    </section>`;
}

// ---------- 결과 ----------
// 결과 머리의 출생 정보 한 줄
function infoLine(input, r) {
  const sd = r.solarDate, ld = r.lunarDate;
  const g = input.gender === 'M' ? '남자' : '여자';
  const timeText = r.bySijin ? SIJIN_NAMES[input.sijin] : r.timeKnown ? `${pad(input.hour)}:${pad(input.minute)}` : '시각 입력 안함';
  const dateLine = `양력 ${sd.y}년 ${sd.m}월 ${sd.d}일` + (ld ? `, 음력 ${ld.y}년 ${ld.isLeap ? '윤' : ''}${ld.m}월 ${ld.d}일` : '');
  return `${dateLine.split(', ').map((t) => `<span class="nb">${t}</span>`).join(', ')}, <span class="nb">${timeText}, ${g}</span>`;
}

// 운세만 보는 페이지: 오늘의 운세 + 사주 보기
function renderFortune(input, r) {
  const chart = analyzeChart(r.pillars, input.gender);
  todayChart = chart;
  const d = kstDate(Date.now());
  todayKey = `${d.y}-${d.m}-${d.d}`;
  resultEl.innerHTML = `
    <article class="result">
      <header class="result-head">
        <h1>내 운세</h1>
        <p>${infoLine(input, r)}</p>
      </header>
      ${renderToday(chart)}
      <a class="btn btn-primary view-link" data-view-link="saju" href="#">사주 보기</a>
    </article>`;
}

function render(input, r) {
  const { pillars } = r;
  const R = composeReading(r, input, TARGET_YEAR);

  resultEl.innerHTML = `
    <article class="result">
      <header class="result-head">
        <h1>내 사주</h1>
        <p>${infoLine(input, r)}</p>
      </header>
      ${renderReading(R, pillars)}

      <a class="btn btn-primary view-link" data-view-link="fortune" href="#">운세 보기</a>
    </article>`;

}

async function navigateWithLoading(url, view) {
  if (loading.open) return;
  if (!reduceMotion()) {
    document.getElementById('loading-message').textContent = view === 'fortune'
      ? '운세를 살펴보는 중 ..' : '사주를 자세히 보는 중 ..';
    loading.showModal();
    await new Promise((resolve) => setTimeout(resolve, 1000));
    loading.close();
  }
  location.assign(url);
}

async function calculate() {
  errorEl.hidden = true;
  if (!validate()) return;
  try {
    const params = formToParams();
    calculateSaju(readInput(params));
    const view = viewEl.value;
    const url = new URL(view === 'fortune' ? 'fortune.html' : 'result.html', location.href);
    url.hash = params.toString();
    await navigateWithLoading(url, view);
  } catch (e) {
    // 날짜 자체가 문제면 생년월일 칸 아래에, 그 밖은 폼 아래에
    if (/날짜|음력|윤|출생만/.test(e.message)) setMsg(dateParts[2], dateMsg, e.message);
    else showError(e.message);
  }
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.hidden = false;
}


function initResult() {
  const query = location.hash.slice(1) || history.state?.query;
  if (!query) {
    showError('조회할 정보가 없어요. 생년월일을 입력해 주세요.');
    return;
  }
  history.replaceState({ query }, '', location.pathname);
  const params = new URLSearchParams(query);
  const fortune = resultEl.dataset.view === 'fortune';
  try {
    const input = readInput(params);
    const r = calculateSaju(input);
    if (fortune) renderFortune(input, r);
    else render(input, r);
    // 입력 화면으로 돌아갈 때 보던 종류(사주/운세)를 그대로 고르게 한다
    const back = new URLSearchParams(params);
    if (fortune) back.set('view', 'fortune');
    document.querySelector('.retry').hash = `edit&${back}`;
    const link = document.querySelector('[data-view-link]');
    link.href = `${new URL(fortune ? 'result.html' : 'fortune.html', location.href)}#${params}`;
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigateWithLoading(link.href, link.dataset.viewLink);
    });
    if (fortune) {
      document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshToday(); });
      setInterval(refreshToday, 60000);
    }
  } catch (e) {
    showError(e.message);
  }
}

function initForm() {
  try { OLD_STORAGE_KEYS.forEach((k) => localStorage.removeItem(k)); } catch { /* 저장소를 쓸 수 없는 환경 */ }
  const currentYear = new Date().getFullYear();
  [[currentYear, currentYear - 100, '년'], [1, 12, '월'], [1, 31, '일']].forEach(([start, end, unit], i) => {
    const step = start > end ? -1 : 1;
    for (let n = start; n !== end + step; n += step) dateParts[i].add(new Option(`${pad(n)}${unit}`, pad(n)));
  });
  BRANCHES_HANJA.forEach((branch, i) => {
    const start = pad((2 * i + 23) % 24);
    const end = pad((2 * i + 1) % 24);
    timeEl.add(new Option(`${branch} (${start}:30 ~ ${end}:29)`, String(i)));
  });
  form.addEventListener('change', (e) => {
    if (dateParts.includes(e.target) || e.target.name === 'calendar') {
      yearGuessNote = '';
      dateParts.forEach((el) => el.removeAttribute('aria-invalid'));
      setInfo(dateMsg, '');
      checkDate();
    }
    if (e.target === timeEl) setMsg(timeEl, timeMsg, '');
    if (e.target === viewEl) syncView();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calculate();
  });

  if (location.hash.length > 1) {
    const params = new URLSearchParams(location.hash.slice(1));
    // 기존 링크의 정확한 시각·지역 보정은 결과 페이지에서 그대로 읽는다.
    if (!params.has('edit')) {
      location.replace(`${new URL('result.html', location.href)}#${params}`);
      return;
    }
    history.replaceState(null, '', location.pathname);
    paramsToForm(params);
  }
  syncView();
  checkDate();
  bindDatePaste();
}

function syncView() {
  const fortune = viewEl.value === 'fortune';
  submitEl.textContent = fortune ? '내 운세 조회' : '내 사주 조회';
}

scatterMotifs();
if (form) initForm();
else initResult();
