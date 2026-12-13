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
    events.forEach(ev => {
      const cat = state.categories.find(c => c.id === ev.categoryId) || { name: 'Generale', color: '#D0BCFF' };
      const card = document.createElement('article');
      card.className = 'day-event-card';
      card.style.setProperty('--cat-color', cat.color);
      card.style.backgroundColor = hexToPastelRgba(cat.color, 0.22);

      const timeRange = ev.endTime ? `${ev.startTime} – ${ev.endTime}` : ev.startTime;

      card.innerHTML = `
        <div class="event-card-top">
          <span class="event-time-badge" style="background:${cat.color}">
            <span class="material-symbols-rounded" style="font-size:16px">schedule</span>
            ${escapeHtml(timeRange)}
          </span>
          <span class="event-cat-pill">${escapeHtml(cat.name)}</span>
        </div>
        <h4 class="event-full-title">${escapeHtml(ev.title)}</h4>
        ${ev.location ? `<div class="event-location-line"><span class="material-symbols-rounded" style="font-size:17px">location_on</span>${escapeHtml(ev.location)}</div>` : ''}
        ${ev.notes ? `<p class="event-full-notes">${escapeHtml(ev.notes)}</p>` : ''}
      `;

      card.addEventListener('click', () => {
        closeModal('dayModalBackdrop');
        openEventFormModal(ev);
      });

      container.appendChild(card);
    });
  }

  openModal('dayModalBackdrop');
}

// ==========================================================================
// MODALE CREAZIONE / MODIFICA APPUNTAMENTO
// ==========================================================================
function openEventFormModal(existingEvent = null, prefillDate = null) {
  const form = document.getElementById('eventForm');
  form.reset();
  document.getElementById('aiStatusBanner').classList.add('hidden');
  renderCategoriesUI();

  const btnDelete = document.getElementById('btnDeleteEvent');

  if (existingEvent) {
    document.getElementById('eventModalTitle').textContent = 'Modifica Appuntamento';
    document.getElementById('eventId').value = existingEvent.id;
    document.getElementById('eventTitle').value = existingEvent.title;
    document.getElementById('eventDate').value = existingEvent.date;
    document.getElementById('eventStartTime').value = existingEvent.startTime;
    document.getElementById('eventEndTime').value = existingEvent.endTime || '';
    document.getElementById('eventCategory').value = existingEvent.categoryId;
    document.getElementById('eventLocation').value = existingEvent.location || '';
    document.getElementById('eventNotes').value = existingEvent.notes || '';
    btnDelete.classList.remove('hidden');
  } else {
    document.getElementById('eventModalTitle').textContent = 'Nuovo Appuntamento';
    document.getElementById('eventId').value = '';
    document.getElementById('eventDate').value = prefillDate || state.selectedDateStr || formatDateISO(new Date());
    document.getElementById('eventStartTime').value = '09:00';
    document.getElementById('eventEndTime').value = '10:00';
    btnDelete.classList.add('hidden');
  }

  openModal('eventModalBackdrop');
}

