// اللغة والمظهر وزر الرجوع

// ---------- اللغة والمظهر (تفضيلات جهاز، مش مرتبطة بالحساب) ----------
var TRANSLATIONS = {
  customers:{ar:'الزباين', en:'Customers'}, subAccounts:{ar:'الحسابات الفرعية', en:'Sub-accounts'},
  days:{ar:'أيام اللمة', en:'Collection Days'}, profitNav:{ar:'الأرباح', en:'Profits'},
  menu:{ar:'القائمة', en:'Menu'}, close:{ar:'إغلاق', en:'Close'}, cancel:{ar:'إلغاء', en:'Cancel'},
  settingsNav:{ar:'الإعدادات', en:'Settings'},
  save:{ar:'حفظ', en:'Save'}, addCustomer:{ar:'+ إضافة زبون', en:'+ Add Customer'},
  searchPh:{ar:'بحث بالاسم أو الكود…', en:'Search by name or code…'},
  backupTitle:{ar:'نسخة احتياطية', en:'Backup'}, calc:{ar:'آلة حاسبة', en:'Calculator'},
  totalOwed:{ar:'إجمالي المستحق على الزباين', en:'Total owed by customers'},
  out:{ar:'منصرف', en:'Out'}, income:{ar:'وارد', en:'In'}, due:{ar:'مستحق', en:'Due'},
  creditBal:{ar:'رصيد لصالحه', en:'In credit'}, settled:{ar:'مسدد', en:'Settled'},
  all:{ar:'الكل', en:'All'}, debtors:{ar:'مديونين', en:'Debtors'}, above:{ar:'فوق مبلغ', en:'Above amount'},
  logout:{ar:'تسجيل خروج', en:'Log out'}, editCategories:{ar:'تعديل التصنيفات', en:'Edit Categories'},
  profitRatesNav:{ar:'نسب الأرباح', en:'Profit Rates'}, export:{ar:'تنزيل نسخة احتياطية', en:'Download Backup'},
  importB:{ar:'استيراد نسخة احتياطية', en:'Import Backup'}, dailySummary:{ar:'ملخص اليوم', en:"Today's Summary"},
  language:{ar:'English', en:'العربية'}, theme:{ar:'الوضع الفاتح', en:'Dark Mode'},
  storeProfile:{ar:'ملف المحل', en:'Store Profile'}, fpLock:{ar:'قفل بالبصمة', en:'Fingerprint Lock'}
};
function t(key){ var e = TRANSLATIONS[key]; if(!e) return key; return e[state.lang] || e.ar; }
try{
  state.theme = localStorage.getItem('ui-theme') || 'dark';
  state.lang = localStorage.getItem('ui-lang') || 'ar';
  state.currencyView = 'from';
}catch(e){}
function applyUiPrefs(){
  document.body.setAttribute('data-theme', state.theme);
  document.querySelector('meta[name="theme-color"]').setAttribute('content', state.theme === 'light' ? '#f1f1f3' : '#1b1c1f');
  document.documentElement.setAttribute('dir', state.lang === 'en' ? 'ltr' : 'rtl');
  document.documentElement.setAttribute('lang', state.lang);
}
applyUiPrefs();

// ---------- سجل التنقل الداخلي (لجعل زر الرجوع بالموبايل يرجع لصفحة سابقة بدل ما يطلع من التطبيق) ----------
var UI_NAV_FIELDS = ['screen','activeCustomerId','activeAccount','activeDay','daySearch','search',
  'editingCustomerId','editingTxId','editingEntryId','txType','txNetwork','txFormOpen','entryType','entryFormOpen'];
var navStack = [];
function captureUIState(){
  var snap = {};
  UI_NAV_FIELDS.forEach(function(k){ snap[k] = state[k]; });
  return snap;
}
function pushNavSnapshot(overrides){
  var snap = captureUIState();
  if(overrides) Object.keys(overrides).forEach(function(k){ snap[k] = overrides[k]; });
  navStack.push(snap);
  try{ history.pushState({navMarker:navStack.length}, '', location.href); }catch(e){}
}
function pushCurrentAsHistoryOnly(){
  try{ history.pushState({}, '', location.href); }catch(e){}
}
window.addEventListener('popstate', function(){
  // إذا في نافذة منبثقة أو قائمة أو تأكيد مفتوح، الرجوع بيسكرها بس وما بيغيّر الصفحة
  if(state.modal){ state.modal = null; render(); pushCurrentAsHistoryOnly(); return; }
  if(state.confirm){ state.confirm = null; render(); pushCurrentAsHistoryOnly(); return; }
  if(state.txFormOpen || state.entryFormOpen){ state.txFormOpen = state.entryFormOpen = false; render(); pushCurrentAsHistoryOnly(); return; }
  if(navStack.length){
    var prev = navStack.pop();
    Object.keys(prev).forEach(function(k){ state[k] = prev[k]; });
    render();
  }
  // إذا ما في شي بالسجل، بيترك السلوك الافتراضي (يقفل التطبيق) - هيك طبيعي بالشاشة الرئيسية
});
