// الزباين وحركاتهم وأرصدتهم

function txTotal(t){ return Number(t.baseAmount||0) + Number(t.markup||0); }
function customerBalance(customerId){
  var out = 0, inn = 0;
  state.transactions.forEach(function(t){
    if(t.customerId !== customerId) return;
    var total = txTotal(t);
    if(t.type === 'out') out += total; else inn += total;
  });
  return out - inn;
}
function totalOwed(){
  var total = 0;
  state.customers.forEach(function(c){ total += customerBalance(c.id); });
  return total;
}
function customerTx(customerId){
  return state.transactions.filter(function(t){ return t.customerId === customerId; })
    .sort(function(a,b){ return a.createdAt - b.createdAt; });
}
function txNumber(id){
  var idx = state.transactions.findIndex(function(x){ return x.id === id; });
  return idx === -1 ? '' : (idx + 1);
}
function customerNumber(id){
  var idx = state.customers.findIndex(function(x){ return x.id === id; });
  return idx === -1 ? '' : (idx + 1);
}
function customerName(id){
  var c = state.customers.find(function(x){ return x.id===id; });
  return c ? c.name : 'زبون محذوف';
}
function normalizeCodeEntry(item){
  if(item && typeof item === 'object') return {label: item.label||'', code: item.code||''};
  return {label:'', code: item||''};
}
function getCodes(c, type){
  var arr = (type==='mtn' ? c.mtnCodes : c.syriatelCodes) || [];
  var legacy = type==='mtn' ? c.mtnCode : c.syriatelCode;
  var result = arr.map(normalizeCodeEntry);
  if(legacy && !result.some(function(x){ return x.code === legacy; })) result.unshift({label:'', code:legacy});
  return result.filter(function(x){ return x.code; });
}
function codeChipHtml(c, type){
  var codes = getCodes(c, type);
  if(codes.length === 0) return '';
  var baseLabel = type==='mtn' ? 'MTN' : 'سيريتل';
  var cls = type==='mtn' ? 'chip-mtn' : 'chip-syr';
  var key = c.id+'-'+type;
  var revealed = !!state.revealedChips[key];
  var text = revealed
    ? codes.map(function(x){ return x.label ? (x.label+': '+x.code) : x.code; }).join('، ')
    : (baseLabel + (codes.length>1 ? ' ('+codes.length+')' : ''));
  return '<button type="button" class="code-chip '+cls+'" data-reveal-chip="'+key+'">'+escapeHtml(text)+'</button>';
}

