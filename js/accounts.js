// الحسابات الفرعية

function accountTotals(network){
  var out=0, inn=0;
  state.transactions.forEach(function(t){
    if(t.network === network && t.type === 'out') out += Number(t.baseAmount||0);
  });
  state.accountEntries.forEach(function(e){
    if(e.network !== network) return;
    if(e.type === 'out') out += Number(e.amount||0); else inn += Number(e.amount||0);
  });
  return {out:out, inn:inn, net: out-inn};
}
function accountFeed(network){
  var items = [];
  state.transactions.forEach(function(t){
    if(t.network !== network) return;
    items.push({source:'customer', id:t.id, type:t.type, desc:t.description, amount:Number(t.baseAmount||0),
      baseAmount:t.baseAmount, markup:t.markup, customerId:t.customerId, createdAt:t.createdAt});
  });
  state.accountEntries.forEach(function(e){
    if(e.network !== network) return;
    items.push({source:'manual', id:e.id, type:e.type, desc:e.description, amount:e.amount,
      customerId:null, createdAt:e.createdAt});
  });
  items.sort(function(a,b){ return b.createdAt - a.createdAt; });
  return items;
}
function entryNumber(id){
  var idx = state.accountEntries.findIndex(function(x){ return x.id === id; });
  return idx === -1 ? '' : (idx + 1);
}

function renderAccountsList(){
  var subCats = subAccountCategories(), sum = 0, cards = '';
  subCats.forEach(function(cat){
    var totals = accountTotals(cat.key); sum += totals.net;
    cards += '<div class="account-card" data-open-account="'+cat.key+'">';
    cards += '  <div class="account-name"><span class="dot" style="background:'+cat.color+';"></span>'+escapeHtml(cat.label)+'</div>';
    cards += '  <div class="account-total">'+(totals.net<0?'−':'')+fmt(Math.abs(totals.net))+'</div>';
    cards += '  <div class="account-line"><span>منصرف</span><b>'+fmt(totals.out)+'</b></div><div class="account-line"><span>وارد</span><b>'+fmt(totals.inn)+'</b></div>';
    cards += '</div>';
  });
  var html = '<div class="top-bar"><div class="brand">'+escapeHtml(state.subAccountsLabel)+'</div><div class="top-actions">'+syncBadge()+'</div></div>';
  if(subCats.length === 0) return html + '<div class="list"><div class="empty">ما في حسابات فرعية بعد.<br>ضيف تصنيف وحدد إنو "حساب فرعي" من الإعدادات ← تعديل التصنيفات.</div></div>';
  html += '<div class="summary-card row"><span class="stat-label">صافي كل الحسابات</span><span class="stat-value">'+(sum<0?'−':'')+formatMoney(sum)+'</span></div>';
  return html + '<div class="list account-grid">'+cards+'</div>';
}

