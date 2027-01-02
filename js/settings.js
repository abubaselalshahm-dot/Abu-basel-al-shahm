// القائمة الجانبية والإعدادات

// الشريط التحتاني
function renderBottomNav(){
  var items = [['customers','customers-list','users',t('customers')]];
  if(state.subAccountsEnabled) items.push(['accounts','accounts-list','wallet',state.subAccountsLabel === 'الحسابات الفرعية' ? 'الحسابات' : state.subAccountsLabel]);
  if(state.daysEnabled) items.push(['days','days-list','calendar',state.daysLabel === 'أيام اللمة' ? 'اللمة' : state.daysLabel]);
  items.push(['profit','profit-report','chart',t('profitNav')], ['settings','settings','settings',t('settingsNav')]);
  return '<nav class="bottom-nav">'+items.map(function(x){
    return '<button data-nav="'+x[1]+'" class="'+(state.screen===x[1]?'on':'')+'">'+icon(x[2],22)+'<span>'+escapeHtml(x[3])+'</span></button>';
  }).join('')+'</nav>';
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
  html += '    <div class="field"><label>'+(state.lang==='en'?'Store name':'اسم المحل')+'</label><input id="storeNameInput" placeholder="CashBook" value="'+escapeHtml(state.storeName||'')+'"></div>';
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

function menuRow(attr, iconName, label, end, cls){
  return '<button class="menu-item '+(cls||'')+'" '+attr+'><span class="menu-icon">'+icon(iconName)+'</span><span class="menu-label">'+label+'</span>'+(end === undefined ? '<span class="menu-chevron">‹</span>' : end)+'</button>';
}
function toggleHtml(on, attr){ return '<span class="menu-toggle'+(on?' on':'')+'" '+(attr||'')+'><span class="knob"></span></span>'; }
function menuGroup(title, rows){
  return (title ? '<div class="menu-section-label">'+title+'</div>' : '')+'<div class="menu-group">'+rows.join('<div class="menu-divider"></div>')+'</div>';
}
function renderSettingsPage(){
  var en = state.lang === 'en';
  function feature(key, iconName, label, on){
    return '<div class="menu-item" style="cursor:default;"><span class="menu-icon">'+icon(iconName)+'</span><button type="button" class="menu-label rename-btn" data-rename-feature="'+key+'">'+escapeHtml(label)+' <span class="customer-sub">'+(en?'Rename':'تغيير الاسم')+'</span></button>'+toggleHtml(on,'data-feature-toggle="'+key+'"')+'</div>';
  }
  var html = '<div class="top-bar"><div class="brand">'+t('settingsNav')+'</div><div class="top-actions">'+syncBadge()+'</div></div><div class="settings-page">';
  html += '<button class="profile-card" id="openStoreProfile">'+(state.storeLogo ? '<img class="avatar" src="'+state.storeLogo+'" alt="">' : '<span class="avatar">'+icon('store')+'</span>')+
    '<span class="customer-info"><span class="customer-name">'+(state.storeName ? escapeHtml(state.storeName) : t('storeProfile'))+'</span><span class="customer-sub">'+(en?'Name, logo and WhatsApp':'الاسم والشعار ورقم الواتساب')+'</span></span><span class="menu-chevron">‹</span></button>';
  html += menuGroup(en?'Accounts':'الحسابات', [
    menuRow('id="openCategories"','tag',t('editCategories')),
    menuRow('id="openProfitRates"','percent',t('profitRatesNav'))]);
  html += menuGroup(en?'Data':'البيانات', [
    menuRow('id="exportBackup"','download',t('export'),''),
    menuRow('id="importBackupBtn"','upload',t('importB'),'')]);
  html += '<input type="file" id="importFileInput" accept="application/json,.pab,.db,.sqlite" style="display:none">';
  html += '<div class="settings-note">النسخة الاحتياطية ملف فيه كل زباينك وحركاتك. وفيك تستورد كمان ملف التطبيق القديم (.pab أو .db).</div>';
  html += menuGroup(en?'Sections':'الأقسام', [
    feature('subAccounts','wallet',state.subAccountsLabel,state.subAccountsEnabled),
    feature('days','calendar',state.daysLabel,state.daysEnabled)]);
  html += menuGroup(en?'This device':'هاد الجهاز', [
    menuRow('id="toggleThemeBtn"','theme',en?'Light mode':'الوضع الفاتح',toggleHtml(state.theme === 'light')),
    menuRow('id="toggleFpBtn"','lock',t('fpLock'),toggleHtml(state.fpLockEnabled)),
    menuRow('id="toggleLangBtn"','globe',en?'Language':'اللغة','<span class="menu-item-value">'+(en?'English':'العربية')+'</span><span class="menu-chevron">‹</span>')]);
  html += locationSectionHtml();
  html += menuGroup('', [
    menuRow('id="openAppInfo"','info',en?'App Info':'معلومات التطبيق'),
    menuRow('id="logoutBtn"','logout',t('logout'),'','danger')]);
  return html + '<div class="by" dir="ltr">Developed by <b>Basel Akkad</b></div></div>';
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
