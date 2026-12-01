/* سلسلة الأيام 🔥: كل يوم تعمل فيه نشاط (اختبار / لعبة / نصيحة اليوم) بتزيد السلسلة */
(function () {
  var KEY = 'rs_streak';
  function today(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dn(s) { var p = s.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000); }
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || '{}'); return { c: o.c || 0, b: o.b || 0, l: o.l || '', f: o.f || 0, d: o.d || [] }; } catch (e) { return { c: 0, b: 0, l: '', f: 0, d: [] }; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  /* السلسلة الحالية الفعلية (لو فات أكتر من يوم من غير تجميد تبقى صفر) */
  function alive(s, t) {
    if (!s.l) return 0;
    var g = dn(t) - dn(s.l);
    if (g <= 1) return s.c;
    if (g === 2 && s.f > 0) return s.c;
    return 0;
  }
  function record(kind, ds) {
    var t = ds || today(), s = load();
    if (s.l === t) return { s: s, isNew: false };
    var g = s.l ? dn(t) - dn(s.l) : 99, used = false;
    if (g === 1) s.c++;
    else if (g === 2 && s.f > 0) { s.f--; s.c++; used = true; }
    else s.c = 1;
    if (s.c > 0 && s.c % 7 === 0) s.f = Math.min(1, s.f + 1);
    s.b = Math.max(s.b, s.c); s.l = t;
    s.d = s.d.concat([t]).slice(-30);
    save(s);
    return { s: s, isNew: true, used: used, kind: kind };
  }

  var MS = { 3: 'أول 3 أيام! بداية ممتازة 💪', 7: 'أسبوع كامل! 🏅', 14: 'أسبوعين متواصلين! 🥈', 30: 'شهر كامل! أنت صيدلي بجد 🏆', 60: 'شهرين! مستوى أسطوري 👑', 100: '100 يوم! 🎖️' };

  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function toast(t) {
    var d = el('div', '', t);
    d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:95;background:#103a50;color:#fff;padding:10px 16px;border-radius:12px;font-size:.9rem;direction:rtl;max-width:90%;text-align:center';
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3800);
  }

  var chip = null;
  function paint() {
    if (!chip) return;
    var s = load(), t = today(), a = alive(s, t), done = s.l === t;
    chip.innerHTML = '🔥<b style="font-size:.75rem;margin-inline-start:2px">' + a + '</b>';
    chip.style.opacity = (a > 0 && !done) ? '.75' : '1';
    chip.title = done ? 'سلسلتك النهارده تمام' : 'كمّل النهارده عشان السلسلة ماتقطعش';
  }

  function dots(s) {
    var h = '', t = dn(today());
    for (var i = 6; i >= 0; i--) {
      var ds = today(new Date(Date.now() - i * 86400000));
      var on = s.d.indexOf(ds) > -1;
      h += '<span style="width:34px;height:34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;margin:0 2px;border:1.5px solid var(--line,#ddd);' + (on ? 'background:var(--brand,#2ec4b0);color:#fff;border-color:transparent' : 'color:var(--mute,#667)') + '">' + (on ? '🔥' : '·') + '</span>';
    }
    return h;
  }

  function openModal() {
    var s = load(), t = today(), a = alive(s, t), done = s.l === t;
    var m = el('div'); m.style.cssText = 'position:fixed;inset:0;z-index:70;background:rgba(5,20,18,.6);display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl';
    var b = el('div'); b.style.cssText = 'background:var(--card,#fff);color:var(--ink,#111);border:1px solid var(--line,#ddd);border-radius:20px;padding:20px;width:100%;max-width:360px;text-align:center';
    var msg = done ? 'أحسنت! خلّصت نشاط النهارده ✅' : (a > 0 ? 'لسه ما عملتش نشاط النهارده. اختبار سريع يحافظ على سلسلتك!' : 'ابدأ سلسلة جديدة النهارده بأي نشاط.');
    b.innerHTML = '<div style="font-size:2.6rem">🔥</div><h3 style="margin:4px 0">' + a + ' ' + (a === 1 ? 'يوم' : 'أيام') + ' متتالية</h3>' +
      '<p style="margin:2px 0 12px;color:var(--mute,#667);font-size:.9rem">أفضل سلسلة ليك: ' + s.b + ' • تجميد متاح: ' + s.f + '</p>' +
      '<div style="margin:8px 0 12px">' + dots(s) + '</div>' +
      '<p style="margin:0 0 12px;font-size:.92rem">' + msg + '</p>' +
      '<small style="display:block;color:var(--mute,#667);line-height:1.7;margin-bottom:10px">النشاط = إنهاء اختبار، أو فتح لعبة، أو قراءة نصيحة اليوم. كل 7 أيام متتالية بتاخد «تجميد» بيحمي سلسلتك لو فاتك يوم.</small>';
    var go = el('button', 'btn p', done ? 'تمام' : 'ابدأ اختبار سريع 🧠');
    go.style.cssText = 'width:100%;margin:4px 0';
    go.onclick = function () { m.remove(); if (!done) { var q = document.querySelector('.tab[data-p="quiz"]'); if (q) q.click(); } };
    b.appendChild(go);
    if (a > 0 && navigator.share) {
      var sh = el('button', 'btn o', 'شارك سلسلتك');
      sh.style.cssText = 'width:100%;margin:4px 0';
      sh.onclick = function () { try { navigator.share({ title: 'روشتة', text: 'سلسلتي في تطبيق روشتة: ' + a + ' أيام متتالية 🔥 جرّب إنت كمان', url: location.origin + location.pathname }); } catch (e) {} };
      b.appendChild(sh);
    }
    m.appendChild(b); m.onclick = function (e) { if (e.target === m) m.remove(); };
    document.body.appendChild(m);
  }

  function did(kind) {
    var r = record(kind);
    paint();
    if (!r.isNew) return;
    var c = r.s.c;
    if (MS[c]) toast('🔥 ' + c + ' أيام متتالية. ' + MS[c]);
    else if (r.used) toast('🧊 استخدمنا «تجميد» وحافظنا على سلسلتك: ' + c + ' أيام 🔥');
    else toast('🔥 ' + (c === 1 ? 'بدأت سلسلة جديدة' : c + ' أيام متتالية'));
  }

  function init() {
    var bell = document.getElementById('bell');
    chip = el('button', 'mode'); chip.id = 'streakbtn'; chip.setAttribute('aria-label', 'سلسلة الأيام');
    chip.onclick = openModal;
    if (bell) bell.insertAdjacentElement('beforebegin', chip); else return;
    paint();
    /* نهاية الاختبار */
    var qb = document.getElementById('qbox');
    if (qb && window.MutationObserver) new MutationObserver(function () { if (qb.querySelector('.qres')) did('quiz'); }).observe(qb, { childList: true });
    /* فتح لعبة */
    var gp = document.getElementById('p-game');
    if (gp) gp.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a'); if (a) did('game'); });
    /* نصيحة اليوم */
    var mok = document.getElementById('mok');
    if (mok) mok.addEventListener('click', function () { did('tip'); });
  }
  window.RStreak = { record: record, load: load, alive: alive, did: did };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', init); else init();
})();
