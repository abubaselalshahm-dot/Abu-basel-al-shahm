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
  var html = '';
  html += '<div class="header">';
  html += '  <div class="header-top"><div class="brand">دفتر الشهم'+syncBadge()+'</div><div style="display:flex;gap:8px;align-items:center;">'+hamburgerBtn()+'</div></div>';
  html += renderTabs();
  html += '</div>';
  html += '<div class="list" style="padding-top:16px;">';
  var subCats = subAccountCategories();
  if(subCats.length === 0){
    html += '<div class="empty">ما في حسابات فرعية بعد.<br>ضيف تصنيف وحدد إنو "حساب فرعي" من ⚙ → تعديل التصنيفات.</div>';
  }
  subCats.forEach(function(cat){
    var net = cat.key;
    var totals = accountTotals(net);
    var netClass = totals.net > 0 ? 'owed' : (totals.net < 0 ? 'clear' : '');
    html += '<div class="account-card" data-open-account="'+net+'">';
    html += '  <div class="account-card-top"><div class="account-name">'+escapeHtml(cat.label)+'</div><div class="account-total '+netClass+'">'+formatMoney(totals.net)+'</div></div>';
    html += '  <div class="account-breakdown"><span>منصرف: <b>'+fmt(totals.out)+'</b></span><span>وارد: <b>'+fmt(totals.inn)+'</b></span></div>';
    html += '</div>';
  });
  html += '</div>';
  return html;
}

function renderAccountDetail(){
  var net = state.activeAccount;
  var cat = getCategory(net);
  var totals = accountTotals(net);
  var netClass = totals.net > 0 ? 'owed' : (totals.net < 0 ? 'clear' : '');
  var feed = accountFeed(net);

  var html = '';
  html += '<div class="detail-header">';
  html += '  <div class="back-row"><button class="back-btn" id="backToAccounts">→ '+escapeHtml(state.subAccountsLabel)+'</button></div>';
  html += '  <div class="detail-name">'+escapeHtml(cat.label)+'</div>';
  html += '  <div class="stat-label">صافي الحركة</div>';
  html += '  <div class="stat-value '+netClass+'" style="font-size:26px;">'+formatMoney(totals.net)+' '+currencyToggleBtn()+'</div>';
  html += '  <div class="account-breakdown" style="margin-top:10px;"><span>منصرف: <b>'+fmt(totals.out)+'</b></span><span>وارد: <b>'+fmt(totals.inn)+'</b></span></div>';
  html += '</div>';

  html += '<div class="tx-form">';
  html += '  <div class="tx-form-title" style="display:flex;justify-content:space-between;align-items:center;"><span>إضافة حركة يدوية</span>'+(state.entryFormOpen?'<button class="link-btn" id="closeEntryForm" style="font-size:17px;">✕</button>':'')+'</div>';
  html += '  <div class="toggle-row">';
  html += '    <div class="toggle-opt '+(state.entryFormOpen && state.entryType==='out'?'active-out':'')+'" data-entry-type="out">منصرف</div>';
  html += '    <div class="toggle-opt '+(state.entryFormOpen && state.entryType==='in'?'active-in':'')+'" data-entry-type="in">وارد</div>';
  html += '  </div>';
  if(state.entryFormOpen){
    html += '  <div class="field"><label>الوصف</label><input id="entryDesc" placeholder="وصف العملية"></div>';
    html += '  <div class="field"><label>المبلغ ('+escapeHtml(state.currencyNames.from)+')</label><input id="entryAmount" type="text" inputmode="numeric" data-money placeholder="0"></div>';
    html += '  <button class="btn btn-accent" id="addEntryBtn">حفظ الحركة</button>';
  }
  html += '</div>';

  html += '<div class="tx-list">';
  if(feed.length===0){
    html += '<div class="empty">ما في حركات مسجلة بهاد الحساب بعد.</div>';
  } else {
    html += '<div class="section-label">كل الحركات</div>';
    feed.forEach(function(item){
      var dateStr = formatDateTime(item.createdAt);
      var attr = item.source==='customer' ? 'data-goto-customer="'+item.customerId+'"' : 'data-edit-entry="'+item.id+'"';
      var opNum = item.source==='customer' ? txNumber(item.id) : entryNumber(item.id);
      var titleText = item.source==='customer' ? escapeHtml(customerName(item.customerId))+(item.desc?' · '+escapeHtml(item.desc):'') : (item.desc ? escapeHtml(item.desc) : (item.type==='out'?'منصرف':'وارد'));
      html += '<div class="tx-item" '+attr+'>';
      html += '  <div class="tx-left"><div class="tx-desc">#'+opNum+' — '+titleText+'</div>';
      html += '  <div class="tx-meta"><span>'+(item.type==='out'?'منصرف':'وارد')+'</span>';
      if(item.source==='manual') html += '<span class="chip chip-manual" style="padding:2px 6px;">قيد يدوي</span>';
      html += '<span>· '+dateStr+'</span></div></div>';
      html += '  <div class="tx-right"><div class="tx-amount '+item.type+'">'+(item.type==='out'?'+':'−')+fmt(item.amount)+'</div></div>';
      html += '</div>';
    });
  }
  html += '</div>';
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
