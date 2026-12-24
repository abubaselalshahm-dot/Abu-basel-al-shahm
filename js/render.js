// رسم الشاشة

// ---------- render ----------
var NAV_SCREENS = ['customers-list','accounts-list','days-list','profit-report','settings'];
var lastScreen = null, screenScroll = {};
function render(){
  var app = document.getElementById('app');
  if(!state.loaded){ app.innerHTML = '<div class="loading">جارِ التحميل…</div>'; return; }

  var html = '';
  if(state.screen === 'customer-detail') html = renderCustomerDetail();
  else if(state.screen === 'accounts-list') html = renderAccountsList();
  else if(state.screen === 'account-detail') html = renderAccountDetail();
  else if(state.screen === 'days-list') html = renderDaysList();
  else if(state.screen === 'day-detail') html = renderDayDetail();
  else if(state.screen === 'profit-report') html = renderProfitReport();
  else if(state.screen === 'settings') html = renderSettingsPage();
  else html = renderCustomersList();

  // صفحات القوائم إلها شريط تحت، وبتتذكر وين كنت واصل
  var isList = NAV_SCREENS.indexOf(state.screen) !== -1, moved = state.screen !== lastScreen;
  if(moved && lastScreen) screenScroll[lastScreen] = window.scrollY;
  app.innerHTML = html + (isList ? renderBottomNav() : '');
  app.classList.toggle('has-nav', isList);
  if(moved){ window.scrollTo(0, (isList && screenScroll[state.screen]) || 0); lastScreen = state.screen; }

  if(state.modal === 'add-customer' || state.modal === 'edit-customer'){
    app.insertAdjacentHTML('beforeend', renderCustomerSheet());
  }
  if(state.modal === 'edit-tx'){
    app.insertAdjacentHTML('beforeend', renderTxSheet());
  }
  if(state.modal === 'edit-entry'){
    app.insertAdjacentHTML('beforeend', renderEntrySheet());
  }
  if(state.modal === 'export-statement'){
    app.insertAdjacentHTML('beforeend', renderExportChoiceSheet());
  }
  if(state.modal === 'select-statement-tx'){
    app.insertAdjacentHTML('beforeend', renderSelectStatementSheet());
  }
  if(state.modal === 'customer-menu'){
    app.insertAdjacentHTML('beforeend', renderCustomerMenuSheet());
  }
  if(state.modal === 'calculator'){
    app.insertAdjacentHTML('beforeend', renderCalculatorSheet());
  }
  if(state.modal === 'add-day-customer'){
    app.insertAdjacentHTML('beforeend', renderAddDayCustomerSheet());
  }
  if(state.modal === 'day-quick-income'){
    app.insertAdjacentHTML('beforeend', renderDayIncomeSheet());
  }
  if(state.modal === 'profit-rates'){
    app.insertAdjacentHTML('beforeend', renderProfitRatesSheet());
  }
  if(state.modal === 'currency-settings'){
    app.insertAdjacentHTML('beforeend', renderCurrencySettingsSheet());
  }
  if(state.modal === 'rename-feature'){
    app.insertAdjacentHTML('beforeend', renderRenameFeatureSheet());
  }
  if(state.modal === 'app-info'){
    app.insertAdjacentHTML('beforeend', renderAppInfoSheet());
  }
  if(state.modal === 'edit-categories'){
    app.insertAdjacentHTML('beforeend', renderCategoriesSheet());
  }
  if(state.modal === 'edit-category'){
    app.insertAdjacentHTML('beforeend', renderCategoryFormSheet());
  }
  if(state.modal === 'store-profile'){
    app.insertAdjacentHTML('beforeend', renderStoreProfileSheet());
  }
  if(state.modal === 'edit-followup'){
    app.insertAdjacentHTML('beforeend', renderFollowUpSheet());
  }
  if(state.confirm){
    app.insertAdjacentHTML('beforeend', renderConfirmSheet());
  }
  bindEvents();
}

// تحديث جاي من المزامنة: منعيد الرسم بدون ما نمسح يلي عم ينكتب
function renderKeepingInputs(){
  var app = document.getElementById('app'), vals = {}, act = document.activeElement, sheet = app.querySelector('.sheet');
  var top = sheet ? sheet.scrollTop : 0, focusId = act && app.contains(act) ? act.id : '', sel = null;
  app.querySelectorAll('input[id]').forEach(function(el){ if(el.type !== 'file') vals[el.id] = el.value; });
  try{ if(focusId) sel = [act.selectionStart, act.selectionEnd]; }catch(e){}
  render();
  Object.keys(vals).forEach(function(id){ var el = document.getElementById(id); if(el) el.value = vals[id]; });
  sheet = app.querySelector('.sheet'); if(sheet) sheet.scrollTop = top;
  var f = focusId && document.getElementById(focusId);
  if(f){ f.focus({preventScroll:true}); try{ if(sel) f.setSelectionRange(sel[0], sel[1]); }catch(e){} }
}
