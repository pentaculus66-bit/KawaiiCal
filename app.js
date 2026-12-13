(function () {
  var STORAGE_KEYS = {
    EVENTS: 'kawaiical_events_v1',
    CATEGORIES: 'kawaiical_categories_v1',
    SETTINGS: 'kawaiical_settings_v1'
  };

  var DEFAULT_CATEGORIES = [
    { id: 'cat_personale', name: 'Personale', color: '#D0BCFF' },
    { id: 'cat_lavoro', name: 'Lavoro', color: '#A8D8EA' },
    { id: 'cat_salute', name: 'Salute & Visite', color: '#FFB7B2' },
    { id: 'cat_famiglia', name: 'Famiglia', color: '#B5EAD7' },
    { id: 'cat_scadenze', name: 'Scadenze', color: '#FFDAC1' }
  ];

  var state = {
    currentDate: new Date(),
    selectedDateStr: formatDateISO(new Date()),
    filterCategory: 'all',
    categories: DEFAULT_CATEGORIES.slice(),
    events: [],
    settings: {
      theme: 'auto',
      aiProvider: 'auto',
      geminiKey: '',
      groqKey: ''
    }
  };

  function boot() {
    loadState();
    applyTheme(state.settings.theme);
    renderCategoriesUI();
    renderCalendar();
    initColorWheel();
    bindEvents();
    initSwipeToCloseModals();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  function loadState() {
    try {
      var savedCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES));
      if (Array.isArray(savedCats) && savedCats.length > 0) {
        state.categories = savedCats;
      }
      var savedEvents = JSON.parse(localStorage.getItem(STORAGE_KEYS.EVENTS));
      if (Array.isArray(savedEvents)) {
        state.events = savedEvents;
      }
      var savedSettings = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS));
      if (savedSettings && typeof savedSettings === 'object') {
        state.settings.theme = savedSettings.theme || 'auto';
        state.settings.aiProvider = savedSettings.aiProvider || 'auto';
        state.settings.geminiKey = savedSettings.geminiKey || '';
        state.settings.groqKey = savedSettings.groqKey || '';
      }
    } catch (e) {}

    var aiProv = document.getElementById('aiProviderSelect');
    var gemKey = document.getElementById('geminiApiKey');
    var grqKey = document.getElementById('groqApiKey');
    var quickDate = document.getElementById('quickDateInput');

    if (aiProv) aiProv.value = state.settings.aiProvider;
    if (gemKey) gemKey.value = state.settings.geminiKey;
    if (grqKey) grqKey.value = state.settings.groqKey;
    if (quickDate) quickDate.value = state.selectedDateStr;
  }

  function saveCategories() {
    try { localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(state.categories)); } catch (e) {}
  }

  function saveEvents() {
    try { localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(state.events)); } catch (e) {}
  }

  function saveSettings() {
    try { localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings)); } catch (e) {}
  }

  function applyTheme(themePref) {
    state.settings.theme = themePref || 'auto';
    saveSettings();

    var effective = state.settings.theme;
    if (effective === 'auto') {
      var h = new Date().getHours();
      var sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      effective = (sysDark || h >= 20 || h < 7) ? 'dark' : 'light';
    }

    document.documentElement.setAttribute('data-theme', effective);
    var opts = document.querySelectorAll('.theme-option');
    for (var i = 0; i < opts.length; i++) {
      if (opts[i].getAttribute('data-theme-value') === state.settings.theme) {
        opts[i].classList.add('active');
      } else {
        opts[i].classList.remove('active');
      }
    }
    renderCalendar();
  }

  function renderCalendar() {
    var year = state.currentDate.getFullYear();
    var month = state.currentDate.getMonth();

    var labelEl = document.getElementById('currentMonthLabel');
    if (labelEl) {
      labelEl.textContent = new Intl.DateTimeFormat('it-IT', { month: 'long', year: 'numeric' }).format(new Date(year, month, 1));
    }

    var grid = document.getElementById('calendarGrid');
    if (!grid) return;
    grid.innerHTML = '';

    var firstDay = new Date(year, month, 1);
    var startWeekday = firstDay.getDay() - 1;
    if (startWeekday < 0) startWeekday = 6;

    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var daysInPrevMonth = new Date(year, month, 0).getDate();
    var todayStr = formatDateISO(new Date());

    for (var i = startWeekday - 1; i >= 0; i--) {
      grid.appendChild(createDayCell(new Date(year, month - 1, daysInPrevMonth - i), true, todayStr));
    }

    for (var d = 1; d <= daysInMonth; d++) {
      grid.appendChild(createDayCell(new Date(year, month, d), false, todayStr));
    }

    var total = grid.children.length;
    var rem = (7 - (total % 7)) % 7;
    for (var n = 1; n <= rem; n++) {
      grid.appendChild(createDayCell(new Date(year, month + 1, n), true, todayStr));
    }
  }

  function buildDayCellBackground(dayEvents) {
    if (!dayEvents || dayEvents.length === 0) return '';
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    var pastelColors = [];

    for (var i = 0; i < dayEvents.length; i++) {
      var cat = findCategory(dayEvents[i].categoryId) || state.categories[0];
      var baseHex = cat ? cat.color : '#D0BCFF';
      pastelColors.push(toPastelTint(baseHex, isDark));
    }

    if (pastelColors.length === 1) {
      return pastelColors[0];
    }

    var stops = [];
    var count = pastelColors.length;
    for (var j = 0; j < count; j++) {
      var startPct = ((j * 100) / count).toFixed(2);
      var endPct = (((j + 1) * 100) / count).toFixed(2);
      stops.push(pastelColors[j] + ' ' + startPct + '%');
      stops.push(pastelColors[j] + ' ' + endPct + '%');
    }
    return 'linear-gradient(to right, ' + stops.join(', ') + ')';
  }

  function createDayCell(dateObj, isOtherMonth, todayStr) {
    var dateStr = formatDateISO(dateObj);
    var cell = document.createElement('div');
    cell.className = 'day-cell';
    if (isOtherMonth) cell.className += ' other-month';
    if (dateStr === todayStr) cell.className += ' today';

    var dayEvents = getEventsForDate(dateStr);
    if (dayEvents.length > 0) {
      cell.className += ' has-events';
      cell.style.background = buildDayCellBackground(dayEvents);
    }

    var numEl = document.createElement('div');
    numEl.className = 'day-number';
    numEl.textContent = String(dateObj.getDate());
    cell.appendChild(numEl);

    var dotsWrap = document.createElement('div');
    dotsWrap.className = 'dots-container';

    for (var i = 0; i < dayEvents.length; i++) {
      var ev = dayEvents[i];
      var cat = findCategory(ev.categoryId) || state.categories[0];
      var dot = document.createElement('span');
      dot.className = 'cat-dot';
      dot.style.backgroundColor = cat ? cat.color : '#D0BCFF';
      dot.title = (ev.startTime || '') + ' - ' + (ev.title || '');
      dotsWrap.appendChild(dot);
    }

    cell.appendChild(dotsWrap);
    cell.addEventListener('click', function () {
      openDayModal(dateStr);
    });
    return cell;
  }

  function findCategory(id) {
    for (var i = 0; i < state.categories.length; i++) {
      if (state.categories[i].id === id) return state.categories[i];
    }
    return null;
  }

  function getEventsForDate(dateStr) {
    return state.events
      .filter(function (ev) { return ev.date === dateStr; })
      .filter(function (ev) { return state.filterCategory === 'all' || ev.categoryId === state.filterCategory; })
      .sort(function (a, b) { return (a.startTime || '00:00').localeCompare(b.startTime || '00:00'); });
  }

  function openDayModal(dateStr) {
    state.selectedDateStr = dateStr;
    var quickDate = document.getElementById('quickDateInput');
    if (quickDate) quickDate.value = dateStr;

    var parts = dateStr.split('-');
    var dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));

    var wdEl = document.getElementById('dayModalWeekday');
    var dtEl = document.getElementById('dayModalDateTitle');
    if (wdEl) wdEl.textContent = new Intl.DateTimeFormat('it-IT', { weekday: 'long' }).format(dateObj);
    if (dtEl) dtEl.textContent = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }).format(dateObj);

    var container = document.getElementById('dayEventsContainer');
    if (!container) return;
    container.innerHTML = '';

    var events = getEventsForDate(dateStr);
    if (events.length === 0) {
      container.innerHTML = '<div class="empty-day-state"><p>Nessun appuntamento in programma per questa giornata.</p></div>';
    } else {
      for (var i = 0; i < events.length; i++) {
        (function (ev) {
          var cat = findCategory(ev.categoryId) || { name: 'Generale', color: '#D0BCFF' };
          var card = document.createElement('article');
          card.className = 'day-event-card';
          card.style.setProperty('--cat-color', cat.color);
          card.style.backgroundColor = hexToPastelRgba(cat.color, 0.22);

          var timeRange = ev.endTime ? (ev.startTime + ' – ' + ev.endTime) : ev.startTime;
          card.innerHTML =
            '<div class="event-card-top">' +
              '<span class="event-time-badge" style="background:' + cat.color + '">' +
                '<span class="material-symbols-rounded" style="font-size:16px">schedule</span>' +
                escapeHtml(timeRange) +
              '</span>' +
              '<span class="event-cat-pill">' + escapeHtml(cat.name) + '</span>' +
            '</div>' +
            '<h4 class="event-full-title">' + escapeHtml(ev.title) + '</h4>' +
            (ev.location ? '<div class="event-location-line"><span class="material-symbols-rounded" style="font-size:17px">location_on</span>' + escapeHtml(ev.location) + '</div>' : '') +
            (ev.notes ? '<p class="event-full-notes">' + escapeHtml(ev.notes) + '</p>' : '');

          card.addEventListener('click', function () {
            closeModal('dayModalBackdrop');
            openEventFormModal(ev);
          });
          container.appendChild(card);
        })(events[i]);
      }
    }
    openModal('dayModalBackdrop');
  }

  function openEventFormModal(existingEvent, prefillDate) {
    var form = document.getElementById('eventForm');
    if (form) form.reset();
    var statusBanner = document.getElementById('aiStatusBanner');
    if (statusBanner) statusBanner.classList.add('hidden');
    renderCategoriesUI();

    var btnDelete = document.getElementById('btnDeleteEvent');
    if (existingEvent) {
      document.getElementById('eventModalTitle').textContent = 'Modifica Appuntamento';
      document.getElementById('eventId').value = existingEvent.id;
      document.getElementById('eventTitle').value = existingEvent.title || '';
      document.getElementById('eventDate').value = existingEvent.date || state.selectedDateStr;
      document.getElementById('eventStartTime').value = existingEvent.startTime || '09:00';
      document.getElementById('eventEndTime').value = existingEvent.endTime || '';
      document.getElementById('eventCategory').value = existingEvent.categoryId || state.categories[0].id;
      document.getElementById('eventLocation').value = existingEvent.location || '';
      document.getElementById('eventNotes').value = existingEvent.notes || '';
      if (btnDelete) btnDelete.classList.remove('hidden');
    } else {
      document.getElementById('eventModalTitle').textContent = 'Nuovo Appuntamento';
      document.getElementById('eventId').value = '';
      document.getElementById('eventDate').value = prefillDate || state.selectedDateStr || formatDateISO(new Date());
      document.getElementById('eventStartTime').value = '09:00';
      document.getElementById('eventEndTime').value = '10:00';
      if (btnDelete) btnDelete.classList.add('hidden');
    }
    openModal('eventModalBackdrop');
  }

  function initColorWheel() {
    var canvas = document.getElementById('colorWheelCanvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var radius = canvas.width / 2;

    for (var angle = 0; angle < 360; angle++) {
      var sAng = ((angle - 1) * Math.PI) / 180;
      var eAng = ((angle + 1) * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(radius, radius);
      ctx.arc(radius, radius, radius, sAng, eAng);
      ctx.closePath();
      var grad = ctx.createRadialGradient(radius, radius, 6, radius, radius, radius);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.55, 'hsl(' + angle + ', 85%, 78%)');
      grad.addColorStop(1, 'hsl(' + angle + ', 85%, 55%)');
      ctx.fillStyle = grad;
      ctx.fill();
    }

    var isPicking = false;
    function pickAt(cx, cy) {
      var rect = canvas.getBoundingClientRect();
      var x = Math.max(0, Math.min(canvas.width - 1, Math.round(((cx - rect.left) / rect.width) * canvas.width)));
      var y = Math.max(0, Math.min(canvas.height - 1, Math.round(((cy - rect.top) / rect.height) * canvas.height)));
      var px = ctx.getImageData(x, y, 1, 1).data;
      if (px[3] === 0) return;
      setPickedCategoryColor(rgbToHex(px[0], px[1], px[2]));
    }

    canvas.addEventListener('pointerdown', function (e) { isPicking = true; pickAt(e.clientX, e.clientY); });
    window.addEventListener('pointermove', function (e) { if (isPicking) pickAt(e.clientX, e.clientY); });
    window.addEventListener('pointerup', function () { isPicking = false; });

    var picker = document.getElementById('newCatColorPicker');
    if (picker) {
      picker.addEventListener('input', function (e) { setPickedCategoryColor(e.target.value.toUpperCase()); });
    }
  }

  function setPickedCategoryColor(hex) {
    var picker = document.getElementById('newCatColorPicker');
    var label = document.getElementById('newCatHexLabel');
    var dot = document.getElementById('wheelPreviewDot');
    if (picker) picker.value = hex;
    if (label) label.textContent = hex;
    if (dot) dot.style.backgroundColor = hex;
  }

  function updateFilterTriggerUI() {
    var dot = document.getElementById('categoryFilterDot');
    var label = document.getElementById('categoryFilterLabel');
    if (!dot || !label) return;

    if (state.filterCategory === 'all') {
      dot.classList.add('hidden');
      dot.style.backgroundColor = '';
      label.textContent = 'Tutte le categorie';
    } else {
      var selected = findCategory(state.filterCategory);
      if (selected) {
        dot.classList.remove('hidden');
        dot.style.backgroundColor = selected.color;
        label.textContent = selected.name;
      } else {
        state.filterCategory = 'all';
        dot.classList.add('hidden');
        label.textContent = 'Tutte le categorie';
      }
    }
  }

  function renderCustomFilterMenu() {
    var menu = document.getElementById('categoryFilterMenu');
    if (!menu) return;
    menu.innerHTML = '';

    var allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'dropdown-item' + (state.filterCategory === 'all' ? ' selected' : '');
    allBtn.setAttribute('role', 'option');
    allBtn.innerHTML =
      '<span class="dropdown-item-left">' +
        '<span class="material-symbols-rounded" style="font-size:18px;color:var(--primary)">apps</span>' +
        '<span>Tutte le categorie</span>' +
      '</span>' +
      (state.filterCategory === 'all' ? '<span class="material-symbols-rounded" style="font-size:18px">check</span>' : '');

    allBtn.addEventListener('click', function () {
      state.filterCategory = 'all';
      updateFilterTriggerUI();
      renderCustomFilterMenu();
      closeFilterMenu();
      renderCalendar();
    });
    menu.appendChild(allBtn);

    for (var i = 0; i < state.categories.length; i++) {
      (function (cat) {
        var isSel = state.filterCategory === cat.id;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dropdown-item' + (isSel ? ' selected' : '');
        btn.setAttribute('role', 'option');
        btn.innerHTML =
          '<span class="dropdown-item-left">' +
            '<span class="cat-dot" style="width:12px;height:12px;background:' + cat.color + '"></span>' +
            '<span>' + escapeHtml(cat.name) + '</span>' +
          '</span>' +
          (isSel ? '<span class="material-symbols-rounded" style="font-size:18px">check</span>' : '');

        btn.addEventListener('click', function () {
          state.filterCategory = cat.id;
          updateFilterTriggerUI();
          renderCustomFilterMenu();
          closeFilterMenu();
          renderCalendar();
        });
        menu.appendChild(btn);
      })(state.categories[i]);
    }
  }

  function openFilterMenu() {
    renderCustomFilterMenu();
    var menu = document.getElementById('categoryFilterMenu');
    var trigger = document.getElementById('categoryFilterTrigger');
    if (menu) menu.classList.remove('hidden');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
  }

  function closeFilterMenu() {
    var menu = document.getElementById('categoryFilterMenu');
    var trigger = document.getElementById('categoryFilterTrigger');
    if (menu) menu.classList.add('hidden');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  }

  function renderCategoriesUI() {
    if (!findCategory(state.filterCategory)) {
      state.filterCategory = 'all';
    }
    updateFilterTriggerUI();
    renderCustomFilterMenu();

    var eventCatSelect = document.getElementById('eventCategory');
    var settingsList = document.getElementById('categoriesList');

    if (eventCatSelect) {
      var prevE = eventCatSelect.value;
      eventCatSelect.innerHTML = '';
      for (var j = 0; j < state.categories.length; j++) {
        var cj = state.categories[j];
        var optE = document.createElement('option');
        optE.value = cj.id;
        optE.textContent = cj.name;
        eventCatSelect.appendChild(optE);
      }
      if (prevE) eventCatSelect.value = prevE;
    }

    if (settingsList) {
      settingsList.innerHTML = '';
      for (var k = 0; k < state.categories.length; k++) {
        (function (cat) {
          var row = document.createElement('div');
          row.className = 'category-item-row';
          row.innerHTML =
            '<div class="category-item-left">' +
              '<span class="category-swatch" style="background:' + cat.color + '"></span>' +
              '<span>' + escapeHtml(cat.name) + '</span>' +
            '</div>' +
            (state.categories.length > 1
              ? '<button type="button" class="icon-btn" aria-label="Elimina categoria"><span class="material-symbols-rounded" style="font-size:20px">delete</span></button>'
              : '');

          var delBtn = row.querySelector('button');
          if (delBtn) {
            delBtn.addEventListener('click', function () {
              state.categories = state.categories.filter(function (item) { return item.id !== cat.id; });
              if (state.filterCategory === cat.id) state.filterCategory = 'all';
              saveCategories();
              renderCategoriesUI();
              renderCalendar();
              showToast('Categoria rimossa');
            });
          }
          settingsList.appendChild(row);
        })(state.categories[k]);
      }
    }
  }

  async function handleAIImageUpload(file) {
    if (!file) return;
    var statusEl = document.getElementById('aiStatusBanner');
    if (statusEl) {
      statusEl.classList.remove('hidden');
      statusEl.textContent = '✨ Analisi immagine in corso...';
    }

    var geminiKey = state.settings.geminiKey;
    var groqKey = state.settings.groqKey;
    var aiProvider = state.settings.aiProvider;

    if (!geminiKey && !groqKey) {
      if (statusEl) statusEl.textContent = '⚠️ Inserisci una chiave API Gemini o Groq nelle Impostazioni.';
      return;
    }

    try {
      var dataUrl = await resizeImageToBase64(file, 1280);
      var base64Clean = dataUrl.split(',')[1];
      var catList = state.categories.map(function (c) { return c.id + ' (' + c.name + ')'; }).join(', ');
      var todayIso = formatDateISO(new Date());

      var prompt =
        'Estrai i dati dell\'appuntamento dall\'immagine. Oggi è ' + todayIso + '. ' +
        'Rispondi SOLO con JSON valido: {"title":"","date":"YYYY-MM-DD","startTime":"HH:MM","endTime":"HH:MM","location":"","notes":"","categoryId":"scegli tra: ' + catList + '"}';

      var extracted = null;
      if (aiProvider === 'gemini' || (aiProvider === 'auto' && geminiKey)) {
        try {
          extracted = await callGeminiWithFallback(geminiKey, base64Clean, 'image/jpeg', prompt);
        } catch (err) {
          if (aiProvider === 'auto' && groqKey) {
            extracted = await callGroqWithFallback(groqKey, dataUrl, prompt);
          } else {
            throw err;
          }
        }
      } else if (groqKey) {
        extracted = await callGroqWithFallback(groqKey, dataUrl, prompt);
      }

      if (extracted) {
        if (extracted.title) document.getElementById('eventTitle').value = extracted.title;
        if (extracted.date && /^\d{4}-\d{2}-\d{2}$/.test(extracted.date)) document.getElementById('eventDate').value = extracted.date;
        if (extracted.startTime && /^\d{2}:\d{2}$/.test(extracted.startTime)) document.getElementById('eventStartTime').value = extracted.startTime;
        if (extracted.endTime && /^\d{2}:\d{2}$/.test(extracted.endTime)) document.getElementById('eventEndTime').value = extracted.endTime;
        if (extracted.location) document.getElementById('eventLocation').value = extracted.location;
        if (extracted.notes) document.getElementById('eventNotes').value = extracted.notes;
        if (extracted.categoryId && findCategory(extracted.categoryId)) document.getElementById('eventCategory').value = extracted.categoryId;
        if (statusEl) statusEl.textContent = '✅ Dati estratti! Controlla e salva.';
      }
    } catch (e) {
      if (statusEl) statusEl.textContent = '❌ Errore AI: ' + (e.message || 'Controlla la chiave API.');
    }
  }

  async function callGeminiWithFallback(apiKey, base64Data, mimeType, prompt) {
    var models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
    var lastErr = null;
    for (var i = 0; i < models.length; i++) {
      try {
        var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + models[i] + ':generateContent?key=' + encodeURIComponent(apiKey);
        var res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data: base64Data } }] }],
            generationConfig: { temperature: 0.1, responseMimeType: 'application/json' }
          })
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        var data = await res.json();
        var raw = (((data.candidates || [])[0] || {}).content || {}).parts;
        return parseCleanJSON((raw && raw[0] && raw[0].text) || '');
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error('Gemini non disponibile');
  }

  async function callGroqWithFallback(apiKey, dataUrl, prompt) {
    var models = [
      'meta-llama/llama-4-scout-17b-16e-instruct',
      'meta-llama/llama-4-maverick-17b-128e-instruct',
      'llama-3.2-90b-vision-preview'
    ];
    var lastErr = null;
    for (var i = 0; i < models.length; i++) {
      try {
        var res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
          body: JSON.stringify({
            model: models[i],
            temperature: 0.1,
            response_format: { type: 'json_object' },
            messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: dataUrl } }] }]
          })
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        var data = await res.json();
        var raw = (((data.choices || [])[0] || {}).message || {}).content || '';
        return parseCleanJSON(raw);
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error('Groq non disponibile');
  }

  function parseCleanJSON(text) {
    return JSON.parse(text.replace(/```json/gi, '').replace(/```/g, '').trim());
  }

  function resizeImageToBase64(file, maxSide) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function (e) {
        var img = new Image();
        img.onload = function () {
          var w = img.width;
          var h = img.height;
          if (w > maxSide || h > maxSide) {
            if (w > h) { h = Math.round((h * maxSide) / w); w = maxSide; }
            else { w = Math.round((w * maxSide) / h); h = maxSide; }
          }
          var c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function initSwipeToCloseModals() {
    var sheets = document.querySelectorAll('.bottom-sheet');
    for (var i = 0; i < sheets.length; i++) {
      (function (sheet) {
        var handle = sheet.querySelector('[data-drag-handle]');
        var backdrop = sheet.parentElement;
        if (!handle || !backdrop) return;
        var startY = 0;
        var deltaY = 0;
        var dragging = false;

        function onStart(y) { dragging = true; startY = y; deltaY = 0; sheet.style.transition = 'none'; }
        function onMove(y) {
          if (!dragging) return;
          var d = y - startY;
          if (d > 0) { deltaY = d; sheet.style.transform = 'translateY(' + d + 'px)'; }
        }
        function onEnd() {
          if (!dragging) return;
          dragging = false;
          sheet.style.transition = 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)';
          if (deltaY > 110) {
            sheet.style.transform = 'translateY(100%)';
            setTimeout(function () { closeModal(backdrop.id); sheet.style.transform = ''; }, 220);
          } else {
            sheet.style.transform = 'translateY(0)';
          }
        }

        handle.addEventListener('touchstart', function (e) { onStart(e.touches[0].clientY); }, { passive: true });
        handle.addEventListener('touchmove', function (e) { onMove(e.touches[0].clientY); }, { passive: true });
        handle.addEventListener('touchend', onEnd);
        handle.addEventListener('mousedown', function (e) {
          onStart(e.clientY);
          function mm(ev) { onMove(ev.clientY); }
          function mu() { onEnd(); window.removeEventListener('mousemove', mm); window.removeEventListener('mouseup', mu); }
          window.addEventListener('mousemove', mm);
          window.addEventListener('mouseup', mu);
        });
      })(sheets[i]);
    }
  }

  function openModal(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('hidden');
    var sheet = el.querySelector('.bottom-sheet');
    if (sheet) sheet.style.transform = 'translateY(0)';
  }

  function closeModal(id) {
    var el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  }

  function onClick(id, fn) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  }

  function bindEvents() {
    onClick('prevMonth', function () { state.currentDate.setMonth(state.currentDate.getMonth() - 1); renderCalendar(); });
    onClick('nextMonth', function () { state.currentDate.setMonth(state.currentDate.getMonth() + 1); renderCalendar(); });
    onClick('btnToday', function () { state.currentDate = new Date(); renderCalendar(); });

    var quickDate = document.getElementById('quickDateInput');
    if (quickDate) {
      quickDate.addEventListener('change', function (e) {
        var val = e.target.value;
        if (!val) return;
        var p = val.split('-');
        state.currentDate = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
        renderCalendar();
        openDayModal(val);
      });
    }

    onClick('categoryFilterTrigger', function (e) {
      e.stopPropagation();
      var menu = document.getElementById('categoryFilterMenu');
      if (menu && !menu.classList.contains('hidden')) {
        closeFilterMenu();
      } else {
        openFilterMenu();
      }
    });

    document.addEventListener('click', function (e) {
      var wrap = document.getElementById('categoryFilterDropdown');
      if (wrap && !wrap.contains(e.target)) {
        closeFilterMenu();
      }
    });

    onClick('fabAdd', function () { openEventFormModal(null, state.selectedDateStr); });
    onClick('btnAddFromDay', function () { closeModal('dayModalBackdrop'); openEventFormModal(null, state.selectedDateStr); });

    var aiImg = document.getElementById('aiImageInput');
    if (aiImg) {
      aiImg.addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0];
        if (f) handleAIImageUpload(f);
        e.target.value = '';
      });
    }

    var evForm = document.getElementById('eventForm');
    if (evForm) {
      evForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var id = document.getElementById('eventId').value;
        var evObj = {
          id: id || ('ev_' + Date.now()),
          title: document.getElementById('eventTitle').value.trim(),
          date: document.getElementById('eventDate').value,
          startTime: document.getElementById('eventStartTime').value,
          endTime: document.getElementById('eventEndTime').value,
          categoryId: document.getElementById('eventCategory').value,
          location: document.getElementById('eventLocation').value.trim(),
          notes: document.getElementById('eventNotes').value.trim()
        };

        if (id) {
          for (var i = 0; i < state.events.length; i++) {
            if (state.events[i].id === id) { state.events[i] = evObj; break; }
          }
        } else {
          state.events.push(evObj);
        }

        saveEvents();
        var p = evObj.date.split('-');
        state.currentDate = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
        renderCalendar();
        closeModal('eventModalBackdrop');
        openDayModal(evObj.date);
        showToast('Appuntamento salvato');
      });
    }

    onClick('btnDeleteEvent', function () {
      var id = document.getElementById('eventId').value;
      var date = document.getElementById('eventDate').value;
      state.events = state.events.filter(function (ev) { return ev.id !== id; });
      saveEvents();
      renderCalendar();
      closeModal('eventModalBackdrop');
      openDayModal(date);
      showToast('Appuntamento eliminato');
    });

    onClick('btnSettings', function () { openModal('settingsModalBackdrop'); });

    var tOpts = document.querySelectorAll('.theme-option');
    for (var i = 0; i < tOpts.length; i++) {
      tOpts[i].addEventListener('click', function () {
        applyTheme(this.getAttribute('data-theme-value'));
      });
    }

    onClick('btnAddCategory', function () {
      var nameInput = document.getElementById('newCatName');
      var name = nameInput ? nameInput.value.trim() : '';
      var color = document.getElementById('newCatColorPicker').value.toUpperCase();
      if (!name) { showToast('Inserisci un nome per la categoria'); return; }
      state.categories.push({ id: 'cat_' + Date.now(), name: name, color: color });
      saveCategories();
      nameInput.value = '';
      renderCategoriesUI();
      renderCalendar();
      showToast('Categoria aggiunta');
    });

    onClick('btnSaveApiKeys', function () {
      state.settings.aiProvider = document.getElementById('aiProviderSelect').value;
      state.settings.geminiKey = document.getElementById('geminiApiKey').value.trim();
      state.settings.groqKey = document.getElementById('groqApiKey').value.trim();
      saveSettings();
      showToast('Configurazione AI salvata');
    });

    var closeBtns = document.querySelectorAll('[data-close-modal]');
    for (var j = 0; j < closeBtns.length; j++) {
      closeBtns[j].addEventListener('click', function () {
        closeModal(this.getAttribute('data-close-modal'));
      });
    }

    var backdrops = document.querySelectorAll('.sheet-backdrop');
    for (var k = 0; k < backdrops.length; k++) {
      backdrops[k].addEventListener('click', function (e) {
        if (e.target === this) closeModal(this.id);
      });
    }
  }

  function formatDateISO(date) {
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1);
    if (m.length < 2) m = '0' + m;
    var d = String(date.getDate());
    if (d.length < 2) d = '0' + d;
    return y + '-' + m + '-' + d;
  }

  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(function (v) {
      var s = v.toString(16);
      return s.length < 2 ? '0' + s : s;
    }).join('').toUpperCase();
  }

  function toPastelTint(hex, isDark) {
    var clean = (hex || '#D0BCFF').replace('#', '');
    var bigint = parseInt(clean, 16);
    var r = (bigint >> 16) & 255;
    var g = (bigint >> 8) & 255;
    var b = bigint & 255;
    if (isDark) {
      // Mantiene la tinta pastello ben visibile su fondo scuro OLED
      return 'rgba(' + r + ', ' + g + ', ' + b + ', 0.42)';
    }
    // Miscela morbida col bianco (72% colore categoria + 28% bianco) per ottenere una tinta pastello piena e nitida
    var pr = Math.round(r * 0.72 + 255 * 0.28);
    var pg = Math.round(g * 0.72 + 255 * 0.28);
    var pb = Math.round(b * 0.72 + 255 * 0.28);
    return 'rgb(' + pr + ', ' + pg + ', ' + pb + ')';
  }

  function hexToPastelRgba(hex, alpha) {
    var clean = (hex || '#D0BCFF').replace('#', '');
    var bigint = parseInt(clean, 16);
    var r = (bigint >> 16) & 255;
    var g = (bigint >> 8) & 255;
    var b = bigint & 255;
    return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }

  function showToast(msg) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(function () { toast.classList.add('hidden'); }, 2600);
  }
})();
