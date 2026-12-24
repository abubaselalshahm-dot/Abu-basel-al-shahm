// القائمة الجانبية والإعدادات

var DRAWER_ICONS = {customers:'👤', accounts:'💳', days:'📅', profit:'📈', settings:'⚙️'};
function drawerNavItem(navKey, label, isActive){
  return '<button class="menu-item'+(isActive?' active':'')+'" data-drawer-nav="'+navKey+'">'+
    '<span class="menu-icon">'+(DRAWER_ICONS[navKey]||'•')+'</span>'+
    '<span class="menu-label">'+label+'</span>'+
    '<span class="menu-chevron">‹</span>'+
  '</button>';
}
function renderDrawer(){
  var html = '';
  html += '<div class="overlay" id="drawerOverlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-header-row"><div style="width:28px;"></div><div class="sheet-title">'+t('menu')+'</div><button class="sheet-close-btn" id="closeMenuSheet">✕</button></div>';
  html += '    <div class="menu-group">';
  html += drawerNavItem('customers', t('customers'), state.screen==='customers-list');
  if(state.subAccountsEnabled){
    html += '<div class="menu-divider"></div>';
    html += drawerNavItem('accounts', state.subAccountsLabel, state.screen==='accounts-list'||state.screen==='account-detail');
  }
  if(state.daysEnabled){
    html += '<div class="menu-divider"></div>';
    html += drawerNavItem('days', state.daysLabel, state.screen==='days-list'||state.screen==='day-detail');
  }
  html += '<div class="menu-divider"></div>';
  html += drawerNavItem('profit', t('profitNav'), state.screen==='profit-report');
  html += '    </div>';
  html += '    <div class="menu-group">';
  html += drawerNavItem('settings', t('settingsNav'), false);
  html += '    </div>';
  html += '  </div>';
  html += '</div>';
  return html;
}

function renderCurrencySettingsSheet(){
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-title">'+(state.lang==='en'?'Currency settings':'إعدادات العملة')+'</div>';
  html += '    <div class="sheet-text">التبديل بالأيقونة للعرض فقط، وما بيغيّر أي رقم مخزّن. سجّل دايماً بالعملة الأساسية، والعملة التانية بتنحسب منها حسب الرقم والعملية.</div>';
  html += '    <div class="row2"><div class="field"><label>العملة الأساسية (يلي بتسجل فيها)</label><input id="currencyFromInput" value="'+escapeHtml(state.currencyNames.from)+'"></div>';
  html += '    <div class="field"><label>العملة التانية (للعرض)</label><input id="currencyToInput" value="'+escapeHtml(state.currencyNames.to)+'"></div></div>';
  html += '    <div class="field"><label>الرقم</label><input id="currencyRateInput" type="number" step="0.0001" inputmode="decimal" value="'+state.currencyRate+'"></div>';
  html += '    <div class="field"><label>العملية</label>';
  html += '      <div class="toggle-row">';
  html += '        <div class="toggle-opt'+(state.currencyOp==='divide'?' active-in':'')+'" data-currency-op="divide">قسمة ÷</div>';
  html += '        <div class="toggle-opt'+(state.currencyOp==='multiply'?' active-out':'')+'" data-currency-op="multiply">ضرب ×</div>';
  html += '      </div>';
  html += '    </div>';
  html += '    <div class="sheet-actions"><button class="btn btn-ghost" id="cancelCurrencySettings">إلغاء</button><button class="btn btn-accent" id="saveCurrencySettings">حفظ الإعدادات</button></div>';
  html += '  </div>';
  html += '</div>';
  return html;
}

function renderRenameFeatureSheet(){
  var key = state.renameFeatureKey;
  var current = key === 'subAccounts' ? state.subAccountsLabel : state.daysLabel;
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-title">تغيير الاسم</div>';
  html += '    <div class="field"><label>الاسم الجديد</label><input id="renameFeatureInput" value="'+escapeHtml(current)+'" autofocus></div>';
  html += '    <div class="sheet-actions"><button class="btn btn-ghost" id="cancelRenameFeature">إلغاء</button><button class="btn btn-accent" id="saveRenameFeature">حفظ</button></div>';
  html += '  </div>';
  html += '</div>';
  return html;
}

