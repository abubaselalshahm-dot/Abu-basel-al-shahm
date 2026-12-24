// أيام اللمة

function ensureDayAssignments(){
  DAY_KEYS.forEach(function(k){
    if(!Array.isArray(state.dayAssignments[k])) state.dayAssignments[k] = [];
  });
}
function computeTodayIncomeForDay(dayKey){
  var ids = state.dayAssignments[dayKey] || [];
  var d = new Date(); d.setHours(0,0,0,0);
  var startOfToday = d.getTime();
  var total = 0;
  var perCustomer = {};
  state.transactions.forEach(function(t){
    if(t.type !== 'in') return;
    if(ids.indexOf(t.customerId) === -1) return;
    if(t.createdAt < startOfToday) return;
    var amt = txTotal(t);
    total += amt;
    perCustomer[t.customerId] = (perCustomer[t.customerId]||0) + amt;
  });
  return {total:total, perCustomer:perCustomer};
}

function renderDaysList(){
  var html = '';
  html += '<div class="header">';
  html += '  <div class="header-top"><div class="brand">'+escapeHtml(state.daysLabel)+'</div>'+hamburgerBtn()+'</div>';
  html += '</div>';
  html += '<div class="list" style="padding-top:16px;">';
  DAYS.forEach(function(d){
    var count = (state.dayAssignments[d.key]||[]).length;
    html += '<div class="account-card" data-open-day="'+d.key+'">';
    html += '  <div class="account-card-top"><div class="account-name">'+d.label+'</div><div style="font-size:13px;color:var(--ink-dim);font-weight:700;">'+count+' زبون</div></div>';
    html += '</div>';
  });
  html += '</div>';
  return html;
}

function renderDayDetail(){
  var day = DAYS.find(function(d){ return d.key === state.activeDay; }) || {label:''};
  var ids = state.dayAssignments[state.activeDay] || [];
  var incomeReport = computeTodayIncomeForDay(state.activeDay);
  var html = '';
  html += '<div class="detail-header">';
  html += '  <div class="back-row"><button class="back-btn" id="backToDays">→ '+escapeHtml(state.daysLabel)+'</button></div>';
  html += '  <div class="detail-name">'+escapeHtml(day.label)+'</div>';
  html += '  <div class="stat-label">إجمالي الوارد المحصّل اليوم</div>';
  html += '  <div class="stat-value clear" style="font-size:26px;">'+fmt(incomeReport.total)+' <span class="unit">'+escapeHtml(activeCurrencyLabel())+'</span></div>';
  html += '</div>';
  html += '<div class="list" style="padding-top:16px;">';
  if(ids.length === 0){
    html += '<div class="empty">ما في زباين مضافين ليوم '+escapeHtml(day.label)+' بعد.</div>';
  } else {
    ids.forEach(function(cid){
      var name = customerName(cid);
      var collected = incomeReport.perCustomer[cid] || 0;
      html += '<div class="customer-card" data-day-customer="'+cid+'">';
      html += '  <div class="customer-info"><div class="customer-name">'+escapeHtml(name)+'</div>'+(collected>0?'<div style="font-size:11px;color:var(--credit);font-weight:700;">محصّل اليوم: '+fmt(collected)+' '+escapeHtml(activeCurrencyLabel())+'</div>':'')+'</div>';
      html += '  <div style="display:flex;gap:10px;align-items:center;">';
      html += '    <button class="link-btn" data-day-income="'+cid+'" style="padding:6px;color:var(--credit);">+ وارد</button>';
      html += '    <button class="link-btn danger" data-remove-day-customer="'+cid+'" style="padding:6px;">حذف</button>';
      html += '  </div>';
      html += '</div>';
    });
  }
  html += '</div>';
  html += '<div class="fab"><button class="btn btn-accent" id="openAddDayCustomer">+ إضافة زبون لليوم</button></div>';
  return html;
}

function renderDayIncomeSheet(){
  var name = customerName(state.dayIncomeCustomerId);
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-title">تسجيل وارد من '+escapeHtml(name)+'</div>';
  html += '    <div class="field"><label>المبلغ</label><input id="dayIncomeAmount" type="text" inputmode="numeric" data-money placeholder="0" autofocus></div>';
  html += '    <div class="field"><label>الوصف (اختياري)</label><input id="dayIncomeDesc" placeholder="وصف العملية"></div>';
  html += '    <div class="sheet-actions"><button class="btn btn-ghost" id="cancelDayIncome">إلغاء</button><button class="btn btn-accent" id="saveDayIncome">حفظ الوارد</button></div>';
  html += '  </div>';
  html += '</div>';
  return html;
}

function renderAddDayCustomerSheet(){
  var q = (state.daySearch||'').trim().toLowerCase();
  var existing = state.dayAssignments[state.activeDay] || [];
  var list = state.customers.filter(function(c){
    if(existing.indexOf(c.id) !== -1) return false;
    if(!q) return true;
    return c.name.toLowerCase().includes(q);
  });
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-title" style="display:flex;justify-content:space-between;align-items:center;"><span>اختر زبائن'+((state.dayPickSel||[]).length?' ('+(state.dayPickSel||[]).length+')':'')+'</span><button class="btn btn-accent" id="confirmDayPick" style="padding:6px 16px;font-size:18px;">✓</button></div>';
  html += '    <div class="field"><input id="daySearchInput" placeholder="بحث بالاسم…" value="'+escapeHtml(state.daySearch||'')+'"></div>';
  html += '    <div style="max-height:50vh;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">';
  if(list.length === 0){
    html += '<div class="empty" style="padding:20px;">ما في نتائج.</div>';
  } else {
    list.forEach(function(c){
      var sel = (state.dayPickSel||[]).indexOf(c.id) !== -1;
      html += '<div class="customer-card" data-pick-day-customer="'+c.id+'" style="'+(sel?'border-color:var(--accent);background:rgba(120,200,160,0.12);':'')+'"><div class="customer-info"><div class="customer-name">'+escapeHtml(c.name)+'</div></div><div style="font-size:20px;color:var(--accent-text);">'+(sel?'✓':'')+'</div></div>';
    });
  }
  html += '    </div>';
  html += '    <div class="sheet-actions" style="margin-top:14px;"><button class="btn btn-ghost" id="cancelDayPick">إلغاء</button></div>';
  html += '  </div>';
  html += '</div>';
  return html;
}
