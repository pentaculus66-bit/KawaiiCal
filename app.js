/* ==========================================================================
   KawaiiCal — Logica Applicativa Completa
   - Vista Mensile con pallini colorati categorie
   - Vista Giornaliera estesa
   - Swipe-to-dismiss con maniglia su tutte le finestre popup
   - Ruota colori HSL pastello/personalizzabile per categorie
   - Assistente AI Vision (Gemini 2.5 Flash / 2.0 Flash + Groq Llama 4 Vision)
========================================================================== */

const STORAGE_KEYS = {
  EVENTS: 'kawaiical_events_v1',
  CATEGORIES: 'kawaiical_categories_v1',
  SETTINGS: 'kawaiical_settings_v1'
};

const DEFAULT_CATEGORIES = [
  { id: 'cat_personale', name: 'Personale', color: '#D0BCFF' },
  { id: 'cat_lavoro', name: 'Lavoro', color: '#A8D8EA' },
  { id: 'cat_salute', name: 'Salute & Visite', color: '#FFB7B2' },
  { id: 'cat_famiglia', name: 'Famiglia', color: '#B5EAD7' },
  { id: 'cat_scadenze', name: 'Scadenze', color: '#FFDAC1' }
];

let state = {
  currentDate: new Date(),
  selectedDateStr: formatDateISO(new Date()),
  filterCategory: 'all',
  categories: [],
  events: [],
  settings: {
    theme: 'auto',
    aiProvider: 'auto',
    geminiKey: '',
    groqKey: ''
  }
};

// ==========================================================================
// INIZIALIZZAZIONE
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  applyTheme(state.settings.theme);
  initColorWheel();
  bindEvents();
  initSwipeToCloseModals();
  renderCategoriesUI();
  renderCalendar();
  registerServiceWorker();
});

function loadState() {
  try {
    const savedCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES));
    state.categories = Array.isArray(savedCats) && savedCats.length ? savedCats : [...DEFAULT_CATEGORIES];

    const savedEvents = JSON.parse(localStorage.getItem(STORAGE_KEYS.EVENTS));
    state.events = Array.isArray(savedEvents) ? savedEvents : [];

    const savedSettings = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS));
    if (savedSettings) {
      state.settings = { ...state.settings, ...savedSettings };
    }
  } catch (e) {
    state.categories = [...DEFAULT_CATEGORIES];
    state.events = [];
  }

  document.getElementById('aiProviderSelect').value = state.settings.aiProvider || 'auto';
  document.getElementById('geminiApiKey').value = state.settings.geminiKey || '';
  document.getElementById('groqApiKey').value = state.settings.groqKey || '';
  document.getElementById('quickDateInput').value = state.selectedDateStr;
}

function saveCategories() {
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(state.categories));
}

function saveEvents() {
  localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(state.events));
}

function saveSettings() {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
}

// ==========================================================================
// GESTIONE TEMI (CHIARO PASTELLO / SCURO OLED / AUTOMATICO)
// ==========================================================================
function applyTheme(themePref) {
  state.settings.theme = themePref;
  saveSettings();

  let effectiveTheme = themePref;
  if (themePref === 'auto') {
    const hour = new Date().getHours();
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    effectiveTheme = (prefersDark || hour >= 20 || hour < 7) ? 'dark' : 'light';
  }

  document.documentElement.setAttribute('data-theme', effectiveTheme);

  document.querySelectorAll('.theme-option').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.themeValue === themePref);
  });
}

// ==========================================================================
// RENDER CALENDARIO MENSILE
// ==========================================================================
function renderCalendar() {
  const year = state.currentDate.getFullYear();
  const month = state.currentDate.getMonth();

  const monthFormatter = new Intl.DateTimeFormat('it-IT', { month: 'long', year: 'numeric' });
  document.getElementById('currentMonthLabel').textContent = monthFormatter.format(new Date(year, month, 1));

  const grid = document.getElementById('calendarGrid');
  grid.innerHTML = '';

  const firstDayOfMonth = new Date(year, month, 1);
  // Lunedì = 0 ... Domenica = 6
  let startWeekday = firstDayOfMonth.getDay() - 1;
  if (startWeekday < 0) startWeekday = 6;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const todayStr = formatDateISO(new Date());

  // Celle mese precedente
  for (let i = startWeekday - 1; i >= 0; i--) {
    const dayNum = daysInPrevMonth - i;
    const dateObj = new Date(year, month - 1, dayNum);
    grid.appendChild(createDayCell(dateObj, true, todayStr));
  }

  // Celle mese corrente
  for (let day = 1; day <= daysInMonth; day++) {
    const dateObj = new Date(year, month, day);
    grid.appendChild(createDayCell(dateObj, false, todayStr));
  }

  // Celle mese successivo per completare la griglia
  const totalCells = grid.children.length;
  const remaining = (7 - (totalCells % 7)) % 7;
  for (let i = 1; i <= remaining; i++) {
    const dateObj = new Date(year, month + 1, i);
    grid.appendChild(createDayCell(dateObj, true, todayStr));
  }
}

function createDayCell(dateObj, isOtherMonth, todayStr) {
  const dateStr = formatDateISO(dateObj);
  const cell = document.createElement('div');
  cell.className = 'day-cell';
  if (isOtherMonth) cell.classList.add('other-month');
  if (dateStr === todayStr) cell.classList.add('today');

  const numEl = document.createElement('div');
  numEl.className = 'day-number';
  numEl.textContent = dateObj.getDate();
  cell.appendChild(numEl);

  // Filtra eventi del giorno
  const dayEvents = getEventsForDate(dateStr);
  const dotsWrap = document.createElement('div');
  dotsWrap.className = 'dots-container';

  dayEvents.forEach(ev => {
    const cat = state.categories.find(c => c.id === ev.categoryId) || state.categories[0];
    const dot = document.createElement('span');
    dot.className = 'cat-dot';
    dot.style.backgroundColor = cat ? cat.color : '#D0BCFF';
    dot.title = `${ev.startTime} - ${ev.title}`;
    dotsWrap.appendChild(dot);
  });

  cell.appendChild(dotsWrap);

  cell.addEventListener('click', () => {
    openDayModal(dateStr);
  });

  return cell;
}

function getEventsForDate(dateStr) {
  return state.events
    .filter(ev => ev.date === dateStr)
    .filter(ev => state.filterCategory === 'all' || ev.categoryId === state.filterCategory)
    .sort((a, b) => (a.startTime || '00:00').localeCompare(b.startTime || '00:00'));
}

// ==========================================================================
// VISTA GIORNALIERA (POPUP ESTESO)
// ==========================================================================
function openDayModal(dateStr) {
  state.selectedDateStr = dateStr;
  document.getElementById('quickDateInput').value = dateStr;

  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);

  const weekdayName = new Intl.DateTimeFormat('it-IT', { weekday: 'long' }).format(dateObj);
  const fullDateName = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }).format(dateObj);

  document.getElementById('dayModalWeekday').textContent = weekdayName;
  document.getElementById('dayModalDateTitle').textContent = fullDateName;

  const container = document.getElementById('dayEventsContainer');
  container.innerHTML = '';

  const events = getEventsForDate(dateStr);

  if (events.length === 0) {
    container.innerHTML = `
      <div class="empty-day-state">
        <p>Nessun appuntamento in programma per questa giornata.</p>
      </div>
    `;
  } else {
    events.forEach