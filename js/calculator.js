// الآلة الحاسبة

function renderCalculatorSheet(){
  var html = '';
  html += '<div class="overlay" id="overlay">';
  html += '  <div class="sheet">';
  html += '    <div class="sheet-title">آلة حاسبة</div>';
  html += '    <div class="calc-display">'+escapeHtml(state.calc.display)+'</div>';
  html += '    <div class="calc-grid">';
  html += '      <button class="calc-btn fn" data-calc="clear">AC</button>';
  html += '      <button class="calc-btn fn" data-calc="sign">±</button>';
  html += '      <button class="calc-btn fn" data-calc="percent">%</button>';
  html += '      <button class="calc-btn op" data-calc="divide">÷</button>';
  html += '      <button class="calc-btn" data-calc="7">7</button>';
  html += '      <button class="calc-btn" data-calc="8">8</button>';
  html += '      <button class="calc-btn" data-calc="9">9</button>';
  html += '      <button class="calc-btn op" data-calc="multiply">×</button>';
  html += '      <button class="calc-btn" data-calc="4">4</button>';
  html += '      <button class="calc-btn" data-calc="5">5</button>';
  html += '      <button class="calc-btn" data-calc="6">6</button>';
  html += '      <button class="calc-btn op" data-calc="subtract">−</button>';
  html += '      <button class="calc-btn" data-calc="1">1</button>';
  html += '      <button class="calc-btn" data-calc="2">2</button>';
  html += '      <button class="calc-btn" data-calc="3">3</button>';
  html += '      <button class="calc-btn op" data-calc="add">+</button>';
  html += '      <button class="calc-btn" data-calc="0" style="grid-column:span 2;">0</button>';
  html += '      <button class="calc-btn" data-calc="dot">.</button>';
  html += '      <button class="calc-btn eq" data-calc="equals">=</button>';
  html += '    </div>';
  html += '    <div class="sheet-actions" style="margin-top:14px;"><button class="btn btn-ghost" id="closeCalc">إغلاق</button></div>';
  html += '  </div>';
  html += '</div>';
  return html;
}
function calcOp(a, b, op){
  switch(op){
    case 'add': return a + b;
    case 'subtract': return a - b;
    case 'multiply': return a * b;
    case 'divide': return b === 0 ? 0 : a / b;
    default: return b;
  }
}
function calcPress(key){
  var c = state.calc;
  if(key === 'clear'){ c.display='0'; c.prev=null; c.op=null; c.waitingNew=false; return; }
  if(key === 'sign'){ c.display = String(Number(c.display) * -1); return; }
  if(key === 'percent'){ c.display = String(Number(c.display) / 100); return; }
  if(key === 'dot'){
    if(c.waitingNew){ c.display='0.'; c.waitingNew=false; return; }
    if(c.display.indexOf('.') === -1) c.display += '.';
    return;
  }
  if(/^[0-9]$/.test(key)){
    if(c.waitingNew || c.display === '0'){ c.display = key; c.waitingNew = false; }
    else { c.display += key; }
    return;
  }
  if(['add','subtract','multiply','divide'].indexOf(key) !== -1){
    if(c.op && !c.waitingNew){
      c.prev = calcOp(c.prev, Number(c.display), c.op);
      c.display = String(Math.round(c.prev * 1e8) / 1e8);
    } else {
      c.prev = Number(c.display);
    }
    c.op = key;
    c.waitingNew = true;
    return;
  }
  if(key === 'equals'){
    if(c.op == null) return;
    var result = calcOp(c.prev, Number(c.display), c.op);
    c.display = String(Math.round(result * 1e8) / 1e8);
    c.prev = null; c.op = null; c.waitingNew = true;
    return;
  }
}
