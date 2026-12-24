// الحفظ على الجهاز والمزامنة مع السيرفر (انتبه عند التعديل)

var LOCAL_KEY = 'ledger-local-cache-v1'; // بيتغير ليصير خاص بكل حساب لما يسجل دخوله (شوفي onAuthStateChanged)

function saveLocalCache(){
  try{
    localStorage.setItem(LOCAL_KEY, JSON.stringify({
      customers: state.customers,
      transactions: state.transactions,
      accountEntries: state.accountEntries,
      dayAssignments: state.dayAssignments,
      profitRates: state.profitRates,
      categories: state.categories,
      storeName: state.storeName,
      storeLogo: state.storeLogo,
      notifyWhatsapp: state.notifyWhatsapp,
      currencyNames: state.currencyNames,
      currencyRate: state.currencyRate,
      currencyOp: state.currencyOp,
      currencyConverted: state.currencyConverted,
      subAccountsEnabled: state.subAccountsEnabled,
      subAccountsLabel: state.subAccountsLabel,
      daysEnabled: state.daysEnabled,
      daysLabel: state.daysLabel,
      pendingSync: state.pendingSync,
      syncBase: state.pendingSync ? syncBase : undefined
    }));
  }catch(e){ console.error('local cache save failed', e); }
}

function loadLocalCache(){
  try{
    var raw = localStorage.getItem(LOCAL_KEY);
    if(raw){
      var data = JSON.parse(raw);
      state.customers = data.customers || [];
      state.transactions = data.transactions || [];
      state.accountEntries = data.accountEntries || [];
      state.dayAssignments = data.dayAssignments || {};
      ensureDayAssignments();
      state.profitRates = data.profitRates || {};
      ensureProfitRates();
      state.categories = data.categories;
      ensureCategories();
      state.storeName = data.storeName || '';
      state.storeLogo = data.storeLogo || '';
      state.notifyWhatsapp = data.notifyWhatsapp || '';
      state.currencyNames = data.currencyNames || {from:'ل.س', to:'ل.س.ج'};
      state.currencyRate = (typeof data.currencyRate === 'number') ? data.currencyRate : 100;
      state.currencyOp = data.currencyOp || 'divide';
      state.currencyConverted = !!data.currencyConverted;
      state.subAccountsEnabled = (typeof data.subAccountsEnabled === 'boolean') ? data.subAccountsEnabled : true;
      state.subAccountsLabel = data.subAccountsLabel || 'الحسابات الفرعية';
      state.daysEnabled = (typeof data.daysEnabled === 'boolean') ? data.daysEnabled : true;
      state.daysLabel = data.daysLabel || 'أيام اللمة';
      state.pendingSync = !!data.pendingSync;
      syncBase = state.pendingSync ? (data.syncBase || null) : ledgerHashes(currentLedger());
      return true;
    }
  }catch(e){ console.error('local cache load failed', e); }
  return false;
}

// ===== المزامنة بالدمج =====
// بدل ما نستبدل الدفتر كله عالسيرفر، منقارن ٣ نسخ: آخر نسخة متزامنة (بصمات
// syncBase)، ونسخة هالجهاز، ونسخة السيرفر. ومنرفع بس يلي تغيّر على هالجهاز،
// فشغل الأجهزة التانية ما بينمسح.
var SYNC_LISTS = {customers:'id', transactions:'id', accountEntries:'id', categories:'key'};
var SYNC_FIELDS = ['storeName','storeLogo','notifyWhatsapp','currencyNames','currencyRate','currencyOp','currencyConverted','subAccountsEnabled','subAccountsLabel','daysEnabled','daysLabel'];
var syncBase = null;       // بصمات آخر نسخة متزامنة (null = ما منعرفها)
var syncRev = 0;           // بيزيد مع كل تعديل محلي
var syncInFlight = false;
var syncRetryTimer = null;