function renderAppInfoSheet(){
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-header-row"><div style="width:28px;"></div><div class="sheet-title">'+(state.lang==='en'?'App Info':'معلومات التطبيق')+'</div><button class="sheet-close-btn" id="closeAppInfo">✕</button></div>';
  html += '    <div class="sheet-text" style="text-align:right;line-height:2;">';
  html += '<b style="color:var(--ink);">منصرف:</b> أي مبلغ خرج من عندك (مثلاً حولت رصيد لزبون، أو دفعت له مصاري). بيزيد الرصيد المستحق على الزبون.<br><br>';
  html += '<b style="color:var(--ink);">وارد:</b> أي مبلغ استلمته من الزبون (تسديد). بينقص الرصيد المستحق عليه.<br><br>';
  html += '<b style="color:var(--ink);">الزيادة:</b> مبلغ إضافي فوق المبلغ الأساسي بتاخده من الزبون (ربحك من العملية). ما إلها علاقة مباشرة بنسبة الكلفة إلا بتقرير الأرباح.<br><br>';
  html += '<b style="color:var(--ink);">التصنيف:</b> نوع الحركة (شبكة، فاتورة...). أي تصنيف تحدده كـ"حساب فرعي" بيصير إله صفحة خاصة تجمع كل حركاته.<br><br>';
  html += '<b style="color:var(--ink);">نسبة الكلفة:</b> الفرق بين كلفتك الحقيقية والمبلغ الأساسي، بتستخدم بس لحساب الربح الحقيقي بتقرير الأرباح.<br><br>';
  html += '<b style="color:var(--ink);">التعديل:</b> تقدر تدوس على أي حركة بسجل الزبون أو الحساب الفرعي لتعدلها أو تحذفها. وتقدر تعدل بيانات الزبون أو تحذفه من قائمة خياراته (⋮).<br><br>';
  html += '<b style="color:var(--ink);">أيام اللمة:</b> تقدر تنظم زباينك حسب يوم تحصيلهم، وتسجل الوارد مباشرة من صفحة اليوم وتشوف إجمالي المحصّل.<br><br>';
  html += '<b style="color:var(--ink);">النسخ الاحتياطي:</b> صدّر بياناتك كملف JSON بأي وقت كنسخة أمان، وتقدر تستوردها لاحقًا أو على جهاز تاني.';
  html += '    </div>';
  html += '  </div>';
  html += '</div>';
  return html;
}

