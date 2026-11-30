/* ==========================================================
   deen.customjapan.net — main.js（トップページ）
   スライダー・探す帯・定番アイテム（抜粋）・動画。商品一覧は products.html（list.js）
   common.js の後に読み込む
   ========================================================== */
(function () {
  'use strict';
  function boot() {
  var D = window.DEEN, $ = D.$, $$ = D.$$, reduce = D.reduce;

  /* ---------- ヒーロー（スライダー） ---------- */
  (function () {
    var hero = $('.hero'); if (!hero) return;
    var slides = $$('.slide', hero), dots = $('.dots', hero), cur = 0, timer = null, DUR = 6500;
    slides.forEach(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', (i + 1) + '枚目');
      b.addEventListener('click', function () { go(i); restart(); });
      dots.appendChild(b);
    });
    function go(i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === cur); s.setAttribute('aria-hidden', k === cur ? 'false' : 'true'); });
      $$('button', dots).forEach(function (b, k) { b.setAttribute('aria-current', k === cur ? 'true' : 'false'); });
    }
    function restart() { clearInterval(timer); if (!reduce) timer = setInterval(function () { go(cur + 1); }, DUR); }
    $('.prev', hero).addEventListener('click', function () { go(cur - 1); restart(); });
    $('.next', hero).addEventListener('click', function () { go(cur + 1); restart(); });
    hero.addEventListener('mouseenter', function () { clearInterval(timer); });
    hero.addEventListener('mouseleave', restart);
    hero.addEventListener('focusin', function () { clearInterval(timer); });
    var sx = null;
    hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', function (e) { if (sx === null) return; var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) { go(cur + (d < 0 ? 1 : -1)); restart(); } sx = null; });
    go(0); restart();
  })();

  /* ---------- 定番アイテム ---------- */
  var PICK = ['DNR-60TWS', 'DNR3F-10', 'DNTE3SET', 'DNTE2SET', 'DNP-908SC', 'DNR3F-05', 'DNP-160GN', 'DNG04GPRYSET'];
  var pick = $('#pickup');
  var pickList = D.brand === 'DEEN.J'
    ? D.products.filter(function (p) { return p.brand === 'DEEN.J'; }).sort(function (a, b) { return ((b.img ? 2 : 0) + (b.stock ? 1 : 0)) - ((a.img ? 2 : 0) + (a.stock ? 1 : 0)); }).slice(0, 8)
    : PICK.map(function (c) { return D.byCode[c]; }).filter(Boolean);
  if (pick) { pick.innerHTML = pickList.map(D.card).join(''); D.reveal(pick); }
  // このブランドに商品がない種類は、カテゴリとメニューから外す
  if (D.brand !== 'all') {
    var has = {}; D.products.forEach(function (p) { if (p.brand === D.brand) has[p.group] = 1; });
    $$('.cats [data-group], .mega-grid [data-group], .drawer-cats [data-group], .tiles3 [data-group]').forEach(function (a) { var g = a.getAttribute('data-group'); if (g !== 'すべて' && !has[g]) a.hidden = true; });
    $$('#fbGroup option').forEach(function (o) { if (o.value !== 'すべて' && !has[o.value]) o.remove(); });
  }

  /* ---------- 探す帯：条件を覚えて、商品一覧ページへ ---------- */
  function remember(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  var fb = $('#fbForm');
  if (fb) fb.addEventListener('submit', function (e) {
    e.preventDefault();
    remember('deen_group', $('#fbGroup').value); remember('deen_sq', $('#fbSq').value);
    window.DEEN_NAV('products.html');
  });

  // 動画を選ぶボタン（DEEN.J の案内など）
  document.addEventListener('click', function (e) {
    var vp = e.target.closest('[data-video-pick]');
    if (vp) { var t = $$('#thumbs button')[+vp.getAttribute('data-video-pick')]; if (t) t.click(); }
  });

  /* ---------- 動画（大きい画面＋サムネイル） ---------- */
  $$('#thumbs button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#thumbs button').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      $('#player').href = b.getAttribute('data-yt');
      $('#playerImg').src = b.getAttribute('data-img');
      $('#playerSub').textContent = b.getAttribute('data-sub');
      $('#playerTitle').textContent = b.getAttribute('data-title');
    });
  });
  }
  // 公開用の1ファイル版（DEEN_SPA）では、画面を切り替えるたびに呼び出す
  if (window.DEEN_SPA) window.DEEN_BOOT_TOP = boot; else boot();
})();
