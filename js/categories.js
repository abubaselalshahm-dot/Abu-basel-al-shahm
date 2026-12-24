// التصنيفات

function ensureCategories(){
  // بس نزرع الافتراضيات لو الحقل مش موجود إطلاقاً (أول مرة، أو نسخة قديمة).
  // لو المستخدم حذف كل التصنيفات قصداً (مصفوفة فاضية)، منحترم قراره وما منرجعهن.
  if(!Array.isArray(state.categories)){
    state.categories = DEFAULT_CATEGORIES.map(function(c){ return Object.assign({}, c); });
  }
}
function subAccountCategories(){
  return (state.categories||[]).filter(function(c){ return c.isSubAccount; });
}
function getCategory(key){
  if(!key || key === 'none') return {key:'none', label:'بدون تصنيف', isSubAccount:false, color:'#93A2A6'};
  var found = (state.categories||[]).find(function(c){ return c.key === key; });
  if(found) return found;
  return {key:key, label:key, isSubAccount:false, color:'#93A2A6'}; // تصنيف محذوف - نعرضه بشكل عام بدل ما نكسر العرض
}
function categoryGridHtml(selected, dataAttr){
  var html = '<div class="cat-grid">';
  html += '<div class="cat-opt'+(selected==='none'?' selected':'')+'" data-'+dataAttr+'="none"><span class="dot" style="background:#93A2A6;"></span>بدون تصنيف</div>';
  (state.categories||[]).forEach(function(c){
    html += '<div class="cat-opt'+(selected===c.key?' selected':'')+'" data-'+dataAttr+'="'+c.key+'"><span class="dot" style="background:'+c.color+';"></span>'+escapeHtml(c.label)+'</div>';
  });
  html += '</div>';
  return html;
}

function renderCategoriesSheet(){
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-title">تعديل التصنيفات</div>';
  html += '    <div class="sheet-text">هاي كل التصنيفات يلي بتقدر تختارها لما تسجل حركة "منصرف". أي تصنيف محدد كـ"حساب فرعي" بيطلع بصفحة الحسابات الفرعية وبيجمع حركاته تلقائياً. حذف تصنيف ما بيمسح الحركات القديمة المسجلة فيه - بس بيوقف ظهوره كخيار لحركة جديدة.</div>';
  html += '    <div style="display:flex;flex-direction:column;gap:8px;max-height:48vh;overflow-y:auto;">';
  if((state.categories||[]).length === 0){
    html += '<div class="empty" style="padding:20px;">ما في تصنيفات بعد.</div>';
  } else {
    state.categories.forEach(function(c){
      html += '<div class="customer-card" style="cursor:default;">';
      html += '  <div class="customer-info"><div class="customer-name">'+escapeHtml(c.label)+'</div><div class="chips"><span class="chip chip-c" style="background:'+hexAlpha(c.color,0.15)+';--c:'+c.color+';">'+(c.isSubAccount?'حساب فرعي':'تصنيف عادي')+'</span></div></div>';
      html += '  <div style="display:flex;gap:6px;">';
      html += '    <button class="icon-btn" data-edit-category="'+c.key+'" style="width:34px;height:34px;font-size:15px;">✎</button>';
      html += '    <button class="icon-btn" data-delete-category="'+c.key+'" style="width:34px;height:34px;font-size:15px;color:var(--danger);">🗑</button>';
      html += '  </div>';
      html += '</div>';
    });
  }
  html += '    </div>';
  html += '    <div class="sheet-actions" style="margin-top:14px;"><button class="btn btn-accent" id="addNewCategory">+ إضافة تصنيف جديد</button></div>';
  html += '    <div class="sheet-actions" style="margin-top:8px;"><button class="btn btn-ghost" id="closeCategoriesSheet">إغلاق</button></div>';
  html += '  </div>';
  html += '</div>';
  return html;
}

function renderCategoryFormSheet(){
  var editing = state.editingCategoryKey && state.editingCategoryKey !== 'new';
  var cat = editing ? state.categories.find(function(c){ return c.key === state.editingCategoryKey; }) : null;
  var isSub = !!state.categoryFormIsSub;
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-title">'+(editing?'تعديل التصنيف':'إضافة تصنيف جديد')+'</div>';
  html += '    <div class="field"><label>اسم التصنيف</label><input id="categoryLabel" placeholder="مثال: كاش سوريا" value="'+escapeHtml(cat?cat.label:'')+'" autofocus></div>';
  html += '    <div class="field"><label>هل هاد التصنيف حساب فرعي؟ (بيطلع بصفحة الحسابات الفرعية ويجمع حركاته)</label>';
  html += '      <div class="toggle-row">';
  html += '        <div class="toggle-opt '+(isSub?'active-in':'')+'" data-cat-is-sub="yes">أيوا، حساب فرعي</div>';
  html += '        <div class="toggle-opt '+(!isSub?'active-out':'')+'" data-cat-is-sub="no">لأ، تصنيف عادي بس</div>';
  html += '      </div>';
  html += '    </div>';
  html += '    <div class="sheet-actions">';
  html += '      <button class="btn btn-ghost" id="cancelCategoryForm">إلغاء</button>';
  html += '      <button class="btn btn-accent" id="saveCategoryForm">'+(editing?'حفظ التعديلات':'إضافة التصنيف')+'</button>';
  html += '    </div>';
  html += '  </div>';
  html += '</div>';
  return html;
}
