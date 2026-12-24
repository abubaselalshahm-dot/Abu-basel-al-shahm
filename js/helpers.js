// دوال مساعدة: أرقام وتواريخ وعملة

function hexAlpha(hex, alpha){
  hex = (hex||'#93A2A6').replace('#','');
  if(hex.length===3) hex = hex.split('').map(function(c){return c+c;}).join('');
  var r=parseInt(hex.substr(0,2),16), g=parseInt(hex.substr(2,2),16), b=parseInt(hex.substr(4,2),16);
  return 'rgba('+r+','+g+','+b+','+alpha+')';
}

function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function focusAmt(id){ setTimeout(function(){ var el = document.getElementById(id); if(el){ el.focus(); try{ el.scrollIntoView({block:'center', behavior:'smooth'}); }catch(_){} } }, 60); }
function num(v){ return Number(String(v==null?'':v).replace(/[^\d.]/g,''))||0; }
function fmtRaw(n){ n = Math.round(Number(n)||0); return n.toLocaleString('en-US'); }
function fmt(n){
  return fmtRaw(n);
  if(state.currencyView !== 'to') return fmtRaw(n);
  var r = Number(state.currencyRate) || 1, v = (Number(n)||0);
  v = state.currencyOp === 'multiply' ? v * r : v / r;
  return v.toLocaleString('en-US', {maximumFractionDigits:2});
}
function activeCurrencyLabel(){
  return (state.currencyView === 'to' ? state.currencyNames.to : state.currencyNames.from) || '';
}
function formatMoney(n){
  var abs = Math.abs(Number(n)||0);
  return fmt(abs) + ' <span class="unit">'+escapeHtml(activeCurrencyLabel())+'</span>';
}
function performCurrencyConversion(){
  var rate = Number(state.currencyRate) || 1;
  var op = state.currencyOp;
  function convert(n){
    n = Number(n)||0;
    return op === 'multiply' ? n * rate : n / rate;
  }
  state.transactions.forEach(function(t){
    t.baseAmount = convert(t.baseAmount);
    t.markup = convert(t.markup||0);
  });
  state.accountEntries.forEach(function(e){
    e.amount = convert(e.amount);
  });
  state.currencyConverted = true;
  persist();
  render();
}
function currencyToggleBtn(){
  return '';
  /* ملغاة */
  var n = state.currencyView === 'to' ? state.currencyNames.to : state.currencyNames.from;
  return '<button class="currency-toggle" id="toggleCurrency" title="تبديل العملة">'+escapeHtml(n)+' ⇄</button>';
}
document.addEventListener('click', function(e){
  if(!e.target.closest || !e.target.closest('#toggleCurrency')) return;
  state.currencyView = state.currencyView === 'to' ? 'from' : 'to';
  try{ localStorage.setItem('ui-cur-view', state.currencyView); }catch(_){}
  render();
});
function hamburgerBtn(){
  return '<div class="icon-btn" id="openMenu" title="القائمة">☰</div>';
}
function formatDateTime(ts){
  var d = new Date(ts);
  var day = d.getDate();
  var month = d.getMonth()+1;
  var hours = d.getHours();
  var minutes = d.getMinutes();
  var ampm = hours >= 12 ? 'م' : 'ص';
  var h12 = hours % 12; if(h12===0) h12=12;
  var mm = minutes<10 ? ('0'+minutes) : (''+minutes);
  return day+'/'+month+' '+h12+':'+mm+ampm;
}
function chip(network){
  if(network==='none' || !network) return '';
  var cat = getCategory(network);
  return '<span class="chip chip-c" style="background:'+hexAlpha(cat.color,0.15)+';--c:'+cat.color+';">'+escapeHtml(cat.label)+'</span>';
}
function escapeHtml(s){
  return String(s==null?'':s).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