function syncToArray(v){
  if(!v) return [];
  var arr = Array.isArray(v) ? v : Object.keys(v).map(function(k){ return v[k]; });
  return arr.filter(function(x){ return x !== null && x !== undefined; });
}
// نص ثابت للمقارنة: ترتيب الحقول ما بيأثر، والفاضي بينشال لأن فايربيز ما بيخزنه.
function syncCanon(v){
  if(v === null || v === undefined || (typeof v === 'number' && !isFinite(v))) return '';
  if(typeof v !== 'object') return JSON.stringify(v);
  var parts = Object.keys(v).sort().map(function(k){
    var c = syncCanon(v[k]); return c ? JSON.stringify(k) + ':' + c : '';
  }).filter(Boolean);
  return parts.length ? '{' + parts.join(',') + '}' : '';
}
function syncHash(v){
  if(v === undefined) return undefined;
  var str = syncCanon(v), h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for(var i=0;i<str.length;i++){
    var ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1>>>16), 2246822507) ^ Math.imul(h2 ^ (h2>>>13), 3266489909);
  h2 = Math.imul(h2 ^ (h2>>>16), 2246822507) ^ Math.imul(h1 ^ (h1>>>13), 3266489909);
  return (h2>>>0).toString(36) + '.' + (h1>>>0).toString(36);
}
function normalizeLedger(data){
  data = data || {};
  var d = {
    customers: syncToArray(data.customers),
    transactions: syncToArray(data.transactions),
    accountEntries: syncToArray(data.accountEntries),
    dayAssignments: {},
    profitRates: Object.assign({}, data.profitRates || {}),
    categories: data.categories ? syncToArray(data.categories) : DEFAULT_CATEGORIES.map(function(c){ return Object.assign({}, c); }),
    storeName: data.storeName || '',
    storeLogo: data.storeLogo || '',
    notifyWhatsapp: data.notifyWhatsapp || '',
    currencyNames: data.currencyNames || {from:'ل.س', to:'ل.س.ج'},
    currencyRate: (typeof data.currencyRate === 'number') ? data.currencyRate : 100,
    currencyOp: data.currencyOp || 'divide',
    currencyConverted: !!data.currencyConverted,
    subAccountsEnabled: (typeof data.subAccountsEnabled === 'boolean') ? data.subAccountsEnabled : true,
    subAccountsLabel: data.subAccountsLabel || 'الحسابات الفرعية',
    daysEnabled: (typeof data.daysEnabled === 'boolean') ? data.daysEnabled : true,
    daysLabel: data.daysLabel || 'أيام اللمة'
  };
  var days = data.dayAssignments || {};
  DAY_KEYS.forEach(function(k){ d.dayAssignments[k] = syncToArray(days[k]); });
  d.categories.forEach(function(c){ if(c.isSubAccount && typeof d.profitRates[c.key] !== 'number') d.profitRates[c.key] = 0; });
  return d;
}
function currentLedger(){
  return normalizeLedger(JSON.parse(JSON.stringify(state, function(k, v){ return k === 'confirm' ? undefined : v; })));
}
// كل سجل بمفتاحه. لو تكرر نفس المفتاح منميزه برقم حتى ما يضيع ولا سجل.
function syncIndex(list, key){
  var map = new Map(), seen = {};
  list.forEach(function(item){
    var id = String(item[key]); seen[id] = (seen[id]||0) + 1;
    map.set(seen[id] > 1 ? id + '#' + seen[id] : id, item);
  });
  return map;
}
function ledgerMaps(d){
  var m = {};
  Object.keys(SYNC_LISTS).forEach(function(n){ m[n] = syncIndex(d[n], SYNC_LISTS[n]); });
  DAY_KEYS.forEach(function(k){ m['day:'+k] = new Map(d.dayAssignments[k].map(function(id){ return [String(id), id]; })); });
  m.profitRates = new Map(Object.keys(d.profitRates).map(function(k){ return [k, d.profitRates[k]]; }));
  m.fields = new Map(SYNC_FIELDS.map(function(k){ return [k, d[k]]; }));
  return m;
}
function ledgerHashes(d){
  var maps = ledgerMaps(d), out = {};
  Object.keys(maps).forEach(function(n){ out[n] = {}; maps[n].forEach(function(v, k){ out[n][k] = syncHash(v); }); });
  return out;
}
function mergeMap(base, local, remote){
  var out = new Map();
  function pick(k){
    var L = local.get(k), R = remote.get(k);
    var b = base[k], l = syncHash(L), r = syncHash(R);
    if(l === b) return R;              // ما تغيّر هون: خود نسخة السيرفر (حتى لو محذوف)
    if(r === b || l === r) return L;   // تغيّر هون بس
    return L === undefined ? R : L;    // تعديل بالجهتين: ما منحذف شي معدّل، والأحدث رفعاً بيمشي
  }
  remote.forEach(function(_, k){ var v = pick(k); if(v !== undefined) out.set(k, v); });
  local.forEach(function(_, k){ if(remote.has(k)) return; var v = pick(k); if(v !== undefined) out.set(k, v); });
  return out;
}
function mergeLedger(base, local, remote){
  var lm = ledgerMaps(local), rm = ledgerMaps(remote), m = {}, d = {dayAssignments:{}, profitRates:{}};
  Object.keys(lm).forEach(function(n){
    // بدون نسخة مرجعية (جهاز جديد): إعدادات السيرفر هي الأصل، والسجلات بتنجمع.
    if(!base && (n === 'fields' || n === 'profitRates' || n === 'categories')) m[n] = rm[n];
    else m[n] = mergeMap((base && base[n]) || {}, lm[n], rm[n]);
  });
  Object.keys(SYNC_LISTS).forEach(function(n){ d[n] = Array.from(m[n].values()); });
  // زبون انحذف من جهاز، وجهاز تاني سجّله حركة: منرجّع الزبون حتى ما تضيع الحركة.
  var have = {};
  d.customers.forEach(function(c){ have[c.id] = true; });
  d.transactions.forEach(function(t){
    if(have[t.customerId]) return;
    var c = lm.customers.get(String(t.customerId)) || rm.customers.get(String(t.customerId));
    if(c){ d.customers.push(c); have[t.customerId] = true; }
  });
  DAY_KEYS.forEach(function(k){ d.dayAssignments[k] = Array.from(m['day:'+k].values()); });
  m.profitRates.forEach(function(v, k){ d.profitRates[k] = v; });
  m.fields.forEach(function(v, k){ d[k] = v; });
  return normalizeLedger(d);
}