function renderAccountDetail(){
  var net = state.activeAccount;
  var cat = getCategory(net);
  var totals = accountTotals(net);
  var netClass = totals.net > 0 ? 'owed' : (totals.net < 0 ? 'clear' : '');
  var feed = accountFeed(net);

  var html = '';
  html += '<div class="detail-top"><button class="back-btn" id="backToAccounts">→ '+escapeHtml(state.subAccountsLabel)+'</button></div>';
  html += '<div class="detail-hero"><div class="detail-name"><span class="dot" style="background:'+cat.color+';"></span>'+escapeHtml(cat.label)+'</div>';
  html += '  <div class="stat-value '+netClass+'">'+formatMoney(totals.net)+'</div><div class="stat-label">صافي الحركة</div>';
  html += '  <div class="account-breakdown"><span>منصرف: <b>'+fmt(totals.out)+'</b></span><span>وارد: <b>'+fmt(totals.inn)+'</b></span></div></div>';

  html += '<div class="tx-list">';
  if(feed.length===0){
    html += '<div class="empty">ما في حركات مسجلة بهاد الحساب بعد.</div>';
  } else {
    var lastDay = '';
    feed.forEach(function(item){
      var day = dayLabel(item.createdAt);
      if(day !== lastDay){ html += '<div class="section-label">'+day+'</div>'; lastDay = day; }
      var attr = item.source==='customer' ? 'data-goto-customer="'+item.customerId+'"' : 'data-edit-entry="'+item.id+'"';
      var opNum = item.source==='customer' ? txNumber(item.id) : entryNumber(item.id);
      var titleText = item.source==='customer' ? escapeHtml(customerName(item.customerId))+(item.desc?' · '+escapeHtml(item.desc):'') : (item.desc ? escapeHtml(item.desc) : (item.type==='out'?'منصرف':'وارد'));
      html += '<div class="tx-item" '+attr+'>'+txArrow(item.type);
      html += '  <div class="tx-left"><div class="tx-desc">'+titleText+'</div>';
      html += '  <div class="tx-meta"><span>#'+opNum+' · '+timeLabel(item.createdAt)+'</span>';
      if(item.source==='manual') html += '<span class="chip chip-manual" style="padding:2px 6px;">قيد يدوي</span>';
      html += '</div></div>';
      html += '  <div class="tx-right"><div class="tx-amount '+item.type+'">'+(item.type==='out'?'+':'−')+fmt(item.amount)+'</div></div>';
      html += '</div>';
    });
  }
  html += '</div>';
  html += moveBar('entry') + (state.entryFormOpen ? renderNewEntrySheet() : '');
  return html;
}
function renderNewEntrySheet(){
  var out = state.entryType === 'out', html = '';
  html += '<div class="overlay"><div class="sheet"><div class="sheet-header-row"><div style="width:28px;"></div><div class="sheet-title">حركة يدوية</div><button class="sheet-close-btn" id="closeEntryForm">✕</button></div>';
  html += '<div class="sheet-form"><div class="toggle-row"><div class="toggle-opt '+(out?'active-out':'')+'" data-entry-type="out">منصرف</div><div class="toggle-opt '+(out?'':'active-in')+'" data-entry-type="in">وارد</div></div>';
  html += '<div class="field"><label>المبلغ ('+escapeHtml(state.currencyNames.from)+')</label><input id="entryAmount" type="text" inputmode="numeric" data-money placeholder="0"></div>';
  html += '<div class="field"><label>الوصف</label><input id="entryDesc" placeholder="وصف العملية"></div>';
  html += '<button class="btn '+(out?'btn-accent':'move-in')+'" id="addEntryBtn">حفظ الحركة</button></div></div></div>';
  return html;
}

function renderEntrySheet(){
  var e = state.accountEntries.find(function(x){ return x.id === state.editingEntryId; });
  if(!e) return '';
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-title">تعديل الحركة اليدوية</div>';
  html += '    <div class="toggle-row" style="margin-bottom:14px;">';
  html += '      <div class="toggle-opt '+(state.entryType==='out'?'active-out':'')+'" data-edit-entry-type="out">منصرف</div>';
  html += '      <div class="toggle-opt '+(state.entryType==='in'?'active-in':'')+'" data-edit-entry-type="in">وارد</div>';
  html += '    </div>';
  html += '    <div class="field"><label>الوصف</label><input id="editEntryDesc" placeholder="وصف العملية" value="'+escapeHtml(e.description)+'"></div>';
  html += '    <div class="field"><label>المبلغ</label><input id="editEntryAmount" type="text" inputmode="numeric" data-money value="'+fmtRaw(e.amount||0)+'"></div>';
  html += '    <div class="sheet-actions">';
  html += '      <button class="btn btn-danger" id="deleteEntryBtn">حذف</button>';
  html += '      <button class="btn btn-accent" id="saveEntryBtn">حفظ التعديلات</button>';
  html += '    </div>';
  html += '  </div>';
  html += '</div>';
  return html;
}
