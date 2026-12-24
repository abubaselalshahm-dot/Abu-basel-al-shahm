// إعدادات Firebase، التصنيفات الافتراضية، وحالة التطبيق

var firebaseConfig = {
  apiKey: "AIzaSyDbROv4I15FqbQ9g3euQIuxWzUejLbTjGc",
  authDomain: "basel-3535d.firebaseapp.com",
  databaseURL: "https://basel-3535d-default-rtdb.firebaseio.com",
  projectId: "basel-3535d",
  storageBucket: "basel-3535d.firebasestorage.app",
  messagingSenderId: "800069340051",
  appId: "1:800069340051:web:25732cf869a8efc22f3666"
};
var dbRef = null;
try{
  firebase.initializeApp(firebaseConfig);
}catch(e){ console.error('firebase init failed', e); }

// التصنيفات صارت ديناميكية بالكامل (تقدر تضيف/تعدّل/تحذف أي وحدة منها، حتى الافتراضية).
// هاي بس القيم يلي بتتزرع أول مرة (لزبون جديد أو نسخة قديمة ما كان فيها هالحقل بعد).
var DEFAULT_CATEGORIES = [
  {key:'mtn', label:'MTN', isSubAccount:true, color:'#FFCC00'},
  {key:'syriatel', label:'سيريتل', isSubAccount:true, color:'#E4032E'},
  {key:'fatura_mtn', label:'فاتورة MTN', isSubAccount:true, color:'#FFCC00'},
  {key:'fatura_syriatel', label:'فاتورة سيريتل', isSubAccount:true, color:'#E4032E'},
  {key:'yalla_go', label:'يلا جو', isSubAccount:true, color:'#5DA9E9'},
  {key:'cash_mtn', label:'كاش MTN', isSubAccount:false, color:'#CB9152'},
  {key:'cash_syriatel', label:'كاش سيريتل', isSubAccount:false, color:'#CB9152'},
  {key:'sham_cash', label:'شام كاش', isSubAccount:false, color:'#CB9152'},
  {key:'usd', label:'دولار', isSubAccount:false, color:'#74BB8E'}
];
var CATEGORY_PALETTE = ['#FFCC00','#E4032E','#5DA9E9','#74BB8E','#CB9152','#D5654E','#9B8AFB','#F0705F','#4FD1C5','#F2B138'];
var DAYS = [
  {key:'sunday', label:'الأحد'},
  {key:'monday', label:'الاثنين'},
  {key:'tuesday', label:'الثلاثاء'},
  {key:'wednesday', label:'الأربعاء'},
  {key:'thursday', label:'الخميس'},
  {key:'friday', label:'الجمعة'},
  {key:'saturday', label:'السبت'}
];
var DAY_KEYS = DAYS.map(function(d){ return d.key; });

var state = {
  customers: [],
  transactions: [],
  accountEntries: [],
  dayAssignments: {},
  categories: undefined,
  editingCategoryKey: null,
  categoryFormIsSub: true,
  screen: 'customers-list', // customers-list | customer-detail | accounts-list | account-detail | days-list | day-detail
  activeCustomerId: null,
  activeAccount: null,
  activeDay: null,
  daySearch: '',
  dayIncomeCustomerId: null,
  drawerOpen: false,
  search: '',
  modal: null, // add-customer | edit-customer | edit-tx | edit-entry | settings | add-day-customer
  editingCustomerId: null,
  editingTxId: null,
  editingEntryId: null,
  txType: 'out',
  txNetwork: 'none',
  txFormOpen: false,
  entryType: 'out',
  entryFormOpen: false,
  confirm: null, // {message, type, id}
  loaded: false,
  pendingSync: false,
  currencyNames: {from:'ل.س', to:'ل.س.ج'},
  currencyRate: 100,
  currencyOp: 'divide', // divide | multiply
  currencyConverted: false,
  currencyView: 'from',
  subAccountsEnabled: true,
  subAccountsLabel: 'الحسابات الفرعية',
  daysEnabled: true,
  daysLabel: 'أيام اللمة',
  renameFeatureKey: null,
  revealedChips: {},
  calc: { display: '0', prev: null, op: null, waitingNew: false },
  selectedStatementTxIds: [],
  profitRates: {},
  profitPeriod: 'all',
  theme: 'light',
  lang: 'ar',
  storeName: '',
  storeLogo: '',
  notifyWhatsapp: '',
  listFilter: 'all', // all | debt | settled | above
  filterAmount: '',
  fpLockEnabled: false,
  fpUnlocked: false,
  editingFollowUpCustomerId: null
};
