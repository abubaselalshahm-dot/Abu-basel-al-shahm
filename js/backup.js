// النسخ الاحتياطي والاستيراد

// ---------- استيراد مباشر من قاعدة بيانات التطبيق القديم (.pab / .db) ----------
var _sqlJsPromise = null;
function loadSqlJs(){
  if(_sqlJsPromise) return _sqlJsPromise;
  _sqlJsPromise = new Promise(function(resolve, reject){
    if(window.initSqlJs){ resolve(window.initSqlJs); return; }
    var check = setInterval(function(){
      if(window.initSqlJs){ clearInterval(check); resolve(window.initSqlJs); }
    }, 150);
    setTimeout(function(){ clearInterval(check); reject(new Error('sql.js لم يتحمّل')); }, 8000);
  }).then(function(initSqlJs){
    return initSqlJs({ locateFile: function(f){ return 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/'+f; } });
  });
  return _sqlJsPromise;
}

function isSQLiteFile(arrayBuffer){
  var header = new Uint8Array(arrayBuffer.slice(0, 16));
  var text = '';
  for(var i=0;i<header.length;i++) text += String.fromCharCode(header[i]);
  return text.indexOf('SQLite format 3') === 0;
}

function parseOldAppDate(s){
  if(!s) return Date.now();
  var parts = String(s).split('/');
  if(parts.length !== 3) return Date.now();
  var d = new Date(Number(parts[2]), Number(parts[1])-1, Number(parts[0]));
  var t = d.getTime();
  return isNaN(t) ? Date.now() : t;
}

function convertOldAppDatabase(SQL, arrayBuffer){
  var db = new SQL.Database(new Uint8Array(arrayBuffer));
  var SLASH_RE = /\d{4,10}\/\d{4,10}/g;
  var STANDALONE_RE = /(?<!\d)\d{5,7}(?!\d)/g;

  var filesRes = db.exec("SELECT _id, _filename, _fdate FROM filestable ORDER BY _id");
  var customers = [];
  var fileIdMap = {};

  if(filesRes.length){
    filesRes[0].values.forEach(function(row){
      var oldId = row[0], rawName = row[1] || '', fdate = row[2];
      var raw = String(rawName).trim();
      var lines = raw.split('\n').map(function(l){ return l.trim(); }).filter(Boolean);
      var name = lines.length ? lines[0] : ('زبون #'+oldId);

      var slashMatches = raw.match(SLASH_RE) || [];
      var textWoSlash = raw.replace(SLASH_RE, ' ');
      var standaloneMatches = textWoSlash.match(STANDALONE_RE) || [];

      var mtnCodes = [], syrCodes = [];
      var fullName = name;
      if(slashMatches.length > 1 || standaloneMatches.length > 1){
        fullName = lines.join(' · ');
      } else {
        if(slashMatches.length === 1) mtnCodes = [slashMatches[0]];
        if(standaloneMatches.length === 1) syrCodes = [standaloneMatches[0]];
      }

      var custId = 'c_' + oldId;
      fileIdMap[oldId] = custId;
      customers.push({
        id: custId,
        name: fullName || ('زبون #'+oldId),
        mtnCodes: mtnCodes,
        syriatelCodes: syrCodes,
        createdAt: parseOldAppDate(fdate)
      });
    });
  }

  var entriesRes = db.exec("SELECT _file, _type, _amount, _date FROM acountenttable");
  var balances = {}, lastDate = {};
  if(entriesRes.length){
    entriesRes[0].values.forEach(function(row){
      var fid = row[0], type = row[1], amount = Math.abs(row[2] || 0), dateStr = row[3];
      var signed = (type === 'in') ? amount : -amount; // in بيقلل المستحق، out/pout بيزيده
      balances[fid] = (balances[fid] || 0) - signed;
      var ts = parseOldAppDate(dateStr);
      if(!lastDate[fid] || ts > lastDate[fid]) lastDate[fid] = ts;
    });
  }

  var transactions = [];
  Object.keys(fileIdMap).forEach(function(oldId){
    var bal = Math.round(balances[oldId] || 0);
    if(bal === 0) return;
    transactions.push({
      id: 'opening_' + oldId,
      customerId: fileIdMap[oldId],
      type: bal > 0 ? 'out' : 'in',
      network: 'none',
      description: 'رصيد افتتاحي منقول من التطبيق القديم',
      baseAmount: Math.abs(bal),
      markup: 0,
      createdAt: lastDate[oldId] || Date.now()
    });
  });

  db.close();
  return { customers: customers, transactions: transactions, accountEntries: [], dayAssignments: {}, profitRates: {} };
}

function exportBackup(){
  var data = { customers: state.customers, transactions: state.transactions, accountEntries: state.accountEntries, dayAssignments: state.dayAssignments, profitRates: state.profitRates, categories: state.categories, storeName: state.storeName, storeLogo: state.storeLogo, notifyWhatsapp: state.notifyWhatsapp, currencyNames: state.currencyNames, currencyRate: state.currencyRate, currencyOp: state.currencyOp, currencyConverted: state.currencyConverted, subAccountsEnabled: state.subAccountsEnabled, subAccountsLabel: state.subAccountsLabel, daysEnabled: state.daysEnabled, daysLabel: state.daysLabel, exportedAt: new Date().toISOString() };
  var blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  var dateTag = new Date().toISOString().slice(0,10);
  a.href = url;
  a.download = 'نسخة-احتياطية-'+dateTag+'.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
}
