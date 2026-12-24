// كشف الحساب وتصديره

function renderSelectStatementSheet(){
  var c = state.customers.find(function(x){ return x.id === state.activeCustomerId; });
  if(!c) return '';
  var txs = customerTx(c.id).slice().reverse();
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-title">اختر العمليات يلي بدك تصدرها</div>';
  html += '    <div class="sheet-actions" style="margin-bottom:12px;">';
  html += '      <button class="btn btn-ghost" id="selectAllTx">تحديد الكل</button>';
  html += '      <button class="btn btn-ghost" id="deselectAllTx">إلغاء التحديد</button>';
  html += '    </div>';
  html += '    <div style="max-height:50vh;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">';
  if(txs.length===0){
    html += '<div class="empty" style="padding:20px;">ما في حركات مسجلة لهاد الزبون.</div>';
  } else {
    txs.forEach(function(t){
      var checked = state.selectedStatementTxIds.indexOf(t.id) !== -1;
      var total = txTotal(t);
      html += '<div class="tx-item" data-toggle-stmt-tx="'+t.id+'" style="cursor:pointer;'+(checked?'border-color:var(--accent);':'')+'">';
      html += '  <div class="tx-left"><div class="tx-desc">'+(checked?'☑':'☐')+' '+escapeHtml(t.description||(t.type==='out'?'منصرف':'وارد'))+'</div>';
      html += '  <div class="tx-meta"><span>'+formatDateTime(t.createdAt)+'</span></div></div>';
      html += '  <div class="tx-right"><div class="tx-amount '+t.type+'">'+(t.type==='out'?'+':'−')+fmt(total)+'</div></div>';
      html += '</div>';
    });
  }
  html += '    </div>';
  html += '    <div class="sheet-actions" style="margin-top:14px;"><button class="btn btn-ghost" id="cancelSelectStmt">إلغاء</button><button class="btn btn-accent" id="continueToExport">متابعة</button></div>';
  html += '  </div>';
  html += '</div>';
  return html;
}

function renderExportChoiceSheet(){
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-title">تصدير كشف حساب</div>';
  html += '    <div class="sheet-text">اخترت '+state.selectedStatementTxIds.length+' حركة. اختر الشكل يلي بدك ترسله للزبون.</div>';
  html += '    <div class="settings-row">';
  html += '      <button class="btn btn-accent" id="exportAsImage">تصدير كصورة</button>';
  html += '      <button class="btn btn-ghost" id="exportAsPdf">تصدير كـ PDF</button>';
  html += '    </div>';
  html += '    <div class="sheet-actions"><button class="btn btn-ghost" id="cancelExportChoice">إلغاء</button></div>';
  html += '  </div>';
  html += '</div>';
  return html;
}

