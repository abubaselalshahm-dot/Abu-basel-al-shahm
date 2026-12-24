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
// أيقونات خطية بسيطة، بتاخد لون النص يلي جنبها
var ICONS = {
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6"/><path d="M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.300c2.200.8 3.500 2.700 3.500 5.700"/>',
  wallet:'<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10v3"/><path d="M20 11.500h-4a2 2 0 0 0 0 4h4"/>',
  calendar:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  chart:'<path d="M4 20h16M7 16v-4M12 16V6M17 16V9"/>',
  settings:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  file:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4"/>',
  chat:'<path d="M4 20l1.300-3.900A8 8 0 1 1 8.500 19z"/><path d="M9 11h6M9 14h3"/>',
  bell:'<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10 21h4"/>',
  check:'<circle cx="12" cy="12" r="9"/><path d="M8.500 12.500l2.500 2.500 4.500-5.500"/>',
  dots:'<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="3"/>',
  calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8.500 12h.01M12 12h.01M15.500 12h.01M8.500 16h.01M12 16h.01M15.500 16h.01"/>',
  up:'<path d="M12 19V5M6 11l6-6 6 6"/>', down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
  tag:'<path d="M4 4h7l9 9-7 7-9-9zM8 8h.01"/>', percent:'<path d="M6 18L18 6"/><circle cx="7.500" cy="7.500" r="2"/><circle cx="16.500" cy="16.500" r="2"/>',
  download:'<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>', upload:'<path d="M12 16V5M7 9l5-5 5 5M4 20h16"/>',
  theme:'<circle cx="12" cy="12" r="8"/><path d="M12 4v16a8 8 0 0 0 0-16z" fill="currentColor"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',
  lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  logout:'<path d="M14 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-2M9 12h12M18 9l3 3-3 3"/>',
  store:'<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-5h4v5"/>'
};
function icon(name, size){
  return '<svg class="ico" width="'+(size||20)+'" height="'+(size||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICONS[name]+'</svg>';
}
function avatar(name, cls){
  return '<div class="avatar '+(cls||'')+'">'+escapeHtml(Array.from(String(name||'؟').trim())[0] || '؟')+'</div>';
}
// كم يوم مرق (حسب التقويم، مو 24 ساعة)
function daysAgo(ts){
  return Math.round((new Date().setHours(0,0,0,0) - new Date(ts).setHours(0,0,0,0)) / 86400000);
}
function dayLabel(ts){
  var n = daysAgo(ts), d = new Date(ts);
  if(n === 0) return 'اليوم';
  if(n === 1) return 'مبارح';
  return d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear();
}
function lastMoveLabel(ts){
  if(!ts) return 'ما في حركات';
  var n = daysAgo(ts);
  if(n <= 1) return 'آخر حركة: '+dayLabel(ts);
  return 'آخر حركة: من '+(n === 2 ? 'يومين' : n+(n <= 10 ? ' أيام' : ' يوم'));
}
function timeLabel(ts){ return formatDateTime(ts).split(' ')[1]; }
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
