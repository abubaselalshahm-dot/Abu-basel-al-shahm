// تسجيل الدخول وقفل البصمة

var googleSignInBtn = document.getElementById('googleSignInBtn');
if(googleSignInBtn) googleSignInBtn.addEventListener('click', function(){
  document.getElementById('passError').style.display = 'none';
  var provider = new firebase.auth.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  firebase.auth().signInWithPopup(provider).catch(function(e){
    console.error('sign-in popup failed', e);
    var errEl = document.getElementById('passError');
    errEl.textContent = 'خطأ: ' + e.code + ' — ' + e.message;
    errEl.style.display = 'block';
  });
});

var currentUid = null;
var currentDbRef = null;
var currentConnectedRef = null;

function base64ToBuffer(b64){
  var binary = atob(b64);
  var bytes = new Uint8Array(binary.length);
  for(var i=0;i<binary.length;i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}
function bufferToBase64(buf){
  var bytes = new Uint8Array(buf);
  var binary = '';
  for(var i=0;i<bytes.length;i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}
function enableFingerprintLock(){
  if(!window.PublicKeyCredential || !currentUid){
    alert(state.lang==='en' ? 'Fingerprint lock is not supported on this device/browser.' : 'قفل البصمة مش مدعوم على هالجهاز/المتصفح.');
    return;
  }
  var options = {
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      rp: { name: 'دفتر الشهم' },
      user: { id: crypto.getRandomValues(new Uint8Array(16)), name: currentUid, displayName: currentUid },
      pubKeyCredParams: [{alg:-7, type:'public-key'}, {alg:-257, type:'public-key'}],
      authenticatorSelection: { authenticatorAttachment:'platform', userVerification:'required' },
      timeout: 60000
    }
  };
  navigator.credentials.create(options).then(function(cred){
    var credId = bufferToBase64(cred.rawId);
    try{
      localStorage.setItem('fp-cred-'+currentUid, credId);
      localStorage.setItem('fp-enabled-'+currentUid, '1');
    }catch(e){}
    state.fpLockEnabled = true;
    render();
    alert(state.lang==='en' ? 'Fingerprint lock enabled.' : 'تفعّل قفل البصمة.');
  }).catch(function(err){
    console.error('fp enroll failed', err);
    alert(state.lang==='en' ? 'Could not enable fingerprint lock on this device.' : 'ما قدرنا نفعّل قفل البصمة على هالجهاز.');
  });
}
function checkFingerprintGate(uid, proceedCallback){
  var enabled = false;
  try{ enabled = localStorage.getItem('fp-enabled-'+uid) === '1'; }catch(e){}
  state.fpLockEnabled = enabled;
  var credId = null;
  try{ credId = localStorage.getItem('fp-cred-'+uid); }catch(e){}
  if(!enabled || !credId || !window.PublicKeyCredential){ proceedCallback(); return; }
  var fpGate = document.getElementById('fpGate');
  var fpError = document.getElementById('fpError');
  fpGate.style.display = 'flex';
  fpError.style.display = 'none';
  function tryUnlock(){
    fpError.style.display = 'none';
    navigator.credentials.get({
      publicKey: {
        challenge: crypto.getRandomValues(new Uint8Array(32)),
        allowCredentials: [{ id: base64ToBuffer(credId), type: 'public-key' }],
        userVerification: 'required',
        timeout: 60000
      }
    }).then(function(){
      fpGate.style.display = 'none';
      proceedCallback();
    }).catch(function(err){
      console.error('fp unlock failed', err);
      fpError.style.display = 'block';
    });
  }
  document.getElementById('fpRetryBtn').onclick = tryUnlock;
  document.getElementById('fpSkipBtn').onclick = function(){
    fpGate.style.display = 'none';
    firebase.auth().signOut();
  };
  tryUnlock();
}

function detachCurrentListeners(){
  if(currentDbRef) currentDbRef.off();
  if(currentConnectedRef) currentConnectedRef.off();
  currentDbRef = null; currentConnectedRef = null;
  dbRef = null; syncBase = null; syncInFlight = false; clearTimeout(syncRetryTimer);
}

function resetAppState(){
  state.customers = [];
  state.transactions = [];
  state.accountEntries = [];
  state.dayAssignments = {};
  ensureDayAssignments();
  state.profitRates = {};
  ensureProfitRates();
  state.categories = undefined;
  ensureCategories();
  state.editingCategoryKey = null;
  state.storeName = '';
  state.storeLogo = '';
  state.notifyWhatsapp = '';
  state.currencyNames = {from:'ل.س', to:'ل.س.ج'};
  state.currencyRate = 100;
  state.currencyOp = 'divide';
  state.currencyConverted = false;
  state.subAccountsEnabled = true;
  state.subAccountsLabel = 'الحسابات الفرعية';
  state.daysEnabled = true;
  state.daysLabel = 'أيام اللمة';
  state.pendingSync = false;
  state.loaded = false;
  state.screen = 'customers-list';
  state.activeCustomerId = null;
  state.activeAccount = null;
  state.activeDay = null;
  state.search = '';
  state.modal = null;
  state.confirm = null;
  state.drawerOpen = false;
  navStack.length = 0;
  render();
}