// ==========================================================================
// RUOTA COLORI (COLOR WHEEL) & GESTIONE CATEGORIE
// ==========================================================================
function initColorWheel() {
  const canvas = document.getElementById('colorWheelCanvas');
  const ctx = canvas.getContext('2d');
  const radius = canvas.width / 2;

  for (let angle = 0; angle < 360; angle++) {
    const startAngle = ((angle - 1) * Math.PI) / 180;
    const endAngle = ((angle + 1) * Math.PI) / 180;

    ctx.beginPath();
    ctx.moveTo(radius, radius);
    ctx.arc(radius, radius, radius, startAngle, endAngle);
    ctx.closePath();

    const gradient = ctx.createRadialGradient(radius, radius, 6, radius, radius, radius);
    gradient.addColorStop(0, '#FFFFFF');
    gradient.addColorStop(0.55, `hsl(${angle}, 85%, 78%)`); // Fascia pastello centrale
    gradient.addColorStop(1, `hsl(${angle}, 85%, 55%)`);
    ctx.fillStyle = gradient;
    ctx.fill();
  }

  let isPicking = false;

  const pickColorAt = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(canvas.width - 1, Math.round(((clientX - rect.left) / rect.width) * canvas.width)));
    const y = Math.max(0, Math.min(canvas.height - 1, Math.round(((clientY - rect.top) / rect.height) * canvas.height)));
    const pixel = ctx.getImageData(x, y, 1, 1).data;
    if (pixel[3] === 0) return;

    const hex = rgbToHex(pixel[0], pixel[1], pixel[2]);
    setPickedCategoryColor(hex);
  };

  canvas.addEventListener('pointerdown', e => {
    isPicking = true;
    pickColorAt(e.clientX, e.clientY);
  });

  window.addEventListener('pointermove', e => {
    if (isPicking) pickColorAt(e.clientX, e.clientY);
  });

  window.addEventListener('pointerup', () => {
    isPicking = false;
  });

  document.getElementById('newCatColorPicker').addEventListener('input', e => {
    setPickedCategoryColor(e.target.value.toUpperCase());
  });
}

function setPickedCategoryColor(hex) {
  document.getElementById('newCatColorPicker').value = hex;
  document.getElementById('newCatHexLabel').textContent = hex;
  document.getElementById('wheelPreviewDot').style.backgroundColor = hex;
}

function renderCategoriesUI() {
  // 1. Tendina filtro in prima pagina
  const filterSelect = document.getElementById('categoryFilter');
  const prevFilter = filterSelect.value;
  filterSelect.innerHTML = '<option value="all">Tutte le categorie</option>';

  // 2. Tendina form appuntamento
  const eventCatSelect = document.getElementById('eventCategory');
  const prevEventCat = eventCatSelect.value;
  eventCatSelect.innerHTML = '';

  // 3. Lista impostazioni
  const settingsList = document.getElementById('categoriesList');
  settingsList.innerHTML = '';

  state.categories.forEach(cat => {
    // Filtro
    const optF = document.createElement('option');
    optF.value = cat.id;
    optF.textContent = `● ${cat.name}`;
    filterSelect.appendChild(optF);

    // Form
    const optE = document.createElement('option');
    optE.value = cat.id;
    optE.textContent = cat.name;
    eventCatSelect.appendChild(optE);

    // Impostazioni
    const row = document.createElement('div');
    row.className = 'category-item-row';
    row.innerHTML = `
      <div class="category-item-left">
        <span class="category-swatch" style="background:${cat.color}"></span>
        <span>${escapeHtml(cat.name)}</span>
      </div>
      ${state.categories.length > 1 ? `
        <button type="button" class="icon-btn" aria-label="Elimina categoria" data-del-cat="${cat.id}">
          <span class="material-symbols-rounded" style="font-size:20px">delete</span>
        </button>
      ` : ''}
    `;
    settingsList.appendChild(row);
  });

  if ([...filterSelect.options].some(o => o.value === prevFilter)) {
    filterSelect.value = prevFilter;
  }
  if ([...eventCatSelect.options].some(o => o.value === prevEventCat)) {
    eventCatSelect.value = prevEventCat;
  }

  settingsList.querySelectorAll('[data-del-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.delCat;
      state.categories = state.categories.filter(c => c.id !== id);
      saveCategories();
      renderCategoriesUI();
      renderCalendar();
      showToast('Categoria rimossa');
    });
  });
}

