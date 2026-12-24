// أزرار التطبيق وشو بتعمل

// ---------- events ----------
function bindEvents(){
  document.querySelectorAll('[data-reveal-chip]').forEach(function(el){
    el.addEventListener('click', function(ev){
      ev.stopPropagation();
      var key = el.getAttribute('data-reveal-chip');
      state.revealedChips[key] = !state.revealedChips[key];
      render();
    });
  });

  document.querySelectorAll('[data-tab]').forEach(function(el){
    el.addEventListener('click', function(){
      pushNavSnapshot();
      state.screen = el.getAttribute('data-tab') === 'accounts' ? 'accounts-list' : 'customers-list';
      render();
    });
  });

  var searchInput = document.getElementById('searchInput');
  if(searchInput){
    searchInput.addEventListener('input', function(e){
      var newVal = e.target.value;
      if(state.search === '' && newVal !== ''){
        pushNavSnapshot();
      }
      state.search = newVal;
      var pos = e.target.selectionStart;
      render();
      var again = document.getElementById('searchInput');
      if(again){ again.focus(); again.setSelectionRange(pos,pos); }
    });
  }

  var openAdd = document.getElementById('openAddCustomer');
  if(openAdd) openAdd.addEventListener('click', function(){ pushNavSnapshot(); state.modal='add-customer'; render(); });

  document.querySelectorAll('[data-list-filter]').forEach(function(el){
    el.addEventListener('click', function(){ state.listFilter = el.getAttribute('data-list-filter'); render(); });
  });
  var filterAmountInput = document.getElementById('filterAmountInput');
  if(filterAmountInput){
    filterAmountInput.addEventListener('input', function(e){
      state.filterAmount = String(num(e.target.value)||'');
      var pos = fmtRaw(state.filterAmount).length;
      render();
      var again = document.getElementById('filterAmountInput');
      if(again){ again.focus(); again.setSelectionRange(pos,pos); }
    });
  }
  var openSettings = document.getElementById('openSettings');
  if(openSettings) openSettings.addEventListener('click', function(){ pushNavSnapshot(); state.modal='settings'; render(); });

  document.querySelectorAll('[data-profit-period]').forEach(function(el){
    el.addEventListener('click', function(){
      state.profitPeriod = el.getAttribute('data-profit-period');
      render();
    });
  });

  var openProfitRates = document.getElementById('openProfitRates');
  if(openProfitRates) openProfitRates.addEventListener('click', function(){ state.modal='profit-rates'; render(); });
  var cancelProfitRates = document.getElementById('cancelProfitRates');
  if(cancelProfitRates) cancelProfitRates.addEventListener('click', function(){ state.modal=null; render(); });
  var saveProfitRates = document.getElementById('saveProfitRates');
  if(saveProfitRates) saveProfitRates.addEventListener('click', function(){
    document.querySelectorAll('[data-profit-rate-net]').forEach(function(el){
      var net = el.getAttribute('data-profit-rate-net');
      state.profitRates[net] = Number(el.value) || 0;
    });
    state.modal = null;
    persist();
    render();
  });

  var openCurrencySettings = document.getElementById('openCurrencySettings');
  if(openCurrencySettings) openCurrencySettings.addEventListener('click', function(){ state.modal='currency-settings'; render(); });
  var cancelCurrencySettings = document.getElementById('cancelCurrencySettings');
  if(cancelCurrencySettings) cancelCurrencySettings.addEventListener('click', function(){ state.modal=null; render(); });
  document.querySelectorAll('[data-currency-op]').forEach(function(el){
    el.addEventListener('click', function(){
      state.currencyOp = el.getAttribute('data-currency-op');
      document.querySelectorAll('[data-currency-op]').forEach(function(btn){
        var isDivide = btn.getAttribute('data-currency-op') === 'divide';
        btn.classList.toggle('active-in', isDivide && state.currencyOp==='divide');
        btn.classList.toggle('active-out', !isDivide && state.currencyOp==='multiply');
      });
    });
  });
  var saveCurrencySettings = document.getElementById('saveCurrencySettings');
  if(saveCurrencySettings) saveCurrencySettings.addEventListener('click', function(){
    var fromEl = document.getElementById('currencyFromInput');
    var toEl = document.getElementById('currencyToInput');
    var rateEl = document.getElementById('currencyRateInput');
    state.currencyNames.from = fromEl.value.trim() || state.currencyNames.from;
    state.currencyNames.to = toEl.value.trim() || state.currencyNames.to;
    state.currencyRate = Number(rateEl.value) || state.currencyRate;
    state.modal = null;
    persist();
    render();
  });

  var renameFeatureBtnHandler = function(el){
    el.addEventListener('click', function(){
      state.renameFeatureKey = el.getAttribute('data-rename-feature');
      state.modal = 'rename-feature';
      render();
    });
  };
  document.querySelectorAll('[data-rename-feature]').forEach(renameFeatureBtnHandler);
  var cancelRenameFeature = document.getElementById('cancelRenameFeature');
  if(cancelRenameFeature) cancelRenameFeature.addEventListener('click', function(){ state.modal='settings'; state.renameFeatureKey=null; render(); });
  var saveRenameFeature = document.getElementById('saveRenameFeature');
  if(saveRenameFeature) saveRenameFeature.addEventListener('click', function(){
    var val = document.getElementById('renameFeatureInput').value.trim();
    if(!val) return;
    if(state.renameFeatureKey === 'subAccounts') state.subAccountsLabel = val;
    else if(state.renameFeatureKey === 'days') state.daysLabel = val;
    state.modal = 'settings';
    state.renameFeatureKey = null;
    persist();
    render();
  });
  document.querySelectorAll('[data-feature-toggle]').forEach(function(el){
    el.addEventListener('click', function(){
      var key = el.getAttribute('data-feature-toggle');
      if(key === 'subAccounts'){
        state.subAccountsEnabled = !state.subAccountsEnabled;
        if(!state.subAccountsEnabled && (state.screen==='accounts-list'||state.screen==='account-detail')) state.screen = 'customers-list';
      } else if(key === 'days'){
        state.daysEnabled = !state.daysEnabled;
        if(!state.daysEnabled && (state.screen==='days-list'||state.screen==='day-detail')) state.screen = 'customers-list';
      }
      persist();
      render();
    });
  });

  var openAppInfo = document.getElementById('openAppInfo');
  if(openAppInfo) openAppInfo.addEventListener('click', function(){ state.modal='app-info'; render(); });
  var closeAppInfo = document.getElementById('closeAppInfo');
  if(closeAppInfo) closeAppInfo.addEventListener('click', function(){ state.modal='settings'; render(); });

  var openCategories = document.getElementById('openCategories');
  if(openCategories) openCategories.addEventListener('click', function(){ state.modal='edit-categories'; render(); });
  var closeCategoriesSheet = document.getElementById('closeCategoriesSheet');
  if(closeCategoriesSheet) closeCategoriesSheet.addEventListener('click', function(){ state.modal=null; render(); });
  var addNewCategory = document.getElementById('addNewCategory');
  if(addNewCategory) addNewCategory.addEventListener('click', function(){
    state.editingCategoryKey = 'new'; state.categoryFormIsSub = true; state.modal = 'edit-category'; render();
  });
  document.querySelectorAll('[data-edit-category]').forEach(function(el){
    el.addEventListener('click', function(){
      var key = el.getAttribute('data-edit-category');
      var cat = state.categories.find(function(c){ return c.key === key; });
      state.editingCategoryKey = key;
      state.categoryFormIsSub = cat ? !!cat.isSubAccount : true;
      state.modal = 'edit-category';
      render();
    });
  });
  document.querySelectorAll('[data-delete-category]').forEach(function(el){
    el.addEventListener('click', function(){
      var key = el.getAttribute('data-delete-category');
      var cat = state.categories.find(function(c){ return c.key === key; });
      if(!cat) return;
      state.confirm = {
        message:'متأكد إنك بدك تحذف تصنيف "'+escapeHtml(cat.label)+'"؟ الحركات القديمة المسجلة فيه رح تضل موجودة زي ما هي وما رح تنمسح، بس التصنيف ما رح يطلع كخيار لحركة جديدة بعدين.',
        type:'delete-category', id:key
      };
      render();
    });
  });
  document.querySelectorAll('[data-cat-is-sub]').forEach(function(el){
    el.addEventListener('click', function(){
      state.categoryFormIsSub = el.getAttribute('data-cat-is-sub') === 'yes';
      // نحدّث شكل الزرين مباشرة بدون إعادة رسم كامل النموذج، حتى ما نمسح الاسم المكتوب
      document.querySelectorAll('[data-cat-is-sub]').forEach(function(btn){
        var isYesBtn = btn.getAttribute('data-cat-is-sub') === 'yes';
        btn.classList.toggle('active-in', isYesBtn && state.categoryFormIsSub);
        btn.classList.toggle('active-out', !isYesBtn && !state.categoryFormIsSub);
      });
    });
  });
  var cancelCategoryForm = document.getElementById('cancelCategoryForm');
  if(cancelCategoryForm) cancelCategoryForm.addEventListener('click', function(){ state.modal='edit-categories'; state.editingCategoryKey=null; render(); });
  var saveCategoryForm = document.getElementById('saveCategoryForm');
  if(saveCategoryForm) saveCategoryForm.addEventListener('click', function(){
    var labelEl = document.getElementById('categoryLabel');
    var label = labelEl.value.trim();
    if(!label){ labelEl.focus(); return; }
    var isSub = !!state.categoryFormIsSub;
    if(state.editingCategoryKey && state.editingCategoryKey !== 'new'){
      var cat = state.categories.find(function(c){ return c.key === state.editingCategoryKey; });
      if(cat){ cat.label = label; cat.isSubAccount = isSub; }
    } else {
      var key = 'cat_' + uid();
      var color = CATEGORY_PALETTE[state.categories.length % CATEGORY_PALETTE.length];
      state.categories.push({ key:key, label:label, isSubAccount:isSub, color:color });
      if(isSub) ensureProfitRates();
    }
    state.modal = 'edit-categories';
    state.editingCategoryKey = null;
    persist(); render();
  });

  var openCalc = document.getElementById('openCalc');
  if(openCalc) openCalc.addEventListener('click', function(){ pushNavSnapshot(); state.modal='calculator'; render(); });
  var closeCalc = document.getElementById('closeCalc');
  if(closeCalc) closeCalc.addEventListener('click', function(){ state.modal=null; render(); });
  document.querySelectorAll('[data-calc]').forEach(function(el){
    el.addEventListener('click', function(){ calcPress(el.getAttribute('data-calc')); render(); });
  });

  var openMenu = document.getElementById('openMenu');
  if(openMenu) openMenu.addEventListener('click', function(){ pushNavSnapshot({drawerOpen:false}); state.drawerOpen = true; render(); });
  var drawerOverlay = document.getElementById('drawerOverlay');
  if(drawerOverlay) drawerOverlay.addEventListener('click', function(e){
    if(e.target === drawerOverlay){ state.drawerOpen = false; render(); }
  });
  var closeMenuSheet = document.getElementById('closeMenuSheet');
  if(closeMenuSheet) closeMenuSheet.addEventListener('click', function(){ state.drawerOpen = false; render(); });
  document.querySelectorAll('[data-drawer-nav]').forEach(function(el){
    el.addEventListener('click', function(){
      var nav = el.getAttribute('data-drawer-nav');
      pushNavSnapshot({drawerOpen:false});
      state.drawerOpen = false;
      if(nav === 'customers') state.screen = 'customers-list';
      else if(nav === 'accounts') state.screen = 'accounts-list';
      else if(nav === 'days') state.screen = 'days-list';
      else if(nav === 'profit') state.screen = 'profit-report';
      else if(nav === 'settings') state.modal = 'settings';
      render();
    });
  });

  document.querySelectorAll('[data-open-day]').forEach(function(el){
    el.addEventListener('click', function(){
      pushNavSnapshot();
      state.activeDay = el.getAttribute('data-open-day');
      state.screen = 'day-detail';
      render();
    });
  });
  var backToDays = document.getElementById('backToDays');
  if(backToDays) backToDays.addEventListener('click', function(){ history.back(); });

  var openAddDayCustomer = document.getElementById('openAddDayCustomer');
  if(openAddDayCustomer) openAddDayCustomer.addEventListener('click', function(){ state.modal='add-day-customer'; state.daySearch=''; render(); });

  var daySearchInput = document.getElementById('daySearchInput');
  if(daySearchInput){
    daySearchInput.addEventListener('input', function(e){
      state.daySearch = e.target.value;
      var pos = e.target.selectionStart;
      render();
      var again = document.getElementById('daySearchInput');
      if(again){ again.focus(); again.setSelectionRange(pos,pos); }
    });
  }
  var cancelDayPick = document.getElementById('cancelDayPick');
  if(cancelDayPick) cancelDayPick.addEventListener('click', function(){ state.dayPickSel = []; state.modal=null; render(); });

  document.querySelectorAll('[data-pick-day-customer]').forEach(function(el){
    el.addEventListener('click', function(){
      var cid = el.getAttribute('data-pick-day-customer');
      var sel = state.dayPickSel || (state.dayPickSel = []);
      var i = sel.indexOf(cid);
      if(i === -1) sel.push(cid); else sel.splice(i,1);
      var sc = document.querySelector('.sheet [style*="overflow-y"]'); var top = sc ? sc.scrollTop : 0;
      render();
      var sc2 = document.querySelector('.sheet [style*="overflow-y"]'); if(sc2) sc2.scrollTop = top;
    });
  });
  var confirmDayPick = document.getElementById('confirmDayPick');
  if(confirmDayPick) confirmDayPick.addEventListener('click', function(){
    if(!state.dayAssignments[state.activeDay]) state.dayAssignments[state.activeDay] = [];
    (state.dayPickSel||[]).forEach(function(cid){
      if(state.dayAssignments[state.activeDay].indexOf(cid) === -1) state.dayAssignments[state.activeDay].push(cid);
    });
    var any = (state.dayPickSel||[]).length; state.dayPickSel = [];
    state.modal = null; if(any) persist(); render();
  });

  document.querySelectorAll('[data-day-customer]').forEach(function(el){
    el.addEventListener('click', function(){
      pushNavSnapshot();
      state.activeCustomerId = el.getAttribute('data-day-customer');
      state.screen = 'customer-detail';
      render();
    });
  });
  document.querySelectorAll('[data-day-income]').forEach(function(el){
    el.addEventListener('click', function(ev){
      ev.stopPropagation();
      state.dayIncomeCustomerId = el.getAttribute('data-day-income');
      state.modal = 'day-quick-income';
      render();
    });
  });
  var cancelDayIncome = document.getElementById('cancelDayIncome');
  if(cancelDayIncome) cancelDayIncome.addEventListener('click', function(){ state.modal=null; render(); });
  var saveDayIncome = document.getElementById('saveDayIncome');
  if(saveDayIncome) saveDayIncome.addEventListener('click', function(){
    var amtEl = document.getElementById('dayIncomeAmount');
    var descEl = document.getElementById('dayIncomeDesc');
    var amt = num(amtEl.value);
    if(!amt || amt <= 0){ amtEl.focus(); return; }
    state.transactions.push({
      id: uid(), customerId: state.dayIncomeCustomerId, type:'in', network:'none',
      description: descEl.value.trim(), baseAmount: amt, markup:0, createdAt: Date.now()
    });
    logActivity(state.transactions[state.transactions.length-1]);
    state.modal = null;
    persist(); render();
  });
  document.querySelectorAll('[data-remove-day-customer]').forEach(function(el){
    el.addEventListener('click', function(ev){
      ev.stopPropagation();
      var cid = el.getAttribute('data-remove-day-customer');
      state.dayAssignments[state.activeDay] = (state.dayAssignments[state.activeDay]||[]).filter(function(x){ return x !== cid; });
      persist();
      render();
    });
  });

  document.querySelectorAll('[data-open]').forEach(function(el){
    el.addEventListener('click', function(){
      pushNavSnapshot();
      state.activeCustomerId = el.getAttribute('data-open');
      state.screen = 'customer-detail';
      state.txType = 'out'; state.txNetwork = 'none'; state.txFormOpen = false;
      render();
    });
  });
  document.querySelectorAll('[data-followup-goto]').forEach(function(el){
    el.addEventListener('click', function(){
      pushNavSnapshot();
      state.activeCustomerId = el.getAttribute('data-followup-goto');
      state.screen = 'customer-detail';
      state.txType = 'out'; state.txNetwork = 'none'; state.txFormOpen = false;
      render();
    });
  });

  document.querySelectorAll('[data-open-account]').forEach(function(el){
    el.addEventListener('click', function(){
      pushNavSnapshot();
      state.activeAccount = el.getAttribute('data-open-account');
      state.screen = 'account-detail';
      state.entryType = 'out'; state.entryFormOpen = false;
      render();
    });
  });

  document.querySelectorAll('[data-goto-customer]').forEach(function(el){
    el.addEventListener('click', function(){
      pushNavSnapshot();
      state.activeCustomerId = el.getAttribute('data-goto-customer');
      state.screen = 'customer-detail';
      render();
    });
  });

  var backBtn = document.getElementById('backBtn');
  if(backBtn) backBtn.addEventListener('click', function(){ history.back(); });
  var backToAccounts = document.getElementById('backToAccounts');
  if(backToAccounts) backToAccounts.addEventListener('click', function(){ history.back(); });

  var zeroBalanceBtn = document.getElementById('zeroBalanceBtn');
  if(zeroBalanceBtn) zeroBalanceBtn.addEventListener('click', function(){
    var b = customerBalance(state.activeCustomerId);
    if(!b){ alert('الحساب أصلاً صفر.'); return; }
    state.confirm = {message: 'رح تنسجّل حركة '+(b>0?'وارد':'منصرف')+' بوصف "رصيد" بمبلغ '+fmtRaw(Math.abs(b))+' لتصفير الحساب. متابعة؟', type:'zero-balance', payload:{customerId: state.activeCustomerId}};
    render();
  });
  var openCustomerMenu = document.getElementById('openCustomerMenu');
  if(openCustomerMenu) openCustomerMenu.addEventListener('click', function(){ state.modal='customer-menu'; render(); });
  var cancelCustomerMenu = document.getElementById('cancelCustomerMenu');
  if(cancelCustomerMenu) cancelCustomerMenu.addEventListener('click', function(){ state.modal=null; render(); });
  var menuEditCustomer = document.getElementById('menuEditCustomer');
  if(menuEditCustomer) menuEditCustomer.addEventListener('click', function(){
    state.editingCustomerId = state.activeCustomerId; state.modal='edit-customer'; render();
  });
  var menuFollowUp = document.getElementById('menuFollowUp');
  if(menuFollowUp) menuFollowUp.addEventListener('click', function(){
    state.editingFollowUpCustomerId = state.activeCustomerId; state.modal = 'edit-followup'; render();
  });
  var menuWhatsappNotify = document.getElementById('menuWhatsappNotify');
  if(menuWhatsappNotify) menuWhatsappNotify.addEventListener('click', function(){
    if(!state.notifyWhatsapp){
      alert('لازم تحط رقم واتساب أول من ⚙ الإعدادات → ملف المحل.');
      return;
    }
    var c = state.customers.find(function(x){ return x.id === state.activeCustomerId; });
    if(!c) return;
    var lastIn = customerTx(c.id).filter(function(t){ return t.type === 'in'; }).sort(function(a,b){ return b.createdAt - a.createdAt; })[0];
    var bal = Math.abs(customerBalance(c.id));
    var msg;
    if(lastIn){
      msg = 'استلمت من '+c.name+'\n'+fmt(txTotal(lastIn))+'\nوباقي '+fmt(bal);
    } else {
      msg = c.name+'\nالحساب المترتب عليه '+fmt(bal);
    }
    state.modal = null;
    window.open('https://wa.me/'+state.notifyWhatsapp+'?text='+encodeURIComponent(msg), '_blank');
    render();
  });
  var menuExportStatement = document.getElementById('menuExportStatement');
  if(menuExportStatement) menuExportStatement.addEventListener('click', function(){
    var txs = customerTx(state.activeCustomerId);
    state.selectedStatementTxIds = txs.map(function(t){ return t.id; });
    state.modal = 'select-statement-tx';
    render();
  });
  var menuDeleteCustomer = document.getElementById('menuDeleteCustomer');
  if(menuDeleteCustomer) menuDeleteCustomer.addEventListener('click', function(){
    var c = state.customers.find(function(x){ return x.id === state.activeCustomerId; });
    if(!c) return;
    state.modal = null;
    state.confirm = {message:'متأكد إنك بدك تحذف "'+escapeHtml(c.name)+'" وكل حركاته؟ ما في رجعة عن هالخطوة.', type:'delete-customer', id:c.id};
    render();
  });
  var closeTxForm = document.getElementById('closeTxForm');
  if(closeTxForm) closeTxForm.addEventListener('click', function(){ state.txFormOpen = false; render(); });
  var closeEntryForm = document.getElementById('closeEntryForm');
  if(closeEntryForm) closeEntryForm.addEventListener('click', function(){ state.entryFormOpen = false; render(); });
  var exportStatementBtn = document.getElementById('exportStatementBtn');
  if(exportStatementBtn) exportStatementBtn.addEventListener('click', function(){
    var txs = customerTx(state.activeCustomerId);
    state.selectedStatementTxIds = txs.map(function(t){ return t.id; }); // افتراضيًا: كل الحركات محددة
    state.modal = 'select-statement-tx';
    render();
  });
  document.querySelectorAll('[data-toggle-stmt-tx]').forEach(function(el){
    el.addEventListener('click', function(){
      var id = el.getAttribute('data-toggle-stmt-tx');
      var idx = state.selectedStatementTxIds.indexOf(id);
      if(idx === -1) state.selectedStatementTxIds.push(id);
      else state.selectedStatementTxIds.splice(idx,1);
      render();
    });
  });
  var selectAllTx = document.getElementById('selectAllTx');
  if(selectAllTx) selectAllTx.addEventListener('click', function(){
    state.selectedStatementTxIds = customerTx(state.activeCustomerId).map(function(t){ return t.id; });
    render();
  });
  var deselectAllTx = document.getElementById('deselectAllTx');
  if(deselectAllTx) deselectAllTx.addEventListener('click', function(){
    state.selectedStatementTxIds = [];
    render();
  });
  var cancelSelectStmt = document.getElementById('cancelSelectStmt');
  if(cancelSelectStmt) cancelSelectStmt.addEventListener('click', function(){ state.modal=null; render(); });
  var continueToExport = document.getElementById('continueToExport');
  if(continueToExport) continueToExport.addEventListener('click', function(){ state.modal='export-statement'; render(); });
  var cancelExportChoice = document.getElementById('cancelExportChoice');
  if(cancelExportChoice) cancelExportChoice.addEventListener('click', function(){ state.modal=null; render(); });
  var exportAsImage = document.getElementById('exportAsImage');
  if(exportAsImage) exportAsImage.addEventListener('click', function(){ exportStatementAs('image'); });
  var exportAsPdf = document.getElementById('exportAsPdf');
  if(exportAsPdf) exportAsPdf.addEventListener('click', function(){ exportStatementAs('pdf'); });
  var delCustomerBtn = document.getElementById('delCustomerBtn');
  if(delCustomerBtn) delCustomerBtn.addEventListener('click', function(){
    var c = state.customers.find(function(x){ return x.id === state.activeCustomerId; });
    if(!c) return;
    state.confirm = {message:'متأكد إنك بدك تحذف "'+escapeHtml(c.name)+'" وكل حركاته؟ ما في رجعة عن هالخطوة.', type:'delete-customer', id:c.id};
    render();
  });

  document.querySelectorAll('[data-tx-type]').forEach(function(el){
    el.addEventListener('click', function(){ state.txType = el.getAttribute('data-tx-type'); state.txFormOpen = true; render(); if(state.txType === 'in') focusAmt('txBase'); });
  });
  document.querySelectorAll('[data-cat-select]').forEach(function(el){
    el.addEventListener('click', function(){ state.txNetwork = el.getAttribute('data-cat-select'); render(); focusAmt('txBase'); });
  });
  document.querySelectorAll('[data-cat-select-edit]').forEach(function(el){
    el.addEventListener('click', function(){ state.txNetwork = el.getAttribute('data-cat-select-edit'); render(); focusAmt('editTxBase'); });
  });

  var addTxBtn = document.getElementById('addTxBtn');
  if(addTxBtn) addTxBtn.addEventListener('click', function(){
    var descEl = document.getElementById('txDesc');
    var baseEl = document.getElementById('txBase');
    var markupEl = document.getElementById('txMarkup');
    var desc = descEl.value.trim();
    var base = num(baseEl.value);
    var markup = markupEl ? (num(markupEl.value)||0) : 0;
    if(!base || base <= 0){ baseEl.focus(); return; }
    var network = state.txType === 'out' ? state.txNetwork : 'none';
    state.transactions.push({
      id: uid(), customerId: state.activeCustomerId, type: state.txType, network: network,
      description: desc, baseAmount: base, markup: markup, createdAt: Date.now()
    });
    logActivity(state.transactions[state.transactions.length-1]);
    state.txNetwork = 'none';
    state.txFormOpen = false;
    persist(); render();
  });

  document.querySelectorAll('[data-edit-tx]').forEach(function(el){
    el.addEventListener('click', function(){
      var t = state.transactions.find(function(x){ return x.id === el.getAttribute('data-edit-tx'); });
      if(!t) return;
      state.editingTxId = t.id; state.txType = t.type; state.txNetwork = t.network;
      state.modal = 'edit-tx'; render();
    });
  });
  document.querySelectorAll('[data-edit-tx-type]').forEach(function(el){
    el.addEventListener('click', function(){ state.txType = el.getAttribute('data-edit-tx-type'); render(); });
  });

  var saveTxBtn = document.getElementById('saveTxBtn');
  if(saveTxBtn) saveTxBtn.addEventListener('click', function(){
    var t = state.transactions.find(function(x){ return x.id === state.editingTxId; });
    if(!t) return;
    var descEl = document.getElementById('editTxDesc');
    var baseEl = document.getElementById('editTxBase');
    var markupEl = document.getElementById('editTxMarkup');
    var base = num(baseEl.value);
    if(!base || base <= 0){ baseEl.focus(); return; }
    var network = state.txType === 'out' ? state.txNetwork : 'none';
    t.description = descEl.value.trim();
    t.baseAmount = base;
    t.markup = markupEl ? (num(markupEl.value)||0) : 0;
    t.type = state.txType;
    t.network = network;
    state.modal = null; state.editingTxId = null;
    persist(); render();
  });
  var deleteTxBtn = document.getElementById('deleteTxBtn');
  if(deleteTxBtn) deleteTxBtn.addEventListener('click', function(){
    state.confirm = {message:'متأكد إنك بدك تحذف هاي الحركة؟ ما في رجعة عن هالخطوة.', type:'delete-tx', id: state.editingTxId};
    render();
  });

  document.querySelectorAll('[data-entry-type]').forEach(function(el){
    el.addEventListener('click', function(){ state.entryType = el.getAttribute('data-entry-type'); state.entryFormOpen = true; render(); focusAmt('entryAmount'); });
  });
  var addEntryBtn = document.getElementById('addEntryBtn');
  if(addEntryBtn) addEntryBtn.addEventListener('click', function(){
    var descEl = document.getElementById('entryDesc');
    var amtEl = document.getElementById('entryAmount');
    var desc = descEl.value.trim();
    var amt = num(amtEl.value);
    if(!amt || amt <= 0){ amtEl.focus(); return; }
    state.accountEntries.push({
      id: uid(), network: state.activeAccount, type: state.entryType, description: desc, amount: amt, createdAt: Date.now()
    });
    state.entryFormOpen = false;
    persist(); render();
  });

  document.querySelectorAll('[data-edit-entry]').forEach(function(el){
    el.addEventListener('click', function(){
      var e = state.accountEntries.find(function(x){ return x.id === el.getAttribute('data-edit-entry'); });
      if(!e) return;
      state.editingEntryId = e.id; state.entryType = e.type;
      state.modal = 'edit-entry'; render();
    });
  });
  document.querySelectorAll('[data-edit-entry-type]').forEach(function(el){
    el.addEventListener('click', function(){ state.entryType = el.getAttribute('data-edit-entry-type'); render(); });
  });
  var saveEntryBtn = document.getElementById('saveEntryBtn');
  if(saveEntryBtn) saveEntryBtn.addEventListener('click', function(){
    var e = state.accountEntries.find(function(x){ return x.id === state.editingEntryId; });
    if(!e) return;
    var descEl = document.getElementById('editEntryDesc');
    var amtEl = document.getElementById('editEntryAmount');
    var amt = num(amtEl.value);
    if(!amt || amt <= 0){ amtEl.focus(); return; }
    e.description = descEl.value.trim();
    e.amount = amt;
    e.type = state.entryType;
    state.modal = null; state.editingEntryId = null;
    persist(); render();
  });
  var deleteEntryBtn = document.getElementById('deleteEntryBtn');
  if(deleteEntryBtn) deleteEntryBtn.addEventListener('click', function(){
    state.confirm = {message:'متأكد إنك بدك تحذف هاي الحركة اليدوية؟ ما في رجعة عن هالخطوة.', type:'delete-entry', id: state.editingEntryId};
    render();
  });

  var overlay = document.getElementById('overlay');
  if(overlay) overlay.addEventListener('click', function(e){
    if(e.target === overlay){ state.modal=null; state.editingCustomerId=null; state.editingTxId=null; state.editingEntryId=null; render(); }
  });
  var cancelCustSheet = document.getElementById('cancelCustSheet');
  if(cancelCustSheet) cancelCustSheet.addEventListener('click', function(){ state.modal=null; state.editingCustomerId=null; render(); });
  var closeSettings = document.getElementById('closeSettings');
  if(closeSettings) closeSettings.addEventListener('click', function(){ state.modal=null; render(); });

  var toggleThemeBtn = document.getElementById('toggleThemeBtn');
  if(toggleThemeBtn) toggleThemeBtn.addEventListener('click', function(){
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    try{ localStorage.setItem('ui-theme', state.theme); }catch(e){}
    applyUiPrefs(); render();
  });
  var toggleLangBtn = document.getElementById('toggleLangBtn');
  if(toggleLangBtn) toggleLangBtn.addEventListener('click', function(){
    state.lang = state.lang === 'ar' ? 'en' : 'ar';
    try{ localStorage.setItem('ui-lang', state.lang); }catch(e){}
    applyUiPrefs(); render();
  });
  var toggleFpBtn = document.getElementById('toggleFpBtn');
  if(toggleFpBtn) toggleFpBtn.addEventListener('click', function(){
    if(state.fpLockEnabled){
      state.fpLockEnabled = false;
      try{ localStorage.removeItem('fp-cred-' + currentUid); }catch(e){}
      try{ localStorage.setItem('fp-enabled-' + currentUid, '0'); }catch(e){}
      render();
    } else {
      enableFingerprintLock();
    }
  });

  var openStoreProfile = document.getElementById('openStoreProfile');
  if(openStoreProfile) openStoreProfile.addEventListener('click', function(){ state.modal='store-profile'; render(); });
  var cancelStoreProfile = document.getElementById('cancelStoreProfile');
  if(cancelStoreProfile) cancelStoreProfile.addEventListener('click', function(){ state.modal=null; render(); });
  var storeLogoInput = document.getElementById('storeLogoInput');
  if(storeLogoInput) storeLogoInput.addEventListener('change', function(e){
    var file = e.target.files[0];
    if(!file) return;
    handleLogoFile(file, function(dataUrl){
      state.storeLogo = dataUrl;
      persist(); render();
    });
  });
  var removeStoreLogo = document.getElementById('removeStoreLogo');
  if(removeStoreLogo) removeStoreLogo.addEventListener('click', function(){
    state.storeLogo = '';
    persist(); render();
  });
  var saveStoreProfile = document.getElementById('saveStoreProfile');
  if(saveStoreProfile) saveStoreProfile.addEventListener('click', function(){
    state.storeName = document.getElementById('storeNameInput').value.trim();
    state.notifyWhatsapp = document.getElementById('notifyWhatsappInput').value.replace(/[^0-9]/g,'');
    state.modal = null;
    persist(); render();
  });

  var saveFollowUp = document.getElementById('saveFollowUp');
  if(saveFollowUp) saveFollowUp.addEventListener('click', function(){
    var dateVal = document.getElementById('followUpDateInput').value;
    var amtVal = document.getElementById('followUpAmountInput').value.trim();
    var c = state.customers.find(function(x){ return x.id === state.editingFollowUpCustomerId; });
    if(c){ c.followUpDate = dateVal || null; c.followUpAmount = amtVal ? num(amtVal) : null; }
    state.modal = null;
    persist(); render();
  });
  var clearFollowUp = document.getElementById('clearFollowUp');
  if(clearFollowUp) clearFollowUp.addEventListener('click', function(){
    var c = state.customers.find(function(x){ return x.id === state.editingFollowUpCustomerId; });
    if(c){ c.followUpDate = null; c.followUpAmount = null; }
    state.modal = null;
    persist(); render();
  });

  var logoutBtn = document.getElementById('logoutBtn');
  if(logoutBtn) logoutBtn.addEventListener('click', function(){
    state.modal = null;
    state.confirm = {message:'متأكد إنك بدك تسجل خروج؟', type:'sign-out'};
    render();
  });

  var saveCustomer = document.getElementById('saveCustomer');
  if(saveCustomer) saveCustomer.addEventListener('click', function(){
    var nameEl = document.getElementById('custName');
    var name = nameEl.value.trim();
    if(!name){ nameEl.focus(); return; }
    var mtnCodes = [
      {label: document.getElementById('custMtn1Label').value.trim(), code: document.getElementById('custMtn1Code').value.trim()},
      {label: document.getElementById('custMtn2Label').value.trim(), code: document.getElementById('custMtn2Code').value.trim()}
    ].filter(function(x){ return x.code; });
    var syrCodes = [
      {label: document.getElementById('custSyr1Label').value.trim(), code: document.getElementById('custSyr1Code').value.trim()},
      {label: document.getElementById('custSyr2Label').value.trim(), code: document.getElementById('custSyr2Code').value.trim()}
    ].filter(function(x){ return x.code; });
    if(state.modal === 'edit-customer'){
      var c = state.customers.find(function(x){ return x.id === state.editingCustomerId; });
      if(c){ c.name=name; c.mtnCodes=mtnCodes; c.syriatelCodes=syrCodes; c.mtnCode=''; c.syriatelCode=''; }
    } else {
      state.customers.push({ id: uid(), name:name, mtnCodes:mtnCodes, syriatelCodes:syrCodes, createdAt: Date.now() });
    }
    state.modal = null; state.editingCustomerId = null;
    persist(); render();
  });

  var exportBtn = document.getElementById('exportBackup');
  if(exportBtn) exportBtn.addEventListener('click', exportBackup);

  var importBtn = document.getElementById('importBackupBtn');
  var importInput = document.getElementById('importFileInput');
  if(importBtn && importInput){
    importBtn.addEventListener('click', function(){ importInput.click(); });
    importInput.addEventListener('change', function(e){
      var file = e.target.files[0];
      if(!file) return;
      var reader = new FileReader();
      reader.onload = function(ev){
        var buf = ev.target.result;
        if(isSQLiteFile(buf)){
          loadSqlJs().then(function(SQL){
            try{
              var data = convertOldAppDatabase(SQL, buf);
              if(!data.customers.length){
                alert('ما لقيت أي زباين بالملف. تأكد إنو ملف قاعدة بيانات التطبيق القديم صحيح.');
                return;
              }
              var existingCount = data.customers.filter(function(nc){ return state.customers.some(function(ec){ return ec.id === nc.id; }); }).length;
              var newCount = data.customers.length - existingCount;
              var inIds = {}; data.customers.forEach(function(nc){ inIds[nc.id] = true; });
              var toDelete = state.customers.filter(function(ec){ return !inIds[ec.id]; });
              var delTxt = toDelete.length ? (' رح ينحذف '+toDelete.length+' زبون مع كل حركاتهم (مو موجودين بالنسخة المستوردة): '+toDelete.slice(0,15).map(function(c){return c.name;}).join('، ')+(toDelete.length>15?' ...':'')+'.') : '';
              state.confirm = {
                message: 'رح يتحدث '+existingCount+' زبون موجود (بيضل اسمو وأكواده متل ما هي، بس رصيده وحركاته من التطبيق القديم بتتحدث لآخر رقم)، وينضاف '+newCount+' زبون جديد.'+delTxt+' التصنيفات ونسب الأرباح وحركات الحسابات الفرعية ما بتنلمس. العملية ما فيها رجعة. متابعة؟',
                type: 'import-oldapp-merge', payload: data
              };
              render();
            }catch(err){
              console.error('old app db parse failed', err);
              alert('تعذّر قراءة ملف قاعدة البيانات. تأكد إنو الملف صحيح وغير تالف.');
            }
          }).catch(function(err){
            console.error('sql.js load failed', err);
            alert('تعذّر تحميل أداة قراءة قاعدة البيانات. تأكد إنك متصل بالنت وجرب مرة تانية.');
          });
          return;
        }
        try{
          var text = new TextDecoder('utf-8').decode(buf);
          var data = JSON.parse(text);
          if(!data || !Array.isArray(data.customers) || !Array.isArray(data.transactions)){
            alert('ملف النسخة الاحتياطية مش صحيح.');
            return;
          }
          data.accountEntries = data.accountEntries || [];
          data.dayAssignments = data.dayAssignments || {};
          data.profitRates = data.profitRates || {};
          state.confirm = {message:'استيراد هالنسخة رح يستبدل كل البيانات الحالية. متابعة؟', type:'import-backup', payload:data};
          render();
        }catch(err){ alert('تعذّر قراءة الملف. تأكد إنو ملف JSON أو ملف قاعدة بيانات صحيح.'); }
      };
      reader.readAsArrayBuffer(file);
    });
  }

  var confirmYes = document.getElementById('confirmYes');
  if(confirmYes) confirmYes.addEventListener('click', function(){
    var conf = state.confirm;
    if(conf.type === 'delete-customer'){
      state.customers = state.customers.filter(function(x){ return x.id !== conf.id; });
      state.transactions = state.transactions.filter(function(t){ return t.customerId !== conf.id; });
      DAY_KEYS.forEach(function(k){
        state.dayAssignments[k] = (state.dayAssignments[k]||[]).filter(function(cid){ return cid !== conf.id; });
      });
      state.screen = 'customers-list'; state.activeCustomerId = null;
      persist();
    } else if(conf.type === 'delete-tx'){
      state.transactions = state.transactions.filter(function(t){ return t.id !== conf.id; });
      state.modal = null; state.editingTxId = null;
      persist();
    } else if(conf.type === 'delete-entry'){
      state.accountEntries = state.accountEntries.filter(function(e){ return e.id !== conf.id; });
      state.modal = null; state.editingEntryId = null;
      persist();
    } else if(conf.type === 'delete-category'){
      state.categories = state.categories.filter(function(c){ return c.key !== conf.id; });
      state.modal = 'edit-categories';
      persist();
    } else if(conf.type === 'import-backup'){
      state.customers = conf.payload.customers;
      state.transactions = conf.payload.transactions;
      state.accountEntries = conf.payload.accountEntries || [];
      state.dayAssignments = conf.payload.dayAssignments || {};
      ensureDayAssignments();
      state.profitRates = conf.payload.profitRates || {};
      ensureProfitRates();
      state.categories = conf.payload.categories;
      ensureCategories();
      state.storeName = conf.payload.storeName || '';
      state.storeLogo = conf.payload.storeLogo || '';
      state.notifyWhatsapp = conf.payload.notifyWhatsapp || '';
      state.currencyNames = conf.payload.currencyNames || {from:'ل.س', to:'ل.س.ج'};
      state.currencyRate = (typeof conf.payload.currencyRate === 'number') ? conf.payload.currencyRate : 100;
      state.currencyOp = conf.payload.currencyOp || 'divide';
      state.currencyConverted = !!conf.payload.currencyConverted;
      state.subAccountsEnabled = (typeof conf.payload.subAccountsEnabled === 'boolean') ? conf.payload.subAccountsEnabled : true;
      state.subAccountsLabel = conf.payload.subAccountsLabel || 'الحسابات الفرعية';
      state.daysEnabled = (typeof conf.payload.daysEnabled === 'boolean') ? conf.payload.daysEnabled : true;
      state.daysLabel = conf.payload.daysLabel || 'أيام اللمة';
      state.modal = null;
      persist();
    } else if(conf.type === 'import-oldapp-merge'){
      // دمج آمن: الاسم والأكواد يلي عدّلناهن يدوياً ما بتنلمس. بس رصيد/حركات
      // كل زبون جايين من التطبيق القديم بتتصفر وتتحدث بآخر رقم. أيام اللمة
      // والتصنيفات ونسب الأرباح وملف المحل وأي حركات يدوية تانية ما بتنلمس إطلاقاً.
      var incomingIds = {};
      conf.payload.customers.forEach(function(nc){ incomingIds[nc.id] = true; });
      state.transactions = state.transactions.filter(function(t){ return !incomingIds[t.customerId]; });
      conf.payload.customers.forEach(function(nc){
        var exists = state.customers.some(function(ec){ return ec.id === nc.id; });
        if(!exists) state.customers.push(nc);
      });
      conf.payload.transactions.forEach(function(nt){ state.transactions.push(nt); });
      // حذف الزباين الزايدين (مو موجودين بالنسخة المستوردة) مع حركاتهم وأيام لمتهم
      var gone = {};
      state.customers = state.customers.filter(function(c){ if(incomingIds[c.id]) return true; gone[c.id] = true; return false; });
      state.transactions = state.transactions.filter(function(t){ return !gone[t.customerId]; });
      Object.keys(state.dayAssignments || {}).forEach(function(k){
        if(Array.isArray(state.dayAssignments[k])) state.dayAssignments[k] = state.dayAssignments[k].filter(function(id){ return !gone[id]; });
      });
      state.modal = null;
      persist();
    } else if(conf.type === 'zero-balance'){
      var zb = customerBalance(conf.payload.customerId);
      if(zb){
        var ztx = {id: uid(), customerId: conf.payload.customerId, type: zb>0?'in':'out', network:'none', description:'رصيد', baseAmount: Math.abs(zb), markup:0, createdAt: Date.now()};
        state.transactions.push(ztx); logActivity(ztx); persist();
      }
    } else if(conf.type === 'sign-out'){
      firebase.auth().signOut();
    }
    state.confirm = null;
    render();
  });
  var confirmNo = document.getElementById('confirmNo');
  if(confirmNo) confirmNo.addEventListener('click', function(){ state.confirm = null; render(); });
}

// ---------- المصادقة (تسجيل دخول Google، كل مستخدم بحسابه وبياناته الخاصة) ----------
firebase.auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(function(e){ console.error('persistence set failed', e); });
