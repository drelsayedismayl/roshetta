/* شريط التحميل العلوي: يظهر لكل زائر موبايل مش فاتح التطبيق المثبّت */
(function () {
  var ua = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone || !(isIOS || isAndroid)) return;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  if (/[?&]bar=1/.test(location.search)) { try { localStorage.removeItem('ib_hide'); localStorage.removeItem('ob_installed'); } catch (e) {} }
  if (Date.now() < (+get('ib_hide') || 0)) return;

  var isSafari = isIOS && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA|DuckDuckGo|Instagram|FBAN|FBAV/.test(ua);
  var inApp = /FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|Line\/|; wv\)/i.test(ua);
  var isChrome = /Chrome\//.test(ua) && !/SamsungBrowser|OPR\/|EdgA|; wv\)|Instagram|FBAN|FBAV/.test(ua);
  var dp = null, bar = null;

  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); dp = e; });
  addEventListener('appinstalled', function () { set('ob_installed', '1'); if (bar) bar.remove(); });

  function toast(t) {
    var d = document.createElement('div'); d.textContent = t;
    d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:95;background:#103a50;color:#fff;padding:10px 16px;border-radius:12px;font-size:.9rem;direction:rtl;max-width:90%;text-align:center';
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3500);
  }
  function copyLink() {
    var done = function () { toast('اتنسخ اللينك. افتح Safari والصقه ✅'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(location.href).then(done, function () { prompt('انسخ اللينك:', location.href); });
    else prompt('انسخ اللينك:', location.href);
  }

  function action() {
    if (isAndroid) {
      if (dp) {
        var p = dp; dp = null;
        try { p.prompt(); p.userChoice.then(function (r) { if (r && r.outcome === 'accepted') { set('ob_installed', '1'); if (bar) bar.remove(); } }); } catch (e) {}
        return;
      }
      if (inApp || !isChrome) {
        // افتح الرابط في Chrome مباشرة
        location.href = 'intent://' + location.host + location.pathname + location.search + '#Intent;scheme=https;package=com.android.chrome;end';
        return;
      }
      toast('من قايمة Chrome ⋮ اختار «Install app» أو «Add to Home screen»');
      return;
    }
    // iPhone: رسالة بالخطوات (ولو مش Safari بتقول له يفتح Safari وفيها زر نسخ اللينك)
    if (window.obOpen) window.obOpen(); else toast('على الآيفون افتح الموقع في Safari ثم المشاركة ثم Add to Home Screen');
  }

  var label = 'اضغط هنا للتحميل';
  var sub = 'حمّل تطبيق روشتة على موبايلك بضغطة';

  function build() {
    bar = document.createElement('div');
    bar.style.cssText = 'position:relative;z-index:40;display:flex;align-items:center;gap:10px;padding:10px 12px;padding-top:calc(10px + env(safe-area-inset-top,0px));background:var(--brand,#2ec4b0);color:#fff;direction:rtl;font-size:.9rem;line-height:1.5';
    bar.innerHTML = '<img src="images/dr.jpg" alt="" style="width:44px;height:44px;border-radius:50%;object-fit:cover;border:2px solid #fff;flex:0 0 44px" onerror="this.style.display=\'none\'"><span style="flex:1;min-width:0"><b style="display:block">د. السيد إسماعيل: حمّل التطبيق</b><small style="opacity:.92">' + sub + '</small></span>';
    var b = document.createElement('button'); b.textContent = label;
    b.style.cssText = 'border:0;border-radius:10px;padding:8px 12px;background:#fff;color:#103a50;font:inherit;font-weight:700;cursor:pointer;white-space:nowrap';
    b.onclick = action;
    var x = document.createElement('button'); x.textContent = '✕'; x.setAttribute('aria-label', 'إخفاء');
    x.style.cssText = 'border:0;background:none;color:#fff;font-size:1.1rem;cursor:pointer;padding:4px 6px';
    x.onclick = function () { set('ib_hide', String(Date.now() + 3 * 86400000)); bar.remove(); };
    bar.appendChild(b); bar.appendChild(x);
    document.body.insertBefore(bar, document.body.firstChild);
  }
  if (document.body) build(); else addEventListener('DOMContentLoaded', build);
})();