// ==========================================================================
// ASSISTENTE VIRTUALE AI (GEMINI & GROQ VISION)
// ==========================================================================
async function handleAIImageUpload(file) {
  if (!file) return;

  const statusEl = document.getElementById('aiStatusBanner');
  statusEl.classList.remove('hidden');
  statusEl.textContent = '✨ Analisi dell\'immagine in corso con l\'assistente AI...';

  const { geminiKey, groqKey, aiProvider } = state.settings;

  if (!geminiKey && !groqKey) {
    statusEl.textContent = '⚠️ Inserisci una chiave API Gemini o Groq nelle Impostazioni (in alto a destra).';
    return;
  }

  try {
    const base64DataUrl = await resizeImageToBase64(file, 1280);
    const base64Clean = base64DataUrl.split(',')[1];
    const mimeType = 'image/jpeg';

    const categoriesPromptList = state.categories.map(c => `${c.id} (${c.name})`).join(', ');
    const todayIso = formatDateISO(new Date());

    const systemPrompt = `Sei un assistente preciso per estrarre appuntamenti da foto di fogli scritti a mano, biglietti, locandine o screenshot di email/messaggi.
Oggi è ${todayIso}.
Analizza l'immagine e restituisci SOLO un oggetto JSON valido (senza markdown, senza backtick) con questa struttura esatta:
{
  "title": "Titolo sintetico dell'appuntamento",
  "date": "YYYY-MM-DD",
  "startTime": "HH:MM",
  "endTime": "HH:MM",
  "location": "Luogo o indirizzo se presente, altrimenti stringa vuota",
  "notes": "Tutti i dettagli completi e testuali estratti dall'immagine",
  "categoryId": "scegli l'ID più adatto tra: ${categoriesPromptList}"
}`;

    let extracted = null;

    if (aiProvider === 'gemini' || (aiProvider === 'auto' && geminiKey)) {
      try {
        extracted = await callGeminiWithFallback(geminiKey, base64Clean, mimeType, systemPrompt);
      } catch (err) {
        if (aiProvider === 'auto' && groqKey) {
          extracted = await callGroqWithFallback(groqKey, base64DataUrl, systemPrompt);
        } else {
          throw err;
        }
      }
    } else if (groqKey) {
      extracted = await callGroqWithFallback(groqKey, base64DataUrl, systemPrompt);
    }

    if (extracted) {
      if (extracted.title) document.getElementById('eventTitle').value = extracted.title;
      if (extracted.date && /^\d{4}-\d{2}-\d{2}$/.test(extracted.date)) {
        document.getElementById('eventDate').value = extracted.date;
      }
      if (extracted.startTime && /^\d{2}:\d{2}$/.test(extracted.startTime)) {
        document.getElementById('eventStartTime').value = extracted.startTime;
      }
      if (extracted.endTime && /^\d{2}:\d{2}$/.test(extracted.endTime)) {
        document.getElementById('eventEndTime').value = extracted.endTime;
      }
      if (extracted.location) document.getElementById('eventLocation').value = extracted.location;
      if (extracted.notes) document.getElementById('eventNotes').value = extracted.notes;
      if (extracted.categoryId && state.categories.some(c => c.id === extracted.categoryId)) {
        document.getElementById('eventCategory').value = extracted.categoryId;
      }

      statusEl.textContent = '✅ Dati estratti con successo! Controlla e salva.';
    }
  } catch (error) {
    console.error(error);
    statusEl.textContent = `❌ Errore AI: ${error.message || 'Verifica la chiave API nelle impostazioni.'}`;
  }
}

// Modelli Gemini gratuiti più aggiornati con fallback automatico
async function callGeminiWithFallback(apiKey, base64Data, mimeType, prompt) {
  const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
  let lastError = null;

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data: base64Data } }
            ]
          }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json'
          }
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.error?.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return parseCleanJSON(rawText);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('Nessun modello Gemini disponibile');
}

// Modelli Groq Vision gratuiti più aggiornati con fallback automatico
async function callGroqWithFallback(apiKey, dataUrl, prompt) {
  const models = [
    'meta-llama/llama-4-scout-17b-16e-instruct',
    'meta-llama/llama-4-maverick-17b-128e-instruct',
    'llama-3.2-90b-vision-preview'
  ];
  let lastError = null;

  for (const model of models) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          temperature: 0.1,
          response_format: { type: 'json_object' },
          messages: [{
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              { type: 'image_url', image_url: { url: dataUrl } }
            ]
          }]
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.error?.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      const rawText = data?.choices?.[0]?.message?.content || '';
      return parseCleanJSON(rawText);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('Nessun modello Groq disponibile');
}