function renderCustomersList(){
  var q = state.search.trim().toLowerCase();
  var base = state.customers.filter(function(c){
    if(!q) return true;
    return c.name.toLowerCase().includes(q) || getCodes(c,'mtn').some(function(x){return x.code.includes(q) || x.label.toLowerCase().includes(q);}) || getCodes(c,'syr').some(function(x){return x.code.includes(q) || x.label.toLowerCase().includes(q);});
  });
  var thresh = num(state.filterAmount) || 0;
  var list = base.filter(function(c){
    var bal = customerBalance(c.id);
    if(state.listFilter === 'debt') return bal > 0;
    if(state.listFilter === 'settled') return bal <= 0;
    if(state.listFilter === 'above') return Math.abs(bal) >= thresh;
    return true;
  }).sort(function(a,b){ return state.customers.indexOf(b) - state.customers.indexOf(a); });

  var today = new Date(); today.setHours(0,0,0,0);
  var dueToday = state.customers.filter(function(c){
    var dateDue = false, amountDue = false;
    if(c.followUpDate){
      var d = new Date(c.followUpDate); d.setHours(0,0,0,0);
      dateDue = d.getTime() <= today.getTime();
    }
    if(c.followUpAmount){
      amountDue = customerBalance(c.id) >= Number(c.followUpAmount);
    }
    return dateDue || amountDue;
  });

  var html = '';
  html += '<div class="header">';
  html += '  <div class="header-top"><div class="brand">'+(state.storeName?escapeHtml(state.storeName):'CashBook')+syncBadge()+'</div><div style="display:flex;gap:8px;align-items:center;'+currencyToggleBtn()+'<div class="icon-btn" id="openCalc" title="'+t('calc')+'">🧮</div>'+hamburgerBtn()+'</div></div>';
  html += renderTabs();
  html += '</div>';
  html += activityBannerHtml();
  if(dueToday.length){
    html += '<div style="margin:12px 20px 0;padding:10px 14px;background:rgba(227,132,85,0.12);border:1px solid rgba(227,132,85,0.4);border-radius:10px;font-size:12.5px;color:var(--debt);">';
    html += '<div style="font-weight:700;margin-bottom:6px;">⏰ '+(state.lang==='en'?'Needs follow-up:':'محتاج متابعة:')+'</div>';
    html += '<div style="display:flex;flex-direction:column;gap:4px;">';
    dueToday.forEach(function(c){
      html += '<span data-followup-goto="'+c.id+'" style="cursor:pointer;text-decoration:underline;font-weight:600;">'+escapeHtml(c.name)+'</span>';
    });
    html += '</div></div>';
  }
  html += '<div class="toolbar"><input class="search" id="searchInput" placeholder="'+t('searchPh')+'" value="'+escapeHtml(state.search)+'"></div>';
  html += '<div class="toolbar" style="padding-top:0;gap:8px;flex-wrap:wrap;">';
  [['all',t('all')],['debt',t('debtors')],['settled',t('settled')],['above',t('above')]].forEach(function(f){
    html += '<button class="currency-toggle" data-list-filter="'+f[0]+'" style="'+(state.listFilter===f[0]?'border-color:var(--accent);color:var(--accent-text);':'')+'">'+f[1]+'</button>';
  });
  if(state.listFilter === 'above'){
    html += '<input class="search" id="filterAmountInput" type="text" data-money inputmode="numeric" placeholder="0" value="'+(state.filterAmount?fmtRaw(state.filterAmount):'')+'" style="max-width:120px;">';
  }
  html += '</div>';
  if(state.listFilter === 'debt' || state.listFilter === 'above'){
    var debtSum = 0; list.forEach(function(c){ var b = customerBalance(c.id); if(b > 0) debtSum += b; });
    html += '<div style="margin:0 20px 10px;padding:10px 14px;background:var(--surface);border:1px solid var(--border);border-radius:10px;display:flex;justify-content:space-between;align-items:center;font-size:13px;"><span style="color:var(--ink-dim);">'+(state.lang==='en'?'Total owed':'مجموع المدينين')+'</span><b class="display" style="color:var(--debt);font-size:16px;">'+formatMoney(debtSum)+'</b></div>';
  }

  if(list.length === 0){
    html += '<div class="list"><div class="empty">'+
      (state.customers.length === 0 ? 'ما في زباين لسا.<br>اضغط "إضافة زبون" تحت لتبدأ.' : 'ما في نتائج.')+
      '</div></div>';
  } else {
    html += '<div class="list">';
    list.forEach(function(c){
      var bal = customerBalance(c.id);
      var balClass = bal > 0 ? 'owed' : (bal < 0 ? 'clear' : '');
      var subLabel = bal > 0 ? t('due') : (bal < 0 ? t('creditBal') : t('settled'));
      html += '<div class="customer-card" data-open="'+c.id+'">';
      html += '  <div class="customer-info"><div class="customer-name">#'+customerNumber(c.id)+' — '+escapeHtml(c.name)+'</div><div class="chips">';
      html += codeChipHtml(c, 'mtn');
      html += codeChipHtml(c, 'syr');
      html += '  </div></div>';
      html += '  <div class="customer-balance '+balClass+'">'+formatMoney(bal)+'<span class="sub">'+subLabel+'</span></div>';
      html += '</div>';
    });
    html += '</div>';
  }
  html += '<div class="fab"><button class="btn btn-accent" id="openAddCustomer">'+t('addCustomer')+'</button></div>';
  return html;
}

