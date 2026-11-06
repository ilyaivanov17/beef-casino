(function () {
  'use strict';
  var root=document.querySelector('[data-big-win-tracker]');
  if(!root)return;
  var gameSelect=root.querySelector('[data-big-win-game]');
  var refreshButton=root.querySelector('[data-big-win-refresh]');
  var statusNode=root.querySelector('[data-big-win-status]');
  var rowsNode=root.querySelector('[data-big-win-rows]');
  var sourceUriNode=root.querySelector('[data-big-win-source-uri]');
  var lang=(root.getAttribute('data-lang')||'en').slice(0,2);
  var busy=false;
  var messages={
    de:{loading:'Kostenlose Daten werden geladen …',ready:'Daten von CasinoDrop aktualisiert. Automatische Aktualisierung etwa jede Minute.',unavailable:'Die kostenlose Datenquelle ist momentan nicht erreichbar. Bitte später erneut versuchen.',invalid:'Die Datenquelle hat ein unerwartetes Format.',empty:'Für dieses Spiel wurden in den letzten 24 Stunden keine Einzelgewinne gemeldet.',error:'Die Daten konnten nicht geladen werden.',noValue:'—'},
    en:{loading:'Loading free data …',ready:'CasinoDrop data updated. Automatic refresh runs about once a minute.',unavailable:'The free data source is temporarily unavailable. Please try again later.',invalid:'The data source returned an unexpected format.',empty:'No individual wins were reported for this game in the past 24 hours.',error:'The data could not be loaded.',noValue:'—'},
    pl:{loading:'Ładowanie bezpłatnych danych …',ready:'Dane CasinoDrop zaktualizowane. Automatyczne odświeżanie odbywa się mniej więcej co minutę.',unavailable:'Bezpłatne źródło danych jest chwilowo niedostępne. Spróbuj ponownie później.',invalid:'Źródło danych zwróciło nieoczekiwany format.',empty:'W ciągu ostatnich 24 godzin nie zgłoszono pojedynczych wygranych w tej grze.',error:'Nie udało się pobrać danych.',noValue:'—'},
    es:{loading:'Cargando datos gratuitos …',ready:'Datos de CasinoDrop actualizados. La actualización automática se realiza aproximadamente cada minuto.',unavailable:'La fuente de datos gratuita no está disponible temporalmente. Inténtalo más tarde.',invalid:'La fuente de datos devolvió un formato inesperado.',empty:'No se registraron premios individuales para este juego en las últimas 24 horas.',error:'No se pudieron cargar los datos.',noValue:'—'},
    pt:{loading:'A carregar dados gratuitos …',ready:'Dados da CasinoDrop atualizados. A atualização automática ocorre aproximadamente a cada minuto.',unavailable:'A fonte de dados gratuita está temporariamente indisponível. Tente novamente mais tarde.',invalid:'A fonte de dados devolveu um formato inesperado.',empty:'Não foram registados prémios individuais para este jogo nas últimas 24 horas.',error:'Não foi possível carregar os dados.',noValue:'—'},
    ja:{loading:'無料データを読み込んでいます…',ready:'CasinoDropのデータを更新しました。約1分ごとに自動更新します。',unavailable:'無料データソースは一時的に利用できません。後でもう一度お試しください。',invalid:'データソースが予期しない形式を返しました。',empty:'過去24時間にこのゲームの単発配当は報告されていません。',error:'データを読み込めませんでした。',noValue:'—'}
  };
  var copy=messages[lang]||messages.en;
  function cell(value,cls){var td=document.createElement('td');if(cls)td.className=cls;td.textContent=value;return td;}
  function showMessage(message){while(rowsNode.firstChild)rowsNode.removeChild(rowsNode.firstChild);var tr=document.createElement('tr');var td=cell(message,'big-win-empty-cell');td.colSpan=5;tr.appendChild(td);rowsNode.appendChild(tr);}
  function formatTime(value){if(!value)return copy.noValue;var d=new Date(value);if(isNaN(d.getTime()))return copy.noValue;try{return new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeStyle:'short'}).format(d);}catch(e){return d.toISOString();}}
  function formatEUR(value){var n=Number(value);if(!Number.isFinite(n))return copy.noValue;try{return new Intl.NumberFormat(lang,{style:'currency',currency:'EUR',maximumFractionDigits:2}).format(n);}catch(e){return n.toFixed(2)+' EUR';}}
  function formatMultiplier(value){if(value===null||value===undefined||value==='')return copy.noValue;var n=Number(value);if(Number.isFinite(n)){try{return new Intl.NumberFormat(lang,{maximumFractionDigits:2}).format(n)+'×';}catch(e){return String(n)+'×';}}return String(value);}
  function render(records,game){
    while(rowsNode.firstChild)rowsNode.removeChild(rowsNode.firstChild);
    if(!Array.isArray(records)||!records.length){showMessage(copy.empty);return;}
    records.forEach(function(record){
      var tr=document.createElement('tr');
      var label=(game&&game.name?game.name:'')+(record.segment?' · '+String(record.segment):'');
      tr.appendChild(cell(label||copy.noValue,'big-win-game-cell'));
      tr.appendChild(cell(formatMultiplier(record.multiplier),'big-win-multiplier'));
      tr.appendChild(cell(formatEUR(record.total_amount),'big-win-amount'));
      var winners=record.total_winners===null||record.total_winners===undefined?copy.noValue:new Intl.NumberFormat(lang).format(Number(record.total_winners));
      tr.appendChild(cell(winners,'big-win-winners'));
      tr.appendChild(cell(formatTime(record.finalized_at),'big-win-time'));
      rowsNode.appendChild(tr);
    });
  }
  function refresh(){
    if(busy||!gameSelect||!rowsNode)return;
    busy=true;if(refreshButton)refreshButton.disabled=true;if(statusNode)statusNode.textContent=copy.loading;
    fetch('/api/big-wins?game='+encodeURIComponent(gameSelect.value),{method:'GET',headers:{Accept:'application/json'},credentials:'same-origin'})
      .then(function(response){return response.json().then(function(data){if(!response.ok)throw new Error(data&&data.status?data.status:'request_failed');return data;});})
      .then(function(data){if(data.status!=='ok'){if(statusNode)statusNode.textContent=copy.invalid;showMessage(copy.invalid);return;}if(sourceUriNode&&data.feed_url)sourceUriNode.textContent=data.feed_url;if(statusNode)statusNode.textContent=copy.ready;render(data.records,data.game);})
      .catch(function(error){var msg=error&&error.message==='invalid_feed'?copy.invalid:copy.unavailable;if(statusNode)statusNode.textContent=msg;showMessage(msg);})
      .finally(function(){busy=false;if(refreshButton)refreshButton.disabled=false;});
  }
  if(gameSelect)gameSelect.addEventListener('change',refresh);
  if(refreshButton)refreshButton.addEventListener('click',refresh);
  refresh();
  window.setInterval(function(){if(!document.hidden)refresh();},60000);
})();