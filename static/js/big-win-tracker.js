(function () {
  'use strict';

  var root = document.querySelector('[data-big-win-tracker]');
  if (!root) return;

  var gameSelect = root.querySelector('[data-big-win-game]');
  var refreshButton = root.querySelector('[data-big-win-refresh]');
  var statusNode = root.querySelector('[data-big-win-status]');
  var rowsNode = root.querySelector('[data-big-win-rows]');
  var lang = (root.getAttribute('data-lang') || 'en').slice(0, 2);
  var busy = false;

  var messages = {
    de: {
      loading: 'Echte Daten werden geladen …',
      ready: 'Daten aktualisiert. Nächste automatische Aktualisierung in etwa einer Minute.',
      notConfigured: 'Der Live-Feed ist noch nicht verbunden. Es werden keine Beispiel- oder Schätzdaten angezeigt.',
      access: 'Der Datenanbieter hat den Zugriff abgelehnt. API-Berechtigung und Tarif für öffentliche Weitergabe prüfen.',
      rate: 'Das Anfragelimit des Datenanbieters wurde erreicht. Bitte später erneut versuchen.',
      unavailable: 'Die Datenquelle ist momentan nicht erreichbar. Bitte später erneut versuchen.',
      empty: 'Für dieses Spiel wurden im ausgewählten Zeitraum keine Einträge geliefert.',
      error: 'Die Daten konnten nicht geladen werden.',
      round: 'Runde',
      noAmount: '—',
      noWinners: '—'
    },
    en: {
      loading: 'Loading source data …',
      ready: 'Feed updated. The next automatic refresh is in about one minute.',
      notConfigured: 'The live feed is not connected yet. No sample or estimated results are shown.',
      access: 'The data provider denied access. Check the API permission and public redistribution tier.',
      rate: 'The provider request limit was reached. Please try again later.',
      unavailable: 'The data source is temporarily unavailable. Please try again later.',
      empty: 'The source returned no entries for this game in the selected window.',
      error: 'The data could not be loaded.',
      round: 'Round',
      noAmount: '—',
      noWinners: '—'
    },
    pl: {
      loading: 'Pobieranie danych źródłowych …',
      ready: 'Dane zaktualizowane. Następne automatyczne odświeżenie za około minutę.',
      notConfigured: 'Kanał danych na żywo nie jest jeszcze podłączony. Nie pokazujemy danych przykładowych ani szacunkowych.',
      access: 'Dostawca danych odmówił dostępu. Sprawdź uprawnienia API i plan zezwalający na publiczne udostępnianie.',
      rate: 'Osiągnięto limit zapytań dostawcy. Spróbuj ponownie później.',
      unavailable: 'Źródło danych jest chwilowo niedostępne. Spróbuj ponownie później.',
      empty: 'Źródło nie zwróciło wpisów dla tej gry w wybranym okresie.',
      error: 'Nie udało się pobrać danych.',
      round: 'Runda',
      noAmount: '—',
      noWinners: '—'
    },
    es: {
      loading: 'Cargando datos de la fuente …',
      ready: 'Datos actualizados. La próxima actualización automática será en aproximadamente un minuto.',
      notConfigured: 'El feed en directo aún no está conectado. No se muestran resultados de ejemplo ni estimados.',
      access: 'El proveedor ha denegado el acceso. Comprueba el permiso de API y el plan para redistribución pública.',
      rate: 'Se ha alcanzado el límite de solicitudes del proveedor. Inténtalo más tarde.',
      unavailable: 'La fuente de datos no está disponible temporalmente. Inténtalo más tarde.',
      empty: 'La fuente no devolvió registros para este juego en el periodo seleccionado.',
      error: 'No se pudieron cargar los datos.',
      round: 'Ronda',
      noAmount: '—',
      noWinners: '—'
    },
    pt: {
      loading: 'A carregar dados da fonte …',
      ready: 'Dados atualizados. A próxima atualização automática será dentro de cerca de um minuto.',
      notConfigured: 'O feed em direto ainda não está ligado. Não são apresentados resultados de exemplo ou estimados.',
      access: 'O fornecedor de dados recusou o acesso. Verifique a permissão da API e o plano para redistribuição pública.',
      rate: 'Foi atingido o limite de pedidos do fornecedor. Tente novamente mais tarde.',
      unavailable: 'A fonte de dados está temporariamente indisponível. Tente novamente mais tarde.',
      empty: 'A fonte não devolveu registos para este jogo no período selecionado.',
      error: 'Não foi possível carregar os dados.',
      round: 'Ronda',
      noAmount: '—',
      noWinners: '—'
    },
    ja: {
      loading: 'データを読み込んでいます…',
      ready: 'データを更新しました。約1分後に自動更新します。',
      notConfigured: 'ライブフィードはまだ接続されていません。サンプルや推定結果は表示しません。',
      access: 'データ提供元がアクセスを拒否しました。API権限と公開再配布プランを確認してください。',
      rate: 'データ提供元のリクエスト上限に達しました。時間をおいて再試行してください。',
      unavailable: 'データソースは一時的に利用できません。後でもう一度お試しください。',
      empty: '選択した期間にこのゲームのデータはありませんでした。',
      error: 'データを読み込めませんでした。',
      round: 'ラウンド',
      noAmount: '—',
      noWinners: '—'
    }
  };

  var copy = messages[lang] || messages.en;

  function makeCell(value, className) {
    var cell = document.createElement('td');
    if (className) cell.className = className;
    cell.textContent = value;
    return cell;
  }

  function clearRows() {
    while (rowsNode.firstChild) rowsNode.removeChild(rowsNode.firstChild);
  }

  function showMessage(message) {
    clearRows();
    var tr = document.createElement('tr');
    var td = makeCell(message, 'big-win-empty-cell');
    td.colSpan = 5;
    tr.appendChild(td);
    rowsNode.appendChild(tr);
  }

  function formatTime(value) {
    if (!value) return '—';
    var date = new Date(value);
    if (isNaN(date.getTime())) return '—';
    try {
      return new Intl.DateTimeFormat(lang, {
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(date);
    } catch (error) {
      return date.toISOString();
    }
  }

  function formatNumber(value) {
    if (value === null || value === undefined || value === '') return copy.noAmount;
    var number = Number(value);
    if (!Number.isFinite(number)) return String(value);
    try {
      return new Intl.NumberFormat(lang, { maximumFractionDigits: 2 }).format(number);
    } catch (error) {
      return String(value);
    }
  }

  function renderRecords(records, game) {
    clearRows();
    if (!Array.isArray(records) || records.length === 0) {
      showMessage(copy.empty);
      return;
    }

    records.forEach(function (record) {
      var tr = document.createElement('tr');
      var name = (game && game.provider ? game.provider + ' · ' : '') +
        (game && game.name ? game.name : '') +
        (record.round_id ? ' · ' + copy.round + ' ' + String(record.round_id).slice(0, 10) : '');

      var multiplier = record.multiplier !== null && record.multiplier !== undefined
        ? String(record.multiplier).replace(/x$/i, '') + '×'
        : '—';
      var amount = formatNumber(record.total_amount);
      var winners = record.total_winners === null || record.total_winners === undefined
        ? copy.noWinners
        : formatNumber(record.total_winners);

      tr.appendChild(makeCell(name, 'big-win-game-cell'));
      tr.appendChild(makeCell(multiplier, 'big-win-multiplier'));
      tr.appendChild(makeCell(amount, 'big-win-amount'));
      tr.appendChild(makeCell(winners, 'big-win-winners'));
      tr.appendChild(makeCell(formatTime(record.finalized_at), 'big-win-time'));
      rowsNode.appendChild(tr);
    });
  }

  function statusMessage(data) {
    if (!data || !data.status) return copy.error;
    if (data.status === 'not_configured') return copy.notConfigured;
    if (data.status === 'upstream_access') return copy.access;
    if (data.status === 'rate_limited') return copy.rate;
    if (data.status === 'upstream_unavailable' || data.status === 'upstream_error') return copy.unavailable;
    if (data.status === 'ok') return copy.ready;
    return copy.error;
  }

  function refresh() {
    if (busy || !gameSelect || !rowsNode) return;
    busy = true;
    if (refreshButton) refreshButton.disabled = true;
    if (statusNode) statusNode.textContent = copy.loading;

    fetch('/api/big-wins?game=' + encodeURIComponent(gameSelect.value), {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      credentials: 'same-origin'
    }).then(function (response) {
      return response.json().then(function (data) {
        return { ok: response.ok, data: data };
      });
    }).then(function (result) {
      var data = result.data || {};
      if (statusNode) statusNode.textContent = statusMessage(data);
      if (data.status === 'ok') {
        renderRecords(data.records, data.game);
      } else {
        showMessage(statusMessage(data));
      }
    }).catch(function () {
      if (statusNode) statusNode.textContent = copy.error;
      showMessage(copy.unavailable);
    }).finally(function () {
      busy = false;
      if (refreshButton) refreshButton.disabled = false;
    });
  }

  if (gameSelect) gameSelect.addEventListener('change', refresh);
  if (refreshButton) refreshButton.addEventListener('click', refresh);

  refresh();
  window.setInterval(function () {
    if (!document.hidden) refresh();
  }, 60000);
})();
