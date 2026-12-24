// موقع الأجهزة وتنبيه العمليات الجديدة

// ===== موقع الأجهزة (اختياري، لكل جهاز لحاله) =====
var locRef = null, locTimer = null, locDevices = {};
function locDeviceId(){ var id = localStorage.getItem('loc-device-id'); if(!id){ id = 'd' + Math.random().toString(36).slice(2,9); localStorage.setItem('loc-device-id', id); } return id; }
function locEnabled(){ return localStorage.getItem('loc-enabled') === '1'; }
function locName(){ return localStorage.getItem('loc-name') || ('جهاز ' + locDeviceId().slice(-3)); }
function locPush(){
  if(!locEnabled() || !currentUid || !navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(function(p){
    firebase.database().ref('users/' + currentUid + '/devices/' + locDeviceId()).set({name: locName(), lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy||0), ts: Date.now()}).catch(function(){});
  }, function(){}, {enableHighAccuracy:true, timeout:15000, maximumAge:60000});
}
function locStart(){
  locStop();
  if(!currentUid) return;
  locRef = firebase.database().ref('users/' + currentUid + '/devices');
  locRef.on('value', function(s){ locDevices = s.val() || {}; if(state.screen === 'settings') renderKeepingInputs(); });
  if(!localStorage.getItem('act-seen-init')){ localStorage.setItem('act-seen-init','1'); firebase.database().ref('users/' + currentUid + '/activity').once('value').then(function(sn){ var ids = []; sn.forEach(function(ch){ ids.push(ch.key); }); actMarkSeen(ids); }).catch(function(){}); }
  actRef = firebase.database().ref('users/' + currentUid + '/activity').limitToLast(30);
  actRef.on('value', function(sn){
    var before = actUnseen().length; actItems = [];
    sn.forEach(function(ch){ var v = ch.val(); if(v){ v.id = ch.key; actItems.push(v); } });
    if(actUnseen().length !== before && !state.modal && !state.txFormOpen && !state.entryFormOpen) renderKeepingInputs();
  });
  locPush();
  locTimer = setInterval(function(){ if(!document.hidden) locPush(); }, 120000);
}
// ===== تنبيه العمليات الجديدة من الأجهزة التانية =====
var actRef = null, actItems = [];
function logActivity(tx){
  if(!currentUid || !tx) return;
  var c = state.customers.find(function(x){ return x.id === tx.customerId; });
  firebase.database().ref('users/' + currentUid + '/activity/' + tx.id).set({
    customerId: tx.customerId, customerName: c ? c.name : '', type: tx.type, amount: txTotal(tx),
    desc: tx.description || '', device: locDeviceId(), deviceName: locName(), ts: Date.now()
  }).catch(function(){});
}
function actSeen(){ try{ return JSON.parse(localStorage.getItem('act-seen') || '{}'); }catch(_){ return {}; } }
function actMarkSeen(ids){ var m = actSeen(); ids.forEach(function(i){ m[i] = 1; }); var k = Object.keys(m); if(k.length > 200) k.slice(0, k.length-200).forEach(function(x){ delete m[x]; }); localStorage.setItem('act-seen', JSON.stringify(m)); }
function actUnseen(){ var m = actSeen(), me = locDeviceId(); return actItems.filter(function(a){ return a.device !== me && !m[a.id]; }).sort(function(a,b){ return b.ts - a.ts; }); }
function activityBannerHtml(){
  var list = actUnseen(); if(!list.length) return '';
  var h = '<div style="margin:12px 20px 0;padding:10px 14px;background:rgba(90,160,230,0.12);border:1px solid rgba(90,160,230,0.4);border-radius:10px;font-size:12.5px;color:var(--ink);">';
  h += '<div style="display:flex;justify-content:space-between;align-items:center;font-weight:700;margin-bottom:6px;"><span>🔔 عمليات جديدة</span><span data-act-dismiss="1" style="cursor:pointer;padding:0 6px;">✕</span></div>';
  h += '<div style="display:flex;flex-direction:column;gap:6px;">';
  list.slice(0,8).forEach(function(a){
    h += '<div data-act-goto="'+a.id+'" data-cid="'+a.customerId+'" style="cursor:pointer;line-height:1.7;"><b>'+escapeHtml(a.customerName||'')+'</b> — '+(a.type==='in'?'وارد':'منصرف')+' '+fmtRaw(a.amount)+(a.desc?' ('+escapeHtml(a.desc)+')':'')+' <span style="color:var(--ink-dim);font-size:11px;">'+escapeHtml(a.deviceName||'')+' · '+new Date(a.ts).toLocaleTimeString('ar',{hour:'2-digit',minute:'2-digit'})+'</span></div>';
  });
  return h + '</div></div>';
}
document.addEventListener('click', function(e){
  var d = e.target.closest && e.target.closest('[data-act-dismiss]');
  if(d){ actMarkSeen(actUnseen().map(function(a){ return a.id; })); render(); return; }
  var g = e.target.closest && e.target.closest('[data-act-goto]');
  if(g){
    actMarkSeen([g.getAttribute('data-act-goto')]);
    var cid = g.getAttribute('data-cid');
    if(state.customers.some(function(c){ return c.id === cid; })){ pushNavSnapshot(); state.activeCustomerId = cid; state.screen = 'customer-detail'; }
    render();
  }
});
function locStop(){ if(actRef){ actRef.off(); actRef = null; } actItems = []; if(locRef){ locRef.off(); locRef = null; } if(locTimer){ clearInterval(locTimer); locTimer = null; } locDevices = {}; }
function locationSectionHtml(){
  var me = locDeviceId(), on = locEnabled(), h = '';
  h += '    <div class="menu-section-label">موقع الأجهزة</div>';
  h += '    <div class="menu-group" style="padding:12px 14px;">';
  h += '      <button class="btn '+(on?'btn-danger':'btn-accent')+'" id="locToggle" style="width:100%;">'+(on?'إيقاف مشاركة موقع هاد الجهاز':'تفعيل مشاركة موقع هاد الجهاز')+'</button>';
  if(on) h += '      <div class="field" style="margin-top:10px;"><label>اسم هاد الجهاز</label><input id="locNameInput" value="'+escapeHtml(locName())+'"></div>';
  var ids = Object.keys(locDevices);
  ids.forEach(function(id){
    var d = locDevices[id]; if(!d) return;
    h += '      <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:8px;"><div><b>'+escapeHtml(d.name||id)+(id===me?' (هاد الجهاز)':'')+'</b><div style="color:var(--ink-dim);font-size:11.5px;">آخر تحديث: '+new Date(d.ts).toLocaleString('ar')+'</div></div><a class="chip chip-cash" target="_blank" rel="noopener" href="https://www.google.com/maps?q='+d.lat+','+d.lng+'" style="text-decoration:none;">افتح بالخريطة</a></div>';
  });
  h += '      <div style="margin-top:10px;font-size:11.5px;color:var(--ink-dim);line-height:1.8;">الموقع بيتحدّث بس والتطبيق مفتوح، وما في تتبع بالخلفية.</div>';
  h += '    </div>';
  return h;
}
document.addEventListener('click', function(e){
  if(!e.target.closest('#locToggle')) return;
  if(locEnabled()){
    localStorage.setItem('loc-enabled','0');
    if(currentUid) firebase.database().ref('users/' + currentUid + '/devices/' + locDeviceId()).remove().catch(function(){});
    render();
  } else {
    localStorage.setItem('loc-enabled','1'); locPush(); render();
  }
});
document.addEventListener('change', function(e){
  if(e.target.id !== 'locNameInput') return;
  localStorage.setItem('loc-name', e.target.value.trim() || ('جهاز ' + locDeviceId().slice(-3)));
  locPush();
});
// تنسيق الأرقام بفواصل أثناء الكتابة (بس لحقول المبالغ)
document.addEventListener('input', function(e){
  var el = e.target;
  if(!el || !el.hasAttribute || !el.hasAttribute('data-money') || el.id === 'filterAmountInput') return;
  var digitsBefore = el.value.slice(0, el.selectionStart).replace(/\D/g,'').length;
  var d = el.value.replace(/\D/g,'');
  el.value = d ? Number(d).toLocaleString('en-US') : '';
  var pos = 0, seen = 0;
  while(pos < el.value.length && seen < digitsBefore){ if(/\d/.test(el.value[pos])) seen++; pos++; }
  try{ el.setSelectionRange(pos,pos); }catch(_){}
});
