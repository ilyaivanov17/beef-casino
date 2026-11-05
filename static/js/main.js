(function () {
  'use strict';

  // Keep editorial citations and ordinary outbound links pointed at their stated sources.
  // Affiliate links must be marked explicitly in the page content/templates; never rewrite every
  // external HTTP(S) URL to the bonus destination.

  var menuBtn = document.getElementById('mobile-menu-btn');
  var mobileMenu = document.getElementById('mobile-menu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () {
      var open = mobileMenu.classList.toggle('hidden') === false;
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileMenu.classList.add('hidden');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Hide the header on downward scroll, but reveal it after even small
  // accumulated upward movement. Mobile browsers often emit many tiny scroll
  // deltas, so compare against a direction anchor instead of the last event.
  var lobbyHeader = document.querySelector('.lobby-header');
  if (lobbyHeader) {
    var previousScrollY = window.scrollY || window.pageYOffset;
    var directionAnchorY = previousScrollY;
    var lastScrollDirection = 0;
    var scrollFramePending = false;
    var hideThreshold = 8;
    var revealThreshold = 2;

    function updateHeaderForScroll() {
      var currentScrollY = Math.max(0, window.scrollY || window.pageYOffset);
      var mobileMenuOpen = mobileMenu && !mobileMenu.classList.contains('hidden');
      var delta = currentScrollY - previousScrollY;

      if (currentScrollY <= 80 || mobileMenuOpen) {
        lobbyHeader.classList.remove('is-scroll-hidden');
        directionAnchorY = currentScrollY;
        lastScrollDirection = 0;
      } else if (Math.abs(delta) >= 1) {
        var direction = delta > 0 ? 1 : -1;
        if (direction !== lastScrollDirection) {
          lastScrollDirection = direction;
          directionAnchorY = previousScrollY;
        }

        if (direction === 1 && currentScrollY - directionAnchorY >= hideThreshold) {
          lobbyHeader.classList.add('is-scroll-hidden');
        } else if (direction === -1 && directionAnchorY - currentScrollY >= revealThreshold) {
          lobbyHeader.classList.remove('is-scroll-hidden');
        }
      }

      previousScrollY = currentScrollY;
      scrollFramePending = false;
    }

    function scheduleHeaderUpdate() {
      if (scrollFramePending) return;
      scrollFramePending = true;
      window.requestAnimationFrame(updateHeaderForScroll);
    }

    window.addEventListener('scroll', scheduleHeaderUpdate, { passive: true });
    if (menuBtn) {
      menuBtn.addEventListener('click', function () {
        window.requestAnimationFrame(updateHeaderForScroll);
      });
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var href = this.getAttribute('href');
      if (!href || href === '#') return;
      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* Horizontal lobby rails */
  document.querySelectorAll('[data-scroll]').forEach(function (button) {
    button.addEventListener('click', function () {
      var track = document.getElementById(button.getAttribute('data-scroll'));
      if (!track) return;
      var direction = Number(button.getAttribute('data-dir') || 1);
      var step = Math.min(Math.max(220, track.clientWidth * 0.72), 520);
      track.scrollBy({ left: direction * step, behavior: 'smooth' });
    });
  });

  /* Small interactive favorite buttons — visual only */
  document.querySelectorAll('.game-fav').forEach(function (button) {
    button.addEventListener('click', function () {
      var active = button.classList.toggle('is-saved');
      button.textContent = active ? '★' : '☆';
      button.setAttribute('aria-pressed', String(active));
      button.style.color = active ? '#ffd22b' : '';
    });
  });

  /* Local game search */
  var search = document.getElementById('lobby-search');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.lobby-game-card[data-search]'));
  if (search && cards.length) {
    var noResults = document.createElement('div');
    noResults.className = 'lobby-no-results';
    noResults.textContent = 'Keine passenden Spiele in dieser Auswahl gefunden.';
    noResults.hidden = true;

    var track = cards[0].closest('.lobby-track');
    if (track) track.parentNode.insertBefore(noResults, track.nextSibling);
    var lang = (document.documentElement.getAttribute('lang') || 'de').slice(0,2);
    var noResultText = { de: 'Keine passenden Spiele in dieser Auswahl gefunden.', en: 'No matching games were found in this selection.', es: 'No hay juegos que coincidan en esta selección.', pl: 'Nie znaleziono pasujących gier w tym zestawie.', pt: 'Não foram encontrados jogos correspondentes nesta seleção.', ja: 'この一覧に一致するゲームは見つかりませんでした。' };
    noResults.textContent = noResultText[lang] || noResultText.en;

    search.addEventListener('input', function () {
      var query = search.value.trim().toLowerCase();
      var visible = 0;
      cards.forEach(function (card) {
        var matches = !query || card.getAttribute('data-search').indexOf(query) !== -1;
        card.classList.toggle('search-hidden', !matches);
        if (matches) visible += 1;
      });
      noResults.hidden = visible !== 0 || !query;
    });
  }

  /* Search the complete catalogue across localized metadata, with relevance ranking. */
  var catalogueSearch = document.getElementById('slot-catalog-search');
  var catalogueGrid = document.getElementById('slot-catalog-grid');
  if (catalogueSearch && catalogueGrid) {
    var catalogueCards = Array.prototype.slice.call(catalogueGrid.querySelectorAll('.slot-game-card'));
    var catalogueCount = document.getElementById('slot-catalog-results');
    var catalogueEmpty = document.getElementById('slot-catalog-empty');
    var catalogueClear = document.getElementById('slot-catalog-clear');
    var catalogueLang = (document.documentElement.getAttribute('lang') || 'en').slice(0, 2);
    var countLabels = {
      de: ['Spiel', 'Spiele'], en: ['game', 'games'], pl: ['gra', 'gier'],
      es: ['juego', 'juegos'], pt: ['jogo', 'jogos'], ja: ['件', '件']
    };

    function normalizeCatalogueSearch(value) {
      var text = String(value || '').toLocaleLowerCase();
      if (typeof text.normalize === 'function') {
        text = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      }
      return text.replace(/[’‘]/g, "'")
        .replace(/[^\p{L}\p{N}' ]+/gu, ' ')
        .replace(/\s+/g, ' ').trim();
    }

    function editDistanceAtMostOne(a, b) {
      if (Math.abs(a.length - b.length) > 1) return false;
      var i = 0, j = 0, edits = 0;
      while (i < a.length && j < b.length) {
        if (a[i] === b[j]) { i++; j++; continue; }
        if (++edits > 1) return false;
        if (a.length > b.length) i++;
        else if (b.length > a.length) j++;
        else { i++; j++; }
      }
      return edits + ((i < a.length || j < b.length) ? 1 : 0) <= 1;
    }

    var searchableCards = catalogueCards.map(function (card, index) {
      var title = normalizeCatalogueSearch(card.querySelector('h3') ? card.querySelector('h3').textContent : '');
      var provider = normalizeCatalogueSearch(card.querySelector('.slot-game-card-provider') ? card.querySelector('.slot-game-card-provider').textContent : '');
      var text = normalizeCatalogueSearch(card.getAttribute('data-search') || '');
      return {
        element: card, index: index, title: title, provider: provider, text: text,
        words: text.split(' ').filter(Boolean)
      };
    });

    function scoreCard(item, query, terms) {
      if (!query) return 0;
      if (item.title === query) return 1000;
      if (item.title.indexOf(query) === 0) return 900;
      if (item.title.indexOf(query) !== -1) return 800;
      if (item.provider === query) return 700;
      if (item.provider.indexOf(query) !== -1) return 650;
      if (item.text.indexOf(query) !== -1) return 600;

      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        var term = terms[i];
        var found = false;
        for (var j = 0; j < item.words.length; j++) {
          var word = item.words[j];
          if (word === term) { score += 30; found = true; break; }
          if (word.indexOf(term) === 0) { score += 24; found = true; break; }
          if (term.length >= 5 && editDistanceAtMostOne(term, word)) {
            score += 12; found = true; break;
          }
        }
        if (!found) return -1;
      }
      return score;
    }

    function filterCatalogue() {
      var query = normalizeCatalogueSearch(catalogueSearch.value);
      var terms = query ? query.split(' ').filter(Boolean) : [];
      var ranked = searchableCards.map(function (item) {
        return { item: item, score: scoreCard(item, query, terms) };
      }).filter(function (entry) { return !query || entry.score >= 0; });

      ranked.sort(function (a, b) {
        return b.score - a.score || a.item.index - b.item.index;
      });

      var visible = ranked.length;
      searchableCards.forEach(function (entry) { entry.element.hidden = true; });
      ranked.forEach(function (entry) {
        entry.item.element.hidden = false;
        catalogueGrid.appendChild(entry.item.element);
      });

      if (catalogueCount) {
        var labels = countLabels[catalogueLang] || countLabels.en;
        catalogueCount.textContent = visible + ' ' + (visible === 1 ? labels[0] : labels[1]);
      }
      if (catalogueEmpty) catalogueEmpty.hidden = visible !== 0;
      if (catalogueClear) catalogueClear.hidden = query.length === 0;
      catalogueSearch.setAttribute('aria-invalid', String(visible === 0 && query.length > 0));
    }

    catalogueSearch.addEventListener('input', filterCatalogue);
    if (catalogueClear) {
      catalogueClear.addEventListener('click', function () {
        catalogueSearch.value = '';
        filterCatalogue();
        catalogueSearch.focus();
      });
    }
    catalogueSearch.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && catalogueSearch.value) {
        catalogueSearch.value = '';
        filterCatalogue();
      }
    });
    filterCatalogue();
  }
  /* Random game button */
  var randomBtn = document.getElementById('random-game');
  if (randomBtn && cards.length) {
    randomBtn.addEventListener('click', function () {
      var visibleCards = cards.filter(function (card) {
        return !card.classList.contains('search-hidden');
      });
      var pool = visibleCards.length ? visibleCards : cards;
      var chosen = pool[Math.floor(Math.random() * pool.length)];
      var track = chosen.closest('.lobby-track');

      if (track) {
        track.scrollTo({ left: Math.max(0, chosen.offsetLeft - track.offsetLeft - 20), behavior: 'smooth' });
      }
      chosen.animate([
        { transform: 'translateY(0)' },
        { transform: 'translateY(-6px)' },
        { transform: 'translateY(0)' }
      ], { duration: 420, easing: 'ease-out' });
    });
  }

  /* Category chips */
  document.querySelectorAll('.lobby-category-chip[href^="#"]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      document.querySelectorAll('.lobby-category-chip').forEach(function (item) {
        item.classList.remove('is-active');
      });
      chip.classList.add('is-active');
    });
  });

  /* Promo-code copy buttons */
  document.querySelectorAll('[data-copy-code]').forEach(function (button) {
    button.addEventListener('click', function () {
      var code = button.getAttribute('data-copy-code') || '';
      var status = button.parentElement.querySelector('.promo-code-status');
      var copyLabel = button.getAttribute('data-copy-label') || 'Copy code';
      var copiedLabel = button.getAttribute('data-copied-label') || 'Copied';
      var failLabel = button.getAttribute('data-copy-fail-label') || 'Copy manually';

      function showResult(success) {
        if (status) status.textContent = success ? copiedLabel : failLabel + ': ' + code;
        button.textContent = success ? copiedLabel : failLabel;
        button.setAttribute('aria-label', (success ? copiedLabel : failLabel) + ': ' + code);
        window.setTimeout(function () {
          button.textContent = copyLabel;
          button.setAttribute('aria-label', copyLabel + ': ' + code);
          if (status) status.textContent = '';
        }, 2200);
      }

      if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(function () { showResult(true); }).catch(function () { fallbackCopy(); });
      } else {
        fallbackCopy();
      }

      function fallbackCopy() {
        var field = document.createElement('textarea');
        field.value = code;
        field.setAttribute('readonly', '');
        field.style.position = 'absolute';
        field.style.left = '-9999px';
        document.body.appendChild(field);
        field.select();
        var success = false;
        try { success = document.execCommand('copy'); } catch (e) { success = false; }
        document.body.removeChild(field);
        showResult(success);
      }
    });
  });

  /* Cookie consent */
  var banner = document.getElementById('cookie-banner');
  var accept = document.getElementById('cookie-accept');
  var decline = document.getElementById('cookie-decline');
  var settings = document.getElementById('cookie-settings');
  var panel = document.getElementById('cookie-settings-panel');
  var saveSettings = document.getElementById('cookie-save-settings');
  var analytics = document.getElementById('cookie-analytics');
  var marketing = document.getElementById('cookie-marketing');

  function readPrefs() {
    try {
      var raw = localStorage.getItem('cookie_preferences');
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  var gaId = banner ? banner.getAttribute('data-ga-id') : '';
  var gaLoaded = false;

  function loadGoogleAnalytics() {
    if (!gaId || !/^G-[A-Z0-9]+$/.test(gaId)) return;
    window['ga-disable-' + gaId] = false;
    if (!gaLoaded) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
      window.gtag('consent', 'default', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
      var script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gaId);
      document.head.appendChild(script);
      window.gtag('js', new Date());
      window.gtag('consent', 'update', { analytics_storage: 'granted' });
      window.gtag('config', gaId);
      gaLoaded = true;
    } else if (window.gtag) {
      window.gtag('consent', 'update', { analytics_storage: 'granted' });
    }
  }

  function updateAnalyticsConsent(granted) {
    if (granted) {
      loadGoogleAnalytics();
    } else if (gaId && gaLoaded && window.gtag) {
      window['ga-disable-' + gaId] = true;
      window.gtag('consent', 'update', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
    }
  }

  function savePrefs(prefs) {
    try { localStorage.setItem('cookie_preferences', JSON.stringify(prefs)); } catch (e) {}
    updateAnalyticsConsent(prefs.analytics === true);
    if (banner) banner.classList.add('hidden');
    if (panel) panel.classList.add('hidden');
    if (settings) settings.setAttribute('aria-expanded', 'false');
  }

  if (banner) {
    var prefs = readPrefs();
    if (!prefs) {
      banner.classList.remove('hidden');
    } else {
      if (analytics) analytics.checked = prefs.analytics === true;
      if (marketing) marketing.checked = prefs.marketing === true;
      updateAnalyticsConsent(prefs.analytics === true);
    }
    if (accept) accept.addEventListener('click', function () { savePrefs({ necessary: true, analytics: true, marketing: true }); });
    if (decline) decline.addEventListener('click', function () { savePrefs({ necessary: true, analytics: false, marketing: false }); });
    if (settings) settings.addEventListener('click', function () {
      var isHidden = panel.classList.toggle('hidden');
      settings.setAttribute('aria-expanded', String(!isHidden));
    });
    if (saveSettings) saveSettings.addEventListener('click', function () {
      savePrefs({ necessary: true, analytics: !!(analytics && analytics.checked), marketing: !!(marketing && marketing.checked) });
    });
  }

  /* Track affiliate redirect clicks only after analytics consent. */
  document.addEventListener('click', function (event) {
    var link = event.target.closest ? event.target.closest('a[href]') : null;
    if (!link || !window.gtag || !gaLoaded || !gaId || window['ga-disable-' + gaId]) return;
    try {
      var target = new URL(link.href, window.location.href);
      if (target.origin === window.location.origin && /^\/go(?:\/|$)/.test(target.pathname)) {
        window.gtag('event', 'affiliate_click', {
          link_url: target.pathname,
          link_text: (link.textContent || '').trim().slice(0, 100)
        });
      }
    } catch (e) {}
  });

  /* Localized bonus wagering calculator on every language version. */
  document.querySelectorAll('[data-wager-calculator]').forEach(function (calculator) {
    var form = calculator.querySelector('[data-wager-form]');
    var result = calculator.querySelector('[data-wager-result]');
    var recommendation = calculator.querySelector('[data-wager-cta]');
    if (!form || !result) return;

    var lang = calculator.getAttribute('data-calculator-lang') || 'en';
    var locales = { de: 'de-DE', en: 'en-IE', pl: 'pl-PL', es: 'es-ES', pt: 'pt-PT', ja: 'ja-JP' };
    var locale = locales[lang] || 'en-IE';

    function currency(value) {
      return new Intl.NumberFormat(locale, {
        style: 'currency', currency: 'EUR', maximumFractionDigits: 2
      }).format(value);
    }

    form.addEventListener('input', function () {
      if (recommendation) recommendation.hidden = true;
    });
    form.addEventListener('change', function () {
      if (recommendation) recommendation.hidden = true;
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;

      var deposit = Number(form.elements.deposit.value);
      var bonus = Number(form.elements.bonus.value);
      var wager = Number(form.elements.wager.value);
      var contribution = Number(form.elements.contribution.value);
      var basis = form.elements.basis.value;
      if (![deposit, bonus, wager, contribution].every(Number.isFinite) ||
          deposit < 0 || bonus < 0 || wager < 0 || contribution < 1 ||
          deposit > 100000 || bonus > 100000 || wager > 1000 || contribution > 100) {
        result.textContent = calculator.getAttribute('data-error');
        if (recommendation) recommendation.hidden = true;
        return;
      }

      var base = basis === 'deposit_bonus' ? deposit + bonus : bonus;
      var turnover = base * wager;
      var estimatedStakes = turnover / (contribution / 100);
      var baseLabel = basis === 'deposit_bonus'
        ? calculator.getAttribute('data-base-deposit')
        : calculator.getAttribute('data-base-bonus');
      var number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(wager);
      result.textContent = calculator.getAttribute('data-turnover-label') + currency(turnover) +
        '. ' + baseLabel + ' (' + currency(base) + ') × ' + number + '.' +
        calculator.getAttribute('data-at-weight') + contribution +
        calculator.getAttribute('data-weight-tail') + currency(estimatedStakes) +
        calculator.getAttribute('data-stakes-tail');
      if (recommendation) recommendation.hidden = false;
    });
  });

  /* Premium bonus calculator: live, localized and transparent about the formula. */
  document.querySelectorAll('[data-bonus-lab]').forEach(function (calculator) {
    var lang = calculator.getAttribute('data-lang') || 'en';
    var locale = calculator.getAttribute('data-locale') || 'en-IE';
    var ranges = {};
    var numbers = {};
    ['deposit', 'bonus'].forEach(function (key) {
      ranges[key] = calculator.querySelector('[data-calc-range="' + key + '"]');
      numbers[key] = calculator.querySelector('[data-calc-number="' + key + '"]');
    });
    ['wager', 'contribution', 'progress'].forEach(function (key) {
      ranges[key] = calculator.querySelector('[data-calc-range="' + key + '"]');
    });
    var basis = calculator.querySelector('[data-calc-basis]');
    var defaultNote = calculator.querySelector('[data-calc-note]');
    var defaultNoteText = defaultNote ? defaultNote.textContent : '';
    var labels = {
      de: { zero: 'Dieses Spiel zählt nicht zum Bonusumsatz.', done: 'Der angegebene Umsatz ist vollständig erfüllt.' },
      en: { zero: 'This game does not contribute to bonus wagering.', done: 'The stated wagering requirement is fully completed.' },
      pl: { zero: 'Ta gra nie wlicza się do obrotu bonusu.', done: 'Wskazany wymóg obrotu został w pełni zrealizowany.' },
      es: { zero: 'Este juego no contribuye al requisito de apuesta.', done: 'El requisito indicado se ha completado.' },
      pt: { zero: 'Este jogo não contribui para o requisito de aposta.', done: 'O requisito indicado foi totalmente cumprido.' },
      ja: { zero: 'このゲームはボーナス賭け条件の対象外です。', done: '指定された賭け条件はすべて達成されています。' }
    };
    var text = labels[lang] || labels.en;

    function number(value, digits) {
      return new Intl.NumberFormat(locale, { maximumFractionDigits: digits === undefined ? 2 : digits }).format(value);
    }
    function euro(value) {
      return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(value);
    }
    function read(key) {
      var field = ranges[key];
      var value = field ? Number(field.value) : 0;
      return Number.isFinite(value) ? value : 0;
    }
    function setOutput(name, value) {
      var output = calculator.querySelector('[data-calc-output="' + name + '"]');
      if (output) output.textContent = value;
    }
    function setView(name, value) {
      var output = calculator.querySelector('[data-calc-view="' + name + '"]');
      if (output) output.textContent = value;
    }
    function update() {
      var deposit = read('deposit');
      var bonus = read('bonus');
      var wager = read('wager');
      var contribution = read('contribution');
      var progress = read('progress');
      var calculationBase = basis && basis.value === 'deposit_bonus' ? deposit + bonus : bonus;
      var required = calculationBase * wager;
      var completed = required * (progress / 100);
      var remaining = Math.max(0, required - completed);
      var remainingStakes = contribution > 0 ? remaining / (contribution / 100) : null;

      setView('deposit', euro(deposit));
      setView('bonus', euro(bonus));
      setView('wager', number(wager, 0) + '×');
      setView('contribution', number(contribution, 0) + ' %');
      setView('progress', number(progress, 0) + ' %');

      setOutput('base', euro(calculationBase));
      setOutput('required', euro(required));
      setOutput('remaining', euro(remaining));
      setOutput('remaining-stakes', remainingStakes === null ? '—' : euro(remainingStakes));
      setOutput('progress', number(progress, 0) + ' %');

      var ring = calculator.querySelector('[data-calc-ring]');
      if (ring) ring.style.setProperty('--calc-progress', (progress * 3.6) + 'deg');
      var bar = calculator.querySelector('[data-calc-progress-bar]');
      if (bar) bar.style.width = Math.min(100, Math.max(0, progress)) + '%';

      if (defaultNote) {
        if (contribution === 0) defaultNote.textContent = calculator.getAttribute('data-zero-contribution') || text.zero;
        else if (required > 0 && progress >= 100) defaultNote.textContent = text.done;
        else defaultNote.textContent = defaultNoteText;
      }
    }

    Object.keys(ranges).forEach(function (key) {
      var range = ranges[key];
      if (!range) return;
      range.addEventListener('input', function () {
        if (numbers[key]) numbers[key].value = range.value;
        update();
      });
    });
    Object.keys(numbers).forEach(function (key) {
      var field = numbers[key];
      if (!field) return;
      field.addEventListener('input', function () {
        var range = ranges[key];
        if (!range) return;
        var parsed = Number(field.value);
        if (!Number.isFinite(parsed)) parsed = 0;
        var min = Number(range.min || 0);
        var max = Number(range.max || 100000);
        parsed = Math.min(max, Math.max(min, parsed));
        range.value = String(parsed);
        update();
      });
      field.addEventListener('change', function () {
        var range = ranges[key];
        if (range) field.value = range.value;
        update();
      });
    });
    if (basis) basis.addEventListener('change', update);
    var reset = calculator.querySelector('[data-calc-reset]');
    if (reset) reset.addEventListener('click', function () {
      Object.keys(ranges).forEach(function (key) {
        if (ranges[key]) ranges[key].value = ranges[key].defaultValue;
        if (numbers[key] && ranges[key]) numbers[key].value = ranges[key].defaultValue;
      });
      if (basis) basis.value = 'bonus';
      update();
    });
    update();
  });

  /* Interactive side-by-side slot comparison (2–4 games from the local catalogue). */
  document.querySelectorAll('[data-game-comparison]').forEach(function (root) {
    var select = root.querySelector('[data-compare-select]');
    var search = root.querySelector('[data-compare-search]');
    var add = root.querySelector('[data-compare-add]');
    var selectedWrap = root.querySelector('[data-compare-selected]');
    var tableWrap = root.querySelector('[data-compare-table-wrap]');
    var feedback = root.querySelector('[data-compare-feedback]');
    var count = root.querySelector('[data-compare-count]');
    var reset = root.querySelector('[data-compare-reset]');
    if (!select || !selectedWrap || !tableWrap) return;

    var maxGames = 4;
    var selected = [];
    var missing = root.getAttribute('data-missing') || 'Not published';
    var labels = {
      provider: root.getAttribute('data-label-provider') || 'Provider',
      rtp: root.getAttribute('data-label-rtp') || 'RTP',
      volatility: root.getAttribute('data-label-volatility') || 'Volatility',
      stake: root.getAttribute('data-label-stake') || 'Stake range',
      mechanics: root.getAttribute('data-label-mechanics') || 'Mechanics & features',
      profile: root.getAttribute('data-label-profile') || 'Game profile',
      source: root.getAttribute('data-label-source') || 'Provider information'
    };
    var volatilityLabels = {
      high: root.getAttribute('data-vol-high') || 'High',
      medium: root.getAttribute('data-vol-medium') || 'Medium',
      low: root.getAttribute('data-vol-low') || 'Low'
    };
    var rtpEvidenceValueLabels = {
      secondary_reference_only: {
        de: 'Nicht beim Anbieter bestätigt', en: 'Not provider-confirmed',
        pl: 'Niepotwierdzone przez dostawcę', es: 'No confirmado por el proveedor',
        pt: 'Não confirmado pelo fornecedor', ja: 'プロバイダー未確認'
      },
      legacy_value_unverified: {
        de: 'Nicht verifizierter Profilwert', en: 'Unverified legacy value',
        pl: 'Niezweryfikowana starsza wartość', es: 'Valor heredado sin verificar',
        pt: 'Valor legado não verificado', ja: '未検証の旧プロフィール値'
      }
    };
    var messages = {
      minimum: root.getAttribute('data-at-least-two') || 'Choose at least two games to compare.',
      duplicate: root.getAttribute('data-already-added') || 'This game is already selected.',
      limit: root.getAttribute('data-limit-reached') || 'You can compare up to four games.',
      remove: root.getAttribute('data-remove-label') || 'Remove'
    };
    var localeMap = { de: 'de-DE', en: 'en-IE', pl: 'pl-PL', es: 'es-ES', pt: 'pt-PT', ja: 'ja-JP' };
    var locale = localeMap[root.getAttribute('data-lang')] || 'en-IE';

    function optionFor(slug) {
      return Array.prototype.find.call(select.options, function (option) { return option.value === slug; }) || null;
    }
    function gameFromOption(option) {
      return {
        slug: option.value,
        name: option.dataset.name || option.textContent,
        provider: option.dataset.provider || '',
        image: option.dataset.image || '',
        alt: option.dataset.alt || option.dataset.name || '',
        rtp: option.dataset.rtp || '',
        rtpOptions: option.dataset.rtpOptions || '',
        rtpVariantContext: option.dataset.rtpVariantContext || '',
        rtpMarket: option.dataset.rtpMarket || '',
        rtpGameId: option.dataset.rtpGameId || '',
        providerSource: option.dataset.providerSource || '',
        providerSourceChecked: option.dataset.providerSourceChecked || '',
        rtpSourceUrl: option.dataset.rtpSourceUrl || '',
        rtpStatus: option.dataset.rtpStatus || '',
        rtpSourceChecked: option.dataset.rtpSourceChecked || '',
        volatility: option.dataset.volatility || '',
        minStake: option.dataset.minStake || '',
        maxStake: option.dataset.maxStake || '',
        stakeCurrency: option.dataset.stakeCurrency || '',
        label: option.dataset.label || '',
        profile: option.dataset.profile || '#'
      };
    }
    function currencyAmount(value, currency) {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
      }).format(value);
    }
    function appendCell(row, value, className) {
      var cell = document.createElement('td');
      if (className) cell.className = className;
      cell.textContent = value;
      row.appendChild(cell);
      return cell;
    }
    function setFeedback(message) {
      if (feedback) feedback.textContent = message || '';
    }
    function renderCards() {
      selectedWrap.textContent = '';
      selected.forEach(function (game) {
        var card = document.createElement('article');
        card.className = 'compare-selected-card';
        var image = document.createElement('img');
        image.src = game.image;
        image.alt = game.alt;
        image.loading = 'lazy';
        image.decoding = 'async';
        var details = document.createElement('div');
        details.className = 'compare-selected-copy';
        var provider = document.createElement('small');
        provider.textContent = game.provider;
        var name = document.createElement('strong');
        name.textContent = game.name;
        details.appendChild(provider);
        details.appendChild(name);
        var remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'compare-remove-button';
        remove.textContent = '×';
        remove.setAttribute('aria-label', messages.remove + ': ' + game.name);
        remove.addEventListener('click', function () {
          selected = selected.filter(function (item) { return item.slug !== game.slug; });
          setFeedback('');
          render();
        });
        card.appendChild(image);
        card.appendChild(details);
        card.appendChild(remove);
        selectedWrap.appendChild(card);
      });
    }
    function buildTable() {
      tableWrap.textContent = '';
      if (selected.length < 2) {
        var placeholder = document.createElement('div');
        placeholder.className = 'compare-table-placeholder';
        placeholder.textContent = messages.minimum;
        tableWrap.appendChild(placeholder);
        return;
      }
      var scroll = document.createElement('div');
      scroll.className = 'compare-table-scroll-inner';
      var table = document.createElement('table');
      table.className = 'compare-data-table';
      table.setAttribute('aria-label', labels.profile);

      var thead = document.createElement('thead');
      var headerRow = document.createElement('tr');
      var corner = document.createElement('th');
      corner.scope = 'col';
      corner.textContent = '';
      headerRow.appendChild(corner);
      selected.forEach(function (game) {
        var th = document.createElement('th');
        th.scope = 'col';
        var title = document.createElement('span');
        title.className = 'compare-table-game-title';
        title.textContent = game.name;
        th.appendChild(title);
        headerRow.appendChild(th);
      });
      thead.appendChild(headerRow);
      table.appendChild(thead);

      var rows = [
        { key: 'provider', label: labels.provider, value: function (g) { return g.provider || missing; } },
        { key: 'rtp', label: labels.rtp, value: function (g) {
          var evidenceLabel = rtpEvidenceValueLabels[g.rtpStatus];
          if (evidenceLabel) return evidenceLabel[root.getAttribute('data-lang')] || evidenceLabel.en;
          if (g.rtpStatus === 'multiple_provider_configurations' && g.rtpOptions) {
            return g.rtpOptions.split(',').map(Number).map(numberFormat).join(' / ') + ' %';
          }
          if (['confirmed_on_provider_page', 'conflict', 'market_specific_provider_value', 'operator_rules_only', 'operator_listing_only'].indexOf(g.rtpStatus) !== -1 && g.rtp) {
            return numberFormat(Number(g.rtp)) + ' %';
          }
          return missing;
        } },
        { key: 'volatility', label: labels.volatility, value: function (g) { return g.volatility ? (volatilityLabels[g.volatility] || g.volatility) : missing; } },
        { key: 'stake', label: labels.stake, value: function (g) { return g.minStake !== '' && g.maxStake !== '' && g.stakeCurrency ? currencyAmount(Number(g.minStake), g.stakeCurrency) + ' – ' + currencyAmount(Number(g.maxStake), g.stakeCurrency) : missing; } },
        { key: 'mechanics', label: labels.mechanics, value: function (g) { return g.label || missing; } }
      ];
      function numberFormat(value) {
        return new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
      }
      var tbody = document.createElement('tbody');
      rows.forEach(function (definition) {
        var row = document.createElement('tr');
        var heading = document.createElement('th');
        heading.scope = 'row';
        heading.textContent = definition.label;
        row.appendChild(heading);
        selected.forEach(function (game) {
          var cell = appendCell(row, definition.value(game), definition.key === 'rtp' ? 'compare-numeric-cell' : '');
          if (cell.textContent === missing) cell.classList.add('compare-missing-value');
          if (definition.key === 'rtp' && game.rtpMarket && game.rtpGameId) {
            var marketLabels = { de: 'Deutschland', en: 'Germany', pl: 'Niemcy', es: 'Alemania', pt: 'Alemanha', ja: 'ドイツ' };
            var qualifier = document.createElement('small');
            qualifier.className = 'compare-source-date';
            qualifier.textContent = (marketLabels[root.getAttribute('data-lang') || 'en'] || 'Germany') + ' · ' + game.rtpGameId;
            cell.appendChild(qualifier);
          }
          if (definition.key === 'rtp' && game.rtpStatus === 'conflict') {
            cell.classList.add('compare-source-conflict');
            cell.title = root.getAttribute('data-rtp-conflict') || 'Provider and profile values differ; verify the game configuration.';
          }
        });
        tbody.appendChild(row);
      });
      var sourceRow = document.createElement('tr');
      var sourceHeading = document.createElement('th');
      sourceHeading.scope = 'row';
      sourceHeading.textContent = labels.source;
      sourceRow.appendChild(sourceHeading);
      selected.forEach(function (game) {
        var cell = document.createElement('td');
        if (game.providerSource) {
          var sourceLink = document.createElement('a');
          sourceLink.href = game.providerSource;
          sourceLink.target = '_blank';
          sourceLink.rel = 'noopener noreferrer';
          sourceLink.className = 'compare-profile-link';
          sourceLink.textContent = root.getAttribute('data-lang') === 'de' ? 'Offizielle Seite ↗' :
            root.getAttribute('data-lang') === 'pl' ? 'Oficjalna strona ↗' :
            root.getAttribute('data-lang') === 'es' ? 'Página oficial ↗' :
            root.getAttribute('data-lang') === 'pt' ? 'Página oficial ↗' :
            root.getAttribute('data-lang') === 'ja' ? '公式ページ ↗' : 'Provider page ↗';
          cell.appendChild(sourceLink);
          if (game.providerSourceChecked) {
            var checked = document.createElement('small');
            checked.className = 'compare-source-date';
            checked.textContent = game.providerSourceChecked;
            cell.appendChild(checked);
          }
        } else {
          cell.textContent = missing;
          cell.classList.add('compare-missing-value');
        }
        sourceRow.appendChild(cell);
      });
      tbody.appendChild(sourceRow);

      var rtpSourceRow = document.createElement('tr');
      var rtpSourceHeading = document.createElement('th');
      rtpSourceHeading.scope = 'row';
      rtpSourceHeading.textContent = root.getAttribute('data-lang') === 'de' ? 'RTP-Nachweis' :
        root.getAttribute('data-lang') === 'pl' ? 'Status źródła RTP' :
        root.getAttribute('data-lang') === 'es' ? 'Estado de la fuente RTP' :
        root.getAttribute('data-lang') === 'pt' ? 'Estado da fonte RTP' :
        root.getAttribute('data-lang') === 'ja' ? 'RTP情報の根拠' : 'RTP evidence';
      rtpSourceRow.appendChild(rtpSourceHeading);
      selected.forEach(function (game) {
        var cell = document.createElement('td');
        var lang = root.getAttribute('data-lang') || 'en';
        var statusLabels = {
          confirmed_on_provider_page: { de: 'Beim Anbieter bestätigt', en: 'Confirmed on provider page', pl: 'Potwierdzono u dostawcy', es: 'Confirmado en la página del proveedor', pt: 'Confirmado na página do fornecedor', ja: 'プロバイダー公式ページで確認' },
          operator_rules_only: { de: 'In den Spielregeln des Betreibers angegeben', en: 'Listed in operator game rules', pl: 'Podano w regulaminie operatora', es: 'Indicado en las reglas del operador', pt: 'Indicado nas regras do operador', ja: '運営事業者のゲームルールに記載' },
          operator_listing_only: { de: 'In der Spielseite des Betreibers angegeben', en: 'Listed on operator game page', pl: 'Podano na stronie gry operatora', es: 'Indicado en la página del operador', pt: 'Indicado na página do operador', ja: '運営事業者のゲームページに記載' },
          secondary_reference_only: { de: 'Nur Sekundärquelle', en: 'Secondary reference only', pl: 'Tylko źródło wtórne', es: 'Solo fuente secundaria', pt: 'Apenas fonte secundária', ja: '二次資料のみ' },
          conflict: { de: 'Abweichung – Version prüfen', en: 'Discrepancy — verify version', pl: 'Rozbieżność — sprawdź wersję', es: 'Discrepancia: verifica la versión', pt: 'Divergência — confirme a versão', ja: '相違あり — バージョンを確認' },
          not_published_on_provider_source: { de: 'Auf der geprüften Anbieterseite nicht angegeben', en: 'Not listed on checked provider page', pl: 'Nie podano na sprawdzonej stronie dostawcy', es: 'No figura en la página del proveedor consultada', pt: 'Não consta da página do fornecedor consultada', ja: '確認したプロバイダーのページには記載なし' },
          legacy_value_unverified: { de: 'Übernommener Profilwert – Quelle nicht verifiziert', en: 'Legacy profile value — source unverified', pl: 'Starsza wartość profilu — źródło niezweryfikowane', es: 'Valor heredado del perfil: fuente sin verificar', pt: 'Valor legado do perfil — fonte não verificada', ja: '既存プロフィール値 — 出典未確認' },
          multiple_provider_configurations: { de: 'Mehrere RTP-Einstellungen — geladene Version prüfen', en: 'Multiple RTP settings — verify loaded version', pl: 'Kilka wartości RTP — sprawdź uruchomioną wersję', es: 'Varios valores RTP — verifica la versión cargada', pt: 'Vários valores RTP — confirme a versão carregada', ja: '複数のRTP設定 — 起動中のバージョンを確認' },
          market_specific_provider_value: { de: 'RTP-Wert nur für deutsche Game-ID — Version prüfen', en: 'RTP value for German game ID only — verify version', pl: 'Wartość RTP tylko dla niemieckiego Game ID — sprawdź wersję', es: 'Valor RTP solo para el Game ID alemán — verifica la versión', pt: 'Valor RTP apenas para o Game ID alemão — confirme a versão', ja: 'ドイツ向けGame IDのRTP — バージョンを確認' }
        };
        var statusText = statusLabels[game.rtpStatus];
        if (game.rtpSourceUrl) {
          var sourceLink = document.createElement('a');
          sourceLink.href = game.rtpSourceUrl;
          sourceLink.target = '_blank';
          sourceLink.rel = 'noopener noreferrer';
          sourceLink.className = 'compare-profile-link';
          var sourceLabels = {
            operator_rules_only: { de: 'Spielregeln des Betreibers ↗', en: 'Operator game rules ↗', pl: 'Regulamin operatora ↗', es: 'Reglas del operador ↗', pt: 'Regras do operador ↗', ja: '運営事業者のゲームルール ↗' },
            operator_listing_only: { de: 'Spielseite des Betreibers ↗', en: 'Operator game page ↗', pl: 'Strona gry operatora ↗', es: 'Página del operador ↗', pt: 'Página do operador ↗', ja: '運営事業者のゲームページ ↗' },
            secondary_reference_only: { de: 'Sekundärquelle ↗', en: 'Secondary source ↗', pl: 'Źródło wtórne ↗', es: 'Fuente secundaria ↗', pt: 'Fonte secundária ↗', ja: '二次資料 ↗' },
            legacy_value_unverified: { de: 'Anbieterseite – RTP nicht bestätigt ↗', en: 'Provider page — RTP not verified ↗', pl: 'Strona dostawcy — RTP niepotwierdzone ↗', es: 'Página del proveedor: RTP sin confirmar ↗', pt: 'Página do fornecedor — RTP não confirmado ↗', ja: 'プロバイダーのページ — RTP未確認 ↗' },
            not_published_on_provider_source: { de: 'Anbieterseite – RTP nicht angegeben ↗', en: 'Provider page — RTP not listed ↗', pl: 'Strona dostawcy — brak RTP ↗', es: 'Página del proveedor: RTP no indicado ↗', pt: 'Página do fornecedor — RTP não indicado ↗', ja: 'プロバイダーのページ — RTP記載なし ↗' }
          };
          sourceLink.textContent = sourceLabels[game.rtpStatus]
            ? (sourceLabels[game.rtpStatus][lang] || sourceLabels[game.rtpStatus].en)
            : ({ de: 'Offizielle Quelle ↗', en: 'Official source ↗', pl: 'Oficjalne źródło ↗', es: 'Fuente oficial ↗', pt: 'Fonte oficial ↗', ja: '公式情報 ↗' }[lang] || 'Official source ↗');
          cell.appendChild(sourceLink);
          if (statusText) {
            var status = document.createElement('small');
            status.className = 'compare-source-date';
            status.textContent = statusText[lang] || statusText.en;
            cell.appendChild(status);
          }
        } else if (statusText) {
          cell.textContent = statusText[lang] || statusText.en;
          cell.classList.add('compare-missing-value');
        } else {
          cell.textContent = missing;
          cell.classList.add('compare-missing-value');
        }
        if (game.rtpVariantContext) {
          var variantContext = document.createElement('small');
          variantContext.className = 'compare-source-date';
          variantContext.textContent = game.rtpVariantContext;
          cell.appendChild(variantContext);
        }
        if (game.rtpSourceChecked) {
          var reviewed = document.createElement('small');
          reviewed.className = 'compare-source-date';
          var checkedLabels = { de: 'Geprüft am', en: 'Checked', pl: 'Sprawdzono', es: 'Consultado', pt: 'Consultado', ja: '確認日' };
          reviewed.textContent = (checkedLabels[lang] || 'Checked') + ' ' + game.rtpSourceChecked;
          cell.appendChild(reviewed);
        }
        rtpSourceRow.appendChild(cell);
      });
      tbody.appendChild(rtpSourceRow);

      var profileRow = document.createElement('tr');
      var profileHeading = document.createElement('th');
      profileHeading.scope = 'row';
      profileHeading.textContent = labels.profile;
      profileRow.appendChild(profileHeading);
      selected.forEach(function (game) {
        var cell = document.createElement('td');
        var link = document.createElement('a');
        link.href = game.profile;
        link.className = 'compare-profile-link';
        link.textContent = root.getAttribute('data-lang') === 'de' ? 'Profil öffnen →' :
          root.getAttribute('data-lang') === 'ja' ? 'プロフィールを見る →' :
          root.getAttribute('data-lang') === 'pl' ? 'Otwórz profil →' :
          root.getAttribute('data-lang') === 'es' ? 'Ver perfil →' :
          root.getAttribute('data-lang') === 'pt' ? 'Ver perfil →' : 'View profile →';
        cell.appendChild(link);
        profileRow.appendChild(cell);
      });
      tbody.appendChild(profileRow);
      table.appendChild(tbody);
      scroll.appendChild(table);
      tableWrap.appendChild(scroll);
    }
    function syncAddButton() {
      var current = optionFor(select.value);
      var currentAlreadySelected = current && selected.some(function (game) { return game.slug === current.value; });
      if (!current || current.hidden || currentAlreadySelected) {
        var nextOption = Array.prototype.find.call(select.options, function (option) {
          return !option.hidden && !selected.some(function (game) { return game.slug === option.value; });
        });
        if (nextOption) select.value = nextOption.value;
        else select.selectedIndex = -1;
      }
      if (add) add.disabled = selected.length >= maxGames || !select.value;
    }
    function render() {
      renderCards();
      buildTable();
      if (count) count.textContent = selected.length + ' / ' + maxGames;
      syncAddButton();
    }
    if (search) {
      search.addEventListener('input', function () {
        var query = search.value.trim().toLocaleLowerCase();
        Array.prototype.forEach.call(select.options, function (option) {
          var matches = !query || option.textContent.toLocaleLowerCase().indexOf(query) !== -1;
          option.hidden = !matches;
        });
        syncAddButton();
      });
    }
    if (add) {
      add.addEventListener('click', function () {
        var option = optionFor(select.value);
        if (!option) return;
        if (selected.some(function (game) { return game.slug === option.value; })) {
          setFeedback(messages.duplicate);
          return;
        }
        if (selected.length >= maxGames) {
          setFeedback(messages.limit);
          return;
        }
        selected.push(gameFromOption(option));
        setFeedback('');
        render();
      });
    }
    if (reset) {
      reset.addEventListener('click', function () {
        selected = [];
        root.getAttribute('data-default-games').split(',').forEach(function (slug) {
          var option = optionFor(slug.trim());
          if (option) selected.push(gameFromOption(option));
        });
        setFeedback('');
        render();
      });
    }
    (root.getAttribute('data-default-games') || 'bigger-bass-bonanza,book-of-dead').split(',').forEach(function (slug) {
      var option = optionFor(slug.trim());
      if (option) selected.push(gameFromOption(option));
    });
    render();
  });

})();