function pushToFirebase(){
  if(!dbRef || syncInFlight) return;
  clearTimeout(syncRetryTimer);
  var ref = dbRef, sentRev = 0, sentHashes = null;
  syncInFlight = true;
  ref.transaction(function(current){
    if(ref !== dbRef) return; // تبدّل الحساب
    var local = currentLedger();
    sentRev = syncRev; sentHashes = ledgerHashes(local);
    var out = current ? mergeLedger(syncBase, local, normalizeLedger(current)) : local;
    out = JSON.parse(JSON.stringify(out));
    out.updatedAt = Date.now();
    return out;
  }, undefined, false).then(function(res){
    if(ref !== dbRef) return;
    syncInFlight = false;
    if(!res.committed) return;
    var server = normalizeLedger(res.snapshot.val());
    // إذا انضاف شي عهالجهاز أثناء الرفع، منحافظ عليه ومنرفعه بعدها.
    Object.assign(state, mergeLedger(sentHashes, currentLedger(), server));
    syncBase = ledgerHashes(server);
    state.pendingSync = syncRev !== sentRev;
    saveLocalCache();
    renderKeepingInputs();
    if(state.pendingSync) pushToFirebase();
    else ref.once('value').then(function(s){ if(ref === dbRef) applyServerSnapshot(s); }).catch(function(){});
  }).catch(function(e){
    if(ref !== dbRef) return;
    console.error('firebase push failed (probably offline)', e);
    syncInFlight = false;
    state.pendingSync = true;
    saveLocalCache();
    syncRetryTimer = setTimeout(function(){ if(state.pendingSync) pushToFirebase(); }, 15000);
  });
}

function applyServerSnapshot(snapshot){
  // إذا في تعديلات محلية لسا ما ترفعت، ما منستبدلها: الدمج بيصير وقت الرفع.
  if(state.pendingSync) return;
  var data = snapshot.val();
  if(data){
    var server = normalizeLedger(data), hashes = ledgerHashes(server);
    var same = syncBase && JSON.stringify(hashes) === JSON.stringify(syncBase);
    syncBase = hashes;
    if(same) return;
    Object.assign(state, server);
  }
  saveLocalCache();
  renderKeepingInputs();
}

// كل حركة تسجيل بتنحفظ محلياً فوراً (تشتغل حتى بدون نت)، وبعدين
// بتحاول تترفع عالسيرفر. إذا ما في نت، بتضل محفوظة عندك وبترفع
// تلقائياً أول ما يرجع الاتصال.
function persist(){
  syncRev++;
  state.pendingSync = true;
  saveLocalCache();
  pushToFirebase();
}

function load(){
  var hadLocal = loadLocalCache();
  state.loaded = true;
  render();

  if(!dbRef) return;

  currentConnectedRef = firebase.database().ref('.info/connected');
  currentConnectedRef.on('value', function(snap){
    var online = snap.val() === true;
    if(online && state.pendingSync){
      pushToFirebase();
    }
  });

  currentDbRef = dbRef;
  dbRef.on('value', applyServerSnapshot, function(err){
    console.error('sync load failed', err);
    state.loaded = true; render();
  });
}

function syncBadge(){
  if(state.pendingSync){
    return '<span style="font-size:10.5px; color:var(--debt); border:1px solid rgba(227,132,85,0.4); background:rgba(227,132,85,0.12); padding:2px 7px; border-radius:6px; margin-inline-start:8px;">بانتظار الاتصال…</span>';
  }
  return '<span style="font-size:10.5px; color:var(--credit); border:1px solid rgba(116,187,142,0.4); background:rgba(116,187,142,0.12); padding:2px 7px; border-radius:6px; margin-inline-start:8px;">متزامن ✓</span>';
}