function parseCleanJSON(text) {
  const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
  return JSON.parse(cleaned);
}

function resizeImageToBase64(file, maxSide = 1280) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width > height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ==========================================================================
// GESTIONE SWIPE VERSO IL BASSO CON MANIGLIA PER CHIUDERE I POPUP
// ==========================================================================
function initSwipeToCloseModals() {
  document.querySelectorAll('.bottom-sheet').forEach(sheet => {
    const handle = sheet.querySelector('[data-drag-handle]');
    const backdrop = sheet.closest('.sheet-backdrop');
    if (!handle || !backdrop) return;

    let startY = 0;
    let currentDeltaY = 0;
    let isDragging = false;

    const onStart = clientY => {
      isDragging = true;
      startY = clientY;
      currentDeltaY = 0;
      sheet.style.transition = 'none';
    };

    const onMove = clientY => {
      if (!isDragging) return;
      const delta = clientY - startY;
      if (delta > 0) {
        currentDeltaY = delta;
        sheet.style.transform = `translateY(${delta}px)`;
      }
    };

    const onEnd = () => {
      if (!isDragging) return;
      isDragging = false;
      sheet.style.transition = 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)';

      if (currentDeltaY > 110) {
        sheet.style.transform = 'translateY(100%)';
        setTimeout(() => {
          closeModal(backdrop.id);
          sheet.style.transform = '';
        }, 220);
      } else {
        sheet.style.transform = 'translateY(0)';
      }
    };

    // Touch
    handle.addEventListener('touchstart', e => onStart(e.touches[0].clientY), { passive: true });
    handle.addEventListener('touchmove', e => onMove(e.touches[0].clientY), { passive: true });
    handle.addEventListener('touchend', onEnd);

    // Mouse (per PC e Tablet con mouse)
    handle.addEventListener('mousedown', e => {
      onStart(e.clientY);
      const mouseMove = ev => onMove(ev.clientY);
      const mouseUp = () => {
        onEnd();
        window.removeEventListener('mousemove', mouseMove);
        window.removeEventListener('mouseup', mouseUp);
      };
      window.addEventListener('mousemove', mouseMove);
      window.addEventListener('mouseup', mouseUp);
    });
  });
}

function openModal(backdropId) {
  const el = document.getElementById(backdropId);
  el.classList.remove('hidden');
  const sheet = el.querySelector('.bottom-sheet');
  if (sheet) sheet.style.transform = 'translateY(0)';
}

function closeModal(backdropId) {
  document.getElementById(backdropId).classList.add('hidden');
}