function renderCustomerDetail(){
  var c = state.customers.find(function(x){ return x.id === state.activeCustomerId; });
  if(!c){ state.screen = 'customers-list'; return renderCustomersList(); }
  var bal = customerBalance(c.id);
  var balClass = bal > 0 ? 'owed' : (bal < 0 ? 'clear' : '');
  var txs = customerTx(c.id);

  var html = '';
  html += '<div class="detail-header">';
  html += '  <div class="back-row"><button class="back-btn" id="backBtn">→ رجوع</button></div>';
  html += '  <div class="detail-name">#'+customerNumber(c.id)+' — '+escapeHtml(c.name)+'</div>';
  html += '  <div class="detail-chips">';
  html += codeChipHtml(c, 'mtn');
  html += codeChipHtml(c, 'syr');
  html += '  </div>';
  html += '  <div class="detail-balance-row">';
  html += '    <div><div class="stat-label">الرصيد الحالي</div><div class="stat-value '+balClass+'" style="font-size:26px;">'+formatMoney(bal)+' '+currencyToggleBtn()+'</div></div>';
  html += '    <div class="detail-links"><button class="icon-btn" id="zeroBalanceBtn" title="تصفير الحساب" style="width:auto;padding:0 10px;height:34px;font-size:12px;font-weight:700;">تصفير</button><button class="icon-btn" id="openCustomerMenu" title="خيارات" style="width:34px;height:34px;font-size:18px;">⋮</button></div>';
  html += '  </div>';
  html += '</div>';

  html += '<div class="tx-form">';
  html += '  <div class="tx-form-title" style="display:flex;justify-content:space-between;align-items:center;"><span>إضافة حركة جديدة</span>'+(state.txFormOpen?'<button class="link-btn" id="closeTxForm" style="font-size:17px;">✕</button>':'')+'</div>';
  html += '  <div class="toggle-row">';
  html += '    <div class="toggle-opt '+(state.txFormOpen && state.txType==='out'?'active-out':'')+'" data-tx-type="out">منصرف</div>';
  html += '    <div class="toggle-opt '+(state.txFormOpen && state.txType==='in'?'active-in':'')+'" data-tx-type="in">وارد</div>';
  html += '  </div>';
  if(state.txFormOpen){
    if(state.txType === 'out'){
      html += '  <div class="field"><label>التصنيف</label>'+categoryGridHtml(state.txNetwork, 'cat-select')+'</div>';
      html += '  <div class="field"><label>الوصف</label><input id="txDesc" placeholder="وصف العملية"></div>';
      html += '  <div class="row2">';
      html += '    <div class="field"><label>المبلغ</label><input id="txBase" type="text" inputmode="numeric" data-money placeholder="0"></div>';
      html += '    <div class="field"><label>الزيادة (اختياري)</label><input id="txMarkup" type="text" inputmode="numeric" data-money placeholder="0"></div>';
      html += '  </div>';
    } else {
      html += '  <div class="field"><label>الوصف</label><input id="txDesc" placeholder="وصف العملية"></div>';
      html += '  <div class="field"><label>المبلغ</label><input id="txBase" type="text" inputmode="numeric" data-money placeholder="0"></div>';
    }
    html += '  <button class="btn btn-accent" id="addTxBtn">حفظ الحركة</button>';
  }
  html += '</div>';

  html += '<div class="tx-list">';
  if(txs.length === 0){
    html += '<div class="empty">ما في حركات مسجلة لهاد الزبون بعد.</div>';
  } else {
    html += '<div class="section-label">سجل الحركات (اضغط على أي حركة للتعديل)</div>';
    var running = 0; var rows = [];
    txs.forEach(function(t){
      var total = txTotal(t);
      running += (t.type === 'out' ? total : -total);
      rows.push({t:t, running:running, total:total});
    });
    rows.reverse().forEach(function(r){
      var t = r.t;
      var d = new Date(t.createdAt);
      var dateStr = formatDateTime(d);
      html += '<div class="tx-item" data-edit-tx="'+t.id+'">';
      html += '  <div class="tx-left"><div class="tx-desc">#'+txNumber(t.id)+' — '+escapeHtml(t.description || (t.type==='out'?'منصرف':'وارد'))+'</div>';
      html += '  <div class="tx-meta"><span>'+(t.type==='out'?'منصرف':'وارد')+'</span>'+(t.network!=='none'?' <span>· </span>'+chip(t.network):'')+
        (t.markup>0?' <span>· شامل زيادة '+fmt(t.markup)+'</span>':'')+' <span>· '+dateStr+'</span></div></div>';
      html += '  <div class="tx-right"><div class="tx-amount '+t.type+'">'+(t.type==='out'?'+':'−')+fmt(r.total)+'</div><div class="tx-running">الرصيد: '+fmt(r.running)+'</div></div>';
      html += '</div>';
    });
  }
  html += '</div>';
  return html;
}

