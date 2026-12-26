(function () {
  var STORAGE_KEYS = {
    EVENTS: 'kawaiical_events_v1',
    CATEGORIES: 'kawaiical_categories_v1',
    SETTINGS: 'kawaiical_settings_v1',
    FIRED_REMINDERS: 'kawaiical_fired_reminders_v1'
  };

  var DEFAULT_CATEGORIES = [
    { id: 'cat_personale', name: 'Personale', color: '#D0BCFF', calendarAccount: '' },
    { id: 'cat_lavoro', name: 'Lavoro', color: '#A8D8EA', calendarAccount: '' },
    { id: 'cat_salute', name: 'Salute & Visite', color: '#FFB7B2', calendarAccount: '' },
    { id: 'cat_famiglia', name: 'Famiglia', color: '#B5EAD7', calendarAccount: '' },
    { id: 'cat_scadenze', name: 'Scadenze', color: '#FFDAC1', calendarAccount: '' }
  ];

  var BUILTIN_SKINS = [
    {
      id: 'lavanda',
      name: 'Lavanda Kawaii',
      subtitle: 'Agenda Expressive',
      logo: { body: '#D0BCFF', header: '#9A82DB', ring: '#6750A4' },
      light: {
        bgPage: '#FAF7FF',
        bgSurface: '#FFFFFF',
        bgSurfaceContainer: '#F3EDFF',
        bgSurfaceVariant: '#EDE4FF',
        primary: '#7B5EA7',
        onPrimary: '#FFFFFF',
        primaryContainer: '#EADDFF',
        onPrimaryContainer: '#28104E',
        secondaryContainer: '#F5E6F7',
        onSecondaryContainer: '#331B38'
      },
      dark: {
        bgPage: '#000000',
        bgSurface: '#121016',
        bgSurfaceContainer: '#1B1822',
        bgSurfaceVariant: '#25202E',
        primary: '#D0BCFF',
        onPrimary: '#381E72',
        primaryContainer: '#4A337F',
        onPrimaryContainer: '#EADDFF',
        secondaryContainer: '#38283D',
        onSecondaryContainer: '#F4D9FA'
      }
    },
    {
      id: 'menta',
      name: 'Menta Boschi',
      subtitle: 'Agenda Expressive',
      logo: { body: '#A8E6CF', header: '#68B99A', ring: '#2E7D60' },
      light: {
        bgPage: '#F4FBF8',
        bgSurface: '#FFFFFF',
        bgSurfaceContainer: '#E6F5EE',
        bgSurfaceVariant: '#D8EFE5',
        primary: '#2E7D60',
        onPrimary: '#FFFFFF',
        primaryContainer: '#C8F0DF',
        onPrimaryContainer: '#093826',
        secondaryContainer: '#E2F3EC',
        onSecondaryContainer: '#163529'
      },
      dark: {
        bgPage: '#000000',
        bgSurface: '#0E1512',
        bgSurfaceContainer: '#15201B',
        bgSurfaceVariant: '#1E2C26',
        primary: '#98E5C5',
        onPrimary: '#083825',
        primaryContainer: '#1B523C',
        onPrimaryContainer: '#C8F0DF',
        secondaryContainer: '#22362E',
        onSecondaryContainer: '#D2EFE3'
      }
    },
    {
      id: 'pesca',
      name: 'Pesca Tramonto',
      subtitle: 'Agenda Expressive',
      logo: { body: '#FFCCB6', header: '#E8997B', ring: '#A85438' },
      light: {
        bgPage: '#FFF8F5',
        bgSurface: '#FFFFFF',
        bgSurfaceContainer: '#FCECE5',
        bgSurfaceVariant: '#F8DFD4',
        primary: '#B55B3D',
        onPrimary: '#FFFFFF',
        primaryContainer: '#FFD8C9',
        onPrimaryContainer: '#411506',
        secondaryContainer: '#FDE8DF',
        onSecondaryContainer: '#3D1E14'
      },
      dark: {
        bgPage: '#000000',
        bgSurface: '#16110F',
        bgSurfaceContainer: '#221916',
        bgSurfaceVariant: '#2E221E',
        primary: '#FFB59B',
        onPrimary: '#4B1807',
        primaryContainer: '#6B2B16',
        onPrimaryContainer: '#FFD8C9',
        secondaryContainer: '#3B2620',
        onSecondaryContainer: '#FBDCD1'
      }
    },
    {
      id: 'cielo',
      name: 'Cielo Nordico',
      subtitle: 'Agenda Expressive',
      logo: { body: '#B5D8FF', header: '#76A9E2', ring: '#34659E' },
      light: {
        bgPage: '#F5F9FF',
        bgSurface: '#FFFFFF',
        bgSurfaceContainer: '#E8F1FC',
        bgSurfaceVariant: '#DCE8F8',
        primary: '#3B6EA8',
        onPrimary: '#FFFFFF',
        primaryContainer: '#D3E4FF',
        onPrimaryContainer: '#092B52',
        secondaryContainer: '#E4EEFA',
        onSecondaryContainer: '#182D47'
      },
      dark: {
        bgPage: '#000000',
        bgSurface: '#0F1318',
        bgSurfaceContainer: '#161D26',
        bgSurfaceVariant: '#1F2834',
        primary: '#A6CCFF',
        onPrimary: '#08305E',
        primaryContainer: '#1E487B',
        onPrimaryContainer: '#D3E4FF',
        secondaryContainer: '#222F40',
        onSecondaryContainer: '#D5E5FA'
      }
    },
    {
      id: 'ciliegio',
      name: 'Rosa Ciliegio',
      subtitle: 'Agenda Expressive',
      logo: { body: '#FFC4D6', header: '#E489A6', ring: '#A34364' },
      light: {
        bgPage: '#FFF6F9',
        bgSurface: '#FFFFFF',
        bgSurfaceContainer: '#FCE9F0',
        bgSurfaceVariant: '#F8DCE6',
        primary: '#AD496B',
        onPrimary: '#FFFFFF',
        primaryContainer: '#FFD9E4',
        onPrimaryContainer: '#430D22',
        secondaryContainer: '#FCE6EE',
        onSecondaryContainer: '#3F1827'
      },
      dark: {
        bgPage: '#000000',
        bgSurface: '#171013',
        bgSurfaceContainer: '#23171C',
        bgSurfaceVariant: '#2F2026',
        primary: '#FFB1C9',
        onPrimary: '#4D1128',
        primaryContainer: '#6D243F',
        onPrimaryContainer: '#FFD9E4',
        secondaryContainer: '#3C222C',
        onSecondaryContainer: '#FAD9E4'
      }
    }
  ];

  // Cache di sessione per evitare chiamate ripetute a /models e velocizzare l'AI
  var aiRuntimeCache = {
    geminiModels: null,
    geminiPreferredVersion: 'v1beta',
    groqModels: null
  };

  var state = {
    currentDate: new Date(),
    selectedDateStr: formatDateISO(new Date()),
    filterCategory: 'all',
    multiSelectActive: false,
    selectedDays: [],
    pendingMultiDayDates: null,
    pendingDeleteEvent: null,
    batchExtractedItems: [],
    icsImportedItems: [],
    categories: DEFAULT_CATEGORIES.slice(),
    events: [],
    settings: {
      theme: 'auto',
      skinId: 'lavanda',
      customSkin: null,
      aiProvider: 'auto',
      geminiKey: '',
      groqKey: ''
    }
  };

  function boot() {
    loadState();
    renderSkinSelectorUI();
    applyTheme(state.settings.theme);
    renderCategoriesUI();
    renderCalendar();
    if (typeof window.flushPendingWatchEvent === 'function') {
      window.flushPendingWatchEvent();
    }
    initMonthSwipe();
    initColorWheel();
    bindEvents();
    initWatchSyncUI();
    initHeaderEventSearch();
    initSwipeToCloseModals();
    bindHomeCardReorderGestures();
    syncNativeAlarms();
    syncEventsToAndroidWidget();
    startWebFallbackReminderLoop();
    setInterval(renderUpcomingSection, 60000);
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
        state.settings.skinId = savedSettings.skinId || 'lavanda';
        state.settings.customSkin = savedSettings.customSkin || null;
        state.settings.aiProvider = savedSettings.aiProvider || 'auto';
        state.settings.geminiKey = (savedSettings.geminiKey || '').trim();
        state.settings.groqKey = (savedSettings.groqKey || '').trim();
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
    syncNativeAlarms();
  }

  function getAllMergedEvents() {
    var local = Array.isArray(state.events) ? state.events : [];
    if (typeof window.mergeWithGoogleCalendar === 'function') {
      return window.mergeWithGoogleCalendar(local);
    }
    return local;
  }

  function findEventInMergedList(eventId) {
    var all = getAllMergedEvents();
    for (var i = 0; i < all.length; i++) {
      if (String(all[i].id) === String(eventId)) return all[i];
    }
    return null;
  }

  function getLinkedEvents(ev) {
    if (!ev) return [];
    if (ev.source === 'google_calendar' && ev.systemEventId) {
      return getAllMergedEvents().filter(function (item) {
        return item.source === 'google_calendar' && Number(item.systemEventId) === Number(ev.systemEventId);
      });
    }
    if (ev.groupId) {
      return state.events.filter(function (item) {
        return item.groupId === ev.groupId;
      });
    }
    return [];
  }

  window.onAndroidCalendarReady = function () {
    if (typeof window.getGoogleCalendarAccounts === 'function') {
      window.getGoogleCalendarAccounts(true);
    }
    renderCategoriesUI();
    renderCalendar();
    syncEventsToAndroidWidget();
    syncEventsToWatchJsonBin();
    if (typeof showToast === 'function') {
      showToast('Google Calendar collegato!');
    }
  };

  window.onKawaiiSharedText = function (text) {
    if (!text) return;
    openEventFormModal(null, state.selectedDateStr);
    var notesEl = document.getElementById('eventNotes');
    if (notesEl) {
      notesEl.value = String(text).trim();
    }
    if (typeof showToast === 'function') {
      showToast('Testo importato nel nuovo evento');
    }
  };

  function syncEventsToAndroidWidget() {
    try {
      if (!window.KawaiiWidgetBridge || typeof window.KawaiiWidgetBridge.updateEvents !== 'function') {
        return;
      }
      var mergedEvents = getAllMergedEvents();
      var todayIso = formatDateISO(new Date());
      var upcoming = mergedEvents
        .filter(function (ev) { return ev && ev.date && ev.date >= todayIso; })
        .sort(function (a, b) {
          return a.date.localeCompare(b.date) || (a.startTime || '').localeCompare(b.startTime || '');
        })
        .slice(0, 12)
        .map(function (ev) {
          var cat = typeof findCategory === 'function' ? findCategory(ev.categoryId) : null;
          return {
            title: ev.title || 'Evento',
            date: ev.date || todayIso,
            startTime: ev.startTime || '',
            categoryName: cat ? cat.name : '',
            categoryColor: cat ? cat.color : (ev.categoryColor || '#9A82DB')
          };
        });

      window.KawaiiWidgetBridge.updateEvents(JSON.stringify(upcoming));

      if (typeof window.KawaiiWidgetBridge.updateWeekData === 'function') {
        var now = new Date();
        var dayOfWeek = now.getDay();
        var diffToMon = (dayOfWeek === 0 ? -6 : 1 - dayOfWeek);
        var monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon);
        var sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
        var monIso = formatDateISO(monday);
        var sunIso = formatDateISO(sunday);

        var weekEvents = mergedEvents
          .filter(function (ev) { return ev && ev.date && ev.date >= monIso && ev.date <= sunIso; })
          .map(function (ev) {
            var cat = typeof findCategory === 'function' ? findCategory(ev.categoryId) : null;
            return {
              date: ev.date,
              title: ev.title || 'Evento',
              categoryId: ev.categoryId || '',
              categoryName: cat ? cat.name : '',
              categoryColor: cat ? cat.color : (ev.categoryColor || '#9A82DB')
            };
          });

        var cats = (state.categories || []).map(function (c) {
          return {
            id: c.id || '',
            name: c.name || '',
            color: c.color || '#9A82DB'
          };
        });

        window.KawaiiWidgetBridge.updateWeekData(JSON.stringify({
          events: weekEvents,
          categories: cats
        }));
      }
    } catch (_err) {}
  }

  function buildWatchSnapshotPayload() {
    var now = Date.now();
    var upcoming = getAllMergedEvents()
      .map(function (ev) {
        return { ev: ev, ms: parseEventDateTimeMs(ev) };
      })
      .filter(function (x) { return !isNaN(x.ms) && x.ms >= now - 60000; })
      .sort(function (a, b) { return a.ms - b.ms; });

    function mapWatchItem(ev) {
      var cat = findCategory(ev.categoryId) || { name: 'Agenda', color: ev.categoryColor || '#D0BCFF' };
      return {
        id: ev.id || '',
        title: ev.title || 'Evento',
        date: ev.date || '',
        startTime: ev.startTime || '',
        endTime: ev.endTime || '',
        categoryName: cat.name || 'Agenda',
        categoryColor: ev.categoryColor || cat.color || '#D0BCFF',
        location: ev.location || '',
        notes: ev.notes || ''
      };
    }

    var next = upcoming.length > 0 ? mapWatchItem(upcoming[0].ev) : null;
    var queue = upcoming.slice(1, 5).map(function (x) { return mapWatchItem(x.ev); });

    return {
      updatedAt: now,
      next: next,
      queue: queue,
      remainingCount: Math.max(0, upcoming.length - 1)
    };
  }

  function syncEventsToWatchJsonBin() {
    try {
      if (!window.KawaiiBridge || typeof window.KawaiiBridge.pushSnapshot !== 'function') return;
      var payload = buildWatchSnapshotPayload();
      window.KawaiiBridge.pushSnapshot(JSON.stringify(payload));
    } catch (_err) {}
  }

  function initWatchSyncUI() {
    var keyInput = document.getElementById('jbAccessKey');
    var binInput = document.getElementById('jbBinId');
    var statusEl = document.getElementById('jbStatus');
    var btnSave = document.getElementById('btnSaveJsonBin');
    var btnCreate = document.getElementById('btnCreateJsonBin');
    var btnPush = document.getElementById('btnPushWatchNow');
    var bridge = window.KawaiiBridge;

    if (!keyInput || !binInput) return;

    function loadWatchConfigIntoInputs() {
      if (!bridge || typeof bridge.getConfig !== 'function') return;
      try {
        var cfg = JSON.parse(bridge.getConfig() || '{}');
        keyInput.value = cfg.accessKey || '';
        binInput.value = cfg.binId || '';
      } catch (_e) {}
    }

    loadWatchConfigIntoInputs();

    if (btnSave) {
      btnSave.addEventListener('click', function () {
        if (!bridge) {
          showToast('Disponibile solo nell\'app Android');
          return;
        }
        bridge.saveConfig(binInput.value.trim(), keyInput.value.trim());
        if (statusEl) statusEl.textContent = 'Impostazioni salvate in locale.';
        showToast('Configurazione Watch salvata');
      });
    }

    if (btnCreate) {
      btnCreate.addEventListener('click', function () {
        if (!bridge) {
          showToast('Disponibile solo nell\'app Android');
          return;
        }
        bridge.saveConfig(binInput.value.trim(), keyInput.value.trim());
        if (statusEl) statusEl.textContent = 'Creazione nuovo Bin in corso...';
        btnCreate.disabled = true;
        bridge.createBin(JSON.stringify(buildWatchSnapshotPayload()));
      });
    }

    if (btnPush) {
      btnPush.addEventListener('click', function () {
        if (!bridge) {
          showToast('Disponibile solo nell\'app Android');
          return;
        }
        bridge.saveConfig(binInput.value.trim(), keyInput.value.trim());
        if (statusEl) statusEl.textContent = 'Sincronizzazione in corso...';
        btnPush.disabled = true;
        bridge.pushSnapshot(JSON.stringify(buildWatchSnapshotPayload()));
      });
    }

    window.addEventListener('onJsonBinCreated', function (e) {
      if (btnCreate) btnCreate.disabled = false;
      var d = (e && e.detail) || {};
      if (d.ok && d.binId) {
        binInput.value = d.binId;
        if (statusEl) statusEl.textContent = '✅ Nuovo Bin creato: ' + d.binId;
        showToast('Bin creato e collegato!');
      } else {
        if (statusEl) statusEl.textContent = '❌ Errore creazione: ' + (d.error || 'sconosciuto');
      }
    });

    window.addEventListener('onJsonBinPushed', function (e) {
      if (btnPush) btnPush.disabled = false;
      var d = (e && e.detail) || {};
      if (d.ok) {
        if (statusEl) statusEl.textContent = '✅ Watch sincronizzato!';
        showToast('Snapshot inviato allo smartwatch');
      } else {
        if (statusEl) statusEl.textContent = '❌ Errore sync: ' + (d.error || ('HTTP ' + (d.code || '?')));
      }
    });
  }

  function saveEvents() {
    try { localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(state.events)); } catch (e) {}
    syncNativeAlarms();
    syncEventsToAndroidWidget();
    syncEventsToWatchJsonBin();
  }

  function saveSettings() {
    try { localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings)); } catch (e) {}
  }

  /* ========================================================================
     RICERCA EVENTI CON SWIPE VERSO SINISTRA + RAGGRUPPAMENTO PER GIORNO
  ======================================================================== */
  function initHeaderEventSearch() {
    var btnOpen = document.getElementById('btnSearchEvents');
    var btnClose = document.getElementById('btnCloseHeaderSearch');
    var drawer = document.getElementById('headerSearchDrawer');
    var input = document.getElementById('headerSearchInput');
    var dropdown = document.getElementById('headerSearchDropdown');
    if (!btnOpen || !drawer || !input || !dropdown) return;

    function closeSearch(clearText) {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      btnOpen.setAttribute('aria-expanded', 'false');
      dropdown.classList.add('hidden');
      dropdown.innerHTML = '';
      if (clearText) input.value = '';
    }

    function openSearch() {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      btnOpen.setAttribute('aria-expanded', 'true');
      setTimeout(function () { input.focus(); }, 130);
      renderSearchDropdown(input.value);
    }

    function renderSearchDropdown(rawQuery) {
      var q = String(rawQuery || '').trim().toLowerCase();
      if (!q) {
        dropdown.classList.add('hidden');
        dropdown.innerHTML = '';
        return;
      }

      var matches = getAllMergedEvents().filter(function (ev) {
        if (!ev || !ev.date) return false;
        var title = String(ev.title || '').toLowerCase();
        var loc = String(ev.location || '').toLowerCase();
        return title.indexOf(q) !== -1 || loc.indexOf(q) !== -1;
      });

      if (matches.length === 0) {
        dropdown.innerHTML = '<div class="search-empty-state">Nessun evento trovato per "' + escapeHtml(rawQuery.trim()) + '"</div>';
        dropdown.classList.remove('hidden');
        return;
      }

      var grouped = {};
      var dateKeys = [];
      for (var i = 0; i < matches.length; i++) {
        var ev = matches[i];
        if (!grouped[ev.date]) {
          grouped[ev.date] = [];
          dateKeys.push(ev.date);
        }
        grouped[ev.date].push(ev);
      }
      dateKeys.sort();

      dropdown.innerHTML = '';
      for (var d = 0; d < dateKeys.length; d++) {
        var dayIso = dateKeys[d];
        var dayEvents = grouped[dayIso].slice().sort(function (a, b) {
          return (a.startTime || '00:00').localeCompare(b.startTime || '00:00');
        });

        var p = dayIso.split('-');
        var dObj = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
        var groupTitleText = new Intl.DateTimeFormat('it-IT', {
          weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        }).format(dObj);

        var groupHdr = document.createElement('div');
        groupHdr.className = 'search-date-group-title';
        groupHdr.textContent = groupTitleText;
        dropdown.appendChild(groupHdr);

        for (var e = 0; e < dayEvents.length; e++) {
          (function (itemEv) {
            var cat = findCategory(itemEv.categoryId) || { name: 'Generale', color: itemEv.categoryColor || '#D0BCFF' };
            var rowBtn = document.createElement('button');
            rowBtn.type = 'button';
            rowBtn.className = 'search-result-item';
            rowBtn.innerHTML =
              '<span class="search-result-left">' +
                '<span class="cat-dot" style="width:10px;height:10px;background:' + escapeHtml(cat.color) + '"></span>' +
                '<span class="search-result-title">' + escapeHtml(itemEv.title || 'Evento') + '</span>' +
              '</span>' +
              '<span class="search-result-meta">' + escapeHtml(itemEv.startTime || '') + '</span>';

            rowBtn.addEventListener('click', function () {
              var dp = itemEv.date.split('-');
              state.currentDate = new Date(Number(dp[0]), Number(dp[1]) - 1, Number(dp[2]));
              state.selectedDateStr = itemEv.date;
              var quickDate = document.getElementById('quickDateInput');
              if (quickDate) quickDate.value = itemEv.date;
              renderCalendar();
              closeSearch(false);
              openDayModal(itemEv.date);
            });
            dropdown.appendChild(rowBtn);
          })(dayEvents[e]);
        }
      }
      dropdown.classList.remove('hidden');
    }

    btnOpen.addEventListener('click', function (e) {
      e.stopPropagation();
      if (drawer.classList.contains('is-open')) {
        closeSearch(false);
      } else {
        openSearch();
      }
    });

    btnClose.addEventListener('click', function (e) {
      e.stopPropagation();
      closeSearch(true);
    });

    input.addEventListener('input', function () {
      renderSearchDropdown(input.value);
    });

    document.addEventListener('click', function (e) {
      var wrap = document.getElementById('headerSearchWrap');
      if (wrap && !wrap.contains(e.target) && drawer.classList.contains('is-open')) {
        dropdown.classList.add('hidden');
      }
    });
  }

  /* ========================================================================
     SELETTORE SKIN & IMPORT / EXPORT TEMA JSON
  ======================================================================== */
  function getActiveSkinObject() {
    if (state.settings.skinId === 'custom' && state.settings.customSkin) {
      return state.settings.customSkin;
    }
    for (var i = 0; i < BUILTIN_SKINS.length; i++) {
      if (BUILTIN_SKINS[i].id === state.settings.skinId) {
        return BUILTIN_SKINS[i];
      }
    }
    return BUILTIN_SKINS[0];
  }

  function applySkinTokens(effectiveMode) {
    var skin = getActiveSkinObject();
    var palette = (effectiveMode === 'dark' ? skin.dark : skin.light) || skin.light;
    var rootStyle = document.documentElement.style;

    document.documentElement.setAttribute('data-skin', skin.id || 'custom');

    if (palette.bgPage) rootStyle.setProperty('--bg-page', palette.bgPage);
    if (palette.bgSurface) rootStyle.setProperty('--bg-surface', palette.bgSurface);
    if (palette.bgSurfaceContainer) rootStyle.setProperty('--bg-surface-container', palette.bgSurfaceContainer);
    if (palette.bgSurfaceVariant) rootStyle.setProperty('--bg-surface-variant', palette.bgSurfaceVariant);
    if (palette.primary) rootStyle.setProperty('--primary', palette.primary);
    if (palette.onPrimary) rootStyle.setProperty('--on-primary', palette.onPrimary);
    if (palette.primaryContainer) rootStyle.setProperty('--primary-container', palette.primaryContainer);
    if (palette.onPrimaryContainer) rootStyle.setProperty('--on-primary-container', palette.onPrimaryContainer);
    if (palette.secondaryContainer) rootStyle.setProperty('--secondary-container', palette.secondaryContainer);
    if (palette.onSecondaryContainer) rootStyle.setProperty('--on-secondary-container', palette.onSecondaryContainer);

    if (skin.wallpaper) {
      rootStyle.setProperty('--theme-wallpaper', 'url("' + skin.wallpaper + '")');
      rootStyle.setProperty('--theme-wallpaper-size', skin.wallpaperSize || '200px 200px');
    } else {
      rootStyle.removeProperty('--theme-wallpaper');
      rootStyle.removeProperty('--theme-wallpaper-size');
    }

    if (skin.badge) {
      rootStyle.setProperty('--theme-badge', 'url("' + skin.badge + '")');
    } else {
      rootStyle.removeProperty('--theme-badge');
    }

    var upcomingCharsSlot = document.getElementById('upcomingCharactersSlot');
    if (upcomingCharsSlot) {
      if (skin.eventsBadgeSvg && typeof skin.eventsBadgeSvg === 'string') {
        upcomingCharsSlot.innerHTML = skin.eventsBadgeSvg;
        upcomingCharsSlot.classList.remove('hidden');
      } else {
        upcomingCharsSlot.innerHTML = '';
        upcomingCharsSlot.classList.add('hidden');
      }
    }

    var logoSvgSlot = document.getElementById('logoSvgContainer');
    var defaultLogoSvg = document.getElementById('defaultKawaiiLogoSvg');
    if (logoSvgSlot) {
      if (skin.logoSvg && typeof skin.logoSvg === 'string') {
        if (defaultLogoSvg) defaultLogoSvg.style.display = 'none';
        logoSvgSlot.innerHTML = skin.logoSvg;
        logoSvgSlot.classList.remove('hidden');
      } else {
        logoSvgSlot.innerHTML = '';
        logoSvgSlot.classList.add('hidden');
        if (defaultLogoSvg) defaultLogoSvg.style.display = '';
      }
    }

    var subEl = document.getElementById('appSubtitle');
    if (subEl) {
      subEl.textContent = skin.subtitle || 'Agenda Expressive';
    }

    var logo = skin.logo || { body: palette.primaryContainer || '#D0BCFF', header: palette.primary || '#9A82DB', ring: '#6750A4' };
    var logoBody = document.getElementById('logoBody');
    var logoHeader = document.getElementById('logoHeader');
    var logoRingL = document.getElementById('logoRingL');
    var logoRingR = document.getElementById('logoRingR');
    if (logoBody) logoBody.setAttribute('fill', logo.body);
    if (logoHeader) logoHeader.setAttribute('fill', logo.header);
    if (logoRingL) logoRingL.setAttribute('fill', logo.ring);
    if (logoRingR) logoRingR.setAttribute('fill', logo.ring);

    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', effectiveMode === 'dark' ? '#000000' : (palette.primaryContainer || '#EADDFF'));
    }

    if (window.AndroidNotifications && typeof window.AndroidNotifications.setLightStatusBar === 'function') {
      try {
        window.AndroidNotifications.setLightStatusBar(effectiveMode !== 'dark');
      } catch (e) {}
    }
  }

  function renderSkinSelectorUI() {
    var container = document.getElementById('skinSelectorGrid');
    if (!container) return;
    container.innerHTML = '';

    var list = BUILTIN_SKINS.slice();
    if (state.settings.customSkin) {
      list.push(state.settings.customSkin);
    }

    for (var i = 0; i < list.length; i++) {
      (function (skin) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'skin-chip' + (state.settings.skinId === skin.id ? ' active' : '');
        var c1 = (skin.light && skin.light.primary) || '#7B5EA7';
        var c2 = (skin.light && skin.light.primaryContainer) || '#EADDFF';
        btn.innerHTML =
          '<span class="skin-swatch-pair">' +
            '<span class="skin-swatch-dot" style="background:' + escapeHtml(c1) + '"></span>' +
            '<span class="skin-swatch-dot" style="background:' + escapeHtml(c2) + '"></span>' +
          '</span>' +
          '<span>' + escapeHtml(skin.name) + '</span>';

        btn.addEventListener('click', function () {
          state.settings.skinId = skin.id;
          saveSettings();
          renderSkinSelectorUI();
          applyTheme(state.settings.theme);
          showToast('Skin "' + skin.name + '" attivata');
        });
        container.appendChild(btn);
      })(list[i]);
    }
  }

  function exportCurrentSkinJson() {
    var skin = getActiveSkinObject();
    var exportObj = {
      id: skin.id || 'custom',
      name: skin.name,
      subtitle: skin.subtitle || 'Agenda Expressive',
      wallpaperSize: skin.wallpaperSize || undefined,
      wallpaper: skin.wallpaper || undefined,
      badge: skin.badge || undefined,
      logoSvg: skin.logoSvg || undefined,
      logo: skin.logo,
      light: skin.light,
      dark: skin.dark
    };
    var jsonStr = JSON.stringify(exportObj, null, 2);

    var ta = document.getElementById('themeJsonTextarea');
    var panel = document.getElementById('jsonImportPanel');
    if (panel) panel.classList.remove('hidden');
    if (ta) ta.value = jsonStr;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(jsonStr).then(function () {
        showToast('Tema JSON copiato negli appunti!');
      }).catch(function () {
        showToast('Tema JSON pronto nel riquadro qui sotto');
      });
    } else {
      showToast('Tema JSON pronto nel riquadro qui sotto');
    }
  }

  function applyImportedThemeJson(rawText) {
    try {
      var parsed = JSON.parse(rawText);
      if (!parsed || typeof parsed !== 'object' || !parsed.light) {
        showToast('JSON non valido: manca la sezione "light"');
        return;
      }
      var base = BUILTIN_SKINS[0];
      var customSkin = {
        id: parsed.id === 'natale_kawaii' ? 'natale_kawaii' : 'custom',
        name: String(parsed.name || 'Tema JSON').slice(0, 28),
        subtitle: parsed.subtitle ? String(parsed.subtitle).slice(0, 36) : 'Tema Personalizzato',
        logo: parsed.logo || base.logo,
        wallpaper: parsed.wallpaper || null,
        wallpaperSize: parsed.wallpaperSize || null,
        badge: parsed.badge || null,
        eventsBadgeSvg: parsed.eventsBadgeSvg || null,
        logoSvg: parsed.logoSvg || null,
        light: Object.assign({}, base.light, parsed.light),
        dark: Object.assign({}, base.dark, parsed.dark || {})
      };
      state.settings.customSkin = customSkin;
      state.settings.skinId = customSkin.id;
      saveSettings();
      renderSkinSelectorUI();
      applyTheme(state.settings.theme);
      showToast('Tema JSON applicato!');
    } catch (e) {
      showToast('Errore di sintassi nel JSON del tema');
    }
  }

  /* ========================================================================
     SELEZIONE MULTIPLA GIORNI & SWIPE MESI
  ======================================================================== */
  function setMultiSelectMode(enabled, initialDateStr) {
    state.multiSelectActive = !!enabled;
    if (!state.multiSelectActive) {
      state.selectedDays = [];
    } else if (initialDateStr && state.selectedDays.indexOf(initialDateStr) === -1) {
      state.selectedDays.push(initialDateStr);
    }
    updateMultiSelectUI();
    renderCalendar();
  }

  function toggleDayInMultiSelect(dateStr) {
    var idx = state.selectedDays.indexOf(dateStr);
    if (idx === -1) {
      state.selectedDays.push(dateStr);
      state.selectedDays.sort();
    } else {
      state.selectedDays.splice(idx, 1);
    }
    if (state.selectedDays.length === 0) {
      setMultiSelectMode(false);
      return;
    }
    updateMultiSelectUI();
    renderCalendar();
  }

  function updateMultiSelectUI() {
    var floatingCloseBtn = document.getElementById('btnCancelMultiSelectFloating');
    var bar = document.getElementById('multiSelectBar');
    var countEl = document.getElementById('multiSelectCountText');
    var fab = document.getElementById('fabAdd');

    if (floatingCloseBtn) {
      floatingCloseBtn.classList.toggle('hidden', !state.multiSelectActive);
    }

    if (bar) {
      var showBar = state.multiSelectActive && state.selectedDays.length > 0;
      bar.classList.toggle('hidden', !showBar);
      if (fab) {
        fab.classList.toggle('hidden', showBar);
      }
    }

    if (countEl) {
      var n = state.selectedDays.length;
      countEl.textContent = n === 1 ? '1 giorno selezionato' : (n + ' giorni selezionati');
    }
  }

  function initMonthSwipe() {
    var card = document.getElementById('calendarCard');
    if (!card) return;

    var startX = 0;
    var startY = 0;
    var tracking = false;

    card.addEventListener('touchstart', function (e) {
      if (!e.touches || e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      tracking = true;
    }, { passive: true });

    card.addEventListener('touchend', function (e) {
      if (!tracking || !e.changedTouches || e.changedTouches.length !== 1) return;
      tracking = false;
      var endX = e.changedTouches[0].clientX;
      var endY = e.changedTouches[0].clientY;
      var dx = endX - startX;
      var dy = endY - startY;

      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        if (dx < 0) {
          state.currentDate.setMonth(state.currentDate.getMonth() + 1);
          renderCalendar();
          showToast('Mese successivo');
        } else {
          state.currentDate.setMonth(state.currentDate.getMonth() - 1);
          renderCalendar();
          showToast('Mese precedente');
        }
      }
    }, { passive: true });
  }

  /* ========================================================================
     RIPETIZIONE & OCCORRENZE MULTI-GIORNO
  ======================================================================== */
  function generateOccurrenceDates(startDateStr, repeatType) {
    var parts = startDateStr.split('-');
    var base = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    var dates = [startDateStr];
    var seen = {};
    seen[startDateStr] = true;

    if (!repeatType || repeatType === 'none') {
      return dates;
    }

    if (repeatType === 'daily') {
      for (var d = 1; d <= 365; d++) {
        var nextD = new Date(base.getFullYear(), base.getMonth(), base.getDate() + d);
        var isoD = formatDateISO(nextD);
        if (!seen[isoD]) { seen[isoD] = true; dates.push(isoD); }
      }
    } else if (repeatType === 'monthly') {
      var targetDay = base.getDate();
      for (var m = 1; m <= 24; m++) {
        var yearM = base.getFullYear();
        var monthM = base.getMonth() + m;
        var lastDayM = new Date(yearM, monthM + 1, 0).getDate();
        var clampedDay = Math.min(targetDay, lastDayM);
        var nextM = new Date(yearM, monthM, clampedDay);
        var isoM = formatDateISO(nextM);
        if (!seen[isoM]) { seen[isoM] = true; dates.push(isoM); }
      }
    } else if (repeatType === 'yearly') {
      var targetMonth = base.getMonth();
      var targetDayY = base.getDate();
      for (var y = 1; y <= 5; y++) {
        var yearY = base.getFullYear() + y;
        var lastDayY = new Date(yearY, targetMonth + 1, 0).getDate();
        var clampedDayY = Math.min(targetDayY, lastDayY);
        var nextY = new Date(yearY, targetMonth, clampedDayY);
        var isoY = formatDateISO(nextY);
        if (!seen[isoY]) { seen[isoY] = true; dates.push(isoY); }
      }
    }

    return dates;
  }

  /* ========================================================================
     PONTE NOTIFICHE NATIVE ANDROID STUDIO + FALLBACK WEB
  ======================================================================== */
  function buildAlarmPayloadList() {
    var alarms = [];
    var now = Date.now();

    for (var i = 0; i < state.events.length; i++) {
      var ev = state.events[i];
      if (!ev.date || !ev.startTime) continue;

      var reminders = Array.isArray(ev.reminders) && ev.reminders.length > 0 ? ev.reminders : [];
      var partsDate = ev.date.split('-');
      var partsTime = ev.startTime.split(':');
      var eventMs = new Date(
        Number(partsDate[0]),
        Number(partsDate[1]) - 1,
        Number(partsDate[2]),
        Number(partsTime[0] || 9),
        Number(partsTime[1] || 0),
        0,
        0
      ).getTime();

      if (isNaN(eventMs)) continue;
      var cat = findCategory(ev.categoryId) || { name: 'Appuntamento', color: '#D0BCFF' };

      for (var r = 0; r < reminders.length; r++) {
        var minsBefore = Number(reminders[r]);
        var triggerAtMs = eventMs - (minsBefore * 60 * 1000);
        if (triggerAtMs <= now - 30000) continue;

        alarms.push({
          alarmId: hashCode(ev.id + '_' + minsBefore),
          eventId: ev.id,
          title: ev.title || 'Appuntamento',
          categoryName: cat.name,
          categoryColor: cat.color,
          date: ev.date,
          startTime: ev.startTime,
          location: ev.location || '',
          minutesBefore: minsBefore,
          labelBefore: formatMinutesBeforeLabel(minsBefore),
          triggerAtMs: triggerAtMs
        });
      }
    }
    return alarms;
  }

  function syncNativeAlarms() {
    var alarms = buildAlarmPayloadList();
    if (window.AndroidNotifications && typeof window.AndroidNotifications.syncAlarms === 'function') {
      try {
        window.AndroidNotifications.syncAlarms(JSON.stringify(alarms));
      } catch (e) {}
    }
  }

  function triggerTestNotification() {
    if (window.AndroidNotifications && typeof window.AndroidNotifications.sendTestNotification === 'function') {
      window.AndroidNotifications.sendTestNotification(
        'KawaiiCal — Prova Notifica',
        'Suono e vibrazione nativi attivi!'
      );
      showToast('Notifica nativa inviata!');
      return;
    }

    playGentleChime();
    if (navigator.vibrate) {
      navigator.vibrate([250, 120, 250, 120, 400]);
    }
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('KawaiiCal — Prova Notifica', {
          body: 'Notifica, suono e vibrazione attivi!'
        });
        showToast('Notifica web inviata!');
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(function (perm) {
          if (perm === 'granted') {
            new Notification('KawaiiCal — Prova Notifica', {
              body: 'Notifica, suono e vibrazione attivi!'
            });
          }
        });
      } else {
        showToast('Suono e vibrazione eseguiti');
      }
    } else {
      showToast('Suono e vibrazione di prova eseguiti!');
    }
  }

  function startWebFallbackReminderLoop() {
    setInterval(function () {
      if (window.AndroidNotifications) return;
      var alarms = buildAlarmPayloadList();
      var now = Date.now();
      var fired = {};
      try {
        fired = JSON.parse(localStorage.getItem(STORAGE_KEYS.FIRED_REMINDERS) || '{}');
      } catch (e) {}

      var changed = false;
      for (var i = 0; i < alarms.length; i++) {
        var a = alarms[i];
        var key = a.eventId + '_' + a.minutesBefore;
        if (!fired[key] && now >= a.triggerAtMs && now - a.triggerAtMs < 120000) {
          fired[key] = true;
          changed = true;
          playGentleChime();
          if (navigator.vibrate) navigator.vibrate([300, 120, 300]);
          var bodyText = a.labelBefore + ' (' + a.startTime + ')' + (a.location ? ' • ' + a.location : '');
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('⏰ ' + a.title, { body: bodyText });
          } else {
            showToast('⏰ ' + a.title + ' — ' + bodyText);
          }
        }
      }
      if (changed) {
        try { localStorage.setItem(STORAGE_KEYS.FIRED_REMINDERS, JSON.stringify(fired)); } catch (e) {}
      }
    }, 20000);
  }

  function playGentleChime() {
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var notes = [587.33, 880.0];
      notes.forEach(function (freq, idx) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + idx * 0.16 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.16 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.16);
        osc.stop(ctx.currentTime + idx * 0.16 + 0.48);
      });
    } catch (e) {}
  }

  function formatMinutesBeforeLabel(mins) {
    if (mins === 0) return 'Inizia ora';
    if (mins === 15) return 'Tra 15 minuti';
    if (mins === 30) return 'Tra 30 minuti';
    if (mins === 60) return 'Tra 1 ora';
    if (mins === 1440) return 'Domani';
    return 'Tra ' + mins + ' minuti';
  }

  function hashCode(str) {
    var hash = 0;
    for (var i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash) || 1;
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
    applySkinTokens(effective);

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

  /* ========================================================================
     RIQUADRO AVVISI IMMINENTI / EVENTO IMMINENTE SOTTO IL CALENDARIO
  ======================================================================== */
  function parseEventDateTimeMs(ev) {
    if (!ev || !ev.date) return NaN;
    var pDate = ev.date.split('-');
    var pTime = (ev.startTime || '09:00').split(':');
    return new Date(
      Number(pDate[0]),
      Number(pDate[1]) - 1,
      Number(pDate[2]),
      Number(pTime[0] || 9),
      Number(pTime[1] || 0),
      0,
      0
    ).getTime();
  }

  function getCalendarDayDiff(targetDateStr, nowObj) {
    if (!targetDateStr) return 0;
    var p = targetDateStr.split('-');
    if (p.length !== 3) return 0;
    var utcTarget = Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    var utcToday = Date.UTC(nowObj.getFullYear(), nowObj.getMonth(), nowObj.getDate());
    return Math.round((utcTarget - utcToday) / 86400000);
  }

  function formatUpcomingBadgeLabel(targetMs, targetDateStr, nowObj) {
    var dayDiff = getCalendarDayDiff(targetDateStr, nowObj);

    if (dayDiff < 0) return 'Passato';
    if (dayDiff === 0) {
      var diffMins = Math.round((targetMs - nowObj.getTime()) / 60000);
      if (diffMins <= 0) return 'Adesso';
      if (diffMins < 60) return 'Tra ' + diffMins + ' min';
      var hours = Math.floor(diffMins / 60);
      var remMins = diffMins % 60;
      return remMins > 0 ? ('Tra ' + hours + 'h ' + remMins + 'm') : ('Tra ' + hours + 'h');
    }
    if (dayDiff === 1) return 'Domani';
    return 'Tra ' + dayDiff + ' giorni';
  }

  function formatShortEventDate(dateStr, startTime) {
    var p = dateStr.split('-');
    var dObj = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    var dayLabel = new Intl.DateTimeFormat('it-IT', { weekday: 'short', day: 'numeric', month: 'short' }).format(dObj);
    return dayLabel + (startTime ? (' • ' + startTime) : '');
  }

  function renderUpcomingSection() {
    var listEl = document.getElementById('upcomingList');
    var eyebrowEl = document.getElementById('upcomingEyebrow');
    var headingEl = document.getElementById('upcomingHeading');
    var iconEl = document.getElementById('upcomingIcon');
    var countEl = document.getElementById('upcomingBadgeCount');
    if (!listEl) return;

    var nowObj = new Date();
    var now = nowObj.getTime();
    var imminentWindowMs = 48 * 60 * 60 * 1000;

    var visibleEvents = getAllMergedEvents().filter(function (ev) {
      if (!ev || !ev.date) return false;
      return state.filterCategory === 'all' || ev.categoryId === state.filterCategory;
    });

    var imminentAlerts = [];
    for (var i = 0; i < visibleEvents.length; i++) {
      var ev = visibleEvents[i];
      var eventMs = parseEventDateTimeMs(ev);
      if (isNaN(eventMs)) continue;

      var reminders = Array.isArray(ev.reminders) ? ev.reminders : [];
      if (reminders.length === 0) {
        if (eventMs >= now - (15 * 60 * 1000) && eventMs <= now + imminentWindowMs) {
          imminentAlerts.push({
            ev: ev,
            alertTriggerMs: eventMs,
            eventMs: eventMs,
            minsBefore: 0
          });
        }
        continue;
      }

      for (var r = 0; r < reminders.length; r++) {
        var minsBefore = Number(reminders[r]);
        if (!Number.isFinite(minsBefore)) continue;
        var alertTriggerMs = eventMs - (minsBefore * 60 * 1000);
        if (alertTriggerMs >= now - (30 * 60 * 1000) && alertTriggerMs <= now + imminentWindowMs && eventMs >= now - (60 * 60 * 1000)) {
          imminentAlerts.push({
            ev: ev,
            alertTriggerMs: alertTriggerMs,
            eventMs: eventMs,
            minsBefore: minsBefore
          });
        }
      }
    }

    imminentAlerts.sort(function (a, b) {
      return (a.eventMs - b.eventMs) || (a.alertTriggerMs - b.alertTriggerMs);
    });

    listEl.innerHTML = '';

    if (imminentAlerts.length > 0) {
      if (eyebrowEl) eyebrowEl.textContent = 'Avvisi imminenti';
      if (headingEl) headingEl.textContent = 'Promemoria in arrivo';
      if (iconEl) iconEl.textContent = 'notifications_active';
      if (countEl) countEl.textContent = String(Math.min(imminentAlerts.length, 4));

      var maxAlerts = Math.min(imminentAlerts.length, 4);
      for (var aIdx = 0; aIdx < maxAlerts; aIdx++) {
        (function (item) {
          var ev = item.ev;
          var cat = findCategory(ev.categoryId) || { name: 'Generale', color: ev.categoryColor || '#D0BCFF' };
          var row = document.createElement('div');
          row.className = 'upcoming-item';
          row.style.setProperty('--cat-color', cat.color);
          row.style.backgroundColor = hexToPastelRgba(cat.color, 0.20);

          var whenAlert = formatUpcomingBadgeLabel(item.eventMs, ev.date, nowObj);
          var whenEvent = formatShortEventDate(ev.date, ev.startTime);
          var offsetText = item.minsBefore === 0 ? 'All\'ora esatta' : ('-' + item.minsBefore + ' min');

          row.innerHTML =
            '<div class="upcoming-item-main">' +
              '<div class="upcoming-item-title">' + escapeHtml(ev.title) + '</div>' +
              '<div class="upcoming-item-sub">' +
                '<span>' + escapeHtml(whenEvent) + '</span>' +
                '<span>•</span>' +
                '<span>' + escapeHtml(cat.name) + '</span>' +
                '<span>•</span>' +
                '<span>' + escapeHtml(offsetText) + '</span>' +
              '</div>' +
            '</div>' +
            '<span class="upcoming-time-pill">' + escapeHtml(whenAlert) + '</span>';

          row.addEventListener('click', function () {
            openEventFormModal(ev);
          });
          listEl.appendChild(row);
        })(imminentAlerts[aIdx]);
      }
      return;
    }

    var upcomingEvents = [];
    for (var u = 0; u < visibleEvents.length; u++) {
      var uEv = visibleEvents[u];
      var uMs = parseEventDateTimeMs(uEv);
      if (!isNaN(uMs) && uMs >= now - (30 * 60 * 1000)) {
        upcomingEvents.push({ ev: uEv, ms: uMs });
      }
    }
    upcomingEvents.sort(function (a, b) { return a.ms - b.ms; });

    if (eyebrowEl) eyebrowEl.textContent = 'Nessun avviso imminente';
    if (headingEl) headingEl.textContent = upcomingEvents.length > 0 ? 'Evento imminente' : 'Agenda libera';
    if (iconEl) iconEl.textContent = upcomingEvents.length > 0 ? 'event_upcoming' : 'calendar_today';
    if (countEl) countEl.textContent = String(upcomingEvents.length > 0 ? Math.min(upcomingEvents.length, 3) : 0);

    if (upcomingEvents.length === 0) {
      var emptyRow = document.createElement('div');
      emptyRow.className = 'upcoming-empty';
      emptyRow.innerHTML =
        '<span>Nessun avviso né appuntamento in programma.</span>' +
        '<button type="button" id="btnQuickAddFromUpcoming" class="chip-btn">Nuovo evento</button>';
      listEl.appendChild(emptyRow);
      var qBtn = document.getElementById('btnQuickAddFromUpcoming');
      if (qBtn) {
        qBtn.addEventListener('click', function () {
          openEventFormModal(null, state.selectedDateStr);
        });
      }
      return;
    }

    var maxUpcoming = Math.min(upcomingEvents.length, 3);
    for (var eIdx = 0; eIdx < maxUpcoming; eIdx++) {
      (function (uItem) {
        var ev = uItem.ev;
        var cat = findCategory(ev.categoryId) || { name: 'Generale', color: ev.categoryColor || '#D0BCFF' };
        var row = document.createElement('div');
        row.className = 'upcoming-item';
        row.style.setProperty('--cat-color', cat.color);
        row.style.backgroundColor = hexToPastelRgba(cat.color, 0.18);

        var whenEvent = formatShortEventDate(ev.date, ev.startTime);
        var relText = formatUpcomingBadgeLabel(uItem.ms, ev.date, nowObj);

        row.innerHTML =
          '<div class="upcoming-item-main">' +
            '<div class="upcoming-item-title">' + escapeHtml(ev.title) + '</div>' +
            '<div class="upcoming-item-sub">' +
              '<span>' + escapeHtml(whenEvent) + '</span>' +
              '<span>•</span>' +
              '<span>' + escapeHtml(cat.name) + '</span>' +
              (ev.location ? ('<span>•</span><span>' + escapeHtml(ev.location) + '</span>') : '') +
            '</div>' +
          '</div>' +
          '<span class="upcoming-time-pill">' + escapeHtml(relText) + '</span>';

        row.addEventListener('click', function () {
          openEventFormModal(ev);
        });
        listEl.appendChild(row);
      })(upcomingEvents[eIdx]);
    }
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
    renderUpcomingSection();
  }

  function buildDayCellBackground(dayEvents) {
    if (!dayEvents || dayEvents.length === 0) return '';
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    var pastelColors = [];

    for (var i = 0; i < dayEvents.length; i++) {
      var cat = findCategory(dayEvents[i].categoryId) || state.categories[0];
      var baseHex = cat ? cat.color : (dayEvents[i].categoryColor || '#D0BCFF');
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
    if (state.selectedDays.indexOf(dateStr) !== -1) cell.className += ' multi-selected';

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
      dot.style.backgroundColor = cat ? cat.color : (ev.categoryColor || '#D0BCFF');
      dot.title = (ev.startTime || '') + ' - ' + (ev.title || '');
      dotsWrap.appendChild(dot);
    }

    cell.appendChild(dotsWrap);

    var longPressTimer = null;
    var longPressTriggered = false;

    cell.addEventListener('pointerdown', function () {
      longPressTriggered = false;
      longPressTimer = setTimeout(function () {
        longPressTriggered = true;
        if (!state.multiSelectActive) {
          setMultiSelectMode(true, dateStr);
          showToast('Selezione multipla attivata');
        } else {
          toggleDayInMultiSelect(dateStr);
        }
      }, 480);
    });

    cell.addEventListener('pointerup', function () { clearTimeout(longPressTimer); });
    cell.addEventListener('pointerleave', function () { clearTimeout(longPressTimer); });
    cell.addEventListener('pointercancel', function () { clearTimeout(longPressTimer); });

    cell.addEventListener('click', function () {
      if (longPressTriggered) {
        longPressTriggered = false;
        return;
      }
      if (state.multiSelectActive) {
        toggleDayInMultiSelect(dateStr);
      } else {
        openDayModal(dateStr);
      }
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
    return getAllMergedEvents()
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
          var cat = findCategory(ev.categoryId) || { name: 'Generale', color: ev.categoryColor || '#D0BCFF' };
          var card = document.createElement('article');
          card.className = 'day-event-card';
          card.style.setProperty('--cat-color', cat.color);
          card.style.backgroundColor = hexToPastelRgba(cat.color, 0.22);

          var timeRange = ev.endTime ? (ev.startTime + ' – ' + ev.endTime) : ev.startTime;
          var rems = Array.isArray(ev.reminders) && ev.reminders.length > 0 ? ev.reminders : [];
          var remSummary = rems.map(function (m) {
            if (m === 1440) return '1g prima';
            if (m === 60) return '1h prima';
            if (m === 0) return 'all\'orario';
            return m + 'm prima';
          }).join(', ');

          var repeatBadge = '';
          if (ev.repeat === 'daily') repeatBadge = ' • Ogni giorno';
          else if (ev.repeat === 'monthly') repeatBadge = ' • Ogni mese';
          else if (ev.repeat === 'yearly') repeatBadge = ' • Ogni anno';

          card.innerHTML =
            '<div class="event-card-top">' +
              '<span class="event-time-badge" style="background:' + cat.color + '">' +
                '<span class="material-symbols-rounded" style="font-size:16px">schedule</span>' +
                escapeHtml(timeRange) +
              '</span>' +
              '<span class="event-cat-pill">' + escapeHtml(cat.name + repeatBadge) + '</span>' +
            '</div>' +
            '<h4 class="event-full-title">' + escapeHtml(ev.title) + '</h4>' +
            (ev.location ? '<div class="event-location-line"><span class="material-symbols-rounded" style="font-size:17px">location_on</span>' + escapeHtml(ev.location) + '</div>' : '') +
            (ev.notes ? '<p class="event-full-notes">' + escapeHtml(ev.notes) + '</p>' : '') +
            (remSummary ? '<div class="event-reminder-line"><span class="material-symbols-rounded" style="font-size:15px">notifications</span>Avviso: ' + escapeHtml(remSummary) + '</div>' : '');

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

  function setReminderCheckboxes(values) {
    var boxes = document.querySelectorAll('#reminderChipsGroup input[type="checkbox"]');
    var list = Array.isArray(values) ? values.map(Number) : [];
    for (var i = 0; i < boxes.length; i++) {
      boxes[i].checked = list.indexOf(Number(boxes[i].value)) !== -1;
    }
  }

  function getSelectedReminders() {
    var boxes = document.querySelectorAll('#reminderChipsGroup input[type="checkbox"]');
    var selected = [];
    for (var i = 0; i < boxes.length; i++) {
      if (boxes[i].checked) selected.push(Number(boxes[i].value));
    }
    return selected;
  }

  function formatRemindersForNotes(reminders) {
    if (!Array.isArray(reminders) || reminders.length === 0) return '';
    var labels = reminders.map(function (m) {
      var mins = Number(m);
      if (mins === 1440) return '1g prima';
      if (mins === 60) return '1h prima';
      if (mins === 30) return '30m prima';
      if (mins === 15) return '15m prima';
      if (mins === 0) return 'all\'orario';
      return mins + 'm prima';
    });
    return 'Sveglie KawaiiCal: ' + labels.join(', ');
  }

  function buildNotesWithReminders(notes, reminders) {
    var cleanNotes = String(notes || '').replace(/\n?Sveglie KawaiiCal:.*$/m, '').trim();
    var remLine = formatRemindersForNotes(reminders);
    if (!remLine) return cleanNotes;
    return cleanNotes ? (cleanNotes + '\n' + remLine) : remLine;
  }

  function openEventFormModal(existingEvent, prefillDate, multiDatesList) {
    var form = document.getElementById('eventForm');
    if (form) form.reset();
    var statusBanner = document.getElementById('aiStatusBanner');
    if (statusBanner) statusBanner.classList.add('hidden');
    renderCategoriesUI();

    var multiBanner = document.getElementById('multiDayTargetBanner');
    state.pendingMultiDayDates = (Array.isArray(multiDatesList) && multiDatesList.length > 0)
      ? multiDatesList.slice().sort()
      : null;

    if (multiBanner) {
      if (state.pendingMultiDayDates) {
        multiBanner.classList.remove('hidden');
        multiBanner.textContent = '📅 Verrà creato su ' + state.pendingMultiDayDates.length + ' giornate selezionate (' +
          state.pendingMultiDayDates[0] + (state.pendingMultiDayDates.length > 1 ? ' → ' + state.pendingMultiDayDates[state.pendingMultiDayDates.length - 1] : '') + ')';
      } else {
        multiBanner.classList.add('hidden');
        multiBanner.textContent = '';
      }
    }

    var btnDelete = document.getElementById('btnDeleteEvent');
    var repeatSelect = document.getElementById('eventRepeat');
    var sourceEl = document.getElementById('eventSource');

    if (existingEvent) {
      document.getElementById('eventModalTitle').textContent = 'Modifica Appuntamento';
      document.getElementById('eventId').value = existingEvent.id;
      document.getElementById('eventGroupId').value = existingEvent.groupId || '';
      if (sourceEl) sourceEl.value = existingEvent.source || '';
      document.getElementById('eventTitle').value = existingEvent.title || '';
      document.getElementById('eventDate').value = existingEvent.date || state.selectedDateStr;
      document.getElementById('eventStartTime').value = existingEvent.startTime || '09:00';
      document.getElementById('eventEndTime').value = existingEvent.endTime || '';
      document.getElementById('eventCategory').value = existingEvent.categoryId || state.categories[0].id;
      if (repeatSelect) repeatSelect.value = existingEvent.repeat || 'none';
      document.getElementById('eventLocation').value = existingEvent.location || '';
      document.getElementById('eventNotes').value = existingEvent.notes || '';
      setReminderCheckboxes(existingEvent.reminders || []);
      if (btnDelete) btnDelete.classList.remove('hidden');
    } else {
      var firstMulti = state.pendingMultiDayDates ? state.pendingMultiDayDates[0] : null;
      document.getElementById('eventModalTitle').textContent = state.pendingMultiDayDates
        ? 'Nuovo Evento su Più Giorni'
        : 'Nuovo Appuntamento';
      document.getElementById('eventId').value = '';
      document.getElementById('eventGroupId').value = '';
      if (sourceEl) sourceEl.value = '';
      document.getElementById('eventDate').value = firstMulti || prefillDate || state.selectedDateStr || formatDateISO(new Date());
      document.getElementById('eventStartTime').value = '09:00';
      document.getElementById('eventEndTime').value = '10:00';
      if (repeatSelect) repeatSelect.value = 'none';
      setReminderCheckboxes([]);
      if (btnDelete) btnDelete.classList.add('hidden');
    }
    openModal('eventModalBackdrop');
  }

  function countEventsInGroup(ev) {
    return getLinkedEvents(ev).length;
  }

  function openDeleteScopeModal(ev) {
    state.pendingDeleteEvent = ev;
    var totalInGroup = countEventsInGroup(ev);
    var desc = document.getElementById('deleteScopeDescription');
    var btnSeries = document.getElementById('btnDeleteEntireSeries');
    if (desc) {
      desc.textContent = 'Questo appuntamento fa parte di una serie o di più giornate (' + totalInGroup + ' eventi collegati). Vuoi eliminare solo questo evento o tutti gli eventi collegati?';
    }
    if (btnSeries) {
      btnSeries.innerHTML = '<span class="material-symbols-rounded">delete_sweep</span>Elimina tutti gli eventi collegati (' + totalInGroup + ')';
    }
    openModal('deleteScopeModalBackdrop');
  }

  function deleteSingleEventById(eventId, fallbackDate) {
    var target = findEventInMergedList(eventId);

    if (target && target.source === 'google_calendar' && target.systemEventId) {
      var deleted = typeof window.deleteEventFromGoogleCalendar === 'function'
        ? window.deleteEventFromGoogleCalendar(target.systemEventId)
        : false;

      closeModal('eventModalBackdrop');
      closeModal('deleteScopeModalBackdrop');

      if (!deleted) {
        showToast('Impossibile eliminare l\'evento da Google Calendar');
        return;
      }

      syncNativeAlarms();
      syncEventsToAndroidWidget();
      syncEventsToWatchJsonBin();
      renderCalendar();
      openDayModal(fallbackDate);
      showToast('Evento eliminato da Google Calendar');
      return;
    }

    if (target && target.systemEventId && typeof window.deleteEventFromGoogleCalendar === 'function') {
      window.deleteEventFromGoogleCalendar(target.systemEventId);
    }

    state.events = state.events.filter(function (item) { return item.id !== eventId; });
    saveEvents();
    renderCalendar();
    closeModal('eventModalBackdrop');
    closeModal('deleteScopeModalBackdrop');
    openDayModal(fallbackDate);
    showToast('Evento eliminato');
  }

  function deleteEntireGroupById(groupId, fallbackDate) {
    var toRemove = state.events.filter(function (item) { return item.groupId === groupId; });
    if (typeof window.deleteEventFromGoogleCalendar === 'function') {
      var seenIds = {};
      for (var i = 0; i < toRemove.length; i++) {
        var sysId = Number(toRemove[i].systemEventId);
        if (Number.isFinite(sysId) && sysId > 0 && !seenIds[sysId]) {
          seenIds[sysId] = true;
          window.deleteEventFromGoogleCalendar(sysId);
        }
      }
    }
    state.events = state.events.filter(function (item) { return item.groupId !== groupId; });
    saveEvents();
    renderCalendar();
    closeModal('eventModalBackdrop');
    closeModal('deleteScopeModalBackdrop');
    openDayModal(fallbackDate);
    showToast('Tutti gli eventi collegati eliminati');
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

  function populateCalendarAccountSelect(selectEl, selectedValue) {
    if (!selectEl) return;
    var accounts = (typeof window.getGoogleCalendarAccounts === 'function')
      ? window.getGoogleCalendarAccounts()
      : [];

    selectEl.innerHTML = '';

    var optDefault = document.createElement('option');
    optDefault.value = '';
    optDefault.textContent = 'Predefinito dispositivo';
    selectEl.appendChild(optDefault);

    var optLocal = document.createElement('option');
    optLocal.value = '__none__';
    optLocal.textContent = 'Solo locale (nessun GCal)';
    selectEl.appendChild(optLocal);

    var seen = {};
    for (var i = 0; i < accounts.length; i++) {
      var acc = String((accounts[i] && accounts[i].accountName) || '').trim();
      if (!acc) continue;
      var key = acc.toLowerCase();
      if (seen[key]) continue;
      seen[key] = true;

      var opt = document.createElement('option');
      opt.value = acc;
      opt.textContent = acc;
      selectEl.appendChild(opt);
    }

    var val = String(selectedValue || '').trim();
    if (val && val !== '__none__') {
      var exists = false;
      for (var j = 0; j < selectEl.options.length; j++) {
        if (selectEl.options[j].value.toLowerCase() === val.toLowerCase()) {
          val = selectEl.options[j].value;
          exists = true;
          break;
        }
      }
      if (!exists) {
        var optSaved = document.createElement('option');
        optSaved.value = val;
        optSaved.textContent = val + ' (salvata)';
        selectEl.appendChild(optSaved);
      }
    }

    selectEl.value = val;
  }

  function openEditCategoryPanel(cat) {
    if (!cat) return;
    var panel = document.getElementById('editCategoryPanel');
    var idInput = document.getElementById('editCatId');
    var nameInput = document.getElementById('editCatName');
    var colorInput = document.getElementById('editCatColorPicker');
    var accSelect = document.getElementById('editCatCalendarAccount');

    if (idInput) idInput.value = cat.id;
    if (nameInput) nameInput.value = cat.name || '';
    if (colorInput) colorInput.value = (cat.color || '#D0BCFF').toUpperCase();
    populateCalendarAccountSelect(accSelect, cat.calendarAccount || '');

    if (panel) panel.classList.remove('hidden');
  }

  function closeEditCategoryPanel() {
    var panel = document.getElementById('editCategoryPanel');
    var idInput = document.getElementById('editCatId');
    if (idInput) idInput.value = '';
    if (panel) panel.classList.add('hidden');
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

    var newCatAccSelect = document.getElementById('newCatCalendarAccount');
    populateCalendarAccountSelect(newCatAccSelect, newCatAccSelect ? newCatAccSelect.value : '');

    var eventCatSelect = document.getElementById('eventCategory');
    var batchCatSelect = document.getElementById('batchDefaultCategory');
    var icsCatSelect = document.getElementById('icsDefaultCategory');
    var settingsList = document.getElementById('categoriesList');

    var selectsToFill = [eventCatSelect, batchCatSelect, icsCatSelect];
    for (var s = 0; s < selectsToFill.length; s++) {
      var sel = selectsToFill[s];
      if (!sel) continue;
      var prevVal = sel.value;
      sel.innerHTML = '';
      for (var j = 0; j < state.categories.length; j++) {
        var cj = state.categories[j];
        var optE = document.createElement('option');
        optE.value = cj.id;
        if (cj.calendarAccount === '__none__') {
          optE.textContent = cj.name + ' (Solo locale)';
        } else if (cj.calendarAccount) {
          optE.textContent = cj.name + ' (' + cj.calendarAccount + ')';
        } else {
          optE.textContent = cj.name;
        }
        sel.appendChild(optE);
      }
      if (prevVal && findCategory(prevVal)) sel.value = prevVal;
    }

    if (settingsList) {
      settingsList.innerHTML = '';
      for (var k = 0; k < state.categories.length; k++) {
        (function (cat) {
          var row = document.createElement('div');
          row.className = 'category-item-row';

          var accLabel = '';
          if (cat.calendarAccount === '__none__') {
            accLabel = 'Solo locale';
          } else if (cat.calendarAccount) {
            accLabel = cat.calendarAccount;
          } else {
            accLabel = 'Predefinito dispositivo';
          }

          row.innerHTML =
            '<div class="category-item-left">' +
              '<span class="category-swatch" style="background:' + cat.color + '"></span>' +
              '<div style="display:flex;flex-direction:column;">' +
                '<span>' + escapeHtml(cat.name) + '</span>' +
                '<span style="font-size:0.75rem;opacity:0.72;">' + escapeHtml(accLabel) + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="category-item-actions" style="display:flex;gap:4px;">' +
              '<button type="button" class="icon-btn btn-edit-cat" aria-label="Modifica categoria" title="Modifica">' +
                '<span class="material-symbols-rounded" style="font-size:20px">edit</span>' +
              '</button>' +
              (state.categories.length > 1
                ? '<button type="button" class="icon-btn btn-del-cat" aria-label="Elimina categoria" title="Elimina"><span class="material-symbols-rounded" style="font-size:20px">delete</span></button>'
                : '') +
            '</div>';

          var editBtn = row.querySelector('.btn-edit-cat');
          if (editBtn) {
            editBtn.addEventListener('click', function () {
              openEditCategoryPanel(cat);
            });
          }

          var delBtn = row.querySelector('.btn-del-cat');
          if (delBtn) {
            delBtn.addEventListener('click', function () {
              state.categories = state.categories.filter(function (item) { return item.id !== cat.id; });
              if (state.filterCategory === cat.id) state.filterCategory = 'all';
              saveCategories();
              closeEditCategoryPanel();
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

  /* ========================================================================
     MOTORE AI UNIFICATO (GEMINI-3.5-FLASH-LITE) + IMPORT MULTIPLO CON GRUPPI
  ======================================================================== */
  async function runAIExtraction(prompt, imageOpts) {
    var geminiKey = (state.settings.geminiKey || '').trim();
    var groqKey = (state.settings.groqKey || '').trim();
    var aiProvider = state.settings.aiProvider;

    if (!geminiKey && !groqKey) {
      throw new Error('Inserisci una chiave API Gemini o Groq nelle Impostazioni.');
    }

    var hasImage = !!(imageOpts && (imageOpts.base64 || imageOpts.dataUrl));

    if (aiProvider === 'gemini' || (aiProvider === 'auto' && geminiKey)) {
      try {
        return await callGeminiFastAndAccurate(geminiKey, prompt, imageOpts);
      } catch (err) {
        if (aiProvider === 'auto' && groqKey && !hasImage) {
          return await callGroqFastAndAccurate(groqKey, prompt, null);
        }
        throw err;
      }
    }

    if (hasImage && !geminiKey) {
      throw new Error('Sul piano gratuito Groq non sono attivi modelli vision per le immagini: inserisci una chiave Google Gemini o seleziona Google Gemini.');
    }
    return await callGroqFastAndAccurate(groqKey, prompt, null);
  }

  function buildCategoryCatalogForPrompt() {
    return state.categories.map(function (c) {
      return '{"id":"' + c.id + '","name":"' + c.name.replace(/"/g, '') + '"}';
    }).join(', ');
  }

  async function handleAIImageUpload(file, openModalAfter) {
    if (!file) return;
    var statusEl = document.getElementById('aiStatusBanner');
    if (openModalAfter) {
      openEventFormModal(null, state.selectedDateStr);
    }
    if (statusEl) {
      statusEl.classList.remove('hidden');
      statusEl.textContent = '✨ Lettura rapida e precisa in corso...';
    }

    try {
      var dataUrl = await resizeImageToBase64(file, 1600, 0.90);
      var base64Clean = dataUrl.split(',')[1];
      var catCatalog = buildCategoryCatalogForPrompt();
      var today = new Date();
      var todayIso = formatDateISO(today);

      var prompt =
        'Sei un estrattore di appuntamenti preciso. Data odierna: ' + todayIso + ' (' + today.getFullYear() + '). ' +
        'Categorie disponibili: [' + catCatalog + ']. ' +
        'Leggi con attenzione tutto il testo nell\'immagine (date esplicite o relative come "domani" o "lunedì", orari di inizio/fine, luogo, dettagli/note). ' +
        'Se l\'anno non è scritto esplicitamente e la data è già passata nell\'anno corrente rispetto a ' + todayIso + ', usa l\'anno successivo. ' +
        'Se non c\'è orario di fine, calcola +1 ora rispetto all\'ora di inizio (o usa "09:00" e "10:00" se assente). ' +
        'Rispondi SOLO con JSON valido senza testo extra: {"title":"","date":"YYYY-MM-DD","startTime":"HH:MM","endTime":"HH:MM","location":"","notes":"","categoryId":""}';

      var extracted = await runAIExtraction(prompt, {
        base64: base64Clean,
        dataUrl: dataUrl,
        mimeType: 'image/jpeg'
      });

      if (extracted) {
        if (extracted.title) document.getElementById('eventTitle').value = extracted.title;
        if (extracted.date && /^\d{4}-\d{2}-\d{2}$/.test(extracted.date)) document.getElementById('eventDate').value = extracted.date;
        if (extracted.startTime && /^\d{2}:\d{2}$/.test(extracted.startTime)) document.getElementById('eventStartTime').value = extracted.startTime;
        if (extracted.endTime && /^\d{2}:\d{2}$/.test(extracted.endTime)) document.getElementById('eventEndTime').value = extracted.endTime;
        if (extracted.location) document.getElementById('eventLocation').value = extracted.location;
        if (extracted.notes) document.getElementById('eventNotes').value = extracted.notes;
        if (extracted.categoryId && findCategory(extracted.categoryId)) document.getElementById('eventCategory').value = extracted.categoryId;
        if (statusEl) statusEl.textContent = '✅ Dati estratti con precisione! Controlla e salva.';
      }
    } catch (e) {
      if (statusEl) statusEl.textContent = '❌ Errore AI: ' + (e.message || 'Controlla la chiave API.');
    }
  }

  function openBatchAiModal() {
    renderCategoriesUI();
    var statusEl = document.getElementById('batchAiStatusBanner');
    var previewSec = document.getElementById('batchPreviewSection');
    if (statusEl) statusEl.classList.add('hidden');
    if (previewSec) previewSec.classList.add('hidden');
    state.batchExtractedItems = [];
    openModal('batchAiModalBackdrop');
  }

  function buildBatchExtractionPrompt(extraSourceText) {
    var catIds = state.categories.map(function (c) { return c.id + ':' + c.name; }).join(', ');
    var todayIso = formatDateISO(new Date());
    var refHintEl = document.getElementById('batchRefYear');
    var refHint = refHintEl && refHintEl.value.trim() ? refHintEl.value.trim() : '';
    var extraFilterEl = document.getElementById('batchExtraFilter');
    var extraFilter = extraFilterEl && extraFilterEl.value.trim() ? extraFilterEl.value.trim() : '';

    var prompt =
      'Estrai l\'elenco COMPLETO di tutte le date/voci richieste senza ometterne nessuna (anche se sono 25, 30, 33 o più giorni). Data oggi: ' + todayIso + '. ' +
      (refHint ? ('Riferimento temporale indicato: ' + refHint + '. ') : '') +
      (extraFilter ? ('CRITERIO DI SELEZIONE (NON USARE COME TITOLO DELL\'EVENTO): "' + extraFilter + '". ') : '') +
      'Categorie ammesse: ' + catIds + '. ' +
      'ISTRUZIONI OBBLIGATORIE: ' +
      '1) Identifica prima il tipo di calendario/tabella/lista, le intestazioni di colonna (mese e anno, es. "set. 26" = 2026, "gen. 27" = 2027) e il criterio visivo o testuale richiesto. ' +
      '2) Scansione esaustiva: ispeziona OGNI singola colonna mensile da sinistra a destra e OGNI singola riga/cella dall\'alto in basso (giorni 1..31). NON fermarti alle sole festività con nome scritto e NON fare un riassunto: se ci sono 33 giorni che corrispondono al criterio (es. tutte le celle rosse o evidenziate), l\'array "events" deve contenere tutti i 33 elementi con data esatta YYYY-MM-DD. ' +
      '3) Se un evento copre più giorni consecutivi, crea un elemento per ciascun giorno. ' +
      '4) Per "title": usa il nome della festività/chiusura/voce se presente o noto, oppure un titolo sintetico coerente (es. "Chiusura / Festività") senza mai copiare il testo del filtro come titolo. ' +
      '5) Orario predefinito se assente: startTime "09:00", endTime "10:00". Lascia location e notes "" se non presenti. ' +
      'Rispondi SOLO con JSON: {"events":[{"title":"","date":"YYYY-MM-DD","startTime":"HH:MM","endTime":"HH:MM","location":"","notes":"","categoryId":""}]}';

    if (extraSourceText) {
      prompt += '\nTesto:\n' + extraSourceText;
    }
    return prompt;
  }

  async function handleBatchImageUpload(file) {
    if (!file) return;
    var statusEl = document.getElementById('batchAiStatusBanner');
    var previewSec = document.getElementById('batchPreviewSection');
    if (previewSec) previewSec.classList.add('hidden');
    if (statusEl) {
      statusEl.classList.remove('hidden');
      statusEl.textContent = '✨ Analisi calendario e smistamento date in corso...';
    }

    try {
      var dataUrl = await resizeImageToBase64(file, 2048, 0.92);
      var base64Clean = dataUrl.split(',')[1];
      var prompt = buildBatchExtractionPrompt(null);

      var result = await runAIExtraction(prompt, {
        base64: base64Clean,
        dataUrl: dataUrl,
        mimeType: 'image/jpeg'
      });

      populateBatchPreviewFromResult(result);
    } catch (e) {
      if (statusEl) statusEl.textContent = '❌ Errore AI: ' + (e.message || 'Impossibile leggere il calendario.');
    }
  }

  async function handleBatchTextAnalysis() {
    var ta = document.getElementById('batchTextInput');
    var rawText = ta ? ta.value.trim() : '';
    if (!rawText) {
      showToast('Incolla una lista o carica un file di testo');
      return;
    }

    var statusEl = document.getElementById('batchAiStatusBanner');
    var previewSec = document.getElementById('batchPreviewSection');
    if (previewSec) previewSec.classList.add('hidden');
    if (statusEl) {
      statusEl.classList.remove('hidden');
      statusEl.textContent = '✨ Analisi lista e estrazione date in corso...';
    }

    try {
      var prompt = buildBatchExtractionPrompt(rawText);
      var result = await runAIExtraction(prompt, null);
      populateBatchPreviewFromResult(result);
    } catch (e) {
      if (statusEl) statusEl.textContent = '❌ Errore AI: ' + (e.message || 'Impossibile analizzare la lista.');
    }
  }

  function populateBatchPreviewFromResult(result) {
    var statusEl = document.getElementById('batchAiStatusBanner');
    var previewSec = document.getElementById('batchPreviewSection');
    var listEl = document.getElementById('batchPreviewList');
    var countEl = document.getElementById('batchPreviewCount');
    var defaultCatEl = document.getElementById('batchDefaultCategory');
    var fallbackCatId = (defaultCatEl && defaultCatEl.value) || state.categories[0].id;

    var rawItems = Array.isArray(result) ? result : (result && Array.isArray(result.events) ? result.events : []);
    var validItems = [];
    var seenKeys = {};

    for (var i = 0; i < rawItems.length; i++) {
      var item = rawItems[i];
      if (!item || !item.date || !/^\d{4}-\d{2}-\d{2}$/.test(String(item.date).trim())) continue;
      var title = String(item.title || 'Evento').trim();
      if (!title) continue;
      var dateStr = String(item.date).trim();
      var startT = (item.startTime && /^\d{2}:\d{2}$/.test(item.startTime)) ? item.startTime : '09:00';
      var endT = (item.endTime && /^\d{2}:\d{2}$/.test(item.endTime)) ? item.endTime : '10:00';
      var dedupKey = dateStr + '|' + startT + '|' + title.toLowerCase();
      if (seenKeys[dedupKey]) continue;
      seenKeys[dedupKey] = true;

      var catId = (defaultCatEl && defaultCatEl.value && findCategory(defaultCatEl.value)) ? defaultCatEl.value : ((item.categoryId && findCategory(item.categoryId)) ? item.categoryId : fallbackCatId);

      validItems.push({
        checked: true,
        title: title,
        date: dateStr,
        startTime: startT,
        endTime: endT,
        categoryId: catId,
        location: String(item.location || '').trim(),
        notes: String(item.notes || '').trim()
      });
    }

    validItems.sort(function (a, b) {
      return a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime);
    });
    state.batchExtractedItems = validItems;

    if (validItems.length === 0) {
      if (statusEl) statusEl.textContent = '⚠️ Nessun appuntamento valido riconosciuto. Specifica l\'anno/mese o riprova con testo/foto più chiari.';
      if (previewSec) previewSec.classList.add('hidden');
      return;
    }

    if (statusEl) statusEl.textContent = '✅ Riconosciuti ' + validItems.length + ' appuntamenti! Controlla e conferma.';
    if (countEl) countEl.textContent = validItems.length + ' eventi pronti per l\'importazione';

    if (listEl) {
      listEl.innerHTML = '';
      for (var k = 0; k < validItems.length; k++) {
        (function (idx, ev) {
          var cat = findCategory(ev.categoryId) || state.categories[0];
          var row = document.createElement('label');
          row.className = 'batch-item-row';
          row.innerHTML =
            '<input type="checkbox" checked data-batch-idx="' + idx + '" />' +
            '<div class="batch-item-body">' +
              '<div class="batch-item-top">' +
                '<span class="batch-item-date">' + escapeHtml(ev.date) + '</span>' +
                '<span class="event-cat-pill" style="border-left:4px solid ' + cat.color + '">' + escapeHtml(cat.name) + '</span>' +
              '</div>' +
              '<div class="batch-item-title">' + escapeHtml(ev.title) + '</div>' +
              '<div class="batch-item-meta">' + escapeHtml(ev.startTime + ' – ' + ev.endTime + (ev.notes ? ' • ' + ev.notes : '')) + '</div>' +
            '</div>';

          var cb = row.querySelector('input[type="checkbox"]');
          if (cb) {
            cb.addEventListener('change', function () {
              state.batchExtractedItems[idx].checked = cb.checked;
            });
          }
          listEl.appendChild(row);
        })(k, validItems[k]);
      }
    }

    if (previewSec) previewSec.classList.remove('hidden');
  }

  function isConsecutiveDayStr(prevIso, currIso) {
    if (!prevIso || !currIso || prevIso === currIso) return false;
    var p = prevIso.split('-');
    var nextDay = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + 1);
    return formatDateISO(nextDay) === currIso;
  }

  function confirmBatchImport() {
    var selected = state.batchExtractedItems.filter(function (x) { return x.checked; });
    if (selected.length === 0) {
      showToast('Seleziona almeno un evento da importare');
      return;
    }

    var sorted = selected.slice().sort(function (a, b) {
      return a.date.localeCompare(b.date) || a.title.localeCompare(b.title);
    });

    var runs = [];
    for (var i = 0; i < sorted.length; i++) {
      var cur = sorted[i];
      var placed = false;
      for (var r = runs.length - 1; r >= 0; r--) {
        var run = runs[r];
        var lastInRun = run[run.length - 1];
        if (
          lastInRun.title.toLowerCase() === cur.title.toLowerCase() &&
          lastInRun.startTime === cur.startTime &&
          isConsecutiveDayStr(lastInRun.date, cur.date)
        ) {
          run.push(cur);
          placed = true;
          break;
        }
      }
      if (!placed) {
        runs.push([cur]);
      }
    }

    var createdCount = 0;
    for (var g = 0; g < runs.length; g++) {
      var groupItems = runs[g];
      var groupId = groupItems.length > 1 ? ('grp_batch_' + Date.now() + '_' + g) : null;
      for (var m = 0; m < groupItems.length; m++) {
        var item = groupItems[m];
        state.events.push({
          id: 'ev_' + Date.now() + '_' + createdCount + '_' + Math.floor(Math.random() * 10000),
          groupId: groupId,
          title: item.title,
          date: item.date,
          startTime: item.startTime,
          endTime: item.endTime,
          categoryId: item.categoryId,
          repeat: 'none',
          reminders: [],
          location: item.location,
          notes: item.notes
        });
        createdCount++;
      }
    }

    saveEvents();
    var firstParts = sorted[0].date.split('-');
    state.currentDate = new Date(Number(firstParts[0]), Number(firstParts[1]) - 1, Number(firstParts[2]));
    renderCalendar();
    closeModal('batchAiModalBackdrop');
    showToast('Importati ' + createdCount + ' eventi nel calendario!');
  }

  function getOrderedGeminiModels() {
    return ['gemini-3.5-flash-lite'];
  }

  async function callGeminiFastAndAccurate(apiKey, prompt, imageOpts) {
    var models = getOrderedGeminiModels();
    var versions = aiRuntimeCache.geminiPreferredVersion === 'v1' ? ['v1', 'v1beta'] : ['v1beta', 'v1'];
    var lastErr = null;

    for (var v = 0; v < versions.length; v++) {
      for (var i = 0; i < models.length; i++) {
        try {
          var url = 'https://generativelanguage.googleapis.com/' + versions[v] + '/models/' + models[i] + ':generateContent?key=' + encodeURIComponent(apiKey);
          var parts = [{ text: prompt }];
          if (imageOpts && imageOpts.base64) {
            parts.push({ inline_data: { mime_type: imageOpts.mimeType || 'image/jpeg', data: imageOpts.base64 } });
          }

          var bodyObj = {
            contents: [{ parts: parts }],
            generationConfig: versions[v] === 'v1beta'
              ? { temperature: 0, maxOutputTokens: 8192, responseMimeType: 'application/json' }
              : { temperature: 0, maxOutputTokens: 8192 }
          };

          var res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bodyObj)
          });

          if (!res.ok) {
            var errDetail = '';
            try {
              var errJson = await res.json();
              if (errJson && errJson.error && errJson.error.message) {
                errDetail = ' (' + errJson.error.message + ')';
              }
            } catch (_e) {}
            var errObj = new Error('HTTP ' + res.status + errDetail);
            errObj.status = res.status;
            throw errObj;
          }

          aiRuntimeCache.geminiPreferredVersion = versions[v];
          var workingModel = models[i];
          aiRuntimeCache.geminiModels = [workingModel].concat(models.filter(function (m) { return m !== workingModel; }));

          var data = await res.json();
          var raw = (((data.candidates || [])[0] || {}).content || {}).parts;
          return parseCleanJSON((raw && raw[0] && raw[0].text) || '');
        } catch (e) {
          lastErr = e;
          if (e && (e.status === 400 || e.status === 401 || e.status === 403 || e.status === 429)) {
            throw e;
          }
        }
      }
    }
    throw lastErr || new Error('Gemini non disponibile');
  }

  function getOrderedGroqModels() {
    var baseModels = [
      'qwen/qwen3.8-27b',
      'openai/gpt-oss-20b'
    ];
    if (Array.isArray(aiRuntimeCache.groqModels) && aiRuntimeCache.groqModels.length > 0) {
      return aiRuntimeCache.groqModels.filter(function (m) {
        return m.indexOf('llama-4') === -1;
      });
    }
    return baseModels;
  }

  async function callGroqFastAndAccurate(apiKey, prompt, imageOpts) {
    var models = getOrderedGroqModels();
    var lastErr = null;
    for (var i = 0; i < models.length; i++) {
      try {
        var contentArr = [{ type: 'text', text: prompt }];
        if (imageOpts && imageOpts.dataUrl) {
          contentArr.push({ type: 'image_url', image_url: { url: imageOpts.dataUrl } });
        }

        var res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
          body: JSON.stringify({
            model: models[i],
            temperature: 0,
            response_format: { type: 'json_object' },
            messages: [{ role: 'user', content: contentArr }]
          })
        });
        if (!res.ok) {
          var errDetail = '';
          try {
            var errJson = await res.json();
            if (errJson && errJson.error && errJson.error.message) {
              errDetail = ' (' + errJson.error.message + ')';
            }
          } catch (_e) {}
          var errObj = new Error('HTTP ' + res.status + errDetail);
          errObj.status = res.status;
          throw errObj;
        }

        var workingModel = models[i];
        aiRuntimeCache.groqModels = [workingModel].concat(models.filter(function (m) { return m !== workingModel; }));

        var data = await res.json();
        var raw = (((data.choices || [])[0] || {}).message || {}).content || '';
        return parseCleanJSON(raw);
      } catch (e) {
        lastErr = e;
        if (e && (e.status === 401 || e.status === 403 || e.status === 429)) {
          throw e;
        }
      }
    }
    throw lastErr || new Error('Groq non disponibile');
  }

  function repairAndParseJSON(rawStr) {
    var noTrailingCommas = rawStr.replace(/,\s*([\]}])/g, '$1');
    try {
      return JSON.parse(noTrailingCommas);
    } catch (_err) {
      var eventsArr = [];
      var objRegex = /\{[^{}]*"date"\s*:\s*"\d{4}-\d{2}-\d{2}"[^{}]*\}/g;
      var match;
      while ((match = objRegex.exec(noTrailingCommas)) !== null) {
        try {
          var cleanObjStr = match[0].replace(/,\s*([\]}])/g, '$1');
          var parsedObj = JSON.parse(cleanObjStr);
          if (parsedObj && parsedObj.date) {
            eventsArr.push(parsedObj);
          }
        } catch (_itemErr) {}
      }
      if (eventsArr.length > 0) {
        return { events: eventsArr };
      }
      return JSON.parse(noTrailingCommas);
    }
  }

  function parseCleanJSON(text) {
    var cleaned = String(text || '').replace(/```json/gi, '').replace(/```/g, '').trim();
    var firstBrace = cleaned.indexOf('{');
    var lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      cleaned = cleaned.slice(firstBrace, lastBrace + 1);
    } else if (firstBrace !== -1) {
      cleaned = cleaned.slice(firstBrace);
    }
    return repairAndParseJSON(cleaned);
  }

  function resizeImageToBase64(file, maxSide, quality) {
    var jpegQuality = typeof quality === 'number' ? quality : 0.92;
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
          var ctx = c.getContext('2d');
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL('image/jpeg', jpegQuality));
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /* ========================================================================
     IMPORTAZIONE FILE .ICS (GOOGLE CALENDAR) NELLE IMPOSTAZIONI
  ======================================================================== */
  function unfoldIcsLines(rawText) {
    var normalized = String(rawText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    return normalized.replace(/\n[ \t]/g, '');
  }

  function unescapeIcsText(val) {
    return String(val || '')
      .replace(/\\n/gi, '\n')
      .replace(/\\,/g, ',')
      .replace(/\\;/g, ';')
      .replace(/\\\\/g, '\\')
      .trim();
  }

  function parseIcsDateTime(rawVal) {
    var clean = String(rawVal || '').trim();
    var m = clean.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?)?Z?$/);
    if (!m) return null;

    var year = m[1];
    var month = m[2];
    var day = m[3];
    var isoDate = year + '-' + month + '-' + day;

    if (m[4] !== undefined && m[5] !== undefined) {
      var hr = Number(m[4]);
      var mn = Number(m[5]);
      var sc = Number(m[6] || 0);
      if (clean.endsWith('Z')) {
        var utcDate = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), hr, mn, sc));
        if (!isNaN(utcDate.getTime())) {
          isoDate = formatDateISO(utcDate);
          var lh = String(utcDate.getHours());
          var lm = String(utcDate.getMinutes());
          if (lh.length < 2) lh = '0' + lh;
          if (lm.length < 2) lm = '0' + lm;
          return { date: isoDate, time: lh + ':' + lm, allDay: false };
        }
      }
      var sh = String(hr);
      var sm = String(mn);
      if (sh.length < 2) sh = '0' + sh;
      if (sm.length < 2) sm = '0' + sm;
      return { date: isoDate, time: sh + ':' + sm, allDay: false };
    }

    return { date: isoDate, time: '09:00', allDay: true };
  }

  function addDaysIso(isoDate, deltaDays) {
    var p = isoDate.split('-');
    var dt = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + deltaDays);
    return formatDateISO(dt);
  }

  function parseIcsEvents(icsText) {
    var unfolded = unfoldIcsLines(icsText);
    var lines = unfolded.split('\n');
    var events = [];
    var inEvent = false;
    var cur = null;

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (!line) continue;
      if (line === 'BEGIN:VEVENT') {
        inEvent = true;
        cur = {};
        continue;
      }
      if (line === 'END:VEVENT') {
        if (inEvent && cur && cur.summary && cur.start) {
          var startInfo = parseIcsDateTime(cur.start);
          if (startInfo) {
            var endInfo = cur.end ? parseIcsDateTime(cur.end) : null;
            var endTimeStr = '10:00';
            var daySpan = 1;

            if (endInfo && endInfo.date === startInfo.date && !endInfo.allDay) {
              endTimeStr = endInfo.time;
            } else if (!startInfo.allDay) {
              var sp = startInfo.time.split(':');
              var endHr = (Number(sp[0]) + 1) % 24;
              var ehs = String(endHr);
              if (ehs.length < 2) ehs = '0' + ehs;
              endTimeStr = ehs + ':' + sp[1];
            }

            if (endInfo && endInfo.date && endInfo.date > startInfo.date) {
              var pStart = startInfo.date.split('-');
              var pEnd = endInfo.date.split('-');
              var d1 = new Date(Number(pStart[0]), Number(pStart[1]) - 1, Number(pStart[2]));
              var d2 = new Date(Number(pEnd[0]), Number(pEnd[1]) - 1, Number(pEnd[2]));
              var diffDays = Math.round((d2.getTime() - d1.getTime()) / 86400000);
              if (endInfo.allDay && diffDays >= 1) {
                daySpan = Math.min(diffDays, 60);
              } else if (!endInfo.allDay && diffDays >= 1) {
                daySpan = Math.min(diffDays + 1, 60);
              }
            }

            for (var dIdx = 0; dIdx < daySpan; dIdx++) {
              var evDate = dIdx === 0 ? startInfo.date : addDaysIso(startInfo.date, dIdx);
              events.push({
                title: unescapeIcsText(cur.summary),
                date: evDate,
                startTime: startInfo.time,
                endTime: endTimeStr,
                location: unescapeIcsText(cur.location || ''),
                notes: unescapeIcsText(cur.description || '')
              });
            }
          }
        }
        inEvent = false;
        cur = null;
        continue;
      }

      if (!inEvent || !cur) continue;
      var colonIdx = line.indexOf(':');
      if (colonIdx === -1) continue;
      var propFull = line.slice(0, colonIdx).toUpperCase();
      var propName = propFull.split(';')[0];
      var propVal = line.slice(colonIdx + 1);

      if (propName === 'SUMMARY') cur.summary = propVal;
      else if (propName === 'DTSTART') cur.start = propVal;
      else if (propName === 'DTEND') cur.end = propVal;
      else if (propName === 'LOCATION') cur.location = propVal;
      else if (propName === 'DESCRIPTION') cur.description = propVal;
    }

    return events;
  }

  function isDuplicateExistingEvent(candidate) {
    var tNorm = String(candidate.title || '').trim().toLowerCase();
    for (var i = 0; i < state.events.length; i++) {
      var ex = state.events[i];
      if (
        ex.date === candidate.date &&
        (ex.startTime || '') === (candidate.startTime || '') &&
        String(ex.title || '').trim().toLowerCase() === tNorm
      ) {
        return true;
      }
    }
    return false;
  }

  function closeHomeIcsReviewCard() {
    var homeCard = document.getElementById('homeIcsReviewCard');
    if (homeCard) homeCard.classList.add('hidden');
    state.icsImportedItems = [];
  }

  async function handleIcsFileUpload(file) {
    if (!file) return;
    var settingsStatusEl = document.getElementById('icsStatusBanner');
    var homeCard = document.getElementById('homeIcsReviewCard');
    var homeStatusEl = document.getElementById('icsHomeStatusBanner');
    var listEl = document.getElementById('icsPreviewList');
    var countEl = document.getElementById('icsPreviewCount');
    var catSel = document.getElementById('icsDefaultCategory');
    var chosenCatId = (catSel && catSel.value) || state.categories[0].id;

    if (settingsStatusEl) {
      settingsStatusEl.classList.remove('hidden');
      settingsStatusEl.textContent = '⏳ Lettura file .ics in corso...';
    }

    try {
      var text = await file.text();
      var parsed = parseIcsEvents(text);
      var prepared = [];
      var dupCount = 0;

      for (var i = 0; i < parsed.length; i++) {
        var item = parsed[i];
        var isDup = isDuplicateExistingEvent(item);
        if (isDup) dupCount++;
        prepared.push({
          checked: !isDup,
          isDuplicate: isDup,
          title: item.title,
          date: item.date,
          startTime: item.startTime,
          endTime: item.endTime,
          categoryId: chosenCatId,
          location: item.location,
          notes: item.notes
        });
      }

      prepared.sort(function (a, b) {
        return a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime);
      });
      state.icsImportedItems = prepared;

      if (prepared.length === 0) {
        if (settingsStatusEl) settingsStatusEl.textContent = '⚠️ Nessun evento trovato nel file .ics selezionato.';
        return;
      }

      if (settingsStatusEl) settingsStatusEl.classList.add('hidden');

      if (homeStatusEl) {
        homeStatusEl.textContent = '✅ Trovati ' + prepared.length + ' eventi' +
          (dupCount > 0 ? (' (' + dupCount + ' già presenti, deselezionati di default)') : '') + '.';
      }
      if (countEl) {
        countEl.textContent = prepared.length + ' eventi pronti';
      }

      if (listEl) {
        listEl.innerHTML = '';
        for (var k = 0; k < prepared.length; k++) {
          (function (idx, ev) {
            var cat = findCategory(ev.categoryId) || state.categories[0];
            var row = document.createElement('label');
            row.className = 'batch-item-row';
            row.innerHTML =
              '<input type="checkbox" ' + (ev.checked ? 'checked ' : '') + 'data-ics-idx="' + idx + '" />' +
              '<div class="batch-item-body">' +
                '<div class="batch-item-top">' +
                  '<span class="batch-item-date">' + escapeHtml(ev.date) + '</span>' +
                  '<span class="event-cat-pill" style="border-left:4px solid ' + cat.color + '">' + escapeHtml(cat.name) + '</span>' +
                  (ev.isDuplicate ? '<span class="event-cat-pill">Già presente</span>' : '') +
                '</div>' +
                '<div class="batch-item-title">' + escapeHtml(ev.title) + '</div>' +
                '<div class="batch-item-meta">' + escapeHtml(ev.startTime + ' – ' + ev.endTime + (ev.location ? ' • ' + ev.location : '')) + '</div>' +
              '</div>';

            var cb = row.querySelector('input[type="checkbox"]');
            if (cb) {
              cb.addEventListener('change', function () {
                state.icsImportedItems[idx].checked = cb.checked;
              });
            }
            listEl.appendChild(row);
          })(k, prepared[k]);
        }
      }

      closeModal('settingsModalBackdrop');
      if (homeCard) {
        homeCard.classList.remove('hidden');
        setTimeout(function () {
          homeCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    } catch (e) {
      if (settingsStatusEl) settingsStatusEl.textContent = '❌ Errore lettura file .ics: ' + (e.message || 'Formato non valido.');
    }
  }

  function confirmIcsImport() {
    var selected = state.icsImportedItems.filter(function (x) { return x.checked; });
    if (selected.length === 0) {
      showToast('Seleziona almeno un evento da importare');
      return;
    }

    var catSel = document.getElementById('icsDefaultCategory');
    var chosenCatId = (catSel && catSel.value) || state.categories[0].id;

    for (var i = 0; i < selected.length; i++) {
      var item = selected[i];
      state.events.push({
        id: 'ev_ics_' + Date.now() + '_' + i + '_' + Math.floor(Math.random() * 10000),
        groupId: null,
        title: item.title,
        date: item.date,
        startTime: item.startTime,
        endTime: item.endTime,
        categoryId: chosenCatId,
        repeat: 'none',
        reminders: [],
        location: item.location,
        notes: item.notes
      });
    }

    saveEvents();
    var firstParts = selected[0].date.split('-');
    state.currentDate = new Date(Number(firstParts[0]), Number(firstParts[1]) - 1, Number(firstParts[2]));
    closeHomeIcsReviewCard();
    renderCalendar();
    showToast('Importati ' + selected.length + ' eventi da Google Calendar!');
  }

  /* ========================================================================
     RIORDINO SCHEDE CALENDARIO <-> AVVISI (LONG-PRESS + BOLLA SCIVOLATA)
  ======================================================================== */
  var HOME_CARDS_ORDER_STORAGE_KEY = 'kawaiical_home_cards_order_v1';
  var homeReorderMode = false;
  var homeCardsOrder = (function () {
    try {
      var saved = localStorage.getItem(HOME_CARDS_ORDER_STORAGE_KEY);
      return saved === 'upcoming-first' ? 'upcoming-first' : 'calendar-first';
    } catch (_e) {
      return 'calendar-first';
    }
  })();

  function applyHomeCardsOrder() {
    var stack = document.getElementById('homeReorderStack');
    if (stack) {
      stack.setAttribute('data-order', homeCardsOrder);
    }
  }

  function setHomeReorderMode(active) {
    homeReorderMode = !!active;
    var stack = document.getElementById('homeReorderStack');
    var bridge = document.getElementById('reorderSwapBridge');
    if (stack) {
      stack.classList.toggle('reordering-mode', homeReorderMode);
    }
    if (bridge) {
      bridge.classList.toggle('hidden', !homeReorderMode);
    }
  }

  function swapHomeCardsWithCrossSlide() {
    var stack = document.getElementById('homeReorderStack');
    var calCard = document.getElementById('calendarCard');
    var upgCard = document.getElementById('upcomingCard');
    if (!stack || !calCard || !upgCard) return;

    var goingUpcomingFirst = homeCardsOrder === 'calendar-first';
    if (goingUpcomingFirst) {
      calCard.classList.add('cross-slide-down');
      upgCard.classList.add('cross-slide-up');
    } else {
      calCard.classList.add('cross-slide-up');
      upgCard.classList.add('cross-slide-down');
    }

    setTimeout(function () {
      homeCardsOrder = goingUpcomingFirst ? 'upcoming-first' : 'calendar-first';
      try {
        localStorage.setItem(HOME_CARDS_ORDER_STORAGE_KEY, homeCardsOrder);
      } catch (_e) {}
      applyHomeCardsOrder();

      calCard.classList.remove('cross-slide-up', 'cross-slide-down');
      upgCard.classList.remove('cross-slide-up', 'cross-slide-down');
      setHomeReorderMode(false);
      showToast(homeCardsOrder === 'upcoming-first' ? 'Avvisi spostati sopra il calendario' : 'Calendario spostato sopra gli avvisi');
    }, 240);
  }

  function bindHomeCardReorderGestures() {
    applyHomeCardsOrder();
    var calCard = document.getElementById('calendarCard');
    var upgCard = document.getElementById('upcomingCard');
    var swapBtn = document.getElementById('btnSwapHomeCards');

    function attachLongPress(cardEl, isCalendar) {
      if (!cardEl) return;
      var timer = null;
      var triggered = false;

      cardEl.addEventListener('pointerdown', function (e) {
        if (e.target && e.target.closest('button, input, select')) return;
        if (isCalendar && e.target && e.target.closest('#calendarGrid, .day-cell')) return;

        triggered = false;
        timer = setTimeout(function () {
          triggered = true;
          setHomeReorderMode(true);
          if (navigator.vibrate) navigator.vibrate(25);
          showToast('Tocca la bolla al centro per invertire le schede');
        }, 480);
      });

      cardEl.addEventListener('pointerup', function () { clearTimeout(timer); });
      cardEl.addEventListener('pointerleave', function () { clearTimeout(timer); });
      cardEl.addEventListener('pointercancel', function () { clearTimeout(timer); });

      cardEl.addEventListener('click', function () {
        if (triggered) {
          triggered = false;
          return;
        }
        if (homeReorderMode) {
          var bridge = document.getElementById('reorderSwapBridge');
          if (bridge) bridge.classList.remove('hidden');
        }
      });
    }

    attachLongPress(calCard, true);
    attachLongPress(upgCard, false);

    if (swapBtn) {
      swapBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        swapHomeCardsWithCrossSlide();
      });
    }

    document.addEventListener('click', function (e) {
      if (!homeReorderMode) return;
      if (e.target && e.target.closest('#homeReorderStack')) return;
      setHomeReorderMode(false);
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
    onClick('btnTestNotification', triggerTestNotification);
    onClick('btnExportThemeJson', exportCurrentSkinJson);
    onClick('btnOpenBatchAI', openBatchAiModal);
    onClick('btnSwitchToBatchFromForm', function () {
      closeModal('eventModalBackdrop');
      openBatchAiModal();
    });
    onClick('btnAnalyzeBatchText', handleBatchTextAnalysis);
    onClick('btnConfirmBatchImport', confirmBatchImport);

    onClick('btnBatchSelectAll', function () {
      for (var i = 0; i < state.batchExtractedItems.length; i++) state.batchExtractedItems[i].checked = true;
      var boxes = document.querySelectorAll('#batchPreviewList input[type="checkbox"]');
      for (var b = 0; b < boxes.length; b++) boxes[b].checked = true;
    });

    onClick('btnBatchDeselectAll', function () {
      for (var i = 0; i < state.batchExtractedItems.length; i++) state.batchExtractedItems[i].checked = false;
      var boxes = document.querySelectorAll('#batchPreviewList input[type="checkbox"]');
      for (var b = 0; b < boxes.length; b++) boxes[b].checked = false;
    });

    onClick('btnToggleImportJson', function () {
      var panel = document.getElementById('jsonImportPanel');
      if (panel) panel.classList.toggle('hidden');
    });
    onClick('btnApplyThemeJson', function () {
      var ta = document.getElementById('themeJsonTextarea');
      if (ta && ta.value.trim()) {
        applyImportedThemeJson(ta.value.trim());
      } else {
        showToast('Incolla un testo JSON o carica un file .json');
      }
    });

    onClick('btnCancelMultiSelectFloating', function () {
      setMultiSelectMode(false);
      showToast('Selezione multipla annullata');
    });

    onClick('btnClearMultiSelect', function () {
      setMultiSelectMode(false);
    });

    onClick('btnCreateMultiDayEvent', function () {
      if (state.selectedDays.length === 0) return;
      openEventFormModal(null, state.selectedDays[0], state.selectedDays.slice());
    });

    var jsonFileInput = document.getElementById('themeJsonFileInput');
    if (jsonFileInput) {
      jsonFileInput.addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0];
        if (!f) return;
        var reader = new FileReader();
        reader.onload = function (ev) {
          var txt = ev.target && ev.target.result ? String(ev.target.result) : '';
          var ta = document.getElementById('themeJsonTextarea');
          if (ta) ta.value = txt;
          applyImportedThemeJson(txt);
        };
        reader.readAsText(f);
        e.target.value = '';
      });
    }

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

    function setFabSpeedDialOpen(isOpen) {
      var dial = document.getElementById('fabSpeedDial');
      var list = document.getElementById('fabActionsList');
      var backdrop = document.getElementById('fabMenuBackdrop');
      var fabBtn = document.getElementById('fabAdd');
      if (!dial || !list || !fabBtn) return;

      if (isOpen) {
        list.classList.remove('hidden');
        if (backdrop) backdrop.classList.remove('hidden');
        requestAnimationFrame(function () {
          dial.classList.add('open');
        });
        fabBtn.setAttribute('aria-expanded', 'true');
      } else {
        dial.classList.remove('open');
        if (backdrop) backdrop.classList.add('hidden');
        fabBtn.setAttribute('aria-expanded', 'false');
        setTimeout(function () {
          if (!dial.classList.contains('open')) {
            list.classList.add('hidden');
          }
        }, 200);
      }
    }

    onClick('fabAdd', function (e) {
      e.stopPropagation();
      var dial = document.getElementById('fabSpeedDial');
      var isCurrentlyOpen = dial && dial.classList.contains('open');
      setFabSpeedDialOpen(!isCurrentlyOpen);
    });

    onClick('fabMenuBackdrop', function () {
      setFabSpeedDialOpen(false);
    });

    onClick('fabActionManual', function () {
      setFabSpeedDialOpen(false);
      openEventFormModal(null, state.selectedDateStr);
    });

    onClick('fabActionSingleAI', function () {
      setFabSpeedDialOpen(false);
      var inp = document.getElementById('fabSingleAiImageInput');
      if (inp) inp.click();
    });

    onClick('fabActionBatchAI', function () {
      setFabSpeedDialOpen(false);
      openBatchAiModal();
    });

    var fabSingleImg = document.getElementById('fabSingleAiImageInput');
    if (fabSingleImg) {
      fabSingleImg.addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0];
        if (f) handleAIImageUpload(f, true);
        e.target.value = '';
      });
    }
    onClick('btnAddFromDay', function () { closeModal('dayModalBackdrop'); openEventFormModal(null, state.selectedDateStr); });

    var aiImg = document.getElementById('aiImageInput');
    if (aiImg) {
      aiImg.addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0];
        if (f) handleAIImageUpload(f);
        e.target.value = '';
      });
    }

    var batchImg = document.getElementById('batchAiImageInput');
    if (batchImg) {
      batchImg.addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0];
        if (f) handleBatchImageUpload(f);
        e.target.value = '';
      });
    }

    var batchTxtFile = document.getElementById('batchTextFileInput');
    if (batchTxtFile) {
      batchTxtFile.addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0];
        if (!f) return;
        var reader = new FileReader();
        reader.onload = function (ev) {
          var txt = ev.target && ev.target.result ? String(ev.target.result) : '';
          var ta = document.getElementById('batchTextInput');
          if (ta) ta.value = txt;
          handleBatchTextAnalysis();
        };
        reader.readAsText(f);
        e.target.value = '';
      });
    }

    var evForm = document.getElementById('eventForm');
    if (evForm) {
      evForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var existingId = document.getElementById('eventId').value;
        var existingGroupId = document.getElementById('eventGroupId').value;
        var repeatType = document.getElementById('eventRepeat') ? document.getElementById('eventRepeat').value : 'none';
        var baseDate = document.getElementById('eventDate').value;
        var remindersSelected = getSelectedReminders();
        var rawNotes = document.getElementById('eventNotes').value.trim();

        var baseFields = {
          title: document.getElementById('eventTitle').value.trim(),
          startTime: document.getElementById('eventStartTime').value,
          endTime: document.getElementById('eventEndTime').value,
          categoryId: document.getElementById('eventCategory').value,
          repeat: repeatType,
          reminders: remindersSelected,
          location: document.getElementById('eventLocation').value.trim(),
          notes: rawNotes
        };

        var eventsToSync = [];

        if (existingId && !state.pendingMultiDayDates) {
          var updated = Object.assign({
            id: existingId,
            groupId: existingGroupId || null,
            date: baseDate
          }, baseFields);

          for (var i = 0; i < state.events.length; i++) {
            if (state.events[i].id === existingId) {
              state.events[i] = Object.assign({}, state.events[i], updated);
              eventsToSync.push(state.events[i]);
              break;
            }
          }

          if (repeatType !== 'none') {
            var grp = updated.groupId || ('grp_' + Date.now());
            updated.groupId = grp;
            for (var u = 0; u < state.events.length; u++) {
              if (state.events[u].id === existingId) state.events[u].groupId = grp;
            }
            var extraDates = generateOccurrenceDates(baseDate, repeatType).slice(1);
            for (var r = 0; r < extraDates.length; r++) {
              var extraEv = Object.assign({
                id: 'ev_' + Date.now() + '_' + r + '_' + Math.floor(Math.random() * 1000),
                groupId: grp,
                date: extraDates[r]
              }, baseFields);
              state.events.push(extraEv);
              eventsToSync.push(extraEv);
            }
          }
        } else {
          var targetDates = [];
          var seenDates = {};
          var seedDates = state.pendingMultiDayDates ? state.pendingMultiDayDates : [baseDate];
          for (var s = 0; s < seedDates.length; s++) {
            var occs = generateOccurrenceDates(seedDates[s], repeatType);
            for (var o = 0; o < occs.length; o++) {
              if (!seenDates[occs[o]]) {
                seenDates[occs[o]] = true;
                targetDates.push(occs[o]);
              }
            }
          }

          var groupId = targetDates.length > 1 ? ('grp_' + Date.now()) : null;
          for (var t = 0; t < targetDates.length; t++) {
            var newEv = Object.assign({
              id: 'ev_' + Date.now() + '_' + t + '_' + Math.floor(Math.random() * 1000),
              groupId: groupId,
              date: targetDates[t]
            }, baseFields);
            state.events.push(newEv);
            eventsToSync.push(newEv);
          }

          if (state.pendingMultiDayDates) {
            state.pendingMultiDayDates = null;
            setMultiSelectMode(false);
          }
        }

        if (typeof window.saveEventToGoogleCalendar === 'function') {
                  eventsToSync.forEach(function (evItem) {
                    var catObj = findCategory(evItem.categoryId);
                    var catAccount = (catObj && catObj.calendarAccount) ? String(catObj.calendarAccount).trim() : '';

                    // Se la categoria è impostata su "Solo locale", non esportarla su Google Calendar
                    if (catAccount === '__none__') {
                      return;
                    }

                    var payloadForGcal = Object.assign({}, evItem, {
                      targetAccount: 'primary',
                      targetAccountName: catAccount,
                      notes: buildNotesWithReminders(evItem.notes, evItem.reminders)
                    });
                    var sysId = window.saveEventToGoogleCalendar(payloadForGcal);
                    if (sysId) {
                      evItem.systemEventId = Number(sysId);
                    }
                  });
                }

        if (!window.AndroidNotifications && 'Notification' in window && Notification.permission === 'default') {
          Notification.requestPermission();
        }

        saveEvents();
        var p = baseDate.split('-');
        state.currentDate = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
        renderCalendar();
        closeModal('eventModalBackdrop');
        openDayModal(baseDate);
        showToast('Appuntamento salvato');
      });
    }

    onClick('btnDeleteEvent', function () {
      var id = document.getElementById('eventId').value;
      var date = document.getElementById('eventDate').value;
      var found = findEventInMergedList(id);
      if (found && countEventsInGroup(found) > 1) {
        openDeleteScopeModal(found);
      } else {
        deleteSingleEventById(id, date);
      }
    });

    onClick('btnDeleteSingleOccurrence', function () {
      var ev = state.pendingDeleteEvent;
      if (!ev) return;
      state.pendingDeleteEvent = null;
      deleteSingleEventById(ev.id, ev.date);
    });

    onClick('btnDeleteEntireSeries', function () {
      var ev = state.pendingDeleteEvent;
      if (!ev) return;
      state.pendingDeleteEvent = null;

      var linked = getLinkedEvents(ev);
      var gcalIds = [];
      var seenIds = {};

      function addGcalId(item) {
        if (!item || !item.systemEventId) return;
        var numId = Number(item.systemEventId);
        if (!Number.isFinite(numId) || numId <= 0) return;
        if (!seenIds[numId]) {
          seenIds[numId] = true;
          gcalIds.push(numId);
        }
      }

      addGcalId(ev);
      for (var i = 0; i < linked.length; i++) {
        addGcalId(linked[i]);
      }

      if (gcalIds.length > 0) {
        var allDeleted = typeof window.deleteEventFromGoogleCalendar === 'function';
        for (var j = 0; j < gcalIds.length; j++) {
          var ok = window.deleteEventFromGoogleCalendar(gcalIds[j]);
          if (!ok) allDeleted = false;
        }

        closeModal('eventModalBackdrop');
        closeModal('deleteScopeModalBackdrop');

        if (!allDeleted) {
          showToast('Google Calendar non ha confermato l\'eliminazione di tutti gli eventi');
          return;
        }

        if (ev.groupId) {
          state.events = state.events.filter(function (item) { return item.groupId !== ev.groupId; });
          try { localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(state.events)); } catch (_e) {}
        }

        syncNativeAlarms();
        syncEventsToAndroidWidget();
        syncEventsToWatchJsonBin();
        renderCalendar();
        openDayModal(ev.date);
        showToast('Tutti gli eventi collegati eliminati da Google Calendar');
        return;
      }

      if (ev.groupId) {
        deleteEntireGroupById(ev.groupId, ev.date);
      }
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
      var accSelect = document.getElementById('newCatCalendarAccount');
      var calendarAccount = accSelect ? accSelect.value.trim() : '';
      if (!name) { showToast('Inserisci un nome per la categoria'); return; }
      state.categories.push({
        id: 'cat_' + Date.now(),
        name: name,
        color: color,
        calendarAccount: calendarAccount
      });
      saveCategories();
      nameInput.value = '';
      if (accSelect) accSelect.value = '';
      renderCategoriesUI();
      renderCalendar();
      showToast('Categoria aggiunta');
    });

    onClick('btnSaveEditCategory', function () {
      var id = (document.getElementById('editCatId') || {}).value || '';
      var name = ((document.getElementById('editCatName') || {}).value || '').trim();
      var color = (((document.getElementById('editCatColorPicker') || {}).value) || '#D0BCFF').toUpperCase();
      var accSelect = document.getElementById('editCatCalendarAccount');
      var calendarAccount = accSelect ? accSelect.value.trim() : '';

      if (!id) return;
      if (!name) {
        showToast('Inserisci un nome per la categoria');
        return;
      }

      for (var i = 0; i < state.categories.length; i++) {
        if (state.categories[i].id === id) {
          state.categories[i].name = name;
          state.categories[i].color = color;
          state.categories[i].calendarAccount = calendarAccount;
          break;
        }
      }

      saveCategories();
      closeEditCategoryPanel();
      renderCategoriesUI();
      renderCalendar();
      showToast('Categoria aggiornata');
    });

    onClick('btnCancelEditCategory', closeEditCategoryPanel);

    onClick('btnSaveApiKeys', function () {
      state.settings.aiProvider = document.getElementById('aiProviderSelect').value;
      state.settings.geminiKey = document.getElementById('geminiApiKey').value.trim();
      state.settings.groqKey = document.getElementById('groqApiKey').value.trim();
      aiRuntimeCache.geminiModels = null;
      aiRuntimeCache.groqModels = null;
      saveSettings();
      showToast('Configurazione AI salvata');
    });

    var icsInp = document.getElementById('icsFileInput');
    if (icsInp) {
      icsInp.addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0];
        if (f) handleIcsFileUpload(f);
        e.target.value = '';
      });
    }

    onClick('icsSelectAll', function () {
      for (var i = 0; i < state.icsImportedItems.length; i++) state.icsImportedItems[i].checked = true;
      var boxes = document.querySelectorAll('#icsPreviewList input[type="checkbox"]');
      for (var b = 0; b < boxes.length; b++) boxes[b].checked = true;
    });

    onClick('icsDeselectAll', function () {
      for (var i = 0; i < state.icsImportedItems.length; i++) state.icsImportedItems[i].checked = false;
      var boxes = document.querySelectorAll('#icsPreviewList input[type="checkbox"]');
      for (var b = 0; b < boxes.length; b++) boxes[b].checked = false;
    });

    onClick('btnConfirmIcsImport', confirmIcsImport);
    onClick('btnDismissHomeIcsCard', closeHomeIcsReviewCard);
    onClick('btnCancelIcsImport', closeHomeIcsReviewCard);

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
      return 'rgba(' + r + ', ' + g + ', ' + b + ', 0.42)';
    }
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

  // ========================================================================
  // APERTURA EVENTO SPECIFICO DA PIXEL WATCH (kawaiiOpenEvent)
  // ========================================================================
  var pendingWatchEventId = null;

  function tryOpenWatchEvent(eventId) {
    if (!eventId) return false;
    var list = getAllMergedEvents();
    var target = null;
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(eventId)) {
        target = list[i];
        break;
      }
    }
    if (!target) return false;

    if (target.date) {
      var p = target.date.split('-');
      if (p.length === 3) {
        state.currentDate = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
        state.selectedDateStr = target.date;
        var quickDate = document.getElementById('quickDateInput');
        if (quickDate) quickDate.value = target.date;
        renderCalendar();
      }
    }

    openEventFormModal(target);
    return true;
  }

  window.addEventListener('kawaiiOpenEvent', function (e) {
    var eventId = e && e.detail ? e.detail.eventId : null;
    if (!eventId) return;
    if (!tryOpenWatchEvent(eventId)) {
      pendingWatchEventId = eventId;
    }
  });

  window.flushPendingWatchEvent = function () {
    if (!pendingWatchEventId) return;
    var id = pendingWatchEventId;
    if (tryOpenWatchEvent(id)) {
      pendingWatchEventId = null;
    }
  };
})();
