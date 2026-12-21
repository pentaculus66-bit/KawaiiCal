(function () {
  var STORAGE_KEYS = {
    EVENTS: 'kawaiical_events_v1',
    CATEGORIES: 'kawaiical_categories_v1',
    SETTINGS: 'kawaiical_settings_v1',
    FIRED_REMINDERS: 'kawaiical_fired_reminders_v1'
  };

  var DEFAULT_CATEGORIES = [
    { id: 'cat_personale', name: 'Personale', color: '#D0BCFF' },
    { id: 'cat_lavoro', name: 'Lavoro', color: '#A8D8EA' },
    { id: 'cat_salute', name: 'Salute & Visite', color: '#FFB7B2' },
    { id: 'cat_famiglia', name: 'Famiglia', color: '#B5EAD7' },
    { id: 'cat_scadenze', name: 'Scadenze', color: '#FFDAC1' }
  ];

  var BUILTIN_SKINS = [
    {
      id: 'lavanda',
      name: 'Lavanda Kawaii',
      subtitle: 'Agenda Expressive',
      logo: { body: '#D0BCFF', header: '#9A82DB', ring: '#6750A4' },
      light: {
        bgPage: '#FAF7FF', bgSurface: '#FFFFFF', bgSurfaceContainer: '#F3EDFF', bgSurfaceVariant: '#EDE4FF',
        primary: '#7B5EA7', onPrimary: '#FFFFFF', primaryContainer: '#EADDFF', onPrimaryContainer: '#28104E',
        secondaryContainer: '#F5E6F7', onSecondaryContainer: '#331B38'
      },
      dark: {
        bgPage: '#000000', bgSurface: '#121016', bgSurfaceContainer: '#1B1822', bgSurfaceVariant: '#25202E',
        primary: '#D0BCFF', onPrimary: '#381E72', primaryContainer: '#4A337F', onPrimaryContainer: '#EADDFF',
        secondaryContainer: '#38283D', onSecondaryContainer: '#F4D9FA'
      }
    },
    {
      id: 'menta',
      name: 'Menta Boschi',
      subtitle: 'Agenda Expressive',
      logo: { body: '#A8E6CF', header: '#68B99A', ring: '#2E7D60' },
      light: {
        bgPage: '#F4FBF8', bgSurface: '#FFFFFF', bgSurfaceContainer: '#E6F5EE', bgSurfaceVariant: '#D8EFE5',
        primary: '#2E7D60', onPrimary: '#FFFFFF', primaryContainer: '#C8F0DF', onPrimaryContainer: '#093826',
        secondaryContainer: '#E2F3EC', onSecondaryContainer: '#163529'
      },
      dark: {
        bgPage: '#000000', bgSurface: '#0E1512', bgSurfaceContainer: '#15201B', bgSurfaceVariant: '#1E2C26',
        primary: '#98E5C5', onPrimary: '#083825', primaryContainer: '#1B523C', onPrimaryContainer: '#C8F0DF',
        secondaryContainer: '#22362E', onSecondaryContainer: '#D2EFE3'
      }
    },
    {
      id: 'pesca',
      name: 'Pesca Tramonto',
      subtitle: 'Agenda Expressive',
      logo: { body: '#FFCCB6', header: '#E8997B', ring: '#A85438' },
      light: {
        bgPage: '#FFF8F5', bgSurface: '#FFFFFF', bgSurfaceContainer: '#FCECE5', bgSurfaceVariant: '#F8DFD4',
        primary: '#B55B3D', onPrimary: '#FFFFFF', primaryContainer: '#FFD8C9', onPrimaryContainer: '#411506',
        secondaryContainer: '#FDE8DF', onSecondaryContainer: '#3D1E14'
      },
      dark: {
        bgPage: '#000000', bgSurface: '#16110F', bgSurfaceContainer: '#221916', bgSurfaceVariant: '#2E221E',
        primary: '#FFB59B', onPrimary: '#4B1807', primaryContainer: '#6B2B16', onPrimaryContainer: '#FFD8C9',
        secondaryContainer: '#3B2620', onSecondaryContainer: '#FBDCD1'
      }
    },
    {
      id: 'cielo',
      name: 'Cielo Nordico',
      subtitle: 'Agenda Expressive',
      logo: { body: '#B5D8FF', header: '#76A9E2', ring: '#34659E' },
      light: {
        bgPage: '#F5F9FF', bgSurface: '#FFFFFF', bgSurfaceContainer: '#E8F1FC', bgSurfaceVariant: '#DCE8F8',
        primary: '#3B6EA8', onPrimary: '#FFFFFF', primaryContainer: '#D3E4FF', onPrimaryContainer: '#092B52',
        secondaryContainer: '#E4EEFA', onSecondaryContainer: '#182D47'
      },
      dark: {
        bgPage: '#000000', bgSurface: '#0F1318', bgSurfaceContainer: '#161D26', bgSurfaceVariant: '#1F2834',
        primary: '#A6CCFF', onPrimary: '#08305E', primaryContainer: '#1E487B', onPrimaryContainer: '#D3E4FF',
        secondaryContainer: '#222F40', onSecondaryContainer: '#D5E5FA'
      }
    },
    {
      id: 'ciliegio',
      name: 'Rosa Ciliegio',
      subtitle: 'Agenda Expressive',
      logo: { body: '#FFC4D6', header: '#E489A6', ring: '#A34364' },
      light: {
        bgPage: '#FFF6F9', bgSurface: '#FFFFFF', bgSurfaceContainer: '#FCE9F0', bgSurfaceVariant: '#F8DCE6',
        primary: '#AD496B', onPrimary: '#FFFFFF', primaryContainer: '#FFD9E4', onPrimaryContainer: '#430D22',
        secondaryContainer: '#FCE6EE', onSecondaryContainer: '#3F1827'
      },
      dark: {
        bgPage: '#000000', bgSurface: '#171013', bgSurfaceContainer: '#23171C', bgSurfaceVariant: '#2F2026',
        primary: '#FFB1C9', onPrimary: '#4D1128', primaryContainer: '#6D243F', onPrimaryContainer: '#FFD9E4',
        secondaryContainer: '#3C222C', onSecondaryContainer: '#FAD9E4'
      }
    }
  ];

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
    initMonthSwipe();
    initColorWheel();
    bindEvents();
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
      if (Array.isArray(savedCats) && savedCats.length > 0) state.categories = savedCats;
      var savedEvents = JSON.parse(localStorage.getItem(STORAGE_KEYS.EVENTS));
      if (Array.isArray(savedEvents)) state.events = savedEvents;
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

  function syncEventsToAndroidWidget() {
    try {
      if (!window.KawaiiWidgetBridge || typeof window.KawaiiWidgetBridge.updateEvents !== 'function') return;
      var todayIso = formatDateISO(new Date());
      var upcoming = (state.events || [])
        .filter(function (ev) { return ev && ev.date && ev.date >= todayIso; })
        .sort(function (a, b) {
          return a.date.localeCompare(b.date) || (a.startTime || '').localeCompare(b.startTime || '');
        })
        .slice(0, 12)
        .map(function (ev) {
          var cat = findCategory(ev.categoryId);
          return {
            title: ev.title || 'Evento',
            date: ev.date || todayIso,
            startTime: ev.startTime || '',
            categoryName: cat ? cat.name : '',
            categoryColor: cat ? cat.color : '#9A82DB'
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

        var weekEvents = (state.events || [])
          .filter(function (ev) { return ev && ev.date && ev.date >= monIso && ev.date <= sunIso; })
          .map(function (ev) {
            var cat = findCategory(ev.categoryId);
            return {
              date: ev.date,
              title: ev.title || 'Evento',
              categoryId: ev.categoryId || '',
              categoryName: cat ? cat.name : '',
              categoryColor: cat ? cat.color : '#9A82DB'
            };
          });

        var cats = (state.categories || []).map(function (c) {
          return { id: c.id || '', name: c.name || '', color: c.color || '#9A82DB' };
        });

        window.KawaiiWidgetBridge.updateWeekData(JSON.stringify({ events: weekEvents, categories: cats }));
      }
    } catch (_err) {}
  }

  function saveEvents() {
    try { localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(state.events)); } catch (e) {}
    syncNativeAlarms();
    syncEventsToAndroidWidget();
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

      var matches = (state.events || []).filter(function (ev) {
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
            var cat = findCategory(itemEv.categoryId) || { name: 'Generale', color: '#D0BCFF' };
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
    if (state.settings.skinId === 'custom' && state.settings.customSkin) return state.settings.customSkin;
    for (var i = 0; i < BUILTIN_SKINS.length; i++) {
      if (BUILTIN_SKINS[i].id === state.settings.skinId) return BUILTIN_SKINS[i];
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
    if (subEl) subEl.textContent = skin.subtitle || 'Agenda Expressive';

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
    if (metaTheme) metaTheme.setAttribute('content', effectiveMode === 'dark' ? '#000000' : (palette.primaryContainer || '#EADDFF'));

    if (window.AndroidNotifications && typeof window.AndroidNotifications.setLightStatusBar === 'function') {
      try { window.AndroidNotifications.setLightStatusBar(effectiveMode !== 'dark'); } catch (e) {}
    }
  }

  function renderSkinSelectorUI() {
    var container = document.getElementById('skinSelectorGrid');
    if (!container) return;
    container.innerHTML = '';
    var list = BUILTIN_SKINS.slice();
    if (state.settings.customSkin) list.push(state.settings.customSkin);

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
      eventsBadgeSvg: skin.eventsBadgeSvg || undefined,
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

    if (floatingCloseBtn) floatingCloseBtn.classList.toggle('hidden', !state.multiSelectActive);
    if (bar) {
      var showBar = state.multiSelectActive && state.selectedDays.length > 0;
      bar.classList.toggle('hidden', !showBar);
      if (fab) fab.classList.toggle('hidden', showBar);
    }
    if (countEl) {
      var n = state.selectedDays.length;
      countEl.textContent = n === 1 ? '1 giorno selezionato' : (n + ' giorni selezionati');
    }
  }

  function initMonthSwipe() {
    var card = document.getElementById('calendarCard');
    if (!card) return;
    var startX = 0, startY = 0, tracking = false;

    card.addEventListener('touchstart', function (e) {
      if (!e.touches || e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      tracking = true;
    }, { passive: true });

    card.addEventListener('touchend', function (e) {
      if (!tracking || !e.changedTouches || e.changedTouches.length !== 1) return;
      tracking = false;
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        state.currentDate.setMonth(state.currentDate.getMonth() + (dx < 0 ? 1 : -1));
        renderCalendar();
      }
    }, { passive: true });
  }

  function generateOccurrenceDates(startDateStr, repeatType) {
    var parts = startDateStr.split('-');
    var base = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    var dates = [startDateStr];
    var seen = {};
    seen[startDateStr] = true;

    if (!repeatType || repeatType === 'none') return dates;
    if (repeatType === 'daily') {
      for (var d = 1; d <= 365; d++) {
        var isoD = formatDateISO(new Date(base.getFullYear(), base.getMonth(), base.getDate() + d));
        if (!seen[isoD]) { seen[isoD] = true; dates.push(isoD); }
      }
    } else if (repeatType === 'monthly') {
      var targetDay = base.getDate();
      for (var m = 1; m <= 24; m++) {
        var lastDayM = new Date(base.getFullYear(), base.getMonth() + m + 1, 0).getDate();
        var isoM = formatDateISO(new Date(base.getFullYear(), base.getMonth() + m, Math.min(targetDay, lastDayM)));
        if (!seen[isoM]) { seen[isoM] = true; dates.push(isoM); }
      }
    } else if (repeatType === 'yearly') {
      var targetMonth = base.getMonth();
      var targetDayY = base.getDate();
      for (var y = 1; y <= 5; y++) {
        var yearY = base.getFullYear() + y;
        var lastDayY = new Date(yearY, targetMonth + 1, 0).getDate();
        var isoY = formatDateISO(new Date(yearY, targetMonth, Math.min(targetDayY, lastDayY)));
        if (!seen[isoY]) { seen[isoY] = true; dates.push(isoY); }
      }
    }
    return dates;
  }

  function buildAlarmPayloadList() {
    var alarms = [];
    var now = Date.now();
    for (var i = 0; i < state.events.length; i++) {
      var ev = state.events[i];
      if (!ev.date || !ev.startTime) continue;
      var reminders = Array.isArray(ev.reminders) && ev.reminders.length > 0 ? ev.reminders : [60];
      var eventMs = parseEventDateTimeMs(ev);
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
      try { window.AndroidNotifications.syncAlarms(JSON.stringify(alarms)); } catch (e) {}
    }
  }

  function triggerTestNotification() {
    if (window.AndroidNotifications && typeof window.AndroidNotifications.sendTestNotification === 'function') {
      window.AndroidNotifications.sendTestNotification('KawaiiCal — Prova Notifica', 'Suono e vibrazione nativi attivi!');
      showToast('Notifica nativa inviata!');
      return;
    }
    playGentleChime();
    if (navigator.vibrate) navigator.vibrate([250, 120, 250, 120, 400]);
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('KawaiiCal — Prova Notifica', { body: 'Notifica, suono e vibrazione attivi!' });
      showToast('Notifica web inviata!');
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
      try { fired = JSON.parse(localStorage.getItem(STORAGE_KEYS.FIRED_REMINDERS) || '{}'); } catch (e) {}
      var changed = false;
      for (var i = 0; i < alarms.length; i++) {
        var a = alarms[i];
        var key = a.eventId + '_' + a.minutesBefore;
        if (!fired[key] && now >= a.triggerAtMs && now - a.triggerAtMs < 120000) {
          fired[key] = true;
          changed = true;
          playGentleChime();
          if (navigator.vibrate) navigator.vibrate([300, 120, 300]);
          showToast('⏰ ' + a.title + ' — ' + a.labelBefore);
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
      [587.33, 880.0].forEach(function (freq, idx) {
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
      opts[i].classList.toggle('active', opts[i].getAttribute('data-theme-value') === state.settings.theme);
    }
    renderCalendar();
  }

  /* ========================================================================
     RIQUADRO AVVISI IMMINENTI — FIX CALCOLO GIORNI DI CALENDARIO
  ======================================================================== */
  function parseEventDateTimeMs(ev) {
    if (!ev || !ev.date) return NaN;
    var pDate = ev.date.split('-');
    var pTime = (ev.startTime || '09:00').split(':');
    return new Date(
      Number(pDate[0]), Number(pDate[1]) - 1, Number(pDate[2]),
      Number(pTime[0] || 9), Number(pTime[1] || 0), 0, 0
    ).getTime();
  }

  function getCalendarDayDiff(targetDateStr, nowObj) {
    if (!targetDateStr) return 0;
    var p = targetDateStr.split('-');
    var startOfTarget = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])).getTime();
    var startOfToday = new Date(nowObj.getFullYear(), nowObj.getMonth(), nowObj.getDate()).getTime();
    return Math.round((startOfTarget - startOfToday) / 86400000);
  }

  function formatRelativeLeadTime(targetMs, targetDateStr, nowObj) {
    var nowMs = nowObj.getTime();
    var diffMs = targetMs - nowMs;
    var dayDiff = getCalendarDayDiff(targetDateStr, nowObj);

    if (dayDiff < 0) return 'Passato';
    if (dayDiff === 0) {
      if (diffMs <= 0) return 'Adesso';
      var totalMins = Math.round(diffMs / 60000);
      if (totalMins < 60) return 'Tra ' + totalMins + ' min';
      var hours = Math.floor(totalMins / 60);
      var remMins = totalMins % 60;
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
    var imminentWindowMs = 24 * 60 * 60 * 1000;

    var visibleEvents = state.events.filter(function (ev) {
      return state.filterCategory === 'all' || ev.categoryId === state.filterCategory;
    });

    var imminentAlerts = [];
    for (var i = 0; i < visibleEvents.length; i++) {
      var ev = visibleEvents[i];
      var eventMs = parseEventDateTimeMs(ev);
      if (isNaN(eventMs)) continue;
      var reminders = Array.isArray(ev.reminders) && ev.reminders.length > 0 ? ev.reminders : [60];
      for (var r = 0; r < reminders.length; r++) {
        var minsBefore = Number(reminders[r]);
        var alertTriggerMs = eventMs - (minsBefore * 60 * 1000);
        if (alertTriggerMs >= now - (15 * 60 * 1000) && alertTriggerMs <= now + imminentWindowMs && eventMs >= now - (60 * 60 * 1000)) {
          imminentAlerts.push({ ev: ev, alertTriggerMs: alertTriggerMs, eventMs: eventMs, minsBefore: minsBefore });
        }
      }
    }
    imminentAlerts.sort(function (a, b) { return a.alertTriggerMs - b.alertTriggerMs; });

    listEl.innerHTML = '';

    if (imminentAlerts.length > 0) {
      if (eyebrowEl) eyebrowEl.textContent = 'Avvisi imminenti';
      if (headingEl) headingEl.textContent = 'Promemoria in arrivo';
      if (iconEl) iconEl.textContent = 'notifications_active';
      if (countEl) countEl.textContent = String(imminentAlerts.length);

      var maxAlerts = Math.min(imminentAlerts.length, 4);
      for (var aIdx = 0; aIdx < maxAlerts; aIdx++) {
        (function (item) {
          var ev = item.ev;
          var cat = findCategory(ev.categoryId) || { name: 'Generale', color: '#D0BCFF' };
          var row = document.createElement('div');
          row.className = 'upcoming-item';
          row.style.setProperty('--cat-color', cat.color);
          row.style.backgroundColor = hexToPastelRgba(cat.color, 0.20);

          var whenAlert = formatRelativeLeadTime(item.eventMs, ev.date, nowObj);
          var whenEvent = formatShortEventDate(ev.date, ev.startTime);
          var offsetText = item.minsBefore === 0 ? 'All\'ora esatta' : ('-' + item.minsBefore + ' min');

          row.innerHTML =
            '<div class="upcoming-item-main">' +
              '<div class="upcoming-item-title">' + escapeHtml(ev.title) + '</div>' +
              '<div class="upcoming-item-sub">' +
                '<span>' + escapeHtml(whenEvent) + '</span>' +
                '<span>•</span><span>' + escapeHtml(cat.name) + '</span>' +
                '<span>•</span><span>' + escapeHtml(offsetText) + '</span>' +
              '</div>' +
            '</div>' +
            '<span class="upcoming-time-pill">' + escapeHtml(whenAlert) + '</span>';

          row.addEventListener('click', function () { openEventFormModal(ev); });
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
      if (qBtn) qBtn.addEventListener('click', function () { openEventFormModal(null, state.selectedDateStr); });
      return;
    }

    var maxUpcoming = Math.min(upcomingEvents.length, 3);
    for (var eIdx = 0; eIdx < maxUpcoming; eIdx++) {
      (function (uItem) {
        var ev = uItem.ev;
        var cat = findCategory(ev.categoryId) || { name: 'Generale', color: '#D0BCFF' };
        var row = document.createElement('div');
        row.className = 'upcoming-item';
        row.style.setProperty('--cat-color', cat.color);
        row.style.backgroundColor = hexToPastelRgba(cat.color, 0.18);

        var whenEvent = formatShortEventDate(ev.date, ev.startTime);
        var relText = formatRelativeLeadTime(uItem.ms, ev.date, nowObj);

        row.innerHTML =
          '<div class="upcoming-item-main">' +
            '<div class="upcoming-item-title">' + escapeHtml(ev.title) + '</div>' +
            '<div class="upcoming-item-sub">' +
              '<span>' + escapeHtml(whenEvent) + '</span>' +
              '<span>•</span><span>' + escapeHtml(cat.name) + '</span>' +
              (ev.location ? ('<span>•</span><span>' + escapeHtml(ev.location) + '</span>') : '') +
            '</div>' +
          '</div>' +
          '<span class="upcoming-time-pill">' + escapeHtml(relText) + '</span>';

        row.addEventListener('click', function () { openEventFormModal(ev); });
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

    for (var i = startWeekday - 1; i >= 0; i--) grid.appendChild(createDayCell(new Date(year, month - 1, daysInPrevMonth - i), true, todayStr));
    for (var d = 1; d <= daysInMonth; d++) grid.appendChild(createDayCell(new Date(year, month, d), false, todayStr));
    var rem = (7 - (grid.children.length % 7)) % 7;
    for (var n = 1; n <= rem; n++) grid.appendChild(createDayCell(new Date(year, month + 1, n), true, todayStr));
    renderUpcomingSection();
  }

  function buildDayCellBackground(dayEvents) {
    if (!dayEvents || dayEvents.length === 0) return '';
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    var pastelColors = dayEvents.map(function (ev) {
      var cat = findCategory(ev.categoryId) || state.categories[0];
      return toPastelTint(cat ? cat.color : '#D0BCFF', isDark);
    });
    if (pastelColors.length === 1) return pastelColors[0];
    var stops = [];
    for (var j = 0; j < pastelColors.length; j++) {
      var s = ((j * 100) / pastelColors.length).toFixed(2);
      var e = (((j + 1) * 100) / pastelColors.length).toFixed(2);
      stops.push(pastelColors[j] + ' ' + s + '%', pastelColors[j] + ' ' + e + '%');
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
      var cat = findCategory(dayEvents[i].categoryId) || state.categories[0];
      var dot = document.createElement('span');
      dot.className = 'cat-dot';
      dot.style.backgroundColor = cat ? cat.color : '#D0BCFF';
      dotsWrap.appendChild(dot);
    }
    cell.appendChild(dotsWrap);

    var longPressTimer = null, longPressTriggered = false;
    cell.addEventListener('pointerdown', function () {
      longPressTriggered = false;
      longPressTimer = setTimeout(function () {
        longPressTriggered = true;
        if (!state.multiSelectActive) setMultiSelectMode(true, dateStr);
        else toggleDayInMultiSelect(dateStr);
      }, 480);
    });
    cell.addEventListener('pointerup', function () { clearTimeout(longPressTimer); });
    cell.addEventListener('pointerleave', function () { clearTimeout(longPressTimer); });
    cell.addEventListener('pointercancel', function () { clearTimeout(longPressTimer); });
    cell.addEventListener('click', function () {
      if (longPressTriggered) { longPressTriggered = false; return; }
      if (state.multiSelectActive) toggleDayInMultiSelect(dateStr);
      else openDayModal(dateStr);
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
    document.getElementById('dayModalWeekday').textContent = new Intl.DateTimeFormat('it-IT', { weekday: 'long' }).format(dateObj);
    document.getElementById('dayModalDateTitle').textContent = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }).format(dateObj);

    var container = document.getElementById('dayEventsContainer');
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
              '<span class="event-time-badge" style="background:' + cat.color + '"><span class="material-symbols-rounded" style="font-size:16px">schedule</span>' + escapeHtml(timeRange) + '</span>' +
              '<span class="event-cat-pill">' + escapeHtml(cat.name) + '</span>' +
            '</div>' +
            '<h4 class="event-full-title">' + escapeHtml(ev.title) + '</h4>' +
            (ev.location ? '<div class="event-location-line"><span class="material-symbols-rounded" style="font-size:17px">location_on</span>' + escapeHtml(ev.location) + '</div>' : '') +
            (ev.notes ? '<p class="event-full-notes">' + escapeHtml(ev.notes) + '</p>' : '');
          card.addEventListener('click', function () { closeModal('dayModalBackdrop'); openEventFormModal(ev); });
          container.appendChild(card);
        })(events[i]);
      }
    }
    openModal('dayModalBackdrop');
  }

  function setReminderCheckboxes(values) {
    var boxes = document.querySelectorAll('#reminderChipsGroup input[type="checkbox"]');
    var list = Array.isArray(values) ? values.map(Number) : [60];
    for (var i = 0; i < boxes.length; i++) boxes[i].checked = list.indexOf(Number(boxes[i].value)) !== -1;
  }

  function getSelectedReminders() {
    var boxes = document.querySelectorAll('#reminderChipsGroup input[type="checkbox"]');
    var selected = [];
    for (var i = 0; i < boxes.length; i++) if (boxes[i].checked) selected.push(Number(boxes[i].value));
    return selected;
  }

  function openEventFormModal(existingEvent, prefillDate, multiDatesList) {
    var form = document.getElementById('eventForm');
    if (form) form.reset();
    renderCategoriesUI();
    var multiBanner = document.getElementById('multiDayTargetBanner');
    state.pendingMultiDayDates = (Array.isArray(multiDatesList) && multiDatesList.length > 0) ? multiDatesList.slice().sort() : null;
    if (multiBanner) {
      if (state.pendingMultiDayDates) {
        multiBanner.classList.remove('hidden');
        multiBanner.textContent = '📅 Verrà creato su ' + state.pendingMultiDayDates.length + ' giornate selezionate';
      } else {
        multiBanner.classList.add('hidden');
      }
    }
    var btnDelete = document.getElementById('btnDeleteEvent');
    var repeatSelect = document.getElementById('eventRepeat');
    if (existingEvent) {
      document.getElementById('eventModalTitle').textContent = 'Modifica Appuntamento';
      document.getElementById('eventId').value = existingEvent.id;
      document.getElementById('eventGroupId').value = existingEvent.groupId || '';
      document.getElementById('eventTitle').value = existingEvent.title || '';
      document.getElementById('eventDate').value = existingEvent.date || state.selectedDateStr;
      document.getElementById('eventStartTime').value = existingEvent.startTime || '09:00';
      document.getElementById('eventEndTime').value = existingEvent.endTime || '';
      document.getElementById('eventCategory').value = existingEvent.categoryId || state.categories[0].id;
      if (repeatSelect) repeatSelect.value = existingEvent.repeat || 'none';
      document.getElementById('eventLocation').value = existingEvent.location || '';
      document.getElementById('eventNotes').value = existingEvent.notes || '';
      setReminderCheckboxes(existingEvent.reminders || [60]);
      if (btnDelete) btnDelete.classList.remove('hidden');
    } else {
      document.getElementById('eventModalTitle').textContent = state.pendingMultiDayDates ? 'Nuovo Evento su Più Giorni' : 'Nuovo Appuntamento';
      document.getElementById('eventId').value = '';
      document.getElementById('eventGroupId').value = '';
      document.getElementById('eventDate').value = (state.pendingMultiDayDates && state.pendingMultiDayDates[0]) || prefillDate || state.selectedDateStr || formatDateISO(new Date());
      document.getElementById('eventStartTime').value = '09:00';
      document.getElementById('eventEndTime').value = '10:00';
      if (repeatSelect) repeatSelect.value = 'none';
      setReminderCheckboxes([60]);
      if (btnDelete) btnDelete.classList.add('hidden');
    }
    openModal('eventModalBackdrop');
  }

  function countEventsInGroup(ev) {
    if (!ev || !ev.groupId) return 0;
    return state.events.filter(function (x) { return x.groupId === ev.groupId; }).length;
  }

  function openDeleteScopeModal(ev) {
    state.pendingDeleteEvent = ev;
    var totalInGroup = countEventsInGroup(ev);
    var desc = document.getElementById('deleteScopeDescription');
    var btnSeries = document.getElementById('btnDeleteEntireSeries');
    if (desc) desc.textContent = 'Questo appuntamento fa parte di una serie o di più giornate (' + totalInGroup + ' eventi collegati).';
    if (btnSeries) btnSeries.innerHTML = '<span class="material-symbols-rounded">delete_sweep</span>Elimina tutti gli eventi collegati (' + totalInGroup + ')';
    openModal('deleteScopeModalBackdrop');
  }

  function deleteSingleEventById(eventId, fallbackDate) {
    state.events = state.events.filter(function (item) { return item.id !== eventId; });
    saveEvents(); renderCalendar(); closeModal('eventModalBackdrop'); closeModal('deleteScopeModalBackdrop'); openDayModal(fallbackDate); showToast('Evento eliminato');
  }

  function deleteEntireGroupById(groupId, fallbackDate) {
    state.events = state.events.filter(function (item) { return item.groupId !== groupId; });
    saveEvents(); renderCalendar(); closeModal('eventModalBackdrop'); closeModal('deleteScopeModalBackdrop'); openDayModal(fallbackDate); showToast('Tutti gli eventi collegati eliminati');
  }

  function initColorWheel() {
    var canvas = document.getElementById('colorWheelCanvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var radius = canvas.width / 2;
    for (var angle = 0; angle < 360; angle++) {
      ctx.beginPath();
      ctx.moveTo(radius, radius);
      ctx.arc(radius, radius, radius, ((angle - 1) * Math.PI) / 180, ((angle + 1) * Math.PI) / 180);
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
      if (px[3]) setPickedCategoryColor(rgbToHex(px[0], px[1], px[2]));
    }
    canvas.addEventListener('pointerdown', function (e) { isPicking = true; pickAt(e.clientX, e.clientY); });
    window.addEventListener('pointermove', function (e) { if (isPicking) pickAt(e.clientX, e.clientY); });
    window.addEventListener('pointerup', function () { isPicking = false; });
    var picker = document.getElementById('newCatColorPicker');
    if (picker) picker.addEventListener('input', function (e) { setPickedCategoryColor(e.target.value.toUpperCase()); });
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
      dot.classList.add('hidden'); label.textContent = 'Tutte le categorie';
    } else {
      var selected = findCategory(state.filterCategory);
      if (selected) { dot.classList.remove('hidden'); dot.style.backgroundColor = selected.color; label.textContent = selected.name; }
      else { state.filterCategory = 'all'; dot.classList.add('hidden'); label.textContent = 'Tutte le categorie'; }
    }
  }

  function renderCustomFilterMenu() {
    var menu = document.getElementById('categoryFilterMenu');
    if (!menu) return;
    menu.innerHTML = '';
    var allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'dropdown-item' + (state.filterCategory === 'all' ? ' selected' : '');
    allBtn.innerHTML = '<span class="dropdown-item-left"><span class="material-symbols-rounded" style="font-size:18px;color:var(--primary)">apps</span><span>Tutte le categorie</span></span>';
    allBtn.addEventListener('click', function () { state.filterCategory = 'all'; updateFilterTriggerUI(); renderCustomFilterMenu(); closeFilterMenu(); renderCalendar(); });
    menu.appendChild(allBtn);
    for (var i = 0; i < state.categories.length; i++) {
      (function (cat) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dropdown-item' + (state.filterCategory === cat.id ? ' selected' : '');
        btn.innerHTML = '<span class="dropdown-item-left"><span class="cat-dot" style="width:12px;height:12px;background:' + cat.color + '"></span><span>' + escapeHtml(cat.name) + '</span></span>';
        btn.addEventListener('click', function () { state.filterCategory = cat.id; updateFilterTriggerUI(); renderCustomFilterMenu(); closeFilterMenu(); renderCalendar(); });
        menu.appendChild(btn);
      })(state.categories[i]);
    }
  }

  function openFilterMenu() { renderCustomFilterMenu(); document.getElementById('categoryFilterMenu').classList.remove('hidden'); document.getElementById('categoryFilterTrigger').setAttribute('aria-expanded', 'true'); }
  function closeFilterMenu() { document.getElementById('categoryFilterMenu').classList.add('hidden'); document.getElementById('categoryFilterTrigger').setAttribute('aria-expanded', 'false'); }

  function renderCategoriesUI() {
    if (!findCategory(state.filterCategory)) state.filterCategory = 'all';
    updateFilterTriggerUI(); renderCustomFilterMenu();
    var selects = [document.getElementById('eventCategory'), document.getElementById('batchDefaultCategory'), document.getElementById('icsDefaultCategory')];
    for (var s = 0; s < selects.length; s++) {
      var sel = selects[s];
      if (!sel) continue;
      var prevVal = sel.value;
      sel.innerHTML = '';
      for (var j = 0; j < state.categories.length; j++) {
        var opt = document.createElement('option');
        opt.value = state.categories[j].id;
        opt.textContent = state.categories[j].name;
        sel.appendChild(opt);
      }
      if (prevVal && findCategory(prevVal)) sel.value = prevVal;
    }
    var settingsList = document.getElementById('categoriesList');
    if (settingsList) {
      settingsList.innerHTML = '';
      for (var k = 0; k < state.categories.length; k++) {
        (function (cat) {
          var row = document.createElement('div');
          row.className = 'category-item-row';
          row.innerHTML = '<div class="category-item-left"><span class="category-swatch" style="background:' + cat.color + '"></span><span>' + escapeHtml(cat.name) + '</span></div>' + (state.categories.length > 1 ? '<button type="button" class="icon-btn" aria-label="Elimina categoria"><span class="material-symbols-rounded" style="font-size:20px">delete</span></button>' : '');
          var delBtn = row.querySelector('button');
          if (delBtn) delBtn.addEventListener('click', function () {
            state.categories = state.categories.filter(function (item) { return item.id !== cat.id; });
            if (state.filterCategory === cat.id) state.filterCategory = 'all';
            saveCategories(); renderCategoriesUI(); renderCalendar();
          });
          settingsList.appendChild(row);
        })(state.categories[k]);
      }
    }
  }

  /* AI & ICS helpers (invariati) */
  async function runAIExtraction(prompt, imageOpts) {
    var geminiKey = (state.settings.geminiKey || '').trim();
    var groqKey = (state.settings.groqKey || '').trim();
    var aiProvider = state.settings.aiProvider;
    if (!geminiKey && !groqKey) throw new Error('Inserisci una chiave API Gemini o Groq nelle Impostazioni.');
    var hasImage = !!(imageOpts && (imageOpts.base64 || imageOpts.dataUrl));
    if (aiProvider === 'gemini' || (aiProvider === 'auto' && geminiKey)) {
      try { return await callGeminiFastAndAccurate(geminiKey, prompt, imageOpts); }
      catch (err) { if (aiProvider === 'auto' && groqKey && !hasImage) return await callGroqFastAndAccurate(groqKey, prompt, null); throw err; }
    }
    if (hasImage && !geminiKey) throw new Error('Inserisci una chiave Google Gemini per le immagini.');
    return await callGroqFastAndAccurate(groqKey, prompt, null);
  }

  function buildCategoryCatalogForPrompt() {
    return state.categories.map(function (c) { return '{"id":"' + c.id + '","name":"' + c.name.replace(/"/g, '') + '"}'; }).join(', ');
  }

  async function handleAIImageUpload(file, openModalAfter) {
    if (!file) return;
    if (openModalAfter) openEventFormModal(null, state.selectedDateStr);
    var dataUrl = await resizeImageToBase64(file, 1600, 0.90);
    var prompt = 'Estrattore appuntamenti. Categorie: [' + buildCategoryCatalogForPrompt() + ']. JSON: {"title":"","date":"YYYY-MM-DD","startTime":"HH:MM","endTime":"HH:MM","location":"","notes":"","categoryId":""}';
    var extracted = await runAIExtraction(prompt, { base64: dataUrl.split(',')[1], dataUrl: dataUrl, mimeType: 'image/jpeg' });
    if (extracted) {
      if (extracted.title) document.getElementById('eventTitle').value = extracted.title;
      if (extracted.date) document.getElementById('eventDate').value = extracted.date;
      if (extracted.startTime) document.getElementById('eventStartTime').value = extracted.startTime;
      if (extracted.endTime) document.getElementById('eventEndTime').value = extracted.endTime;
      if (extracted.location) document.getElementById('eventLocation').value = extracted.location;
      if (extracted.notes) document.getElementById('eventNotes').value = extracted.notes;
      if (extracted.categoryId && findCategory(extracted.categoryId)) document.getElementById('eventCategory').value = extracted.categoryId;
    }
  }

  function openBatchAiModal() {
    renderCategoriesUI();
    state.batchExtractedItems = [];
    openModal('batchAiModalBackdrop');
  }

  function buildBatchExtractionPrompt(extraSourceText) {
    var catIds = state.categories.map(function (c) { return c.id + ':' + c.name; }).join(', ');
    var prompt = 'Estrai tutti gli eventi. Categorie: ' + catIds + '. JSON: {"events":[{"title":"","date":"YYYY-MM-DD","startTime":"HH:MM","endTime":"HH:MM","location":"","notes":"","categoryId":""}]}';
    return extraSourceText ? (prompt + '\nTesto:\n' + extraSourceText) : prompt;
  }

  async function handleBatchImageUpload(file) {
    if (!file) return;
    var dataUrl = await resizeImageToBase64(file, 2048, 0.92);
    var result = await runAIExtraction(buildBatchExtractionPrompt(null), { base64: dataUrl.split(',')[1], dataUrl: dataUrl, mimeType: 'image/jpeg' });
    populateBatchPreviewFromResult(result);
  }

  async function handleBatchTextAnalysis() {
    var rawText = (document.getElementById('batchTextInput').value || '').trim();
    if (!rawText) { showToast('Incolla una lista'); return; }
    var result = await runAIExtraction(buildBatchExtractionPrompt(rawText), null);
    populateBatchPreviewFromResult(result);
  }

  function populateBatchPreviewFromResult(result) {
    var rawItems = Array.isArray(result) ? result : (result && Array.isArray(result.events) ? result.events : []);
    var defaultCatId = (document.getElementById('batchDefaultCategory').value) || state.categories[0].id;
    state.batchExtractedItems = rawItems.filter(function (item) { return item && /^\d{4}-\d{2}-\d{2}$/.test(String(item.date || '').trim()); }).map(function (item) {
      return {
        checked: true,
        title: String(item.title || 'Evento').trim(),
        date: String(item.date).trim(),
        startTime: /^\d{2}:\d{2}$/.test(item.startTime || '') ? item.startTime : '09:00',
        endTime: /^\d{2}:\d{2}$/.test(item.endTime || '') ? item.endTime : '10:00',
        categoryId: findCategory(defaultCatId) ? defaultCatId : state.categories[0].id,
        location: String(item.location || '').trim(),
        notes: String(item.notes || '').trim()
      };
    });
    var listEl = document.getElementById('batchPreviewList');
    listEl.innerHTML = '';
    state.batchExtractedItems.forEach(function (ev, idx) {
      var row = document.createElement('label');
      row.className = 'batch-item-row';
      row.innerHTML = '<input type="checkbox" checked data-batch-idx="' + idx + '" /><div class="batch-item-body"><div class="batch-item-date">' + escapeHtml(ev.date) + '</div><div class="batch-item-title">' + escapeHtml(ev.title) + '</div></div>';
      row.querySelector('input').addEventListener('change', function (e) { state.batchExtractedItems[idx].checked = e.target.checked; });
      listEl.appendChild(row);
    });
    document.getElementById('batchPreviewCount').textContent = state.batchExtractedItems.length + ' eventi pronti';
    document.getElementById('batchPreviewSection').classList.remove('hidden');
  }

  function confirmBatchImport() {
    var selected = state.batchExtractedItems.filter(function (x) { return x.checked; });
    selected.forEach(function (item, idx) {
      state.events.push({
        id: 'ev_' + Date.now() + '_' + idx,
        groupId: null, title: item.title, date: item.date,
        startTime: item.startTime, endTime: item.endTime,
        categoryId: item.categoryId, repeat: 'none', reminders: [60],
        location: item.location, notes: item.notes
      });
    });
    saveEvents(); renderCalendar(); closeModal('batchAiModalBackdrop');
    showToast('Importati ' + selected.length + ' eventi!');
  }

  async function callGeminiFastAndAccurate(apiKey, prompt, imageOpts) {
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + encodeURIComponent(apiKey);
    var parts = [{ text: prompt }];
    if (imageOpts && imageOpts.base64) parts.push({ inline_data: { mime_type: imageOpts.mimeType || 'image/jpeg', data: imageOpts.base64 } });
    var res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: parts }], generationConfig: { temperature: 0, maxOutputTokens: 8192, responseMimeType: 'application/json' } }) });
    var data = await res.json();
    return parseCleanJSON((((data.candidates || [])[0] || {}).content || {}).parts[0].text || '');
  }

  async function callGroqFastAndAccurate(apiKey, prompt, imageOpts) {
    var contentArr = [{ type: 'text', text: prompt }];
    if (imageOpts && imageOpts.dataUrl) contentArr.push({ type: 'image_url', image_url: { url: imageOpts.dataUrl } });
    var res = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey }, body: JSON.stringify({ model: 'qwen/qwen3.8-27b', temperature: 0, response_format: { type: 'json_object' }, messages: [{ role: 'user', content: contentArr }] }) });
    var data = await res.json();
    return parseCleanJSON((((data.choices || [])[0] || {}).message || {}).content || '');
  }

  function parseCleanJSON(text) {
    var cleaned = String(text || '').replace(/```json/gi, '').replace(/```/g, '').trim();
    var first = cleaned.indexOf('{'), last = cleaned.lastIndexOf('}');
    if (first !== -1 && last !== -1) cleaned = cleaned.slice(first, last + 1);
    return JSON.parse(cleaned.replace(/,\s*([\]}])/g, '$1'));
  }

  function resizeImageToBase64(file, maxSide, quality) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function (e) {
        var img = new Image();
        img.onload = function () {
          var w = img.width, h = img.height;
          if (w > maxSide || h > maxSide) {
            if (w > h) { h = Math.round((h * maxSide) / w); w = maxSide; } else { w = Math.round((w * maxSide) / h); h = maxSide; }
          }
          var c = document.createElement('canvas'); c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject; img.src = e.target.result;
      };
      reader.onerror = reject; reader.readAsDataURL(file);
    });
  }

  function parseIcsEvents(icsText) {
    var lines = String(icsText || '').replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '').split('\n');
    var events = [], inEvent = false, cur = null;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (line === 'BEGIN:VEVENT') { inEvent = true; cur = {}; continue; }
      if (line === 'END:VEVENT') {
        if (inEvent && cur && cur.summary && cur.start) {
          var m = cur.start.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/);
          if (m) {
            events.push({
              title: cur.summary.trim(),
              date: m[1] + '-' + m[2] + '-' + m[3],
              startTime: (m[4] && m[5]) ? (m[4] + ':' + m[5]) : '09:00',
              endTime: '10:00',
              location: (cur.location || '').trim(),
              notes: (cur.description || '').trim()
            });
          }
        }
        inEvent = false; cur = null; continue;
      }
      if (!inEvent || !cur) continue;
      var idx = line.indexOf(':');
      if (idx === -1) continue;
      var prop = line.slice(0, idx).split(';')[0].toUpperCase();
      var val = line.slice(idx + 1);
      if (prop === 'SUMMARY') cur.summary = val;
      else if (prop === 'DTSTART') cur.start = val;
      else if (prop === 'LOCATION') cur.location = val;
      else if (prop === 'DESCRIPTION') cur.description = val;
    }
    return events;
  }

  function closeHomeIcsReviewCard() {
    document.getElementById('homeIcsReviewCard').classList.add('hidden');
    state.icsImportedItems = [];
  }

  async function handleIcsFileUpload(file) {
    var parsed = parseIcsEvents(await file.text());
    var chosenCatId = document.getElementById('icsDefaultCategory').value || state.categories[0].id;
    state.icsImportedItems = parsed.map(function (it) { return Object.assign({ checked: true, categoryId: chosenCatId }, it); });
    var listEl = document.getElementById('icsPreviewList');
    listEl.innerHTML = '';
    state.icsImportedItems.forEach(function (ev, idx) {
      var row = document.createElement('label');
      row.className = 'batch-item-row';
      row.innerHTML = '<input type="checkbox" checked /><div class="batch-item-body"><div class="batch-item-date">' + escapeHtml(ev.date) + '</div><div class="batch-item-title">' + escapeHtml(ev.title) + '</div></div>';
      row.querySelector('input').addEventListener('change', function (e) { state.icsImportedItems[idx].checked = e.target.checked; });
      listEl.appendChild(row);
    });
    document.getElementById('icsPreviewCount').textContent = state.icsImportedItems.length + ' eventi trovati';
    closeModal('settingsModalBackdrop');
    document.getElementById('homeIcsReviewCard').classList.remove('hidden');
  }

  function confirmIcsImport() {
    var selected = state.icsImportedItems.filter(function (x) { return x.checked; });
    selected.forEach(function (item, i) {
      state.events.push({ id: 'ev_ics_' + Date.now() + '_' + i, groupId: null, title: item.title, date: item.date, startTime: item.startTime, endTime: item.endTime, categoryId: item.categoryId, repeat: 'none', reminders: [60], location: item.location, notes: item.notes });
    });
    saveEvents(); closeHomeIcsReviewCard(); renderCalendar();
    showToast('Importati ' + selected.length + ' eventi!');
  }

  var HOME_CARDS_ORDER_STORAGE_KEY = 'kawaiical_home_cards_order_v1';
  var homeReorderMode = false;
  var homeCardsOrder = (function () { try { return localStorage.getItem(HOME_CARDS_ORDER_STORAGE_KEY) === 'upcoming-first' ? 'upcoming-first' : 'calendar-first'; } catch (_e) { return 'calendar-first'; } })();

  function applyHomeCardsOrder() { var s = document.getElementById('homeReorderStack'); if (s) s.setAttribute('data-order', homeCardsOrder); }
  function setHomeReorderMode(active) { homeReorderMode = !!active; var s = document.getElementById('homeReorderStack'), b = document.getElementById('reorderSwapBridge'); if (s) s.classList.toggle('reordering-mode', homeReorderMode); if (b) b.classList.toggle('hidden', !homeReorderMode); }

  function swapHomeCardsWithCrossSlide() {
    var calCard = document.getElementById('calendarCard'), upgCard = document.getElementById('upcomingCard');
    var goingUpcomingFirst = homeCardsOrder === 'calendar-first';
    calCard.classList.add(goingUpcomingFirst ? 'cross-slide-down' : 'cross-slide-up');
    upgCard.classList.add(goingUpcomingFirst ? 'cross-slide-up' : 'cross-slide-down');
    setTimeout(function () {
      homeCardsOrder = goingUpcomingFirst ? 'upcoming-first' : 'calendar-first';
      try { localStorage.setItem(HOME_CARDS_ORDER_STORAGE_KEY, homeCardsOrder); } catch (_e) {}
      applyHomeCardsOrder();
      calCard.classList.remove('cross-slide-up', 'cross-slide-down');
      upgCard.classList.remove('cross-slide-up', 'cross-slide-down');
      setHomeReorderMode(false);
    }, 240);
  }

  function bindHomeCardReorderGestures() {
    applyHomeCardsOrder();
    var swapBtn = document.getElementById('btnSwapHomeCards');
    if (swapBtn) swapBtn.addEventListener('click', function (e) { e.stopPropagation(); swapHomeCardsWithCrossSlide(); });
  }

  function initSwipeToCloseModals() {
    var sheets = document.querySelectorAll('.bottom-sheet');
    for (var i = 0; i < sheets.length; i++) {
      (function (sheet) {
        var handle = sheet.querySelector('[data-drag-handle]'), backdrop = sheet.parentElement;
        if (!handle || !backdrop) return;
        var startY = 0, deltaY = 0, dragging = false;
        handle.addEventListener('touchstart', function (e) { dragging = true; startY = e.touches[0].clientY; deltaY = 0; sheet.style.transition = 'none'; }, { passive: true });
        handle.addEventListener('touchmove', function (e) { if (!dragging) return; var d = e.touches[0].clientY - startY; if (d > 0) { deltaY = d; sheet.style.transform = 'translateY(' + d + 'px)'; } }, { passive: true });
        handle.addEventListener('touchend', function () {
          dragging = false; sheet.style.transition = 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)';
          if (deltaY > 110) { sheet.style.transform = 'translateY(100%)'; setTimeout(function () { closeModal(backdrop.id); sheet.style.transform = ''; }, 220); }
          else sheet.style.transform = 'translateY(0)';
        });
      })(sheets[i]);
    }
  }

  function openModal(id) { var el = document.getElementById(id); if (el) { el.classList.remove('hidden'); var s = el.querySelector('.bottom-sheet'); if (s) s.style.transform = 'translateY(0)'; } }
  function closeModal(id) { var el = document.getElementById(id); if (el) el.classList.add('hidden'); }
  function onClick(id, fn) { var el = document.getElementById(id); if (el) el.addEventListener('click', fn); }

  function bindEvents() {
    onClick('prevMonth', function () { state.currentDate.setMonth(state.currentDate.getMonth() - 1); renderCalendar(); });
    onClick('nextMonth', function () { state.currentDate.setMonth(state.currentDate.getMonth() + 1); renderCalendar(); });
    onClick('btnToday', function () { state.currentDate = new Date(); renderCalendar(); });
    onClick('btnTestNotification', triggerTestNotification);
    onClick('btnExportThemeJson', exportCurrentSkinJson);
    onClick('btnAnalyzeBatchText', handleBatchTextAnalysis);
    onClick('btnConfirmBatchImport', confirmBatchImport);
    onClick('btnToggleImportJson', function () { document.getElementById('jsonImportPanel').classList.toggle('hidden'); });
    onClick('btnApplyThemeJson', function () { var ta = document.getElementById('themeJsonTextarea'); if (ta && ta.value.trim()) applyImportedThemeJson(ta.value.trim()); });
    onClick('btnCancelMultiSelectFloating', function () { setMultiSelectMode(false); });
    onClick('btnClearMultiSelect', function () { setMultiSelectMode(false); });
    onClick('btnCreateMultiDayEvent', function () { if (state.selectedDays.length) openEventFormModal(null, state.selectedDays[0], state.selectedDays.slice()); });
    onClick('categoryFilterTrigger', function (e) { e.stopPropagation(); var m = document.getElementById('categoryFilterMenu'); if (m.classList.contains('hidden')) openFilterMenu(); else closeFilterMenu(); });
    document.addEventListener('click', function (e) { var w = document.getElementById('categoryFilterDropdown'); if (w && !w.contains(e.target)) closeFilterMenu(); });

    function setFabSpeedDialOpen(isOpen) {
      var dial = document.getElementById('fabSpeedDial'), list = document.getElementById('fabActionsList'), backdrop = document.getElementById('fabMenuBackdrop'), fabBtn = document.getElementById('fabAdd');
      if (isOpen) { list.classList.remove('hidden'); backdrop.classList.remove('hidden'); requestAnimationFrame(function () { dial.classList.add('open'); }); fabBtn.setAttribute('aria-expanded', 'true'); }
      else { dial.classList.remove('open'); backdrop.classList.add('hidden'); fabBtn.setAttribute('aria-expanded', 'false'); setTimeout(function () { if (!dial.classList.contains('open')) list.classList.add('hidden'); }, 200); }
    }
    onClick('fabAdd', function (e) { e.stopPropagation(); setFabSpeedDialOpen(!document.getElementById('fabSpeedDial').classList.contains('open')); });
    onClick('fabMenuBackdrop', function () { setFabSpeedDialOpen(false); });
    onClick('fabActionManual', function () { setFabSpeedDialOpen(false); openEventFormModal(null, state.selectedDateStr); });
    onClick('fabActionSingleAI', function () { setFabSpeedDialOpen(false); document.getElementById('fabSingleAiImageInput').click(); });
    onClick('fabActionBatchAI', function () { setFabSpeedDialOpen(false); openBatchAiModal(); });
    onClick('btnAddFromDay', function () { closeModal('dayModalBackdrop'); openEventFormModal(null, state.selectedDateStr); });

    var fabSingleImg = document.getElementById('fabSingleAiImageInput');
    if (fabSingleImg) fabSingleImg.addEventListener('change', function (e) { if (e.target.files && e.target.files[0]) handleAIImageUpload(e.target.files[0], true); e.target.value = ''; });
    var batchImg = document.getElementById('batchAiImageInput');
    if (batchImg) batchImg.addEventListener('change', function (e) { if (e.target.files && e.target.files[0]) handleBatchImageUpload(e.target.files[0]); e.target.value = ''; });
    var icsInp = document.getElementById('icsFileInput');
    if (icsInp) icsInp.addEventListener('change', function (e) { if (e.target.files && e.target.files[0]) handleIcsFileUpload(e.target.files[0]); e.target.value = ''; });

    var evForm = document.getElementById('eventForm');
    if (evForm) evForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var existingId = document.getElementById('eventId').value;
      var repeatType = document.getElementById('eventRepeat').value;
      var baseDate = document.getElementById('eventDate').value;
      var baseFields = {
        title: document.getElementById('eventTitle').value.trim(),
        startTime: document.getElementById('eventStartTime').value,
        endTime: document.getElementById('eventEndTime').value,
        categoryId: document.getElementById('eventCategory').value,
        repeat: repeatType,
        reminders: getSelectedReminders(),
        location: document.getElementById('eventLocation').value.trim(),
        notes: document.getElementById('eventNotes').value.trim()
      };
      if (existingId && !state.pendingMultiDayDates) {
        for (var i = 0; i < state.events.length; i++) {
          if (state.events[i].id === existingId) {
            state.events[i] = Object.assign({ id: existingId, groupId: state.events[i].groupId || null, date: baseDate }, baseFields);
            break;
          }
        }
      } else {
        var seedDates = state.pendingMultiDayDates || [baseDate];
        var groupId = seedDates.length > 1 ? ('grp_' + Date.now()) : null;
        seedDates.forEach(function (dt, idx) {
          state.events.push(Object.assign({ id: 'ev_' + Date.now() + '_' + idx, groupId: groupId, date: dt }, baseFields));
        });
        state.pendingMultiDayDates = null;
        setMultiSelectMode(false);
      }
      saveEvents(); renderCalendar(); closeModal('eventModalBackdrop'); openDayModal(baseDate); showToast('Appuntamento salvato');
    });

    onClick('btnDeleteEvent', function () {
      var id = document.getElementById('eventId').value, date = document.getElementById('eventDate').value;
      var found = state.events.find(function (x) { return x.id === id; });
      if (found && found.groupId && countEventsInGroup(found) > 1) openDeleteScopeModal(found);
      else deleteSingleEventById(id, date);
    });
    onClick('btnDeleteSingleOccurrence', function () { if (state.pendingDeleteEvent) deleteSingleEventById(state.pendingDeleteEvent.id, state.pendingDeleteEvent.date); });
    onClick('btnDeleteEntireSeries', function () { if (state.pendingDeleteEvent) deleteEntireGroupById(state.pendingDeleteEvent.groupId, state.pendingDeleteEvent.date); });
    onClick('btnSettings', function () { openModal('settingsModalBackdrop'); });

    document.querySelectorAll('.theme-option').forEach(function (btn) {
      btn.addEventListener('click', function () { applyTheme(this.getAttribute('data-theme-value')); });
    });

    onClick('btnAddCategory', function () {
      var nameInput = document.getElementById('newCatName');
      var name = nameInput ? nameInput.value.trim() : '';
      if (!name) return;
      state.categories.push({ id: 'cat_' + Date.now(), name: name, color: document.getElementById('newCatColorPicker').value.toUpperCase() });
      saveCategories(); nameInput.value = ''; renderCategoriesUI(); renderCalendar();
    });

    onClick('btnSaveApiKeys', function () {
      state.settings.aiProvider = document.getElementById('aiProviderSelect').value;
      state.settings.geminiKey = document.getElementById('geminiApiKey').value.trim();
      state.settings.groqKey = document.getElementById('groqApiKey').value.trim();
      saveSettings(); showToast('Configurazione AI salvata');
    });

    onClick('btnConfirmIcsImport', confirmIcsImport);
    onClick('btnDismissHomeIcsCard', closeHomeIcsReviewCard);
    onClick('btnCancelIcsImport', closeHomeIcsReviewCard);

    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () { closeModal(this.getAttribute('data-close-modal')); });
    });
    document.querySelectorAll('.sheet-backdrop').forEach(function (bd) {
      bd.addEventListener('click', function (e) { if (e.target === this) closeModal(this.id); });
    });
  }

  function formatDateISO(date) {
    var y = date.getFullYear(), m = String(date.getMonth() + 1), d = String(date.getDate());
    return y + '-' + (m.length < 2 ? '0' + m : m) + '-' + (d.length < 2 ? '0' + d : d);
  }

  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(function (v) { var s = v.toString(16); return s.length < 2 ? '0' + s : s; }).join('').toUpperCase();
  }

  function toPastelTint(hex, isDark) {
    var bigint = parseInt((hex || '#D0BCFF').replace('#', ''), 16);
    var r = (bigint >> 16) & 255, g = (bigint >> 8) & 255, b = bigint & 255;
    if (isDark) return 'rgba(' + r + ', ' + g + ', ' + b + ', 0.42)';
    return 'rgb(' + Math.round(r * 0.72 + 71.4) + ', ' + Math.round(g * 0.72 + 71.4) + ', ' + Math.round(b * 0.72 + 71.4) + ')';
  }

  function hexToPastelRgba(hex, alpha) {
    var bigint = parseInt((hex || '#D0BCFF').replace('#', ''), 16);
    return 'rgba(' + ((bigint >> 16) & 255) + ', ' + ((bigint >> 8) & 255) + ', ' + (bigint & 255) + ', ' + alpha + ')';
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }

  function showToast(msg) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg; toast.classList.remove('hidden');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(function () { toast.classList.add('hidden'); }, 2600);
  }
})();