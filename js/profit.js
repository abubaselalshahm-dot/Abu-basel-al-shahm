// نسب الأرباح وتقرير الأرباح

function ensureProfitRates(){
  subAccountCategories().forEach(function(k){
    if(typeof state.profitRates[k.key] !== 'number') state.profitRates[k.key] = 0;
  });
}

function renderProfitRatesSheet(){
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-title">نسبة الكلفة لكل شبكة</div>';
  html += '    <div class="sheet-text">حط نسبة الفرق بين كلفتك الحقيقية والمبلغ الأساسي. لو كلفتك أغلى من المبلغ (متل MTN)، حط رقم موجب (مثلاً 4.5). لو كلفتك أرخص من المبلغ (متل يلا جو)، حط رقم سالب (مثلاً -1.6). التطبيق بيستخدمها بس بتقرير "الأرباح" لحساب ربحك الحقيقي = الزيادة يلي كتبتها بالحركة ناقص (المبلغ الأساسي × النسبة)، وما بيغيّر شي بخانة الزيادة يلي بتكتبها يدوي.</div>';
  subAccountCategories().forEach(function(cat){
    html += '<div class="field"><label>'+escapeHtml(cat.label)+' — نسبة الكلفة % (فيها تكون سالبة)</label><input class="profit-rate-input" data-profit-rate-net="'+cat.key+'" type="number" step="0.1" inputmode="decimal" value="'+(state.profitRates[cat.key]||0)+'"></div>';
  });
  html += '    <div class="sheet-actions"><button class="btn btn-ghost" id="cancelProfitRates">إلغاء</button><button class="btn btn-accent" id="saveProfitRates">حفظ النسب</button></div>';
  html += '  </div>';
  html += '</div>';
  return html;
}

function computeProfitReport(){
  var now = Date.now();
  var cutoff = null;
  if(state.profitPeriod === 'today') cutoff = new Date().setHours(0,0,0,0); // من منتصف الليل
  else if(state.profitPeriod === 'week') cutoff = now - 7*24*60*60*1000;
  else if(state.profitPeriod === 'month') cutoff = now - 30*24*60*60*1000;
  var byNetwork = {};
  var total = 0;
  state.transactions.forEach(function(t){
    if(t.type !== 'out') return;
    if(cutoff !== null && t.createdAt < cutoff) return;
    var net = t.network || 'none';
    var costRate = Number(state.profitRates[net] || 0);
    var profit = Number(t.markup||0) - Number(t.baseAmount||0) * (costRate/100);
    if(profit === 0) return;
    total += profit;
    byNetwork[net] = (byNetwork[net]||0) + profit;
  });
  return {total:total, byNetwork:byNetwork};
}

function renderProfitReport(){
  var report = computeProfitReport();
  var html = '';
  html += '<div class="header">';
  html += '  <div class="header-top"><div class="brand">الأرباح</div>'+hamburgerBtn()+'</div>';
  html += '  <div class="tabs" style="margin-top:14px;">';
  [['all','الكل'],['today','اليوم'],['week','أسبوع'],['month','شهر']].forEach(function(p){
    html += '<div class="tab '+(state.profitPeriod===p[0]?'active':'')+'" data-profit-period="'+p[0]+'">'+p[1]+'</div>';
  });
  html += '  </div>';
  html += '</div>';
  html += '<div class="list" style="padding-top:16px;">';
  html += '<div class="account-card" style="cursor:default;"><div class="account-card-top"><div class="account-name">إجمالي الأرباح</div><div class="account-total" style="color:'+(report.total<0?'var(--debt)':'var(--credit)')+';">'+fmt(report.total)+' '+escapeHtml(activeCurrencyLabel())+'</div></div></div>';
  subAccountCategories().forEach(function(cat){
    var amt = report.byNetwork[cat.key] || 0;
    html += '<div class="account-card" style="cursor:default;"><div class="account-card-top"><div class="account-name">'+escapeHtml(cat.label)+'</div><div class="account-total" style="font-size:15px;color:'+(amt<0?'var(--debt)':'var(--ink)')+';">'+fmt(amt)+' '+escapeHtml(activeCurrencyLabel())+'</div></div></div>';
  });
  html += '</div>';
  return html;
}
