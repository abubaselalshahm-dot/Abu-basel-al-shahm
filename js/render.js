// رسم الشاشة

// ---------- render ----------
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
  else html = renderCustomersList();

  app.innerHTML = html;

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
  if(state.modal === 'settings'){
    app.insertAdjacentHTML('beforeend', renderSettingsSheet());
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
  if(state.drawerOpen){
    app.insertAdjacentHTML('beforeend', renderDrawer());
  }
  bindEvents();
}

function renderTabs(){
  var html = '<div class="tabs">';
  html += '  <div class="tab '+(state.screen==='customers-list'?'active':'')+'" data-tab="customers">الزباين</div>';
  if(state.subAccountsEnabled){
    html += '  <div class="tab '+(state.screen==='accounts-list'?'active':'')+'" data-tab="accounts">'+escapeHtml(state.subAccountsLabel)+'</div>';
  }
  html += '</div>';
  return html;
}