function renderCustomerSheet(){
  var editing = state.modal === 'edit-customer';
  var c = editing ? state.customers.find(function(x){ return x.id===state.editingCustomerId; }) : null;
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-title">'+(editing ? 'تعديل بيانات الزبون' : 'إضافة زبون جديد')+'</div>';
  html += '    <div class="field"><label>اسم الزبون</label><input id="custName" placeholder="اسم الزبون" value="'+escapeHtml(c?c.name:'')+'" autofocus></div>';
  var mtnCodes = c ? getCodes(c,'mtn') : [];
  var syrCodes = c ? getCodes(c,'syr') : [];
  html += '    <div class="row2"><div class="field"><label>اسم خط MTN 1 (اختياري)</label><input id="custMtn1Label" placeholder="مثال: حلب" value="'+escapeHtml(mtnCodes[0]?mtnCodes[0].label:'')+'"></div>';
  html += '    <div class="field"><label>كود MTN 1</label><input id="custMtn1Code" placeholder="كود MTN" value="'+escapeHtml(mtnCodes[0]?mtnCodes[0].code:'')+'"></div></div>';
  html += '    <div class="row2"><div class="field"><label>اسم خط MTN 2 (اختياري)</label><input id="custMtn2Label" placeholder="مثال: الشام" value="'+escapeHtml(mtnCodes[1]?mtnCodes[1].label:'')+'"></div>';
  html += '    <div class="field"><label>كود MTN 2</label><input id="custMtn2Code" placeholder="كود MTN" value="'+escapeHtml(mtnCodes[1]?mtnCodes[1].code:'')+'"></div></div>';
  html += '    <div class="row2"><div class="field"><label>اسم خط سيريتل 1 (اختياري)</label><input id="custSyr1Label" placeholder="مثال: حلب" value="'+escapeHtml(syrCodes[0]?syrCodes[0].label:'')+'"></div>';
  html += '    <div class="field"><label>كود سيريتل 1</label><input id="custSyr1Code" placeholder="كود سيريتل" value="'+escapeHtml(syrCodes[0]?syrCodes[0].code:'')+'"></div></div>';
  html += '    <div class="row2"><div class="field"><label>اسم خط سيريتل 2 (اختياري)</label><input id="custSyr2Label" placeholder="مثال: الشام" value="'+escapeHtml(syrCodes[1]?syrCodes[1].label:'')+'"></div>';
  html += '    <div class="field"><label>كود سيريتل 2</label><input id="custSyr2Code" placeholder="كود سيريتل" value="'+escapeHtml(syrCodes[1]?syrCodes[1].code:'')+'"></div></div>';
  html += '    <div class="sheet-actions">';
  html += '      <button class="btn btn-ghost" id="cancelCustSheet">إلغاء</button>';
  html += '      <button class="btn btn-accent" id="saveCustomer">'+(editing?'حفظ التعديلات':'حفظ الزبون')+'</button>';
  html += '    </div>';
  html += '  </div>';
  html += '</div>';
  return html;
}

