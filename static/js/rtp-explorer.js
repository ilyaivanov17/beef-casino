(function () {
  'use strict';

  var root = document.querySelector('[data-rtp-explorer]');
  if (!root) return;

  var body = root.querySelector('[data-rtp-rows]');
  if (!body) return;

  var rows = Array.prototype.slice.call(body.querySelectorAll('[data-rtp-row]'));
  var search = root.querySelector('[data-rtp-search]');
  var provider = root.querySelector('[data-rtp-provider]');
  var status = root.querySelector('[data-rtp-status]');
  var volatility = root.querySelector('[data-rtp-volatility]');
  var minRtp = root.querySelector('[data-rtp-min]');
  var maxRtp = root.querySelector('[data-rtp-max]');
  var sort = root.querySelector('[data-rtp-sort]');
  var reset = root.querySelector('[data-rtp-reset]');
  var results = root.querySelector('[data-rtp-results]');
  var empty = root.querySelector('[data-rtp-empty]');
  var lang = (root.getAttribute('data-lang') || 'en').slice(0, 2);

  var messages = {
    de: { all: 'Spiele angezeigt', of: 'von', noProvider: 'Alle Anbieter', providers: 'Anbieter', invalidRange: 'Der minimale RTP-Wert ist höher als der maximale Wert.' },
    en: { all: 'games shown', of: 'of', noProvider: 'All providers', providers: 'providers', invalidRange: 'The minimum RTP is higher than the maximum.' },
    pl: { all: 'wyświetlonych gier', of: 'z', noProvider: 'Wszyscy dostawcy', providers: 'dostawców', invalidRange: 'Minimalny RTP jest wyższy niż maksymalny.' },
    es: { all: 'juegos mostrados', of: 'de', noProvider: 'Todos los proveedores', providers: 'proveedores', invalidRange: 'El RTP mínimo es superior al máximo.' },
    pt: { all: 'jogos apresentados', of: 'de', noProvider: 'Todos os fornecedores', providers: 'fornecedores', invalidRange: 'O RTP mínimo é superior ao máximo.' },
    ja: { all: '件を表示中', of: '/', noProvider: 'すべて', providers: 'プロバイダー', invalidRange: 'RTPの下限が上限を超えています。' }
  };
  var copy = messages[lang] || messages.en;

  function normalize(value) {
    var text = String(value || '').toLocaleLowerCase();
    if (typeof text.normalize === 'function') {
      text = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
    return text;
  }

  function addProviderOptions() {
    if (!provider) return;
    var names = rows.map(function (row) {
      return row.getAttribute('data-provider') || '';
    }).filter(Boolean);
    names = names.filter(function (name, index) {
      return names.indexOf(name) === index;
    }).sort(function (a, b) {
      return a.localeCompare(b, lang, { sensitivity: 'base' });
    });
    names.forEach(function (name) {
      var option = document.createElement('option');
      option.value = name;
      option.textContent = name;
      provider.appendChild(option);
    });
  }

  function numberValue(input) {
    if (!input || input.value.trim() === '') return null;
    var value = Number(input.value);
    return Number.isFinite(value) ? value : null;
  }

  function rowRtpValues(row) {
    return (row.getAttribute('data-rtp-values') || '')
      .split(',')
      .map(function (value) { return Number(value.trim()); })
      .filter(function (value) { return Number.isFinite(value); });
  }

  function compareRows(a, b, mode) {
    var nameA = a.getAttribute('data-name') || '';
    var nameB = b.getAttribute('data-name') || '';
    var providerA = a.getAttribute('data-provider') || '';
    var providerB = b.getAttribute('data-provider') || '';
    var rtpA = Number(a.getAttribute('data-rtp'));
    var rtpB = Number(b.getAttribute('data-rtp'));
    var hasA = a.getAttribute('data-rtp') !== '';
    var hasB = b.getAttribute('data-rtp') !== '';

    if (mode === 'provider') {
      return providerA.localeCompare(providerB, lang, { sensitivity: 'base' }) ||
        nameA.localeCompare(nameB, lang, { sensitivity: 'base' });
    }
    if (mode === 'rtp-desc' || mode === 'rtp-asc') {
      if (hasA !== hasB) return hasA ? -1 : 1;
      if (hasA && hasB && rtpA !== rtpB) return mode === 'rtp-desc' ? rtpB - rtpA : rtpA - rtpB;
    }
    return nameA.localeCompare(nameB, lang, { sensitivity: 'base' });
  }

  function applyFilters() {
    var query = normalize(search ? search.value : '');
    var providerValue = provider ? provider.value : '';
    var statusValue = status ? status.value : '';
    var volatilityValue = volatility ? volatility.value : '';
    var minValue = numberValue(minRtp);
    var maxValue = numberValue(maxRtp);
    var invalidRange = minValue !== null && maxValue !== null && minValue > maxValue;
    var mode = sort ? sort.value : 'name';
    var shown = 0;

    rows.sort(function (a, b) { return compareRows(a, b, mode); });
    rows.forEach(function (row) {
      var searchable = normalize(row.getAttribute('data-search'));
      var rowProvider = row.getAttribute('data-provider') || '';
      var rowStatus = row.getAttribute('data-status-group') || 'review';
      var rowVolatility = row.getAttribute('data-volatility') || 'unknown';
      var rtpValues = rowRtpValues(row);

      var matches = !invalidRange &&
        (!query || searchable.indexOf(query) !== -1) &&
        (!providerValue || rowProvider === providerValue) &&
        (!statusValue || rowStatus === statusValue) &&
        (!volatilityValue || rowVolatility === volatilityValue);

      if (matches && (minValue !== null || maxValue !== null)) {
        matches = rtpValues.some(function (value) {
          return (minValue === null || value >= minValue) &&
            (maxValue === null || value <= maxValue);
        });
      }

      row.hidden = !matches;
      if (matches) shown += 1;
      body.appendChild(row);
    });

    if (results) {
      results.textContent = invalidRange
        ? copy.invalidRange
        : shown + ' ' + copy.of + ' ' + rows.length + ' ' + copy.all;
    }
    if (empty) empty.hidden = shown !== 0;
  }

  function resetFilters() {
    if (search) search.value = '';
    if (provider) provider.value = '';
    if (status) status.value = '';
    if (volatility) volatility.value = '';
    if (minRtp) minRtp.value = '';
    if (maxRtp) maxRtp.value = '';
    if (sort) sort.value = 'name';
    applyFilters();
    if (search) search.focus();
  }

  addProviderOptions();
  [search, provider, status, volatility, minRtp, maxRtp, sort].forEach(function (control) {
    if (!control) return;
    control.addEventListener(control.tagName === 'INPUT' ? 'input' : 'change', applyFilters);
  });
  if (reset) reset.addEventListener('click', resetFilters);
  applyFilters();
})();