// ==========================================================================
// BIND EVENTI INTERFACCIA
// ==========================================================================
function bindEvents() {
  // Navigazione mesi
  document.getElementById('prevMonth').addEventListener('click', () => {
    state.currentDate.setMonth(state.currentDate.getMonth() - 1);
    renderCalendar();
  });

  document.getElementById('nextMonth').addEventListener('click', () => {
    state.currentDate.setMonth(state.currentDate.getMonth() + 1);
    renderCalendar();
  });

  document.getElementById('btnToday').addEventListener('click', () => {
    state.currentDate = new Date();
    renderCalendar();
  });

  // Salto rapido a una data dalla prima pagina
  document.getElementById('quickDateInput').addEventListener('change', e => {
    const val = e.target.value;
    if (!val) return;
    const [y, m, d] = val.split('-').map(Number);
    state.currentDate = new Date(y, m - 1, d);
    renderCalendar();
    openDayModal(val);
  });

  // Filtro categoria in prima pagina
  document.getElementById('categoryFilter').addEventListener('change', e => {
    state.filterCategory = e.target.value;
    renderCalendar();
  });

  // FAB +
  document.getElementById('fabAdd').addEventListener('click', () => {
    openEventFormModal(null, state.selectedDateStr);
  });

  // Aggiungi dalla vista giornaliera
  document.getElementById('btnAddFromDay').addEventListener('click', () => {
    closeModal('dayModalBackdrop');
    openEventFormModal(null, state.selectedDateStr);
  });

  // Upload immagine AI
  document.getElementById('aiImageInput').addEventListener('change', e => {
    const file = e.target.files?.[0];
    if (file) handleAIImageUpload(file);
    e.target.value = '';
  });

  // Salva appuntamento
  document.getElementById('eventForm').addEventListener('submit', e => {
    e.preventDefault();
    const id = document.getElementById('eventId').value;
    const eventObj = {
      id: id || 'ev_' + Date.now(),
      title: document.getElementById('eventTitle').value.trim(),
      date: document.getElementById('eventDate').value,
      startTime: document.getElementById('eventStartTime').value,
      endTime: document.getElementById('eventEndTime').value,
      categoryId: document.getElementById('eventCategory').value,
      location: document.getElementById('eventLocation').value.trim(),
      notes: document.getElementById('eventNotes').value.trim()
    };

    if (id) {
      const idx = state.events.findIndex(ev => ev.id === id);
      if (idx !== -1) state.events[idx] = eventObj;
    } else {
      state.events.push(eventObj);
    }

    saveEvents();
    const [y, m, d] = eventObj.date.split('-').map(Number);
    state.currentDate = new Date(y, m - 1, d);
    renderCalendar();
    closeModal('eventModalBackdrop');
    openDayModal(eventObj.date);
    showToast('Appuntamento salvato');
  });

  // Elimina appuntamento
  document.getElementById('btnDeleteEvent').addEventListener('click', () => {
    const id = document.getElementById('eventId').value;
    const date = document.getElementById('eventDate').value;
    state.events = state.events.filter(ev => ev.id !== id);
    saveEvents();
    renderCalendar();
    closeModal('eventModalBackdrop');
    openDayModal(date);
    showToast('Appuntamento eliminato');
  });

  // Impostazioni
  document.getElementById('btnSettings').addEventListener('click', () => {
    openModal('settingsModalBackdrop');
  });

  document.querySelectorAll('.theme-option').forEach(btn => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeValue));
  });

  // Nuova categoria
  document.getElementById('btnAddCategory').addEventListener('click', () => {
    const nameInput = document.getElementById('newCatName');
    const name = nameInput.value.trim();
    const color = document.getElementById('newCatColorPicker').value.toUpperCase();

    if (!name) {
      showToast('Inserisci un nome per la categoria');
      return;
    }

    state.categories.push({
      id: 'cat_' + Date.now(),
      name,
      color
    });
    saveCategories();
    nameInput.value = '';
    renderCategoriesUI();
    renderCalendar();
    showToast('Categoria aggiunta');
  });

  // Salva API Keys
  document.getElementById('btnSaveApiKeys').addEventListener('click', () => {
    state.settings.aiProvider = document.getElementById('aiProviderSelect').value;
    state.settings.geminiKey = document.getElementById('geminiApiKey').value.trim();
    state.settings.groqKey = document.getElementById('groqApiKey').value.trim();
    saveSettings();
    showToast('Configurazione AI salvata');
  });

  // Chiusura modali cliccando sullo sfondo o sul bottone X
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });

  document.querySelectorAll('.sheet-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) closeModal(backdrop.id);
    });
  });
}

// ==========================================================================
// UTILITY
// ==========================================================================
function formatDateISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function hexToPastelRgba(hex, alpha = 0.2) {
  const clean = hex.replace('#', '');
  const bigint = parseInt(clean, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.add('hidden'), 2600);
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}