function renderTxSheet(){
  var t = state.transactions.find(function(x){ return x.id === state.editingTxId; });
  if(!t) return '';
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-title">تعديل الحركة</div>';
  html += '    <div class="toggle-row" style="margin-bottom:14px;">';
  html += '      <div class="toggle-opt '+(state.txType==='out'?'active-out':'')+'" data-edit-tx-type="out">منصرف</div>';
  html += '      <div class="toggle-opt '+(state.txType==='in'?'active-in':'')+'" data-edit-tx-type="in">وارد</div>';
  html += '    </div>';
  if(state.txType === 'out'){
    html += '    <div class="field"><label>التصنيف</label>'+categoryGridHtml(state.txNetwork, 'cat-select-edit')+'</div>';
    html += '    <div class="field"><label>الوصف</label><input id="editTxDesc" placeholder="وصف العملية" value="'+escapeHtml(t.description)+'"></div>';
    html += '    <div class="row2">';
    html += '      <div class="field"><label>المبلغ</label><input id="editTxBase" type="text" inputmode="numeric" data-money value="'+fmtRaw(t.baseAmount||0)+'"></div>';
    html += '      <div class="field"><label>الزيادة (اختياري)</label><input id="editTxMarkup" type="text" inputmode="numeric" data-money value="'+fmtRaw(t.markup||0)+'"></div>';
    html += '    </div>';
  } else {
    html += '    <div class="field"><label>الوصف</label><input id="editTxDesc" placeholder="وصف العملية" value="'+escapeHtml(t.description)+'"></div>';
    html += '    <div class="field"><label>المبلغ</label><input id="editTxBase" type="text" inputmode="numeric" data-money value="'+fmtRaw(t.baseAmount||0)+'"></div>';
  }
  html += '    <div class="sheet-actions">';
  html += '      <button class="btn btn-danger" id="deleteTxBtn">حذف</button>';
  html += '      <button class="btn btn-accent" id="saveTxBtn">حفظ التعديلات</button>';
  html += '    </div>';
  html += '  </div>';
  html += '</div>';
  return html;
}

function renderFollowUpSheet(){
  var c = state.customers.find(function(x){ return x.id === state.editingFollowUpCustomerId; });
  if(!c) return '';
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-title">'+(state.lang==='en'?'Follow-up reminder':'تذكير المتابعة')+' — '+escapeHtml(c.name)+'</div>';
  html += '    <div class="field"><label>'+(state.lang==='en'?'Follow-up date (optional)':'تاريخ المتابعة (اختياري)')+'</label><input type="date" id="followUpDateInput" value="'+(c.followUpDate||'')+'"></div>';
  html += '    <div class="field"><label>'+(state.lang==='en'?'Or notify me once his balance reaches (optional)':'أو نبهني لما رصيده يوصل لهاد المبلغ (اختياري)')+'</label><input type="text" data-money inputmode="numeric" id="followUpAmountInput" placeholder="0" value="'+(c.followUpAmount?fmtRaw(c.followUpAmount):'')+'"></div>';
  html += '    <div class="sheet-text">'+(state.lang==='en'?'You will see a reminder banner on the customers list once either condition is met.':'رح يطلعلك تنبيه فوق قائمة الزباين لما يتحقق أي شرط من الاتنين.')+'</div>';
  html += '    <div class="sheet-actions">';
  if(c.followUpDate || c.followUpAmount) html += '<button class="btn btn-danger" id="clearFollowUp">'+(state.lang==='en'?'Clear both':'إلغاء التذكير')+'</button>';
  html += '<button class="btn btn-accent" id="saveFollowUp">'+t('save')+'</button>';
  html += '    </div>';
  html += '  </div>';
  html += '</div>';
  return html;
}

function renderCustomerMenuSheet(){
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-title">خيارات الزبون</div>';
  html += '    <div class="settings-row">';
  html += '      <button class="btn btn-ghost" id="menuEditCustomer">تعديل بيانات الزبون</button>';
  html += '      <button class="btn btn-ghost" id="menuFollowUp">تاريخ متابعة</button>';
  html += '      <button class="btn btn-ghost" id="menuWhatsappNotify">إشعار واتساب</button>';
  html += '      <button class="btn btn-ghost" id="menuExportStatement">تصدير كشف حساب</button>';
  html += '      <button class="btn btn-danger" id="menuDeleteCustomer">حذف الزبون</button>';
  html += '    </div>';
  html += '    <div class="sheet-actions" style="margin-top:10px;"><button class="btn btn-ghost" id="cancelCustomerMenu">إغلاق</button></div>';
  html += '  </div>';
  html += '</div>';
  return html;
}
