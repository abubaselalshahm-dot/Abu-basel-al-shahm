// تشغيل التطبيق (لازم يضل آخر ملف)

ensureDayAssignments();
ensureCategories();

firebase.auth().onAuthStateChanged(function(user){
  if(user){
    if(currentUid === user.uid){
      document.getElementById('passGate').style.display = 'none';
      return; // نفس الحساب، ما تغيّر شي
    }
    locStop();
    detachCurrentListeners();
    resetAppState();
    currentUid = user.uid;
    dbRef = firebase.database().ref('users/' + user.uid + '/ledger-data');
    LOCAL_KEY = 'ledger-local-cache-v1-' + user.uid;
    document.getElementById('passGate').style.display = 'none';
    try{ history.replaceState({navMarker:0}, '', location.href); }catch(e){}
    checkFingerprintGate(user.uid, load);
    locStart();
  } else {
    currentUid = null;
    locStop();
    detachCurrentListeners();
    resetAppState();
    document.getElementById('passGate').style.display = 'flex';
  }
});

if('serviceWorker' in navigator){
  window.addEventListener('load', function(){
    navigator.serviceWorker.register('sw.js').catch(function(e){ console.error('sw register failed', e); });
  });
}
