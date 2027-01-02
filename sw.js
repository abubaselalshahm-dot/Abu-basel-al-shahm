// مع كل تعديل على أي ملف: غيّر رقم النسخة هون، وبنفس الوقت بدّل ?v=
// لنفس الرقم جنب كل ملف بـ index.html. هيك كل الأجهزة بتاخد النسخة الجديدة كاملة.
var VERSION = 8;
var CACHE_NAME = 'abu-basel-cache-v' + VERSION;

// ملفات التطبيق: إذا وحدة منها ما نزلت، بتضل النسخة القديمة شغّالة كاملة.
var APP_SHELL = ['./index.html', './manifest.json', './icons/cashbook-192.png'].concat([
  './css/style.css',
  './js/config.js',
  './js/ui-prefs.js',
  './js/helpers.js',
  './js/sync.js',
  './js/customers.js',
  './js/accounts.js',
  './js/days.js',
  './js/categories.js',
  './js/profit.js',
  './js/calculator.js',
  './js/settings.js',
  './js/statement.js',
  './js/backup.js',
  './js/render.js',
  './js/events.js',
  './js/auth.js',
  './js/devices.js',
  './js/start.js'
].map(function(f){ return f + '?v=' + VERSION; })).concat([
  // بدون هدول التطبيق ما بيفتح أوفلاين
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js'
]);
// مكتبات التصدير والاستيراد: إذا ما نزلت هلق، بتنزل وقت الحاجة.
var EXTRAS = [
  'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.min.js'
];

self.addEventListener('install', function(event){
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){
      EXTRAS.forEach(function(url){ cache.add(url).catch(function(){}); });
      return cache.addAll(APP_SHELL.map(function(url){ return new Request(url, {cache:'reload'}); }));
    })
  );
});

self.addEventListener('activate', function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE_NAME; }).map(function(k){ return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function(event){
  if(event.request.method !== 'GET') return;

  // صفحة التطبيق نفسها: جرّب الإنترنت أول (لآخر تحديث)، ولو ما في نت
  // رجّع النسخة المحفوظة محلياً بدل ما يفشل الفتح كلياً.
  if(event.request.mode === 'navigate'){
    event.respondWith(
      fetch(event.request).then(function(response){
        var copy = response.clone();
        caches.open(CACHE_NAME).then(function(cache){ cache.put(event.request, copy); });
        return response;
      }).catch(function(){
        return caches.match('./index.html');
      })
    );
    return;
  }

  // باقي الملفات (خطوط، سكربتات فايربيز، الأيقونات...):
  // رجّع النسخة المحفوظة فوراً إذا موجودة (أسرع + بتشتغل أوفلاين)،
  // وبنفس الوقت حدّثها بالخلفية من الإنترنت لمرة الجاية.
  event.respondWith(
    caches.match(event.request).then(function(cached){
      var fetchPromise = fetch(event.request).then(function(response){
        if(response && response.status === 200){
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function(cache){ cache.put(event.request, copy); });
        }
        return response;
      }).catch(function(){ return cached; });
      return cached || fetchPromise;
    })
  );
});