/* Onboarding: بعد أول زيارة نرشد المستخدم يحمّل التطبيق ويفعّل الإشعارات (أندرويد / آيفون) */
(function () {
  var LS = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var ua = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var isSafari = isIOS && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA|DuckDuckGo/.test(ua);
  var mobile = isIOS || isAndroid || (window.innerWidth < 700 && 'ontouchstart' in window);
  if (!mobile) return;
  var suppressed = LS.get('ob_done') === '1' || Date.now() < (+LS.get('ob_snooze') || 0);

  var dp = null, sheet = null, installed = LS.get('ob_installed') === '1', waiting = false, timer = null;
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); dp = e; if (sheet) render(); });
  addEventListener('appinstalled', function () { installed = true; LS.set('ob_installed', '1'); toast('اتحمّل التطبيق ✅'); if (sheet) render(); });

  function perm() { return window.Notification ? Notification.permission : 'unsupported'; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function toast(t) {
    var d = el('div', '', t);
    d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:95;background:#103a50;color:#fff;padding:10px 16px;border-radius:12px;font-size:.9rem;box-shadow:0 4px 14px rgba(0,0,0,.3);direction:rtl';
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600);
  }

  var css = document.createElement('style');
  css.textContent =
    '.obw{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;direction:rtl}' +
    '.obs{background:var(--card,#fff);color:var(--ink,#111);width:100%;max-width:520px;border-radius:22px 22px 0 0;padding:18px 18px calc(16px + env(safe-area-inset-bottom,0px));max-height:90vh;overflow:auto;box-shadow:0 -8px 30px rgba(0,0,0,.35);animation:obup .35s ease}' +
    '@keyframes obup{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}' +
    '.obs h2{margin:2px 0 4px;font-size:1.25rem}.obs p{margin:4px 0 10px;color:var(--mute,#667);font-size:.92rem;line-height:1.7}' +
    '.obst{display:flex;gap:10px;align-items:flex-start;border:1.5px solid var(--line,#ddd);border-radius:14px;padding:12px;margin:10px 0;background:var(--bg,transparent)}' +
    '.obst.on{border-color:var(--brand,#2ec4b0)}.obst.lock{opacity:.55}' +
    '.obn{flex:0 0 28px;height:28px;border-radius:50%;background:var(--brand,#2ec4b0);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700}' +
    '.obst.done .obn{background:#2e9e5b}' +
    '.obb{flex:1;min-width:0}.obb b{display:block;margin-bottom:2px}' +
    '.obb small{display:block;color:var(--mute,#667);line-height:1.7}' +
    '.obbtn{display:block;width:100%;margin:8px 0 0;padding:12px;border-radius:12px;border:0;background:var(--brand,#2ec4b0);color:#fff;font:inherit;font-weight:700;cursor:pointer}' +
    '.obbtn.o{background:none;border:1.5px solid var(--brand,#2ec4b0);color:var(--brand,#2ec4b0)}' +
    '.oblk{background:none;border:0;color:var(--mute,#667);text-decoration:underline;cursor:pointer;font:inherit;font-size:.85rem;margin:6px 4px 0}' +
    '.obl{display:flex;gap:8px;align-items:center;margin:6px 0;line-height:1.6}.obl svg{flex:0 0 26px}' +
    '.obar{text-align:center;font-size:1.6rem;animation:obb 1s infinite;margin-top:4px}' +
    '@keyframes obb{0%,100%{transform:translateY(0)}50%{transform:translateY(7px)}}' +
    '.obpulse{box-shadow:0 0 0 4px rgba(46,196,176,.55)!important;animation:obp 1.2s infinite}' +
    '@keyframes obp{50%{box-shadow:0 0 0 9px rgba(46,196,176,.15)}}';
  document.head.appendChild(css);

  var SHARE = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
  var PLUS = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  var DOTS = '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';

  function snooze(days) { LS.set('ob_snooze', String(Date.now() + days * 86400000)); close(); }
  function finish() { LS.set('ob_done', '1'); close(); }
  function close() { if (sheet) { sheet.remove(); sheet = null; } clearInterval(timer); }

  function openAccount() {
    var b = document.querySelector('.acb');
    if (!b) { toast('جرّب تاني بعد لحظات'); return; }
    sheet.style.display = 'none'; waiting = true;
    b.click();
    clearInterval(timer);
    timer = setInterval(function () {
      var nt = document.querySelector('.acm.on #nt2') || document.querySelector('.acm.on #nt');
      if (nt && !nt.classList.contains('obpulse')) nt.classList.add('obpulse');
      if (!document.querySelector('.acm.on')) {
        clearInterval(timer); waiting = false;
        if (sheet) { sheet.style.display = ''; render(); }
      }
    }, 600);
  }

  function installStep() {
    var done = standalone || installed;
    var box = el('div', 'obst ' + (done ? 'done' : 'on'));
    var body = el('div', 'obb');
    box.appendChild(el('div', 'obn', done ? '✓' : '1'));
    box.appendChild(body);
    if (done) {
      body.innerHTML = '<b>📲 التطبيق متحمّل</b><small>' + (standalone ? 'أنت فاتح التطبيق دلوقتي، تمام.' : 'افتح «روشتة» من أيقونتها على الشاشة الرئيسية.') + '</small>';
      return box;
    }
    body.innerHTML = '<b>📲 حمّل التطبيق على موبايلك</b>';
    if (isIOS && isSafari) {
      body.innerHTML += '<small>على الآيفون بتحمّله من Safari في 3 ضغطات:</small>' +
        '<div class="obl">' + SHARE + '<span>اضغط زر <b style="display:inline">المشاركة</b> (المربع اللي فيه سهم لفوق) في الشريط اللي تحت.</span></div>' +
        '<div class="obl">' + PLUS + '<span>اسحب القايمة لتحت واختار <b style="display:inline">Add to Home Screen</b> (إضافة إلى الشاشة الرئيسية).</span></div>' +
        '<div class="obl"><span style="font-size:1.4rem">✅</span><span>اضغط <b style="display:inline">Add</b> (إضافة) فوق على اليمين. هتلاقي أيقونة «روشتة» على الشاشة.</span></div>' +
        '<div class="obar">⬇️</div><small style="text-align:center">زر المشاركة في الشريط اللي تحت</small>';
    } else if (isIOS) {
      body.innerHTML += '<small>على الآيفون التحميل بيتم من <b style="display:inline">Safari</b> بس. انسخ اللينك وافتحه هناك:</small>';
      var cp = el('button', 'obbtn', '📋 انسخ اللينك وافتحه في Safari');
      cp.onclick = function () {
        var done2 = function () { toast('اتنسخ اللينك. افتح Safari والصقه ✅'); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(location.href).then(done2, function () { prompt('انسخ اللينك:', location.href); });
        else prompt('انسخ اللينك:', location.href);
      };
      body.appendChild(cp);
    } else if (dp) {
      body.innerHTML += '<small>ضغطة واحدة وهيتحمّل زي أي تطبيق:</small>';
      var ib = el('button', 'obbtn', '⬇️ حمّل التطبيق دلوقتي');
      ib.onclick = function () {
        var p = dp; dp = null;
        try {
          p.prompt();
          p.userChoice.then(function (r) {
            if (r && r.outcome === 'accepted') { installed = true; LS.set('ob_installed', '1'); toast('جاري التحميل... ✅'); }
            render();
          });
        } catch (e) { render(); }
      };
      body.appendChild(ib);
    } else {
      body.innerHTML += '<small>من قايمة المتصفح:</small>' +
        '<div class="obl">' + DOTS + '<span>اضغط النقط التلاتة <b style="display:inline">⋮</b> فوق (في Chrome).</span></div>' +
        '<div class="obl">' + PLUS + '<span>اختار <b style="display:inline">Install app</b> أو <b style="display:inline">Add to Home screen</b> ثم <b style="display:inline">Install</b>.</span></div>';
    }
    return box;
  }

  function notifStep() {
    var p = perm();
    var needInstall = isIOS && !standalone;
    var done = p === 'granted';
    var box = el('div', 'obst ' + (done ? 'done' : needInstall ? 'lock' : 'on'));
    var body = el('div', 'obb');
    box.appendChild(el('div', 'obn', done ? '✓' : '2'));
    box.appendChild(body);
    if (done) { body.innerHTML = '<b>🔔 الإشعارات متفعّلة</b><small>هتوصلك معلومة دوائية على موبايلك.</small>'; return box; }
    if (p === 'denied') { body.innerHTML = '<b>🔔 الإشعارات مقفولة</b><small>افتح إعدادات الموبايل ← الإشعارات ← روشتة وفعّلها.</small>'; return box; }
    body.innerHTML = '<b>🔔 فعّل الإشعارات</b>';
    if (needInstall) {
      body.innerHTML += '<small>آبل بتشترط تحميل التطبيق الأول. بعد ما تفتحه من أيقونته هتظهر لك الخطوة دي.</small>';
      return box;
    }
    body.innerHTML += '<small>معلومة دوائية بتوصلك على الموبايل، وتقدر تقفلها في أي وقت.</small>';
    var nb = el('button', 'obbtn', '🔔 فعّل الإشعارات');
    nb.onclick = openAccount;
    body.appendChild(nb);
    var sg = el('button', 'oblk', 'أو سجّل حساب الأول (اختياري)');
    sg.onclick = openAccount;
    body.appendChild(sg);
    return box;
  }

  function render() {
    if (!sheet) return;
    var s = sheet.firstChild;
    s.innerHTML = '';
    var allDone = (standalone || installed) && (perm() === 'granted' || perm() === 'denied');
    if (standalone && perm() === 'granted') { LS.set('ob_done', '1'); close(); return; }
    var head = el('div', '', '<h2>' + (standalone ? 'التطبيق جاهز 🎉' : 'أهلًا بيك في روشتة 👋') + '</h2>' +
      '<p>' + (standalone ? 'خطوة أخيرة عشان توصلك المعلومات الدوائية.' : 'خلّي روشتة على موبايلك بسهولة، في خطوتين بسيطتين (دقيقة واحدة).') + '</p>');
    s.appendChild(head);
    if (!standalone) s.appendChild(installStep());
    s.appendChild(notifStep());
    var foot = el('div', '');
    if (allDone) {
      var ok = el('button', 'obbtn', '✅ تمام، خلصت');
      ok.onclick = finish; foot.appendChild(ok);
    } else {
      var later = el('button', 'obbtn o', 'مش دلوقتي');
      later.onclick = function () { snooze(2); };
      foot.appendChild(later);
      var never = el('button', 'oblk', 'ماتظهرش تاني');
      never.onclick = finish; foot.appendChild(never);
    }
    s.appendChild(foot);
  }

  function show() {
    if (sheet || document.querySelector('.acm.on')) return;
    sheet = el('div', 'obw');
    sheet.appendChild(el('div', 'obs'));
    sheet.onclick = function (e) { if (e.target === sheet) snooze(1); };
    document.body.appendChild(sheet);
    render();
  }

  window.obOpen = function () { LS.set('ob_done', '0'); LS.set('ob_snooze', '0'); show(); };
  var go = function () { if (!suppressed) setTimeout(show, standalone ? 2200 : 3500); };
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
})();