function buildStatementNode(c){
  var selectedTxs = customerTx(c.id).filter(function(t){ return state.selectedStatementTxIds.indexOf(t.id) !== -1; });
  var bal = 0;
  selectedTxs.forEach(function(t){
    var total = txTotal(t);
    bal += (t.type === 'out' ? total : -total);
  });
  var txs = selectedTxs.slice().reverse();
  var wrap = document.createElement('div');
  wrap.className = 'statement-wrap';
  var html = '';
  var logoImg = state.storeLogo ? '<img src="'+state.storeLogo+'" style="width:48px;height:48px;border-radius:10px;object-fit:cover;margin-bottom:8px;">' : '';
  html += '<div class="statement-head">'+logoImg+'<div class="statement-title">'+(state.storeName?escapeHtml(state.storeName):'دفتر الشهم')+'</div><div class="statement-sub">كشف حساب زبون</div></div>';
  html += '<div class="statement-cust">'+escapeHtml(c.name)+'</div>';
  var codesLine = [];
  getCodes(c,'mtn').forEach(function(x){ codesLine.push('MTN'+(x.label?' ('+x.label+')':'')+': '+x.code); });
  getCodes(c,'syr').forEach(function(x){ codesLine.push('سيريتل'+(x.label?' ('+x.label+')':'')+': '+x.code); });
  if(codesLine.length) html += '<div class="statement-sub">'+escapeHtml(codesLine.join(' · '))+'</div>';
  html += '<div class="statement-bal-row"><div><div class="statement-bal-label">'+(bal>0?'إجمالي المستحق (العمليات المختارة)':(bal<0?'إجمالي لصالح الزبون (العمليات المختارة)':'صفر (العمليات المختارة)'))+'</div></div>';
  html += '<div class="statement-bal-value" style="color:'+(bal>0?'#E38455':(bal<0?'#74BB8E':'#ECE8DF'))+';">'+fmt(Math.abs(bal))+' '+escapeHtml(activeCurrencyLabel())+'</div></div>';
  if(txs.length){
    html += '<div style="font-size:12px;color:#93A2A6;margin-bottom:4px;">آخر الحركات</div>';
    txs.forEach(function(t){
      var total = txTotal(t);
      var catLabel = (t.network && t.network !== 'none') ? getCategory(t.network).label : '';
      var desc = escapeHtml(t.description||(t.type==='out'?'منصرف':'وارد')) + (catLabel ? ' <span style="color:#93A2A6;">('+escapeHtml(catLabel)+')</span>' : '');
      html += '<div class="statement-row"><span>'+desc+' · '+formatDateTime(t.createdAt)+'</span><span style="color:'+(t.type==='out'?'#E38455':'#74BB8E')+';font-weight:700;">'+(t.type==='out'?'+':'−')+fmt(total)+'</span></div>';
    });
  }
  html += '<div class="statement-foot">تاريخ الإصدار: '+formatDateTime(Date.now())+'</div>';
  wrap.innerHTML = html;
  document.body.appendChild(wrap);
  return wrap;
}

function shareOrDownload(blob, filename, mime, shareTitle){
  var file = null;
  try{ file = new File([blob], filename, {type: mime}); }catch(e){}
  if(file && navigator.canShare && navigator.canShare({files:[file]})){
    navigator.share({files:[file], title: shareTitle}).catch(function(err){
      console.error('share cancelled/failed', err);
    });
    return;
  }
  // المتصفح ما بيدعم مشاركة الملفات (نادراً على الموبايل) - نرجع لطريقة التنزيل العادية
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
}

function exportStatementAs(type){
  var c = state.customers.find(function(x){ return x.id === state.activeCustomerId; });
  if(!c) return;
  var node = buildStatementNode(c);
  html2canvas(node, {backgroundColor:'#0c1a30', scale:2}).then(function(canvas){
    document.body.removeChild(node);
    var safeName = c.name.replace(/[^\u0600-\u06FFa-zA-Z0-9]+/g,'-');
    if(type === 'image'){
      canvas.toBlob(function(blob){
        shareOrDownload(blob, 'كشف-حساب-'+safeName+'.png', 'image/png', 'كشف حساب '+c.name);
        state.modal = null; render();
      });
    } else {
      var imgData = canvas.toDataURL('image/png');
      var jsPDFCtor = window.jspdf ? window.jspdf.jsPDF : null;
      if(!jsPDFCtor){ alert('تعذّر تحميل أداة PDF، جرب تصدير الصورة بدلها.'); return; }
      var pdf = new jsPDFCtor({ unit:'px', format:[canvas.width, canvas.height] });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      var pdfBlob = pdf.output('blob');
      shareOrDownload(pdfBlob, 'كشف-حساب-'+safeName+'.pdf', 'application/pdf', 'كشف حساب '+c.name);
      state.modal = null; render();
    }
  }).catch(function(e){
    console.error('export failed', e);
    if(document.body.contains(node)) document.body.removeChild(node);
    alert('صار خطأ بالتصدير، جرب مرة تانية.');
  });
}