function handleLogoFile(file, cb){
  var reader = new FileReader();
  reader.onload = function(ev){
    var img = new Image();
    img.onload = function(){
      var size = 160;
      var canvas = document.createElement('canvas');
      canvas.width = size; canvas.height = size;
      var ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0,0,size,size);
      var scale = Math.min(size/img.width, size/img.height);
      var w = img.width*scale, h = img.height*scale;
      ctx.drawImage(img, (size-w)/2, (size-h)/2, w, h);
      cb(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function renderStoreProfileSheet(){
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-title">'+t('storeProfile')+'</div>';
  html += '    <div class="sheet-text">'+(state.lang==='en'?'This name and logo appear on the exported customer statements.':'هاد الاسم والشعار بيطلعوا على كشوفات الحساب المصدَّرة للزباين.')+'</div>';
  html += '    <div class="field"><label>'+(state.lang==='en'?'Store name':'اسم المحل')+'</label><input id="storeNameInput" placeholder="دفتر الشهم" value="'+escapeHtml(state.storeName||'')+'"></div>';
  html += '    <div class="field"><label>'+(state.lang==='en'?'Store logo':'شعار المحل')+'</label><input type="file" id="storeLogoInput" accept="image/*"></div>';
  if(state.storeLogo){
    html += '<img src="'+state.storeLogo+'" style="max-width:80px;max-height:80px;border-radius:10px;margin-bottom:10px;display:block;">';
    html += '<button class="link-btn danger" id="removeStoreLogo" style="margin-bottom:14px;">'+(state.lang==='en'?'Remove logo':'حذف الشعار')+'</button>';
  }
  html += '    <div class="field"><label>'+(state.lang==='en'?'WhatsApp number for payment notices':'رقم واتساب لإشعارات الاستلام')+'</label><input id="notifyWhatsappInput" type="tel" placeholder="9639XXXXXXXX" value="'+escapeHtml(state.notifyWhatsapp||'')+'"></div>';
  html += '    <div class="sheet-actions"><button class="btn btn-ghost" id="cancelStoreProfile">'+t('cancel')+'</button><button class="btn btn-accent" id="saveStoreProfile">'+t('save')+'</button></div>';
  html += '  </div>';
  html += '</div>';
  return html;
}

function renderSettingsSheet(){
  var isLight = state.theme === 'light';
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-header-row"><div style="width:28px;"></div><div class="sheet-title">'+t('backupTitle')+'</div><button class="sheet-close-btn" id="closeSettings">✕</button></div>';

  html += locationSectionHtml();
  html += '    <div class="menu-section-label">'+(state.lang==='en'?'Data':'البيانات')+'</div>';
  html += '    <div class="menu-group">';
  html += '      <button class="menu-item" id="exportBackup"><span class="menu-icon">⬇️</span><span class="menu-label">'+t('export')+'</span></button>';
  html += '      <div class="menu-divider"></div>';
  html += '      <button class="menu-item" id="importBackupBtn"><span class="menu-icon">⬆️</span><span class="menu-label">'+t('importB')+'</span></button>';
  html += '      <input type="file" id="importFileInput" accept="application/json,.pab,.db,.sqlite" style="display:none">';
  html += '      <div class="menu-divider"></div>';
  html += '      <button class="menu-item" id="openStoreProfile"><span class="menu-icon">🗂️</span><span class="menu-label">'+t('storeProfile')+'</span><span class="menu-chevron">‹</span></button>';
  html += '    </div>';
  html += '    <div class="sheet-text" style="margin-top:-8px;">صدّر نسخة عن كل بياناتك (الزباين والحركات والحسابات الفرعية) كملف JSON تقدر تحتفظ فيه، أو تستوردو لاحقاً لاسترجاع البيانات. وتقدر كمان تستورد مباشرة ملف قاعدة بيانات (.pab أو .db) من التطبيق القديم — بيتحول تلقائياً.</div>';

  html += '    <div class="menu-section-label">'+(state.lang==='en'?'Customization':'التخصيص')+'</div>';
  html += '    <div class="menu-group">';
  html += '      <button class="menu-item" id="openCategories"><span class="menu-icon">🏷️</span><span class="menu-label">'+t('editCategories')+'</span><span class="menu-chevron">‹</span></button>';
  html += '      <div class="menu-divider"></div>';
  html += '      <button class="menu-item" id="openProfitRates"><span class="menu-icon">📊</span><span class="menu-label">'+t('profitRatesNav')+'</span><span class="menu-chevron">‹</span></button>';
  html += '    </div>';

  html += '    <div class="menu-section-label">'+(state.lang==='en'?'Features':'الميزات')+'</div>';
  html += '    <div class="menu-group">';
  html += '      <div class="menu-item" style="cursor:default;"><span class="menu-icon">💳</span>';
  html += '        <button type="button" class="menu-label" data-rename-feature="subAccounts" style="text-align:right;background:none;border:none;color:inherit;font:inherit;font-weight:700;font-size:13.5px;padding:0;cursor:pointer;">'+escapeHtml(state.subAccountsLabel)+' ✏️</button>';
  html += '        <span class="menu-toggle'+(state.subAccountsEnabled?' on':'')+'" data-feature-toggle="subAccounts"><span class="knob"></span></span>';
  html += '      </div>';
  html += '      <div class="menu-divider"></div>';
  html += '      <div class="menu-item" style="cursor:default;"><span class="menu-icon">📅</span>';
  html += '        <button type="button" class="menu-label" data-rename-feature="days" style="text-align:right;background:none;border:none;color:inherit;font:inherit;font-weight:700;font-size:13.5px;padding:0;cursor:pointer;">'+escapeHtml(state.daysLabel)+' ✏️</button>';
  html += '        <span class="menu-toggle'+(state.daysEnabled?' on':'')+'" data-feature-toggle="days"><span class="knob"></span></span>';
  html += '      </div>';
  html += '    </div>';

  html += '    <div class="menu-section-label">'+(state.lang==='en'?'Currency':'العملة')+'</div>';
  html += '    <div class="menu-group">';
  html += '    </div>';

  html += '    <div class="menu-section-label">'+(state.lang==='en'?'App':'التطبيق')+'</div>';
  html += '    <div class="menu-group">';
  html += '      <button class="menu-item" id="toggleThemeBtn"><span class="menu-icon">🌗</span><span class="menu-label">'+t('theme')+'</span><span class="menu-toggle'+(isLight?' on':'')+'"><span class="knob"></span></span></button>';
  html += '      <div class="menu-divider"></div>';
  html += '      <button class="menu-item" id="toggleLangBtn"><span class="menu-icon">🌐</span><span class="menu-label">'+(state.lang==='en'?'Language':'اللغة')+'</span><span class="menu-item-value">'+(state.lang==='en'?'English':'العربية')+'</span><span class="menu-chevron">‹</span></button>';
  html += '      <div class="menu-divider"></div>';
  html += '      <button class="menu-item" id="toggleFpBtn"><span class="menu-icon">🔒</span><span class="menu-label">'+t('fpLock')+'</span><span class="menu-toggle'+(state.fpLockEnabled?' on':'')+'"><span class="knob"></span></span></button>';
  html += '      <div class="menu-divider"></div>';
  html += '      <button class="menu-item" id="openAppInfo"><span class="menu-icon">ℹ️</span><span class="menu-label">'+(state.lang==='en'?'App Info':'معلومات التطبيق')+'</span><span class="menu-chevron">‹</span></button>';
  html += '    </div>';

  html += '    <div class="menu-group">';
  html += '      <button class="menu-item danger" id="logoutBtn"><span class="menu-icon">🚪</span><span class="menu-label">'+t('logout')+'</span></button>';
  html += '    </div>';

  html += '  </div>';
  html += '</div>';
  return html;
}

function renderConfirmSheet(){
  var html = '';
  html += '<div class="overlay" id="confirmOverlay">';
  html += '  <div class="sheet confirm-sheet">';
  html += '    <div class="confirm-msg">'+state.confirm.message+'</div>';
  html += '    <div class="sheet-actions">';
  html += '      <button class="btn btn-ghost" id="confirmNo">إلغاء</button>';
  html += '      <button class="btn btn-danger" id="confirmYes">تأكيد</button>';
  html += '    </div>';
  html += '  </div>';
  html += '</div>';
  return html;
}
