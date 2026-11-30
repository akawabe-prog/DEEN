/* ==========================================================
   deen.customjapan.net — common.js（全ページ共通）
   ヘッダー（メニュー・検索・カート）、カート、通知、商品カード
   ========================================================== */
(function () {
  'use strict';
  function boot() {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PRODUCTS = window.DEEN_PRODUCTS || [];
  var FREE_LINE = 5500; // 送料無料ライン（仮）
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var yen = function (n) { return '¥' + Number(n).toLocaleString('ja-JP'); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  // 品番 → ページの # に使える形（英数字とハイフンだけ）
  var slug = function (code) { return String(code).replace(/[^A-Za-z0-9-]/g, '-'); };
  var byCode = {}, bySlug = {};
  PRODUCTS.forEach(function (p) { byCode[p.code] = p; if (!bySlug[slug(p.code)]) bySlug[slug(p.code)] = p; });
  var isIndex = !!document.getElementById('products'); // 商品一覧ページ
  var PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

  function href(p) { return 'product.html#' + slug(p.code); }
  // 写真がない商品：DEEN はメーカー支給の紋章（灰色）、DEEN.J は文字だけ（ロゴを薄くして使わない＝ロゴ規定）
  function noPhoto(p) {
    return p.brand === 'DEEN.J' ? '<span class="ph-tx">PHOTO<br>COMING SOON</span>' : '<img class="ph-emblem" src="assets/img/m_emblem_gray.png" alt="">';
  }
  function card(p) {
    var ph = p.img
      ? '<a class="card-ph" href="' + href(p) + '" tabindex="-1" aria-hidden="true"><img src="' + esc(p.img) + '" alt="" loading="lazy">' + (p.sq ? '<span class="sq">' + esc(p.sq) + 'sq</span>' : '') + '<span class="quick">詳しく見る</span></a>'
      : '<a class="card-ph none" href="' + href(p) + '" tabindex="-1" aria-hidden="true">' + noPhoto(p)  + (p.sq ? '<span class="sq">' + esc(p.sq) + 'sq</span>' : '') + '<span class="quick">詳しく見る</span></a>';
    return '<article class="card">' + ph + '<div class="card-bd">' +
      '<span class="card-brand">' + esc(p.brand) + '</span>' +
      '<h3><a href="' + href(p) + '">' + esc(p.name) + '</a></h3><span class="card-code">' + esc(p.code) + '</span>' +
      (p.stock === undefined ? '' : '<span class="card-st' + (p.stock ? ' ok' : '') + '">' + (p.stock ? '在庫品' : '取り寄せ') + '</span>') +
      '<div class="card-ft"><span class="price">' + (p.price ? yen(p.price) + '<small>税込</small>' : '<small>価格は準備中</small>') + '</span>' +
      '<button class="add" type="button" data-add="' + esc(p.code) + '" aria-label="' + esc(p.name) + 'をカートに入れる">' + PLUS + '</button></div>' +
      '</div></article>';
  }

  /* ---------- カート ---------- */
  var KEY = 'deen_cart_v1', cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { cart = []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function total() { return cart.reduce(function (s, c) { var p = byCode[c.code]; return s + (p ? p.price * c.qty : 0); }, 0); }
  function qtyAll() { return cart.reduce(function (s, c) { return s + c.qty; }, 0); }
  function add(code, n) {
    var p = byCode[code]; if (!p) return;
    n = n || 1;
    var c = cart.filter(function (x) { return x.code === code; })[0];
    if (c) c.qty += n; else cart.push({ code: code, qty: n });
    save(); paint(); toast(p.name + 'をカートに入れました');
  }
  function paint() {
    var n = qtyAll(), t = total(), badge = $('#cartN'), list = $('#cartList');
    if (!badge || !list) return;
    badge.textContent = n; badge.hidden = !n;
    $('#cartTotal').textContent = yen(t);
    $('#cartFill').style.width = Math.min(100, t / FREE_LINE * 100) + '%';
    $('#cartMsg').textContent = t >= FREE_LINE ? '送料無料の対象です。' : 'あと ' + yen(FREE_LINE - t) + ' で送料無料（仮）';
    $('#checkout').hidden = !cart.length;
    if (!cart.length) { list.innerHTML = '<li class="cart-empty"><b>カートは空です。</b>気になる工具を入れてみてください。</li>'; return; }
    list.innerHTML = cart.map(function (c) {
      var p = byCode[c.code]; if (!p) return '';
      var th = p.img ? '<div class="th"><img src="' + esc(p.img) + '" alt=""></div>' : '<div class="th ph">' + esc(p.code) + '</div>';
      return '<li>' + th + '<div><div class="cl-cd">' + esc(p.code) + '</div><a class="cl-nm" href="' + href(p) + '">' + esc(p.name) + '</a>' +
        '<div class="qty"><button type="button" data-q="-1" data-c="' + esc(p.code) + '" aria-label="1つ減らす">−</button><span>' + c.qty + '</span><button type="button" data-q="1" data-c="' + esc(p.code) + '" aria-label="1つ増やす">＋</button></div></div>' +
        '<div class="cl-rt"><span class="cl-pr">' + yen(p.price * c.qty) + '</span><button class="rm" type="button" data-rm="' + esc(p.code) + '">削除</button></div></li>';
    }).join('');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]');
    if (b) { var qn = b.getAttribute('data-qty-from'); add(b.getAttribute('data-add'), qn ? (+($(qn) || {}).value || 1) : 1); return; }
    var q = e.target.closest('[data-q]');
    if (q) {
      var code = q.getAttribute('data-c'), d = +q.getAttribute('data-q');
      cart.forEach(function (c) { if (c.code === code) c.qty = Math.max(0, c.qty + d); });
      cart = cart.filter(function (c) { return c.qty > 0; }); save(); paint(); return;
    }
    var rm = e.target.closest('[data-rm]');
    if (rm) { var rc = rm.getAttribute('data-rm'); cart = cart.filter(function (c) { return c.code !== rc; }); save(); paint(); }
  });
  // ほかのタブでカートが変わったとき
  window.addEventListener('storage', function (e) { if (e.key === KEY) { try { cart = JSON.parse(e.newValue || '[]') || []; } catch (x) {} paint(); } });

  /* ---------- オーバーレイ（カート・メニュー・検索） ---------- */
  var last = null;
  function open(id, btn) {
    var el = $(id); if (!el) return;
    last = btn || document.activeElement;
    el.hidden = false; document.body.style.overflow = 'hidden';
    var f = $('input, button, a', el); if (f) f.focus();
    if (btn && btn.hasAttribute('aria-expanded')) btn.setAttribute('aria-expanded', 'true');
  }
  function closeAll() {
    var ids = ['#cart', '#drawer', '#sover'], wasOpen = false;
    ids.forEach(function (id) { var el = $(id); if (el && !el.hidden) { wasOpen = true; el.hidden = true; } });
    document.body.style.overflow = '';
    var m = $('#menuOpen'); if (m) m.setAttribute('aria-expanded', 'false');
    if (wasOpen && last && last.focus) last.focus();
  }
  function bind(id, target) { var b = $(id); if (b) b.addEventListener('click', function () { open(target, b); }); }
  bind('#cartOpen', '#cart'); bind('#menuOpen', '#drawer'); bind('#searchOpen', '#sover');
  $$('.cart, .drawer, .sover').forEach(function (o) {
    o.addEventListener('click', function (e) { if (e.target === o || e.target.closest('[data-close]')) closeAll(); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

  // 商品ページから一覧へ移るとき、種類や検索語を引き継ぐ
  function remember(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  if (!isIndex) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-group]');
      if (a) remember('deen_group', a.getAttribute('data-group'));
      var bj = e.target.closest('[data-brand-jump]');
      if (bj) remember('deen_brand', bj.getAttribute('data-brand-jump'));
    });
    var qi = $('#q');
    if (qi) qi.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); remember('deen_q', qi.value); nav('products.html'); }
    });
  }

  /* ---------- 通知 ---------- */
  var tt;
  function toast(m) {
    var t = $('#toast'); if (!t) return;
    t.textContent = m; t.classList.add('is-on');
    clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('is-on'); }, 1800);
  }

  /* ---------- ヘッダー：トップでは2つ目のセクションに入るまで透過 ---------- */
  (function () {
    if (!document.body.classList.contains('has-hero')) return;
    var hdr = $('#hdr'), hero = $('.hero'); if (!hdr || !hero) return;
    function check() { hdr.classList.toggle('is-solid', hero.getBoundingClientRect().bottom <= hdr.offsetHeight); }
    addEventListener('scroll', check, { passive: true }); addEventListener('resize', check); check();
  })();

  /* ---------- ページの移動 ----------
     ふつうは location.href で移動。Claude の公開ページ（iframe の中）では別ファイルへ移動できないため、
     同じ場所にファイルを読み込んで中身を差し替える。 */
  var inFrame = false; try { inFrame = window.top !== window; } catch (e) { inFrame = true; }
  function nav(href) {
    if (window.DEEN_ROUTER) { window.DEEN_ROUTER(href); return; }
    var url = new URL(href, location.href);
    if (!inFrame) { location.href = url.href; return; }
    var file = url.pathname.split('/').pop();
    if (!file || !/\.html$/.test(file)) file = 'index.html';
    fetch(file, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (html) {
      try { history.replaceState(null, '', url.hash ? url.hash : location.pathname + location.search); } catch (e) {}
      document.open(); document.write(html); document.close();
      window.scrollTo(0, 0);
    }).catch(function () { location.href = url.href; });
  }
  window.DEEN_NAV = nav;
  function isPageLink(a) {
    if (!a || a.target || a.hasAttribute('download') || a.hasAttribute('data-gate')) return null;
    var url; try { url = new URL(a.getAttribute('href'), location.href); } catch (x) { return null; }
    if (url.origin !== location.origin || url.pathname === location.pathname) return null;
    if (!/\.html$|\/$/.test(url.pathname)) return null;
    return url;
  }
  // 動きを止める設定のときも、iframe の中ではページの移動だけは行う
  if (reduce && inFrame) {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var url = isPageLink(e.target.closest('a[href]')); if (!url) return;
      e.preventDefault(); nav(url.href);
    });
  }
  // 別ページから # 付きで来たとき、その場所へ
  if (location.hash && location.hash.length > 1) {
    setTimeout(function () { var t = document.getElementById(location.hash.slice(1)); if (t && t.scrollIntoView) t.scrollIntoView(); }, 60);
  }

  /* ---------- ページを開くとき（移動するとき）のアニメーション ---------- */
  (function () {
    if (reduce) { try { sessionStorage.removeItem('pt'); } catch (e) {} return; }
    var root = document.documentElement;
    var pt = document.createElement('div'); pt.className = 'pt'; pt.setAttribute('aria-hidden', 'true');
    pt.innerHTML = '<img alt="">';
    document.body.appendChild(pt);
    // 到着：幕を上に抜く（オープニングが流れるページでは、オープニングに任せる）
    if (root.classList.contains('pt-pending')) {
      var from = ''; try { from = sessionStorage.getItem('pt') || ''; sessionStorage.removeItem('pt'); } catch (e) {}
      var introPlays = document.body.getAttribute('data-intro') && !root.classList.contains('no-intro');
      root.classList.remove('pt-pending');
      if (!introPlays) {
        pt.className = 'pt is-enter' + (from === 'j' ? ' to-j' : '');
        pt.querySelector('img').src = from === 'j' ? 'assets/img/logo_deenj_t.png' : 'assets/img/logo_deen_w.svg';
        setTimeout(function () { pt.className = 'pt'; }, 800);
      }
    }
    // 出発：幕が下から上がってから移動する
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var url = isPageLink(e.target.closest('a[href]')); if (!url) return; // 同じページ内の移動などは対象外
      var file = url.pathname.split('/').pop() || 'index.html';
      var toJ = file === 'deenj.html' || (file === 'product.html' && document.body.classList.contains('brand-j'));
      e.preventDefault();
      try { sessionStorage.setItem('pt', toJ ? 'j' : 'd'); } catch (x) {}
      pt.querySelector('img').src = toJ ? 'assets/img/logo_deenj_t.png' : 'assets/img/logo_deen_w.svg';
      pt.className = 'pt is-leave' + (toJ ? ' to-j' : '');
      setTimeout(function () { nav(url.href); }, 520);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) pt.className = 'pt'; });
  })();

  /* ---------- オープニング（ブランドのトップを開くたびに） ---------- */
  (function () {
    var key = document.body.getAttribute('data-intro'); if (!key) return;
    if (document.documentElement.classList.contains('no-intro')) return;
    setTimeout(function () { document.body.classList.add('intro-done'); var el = $('.intro'); if (el) el.remove(); }, 2200);
  })();

  /* ---------- 画面に入ったら下から出す ---------- */
  var io = ('IntersectionObserver' in window && !reduce) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  function reveal(root) {
    if (!io) return;
    $$('.card, .tile, .cats > a, .pnt, .about-in > *, .news-list li, .rv', root || document).forEach(function (el, i) {
      if (el.classList.contains('reveal')) return;
      el.classList.add('reveal'); el.style.transitionDelay = (i % 4) * 60 + 'ms'; io.observe(el);
    });
  }
  reveal();

  /* ---------- ブランドの切り替え（ヘッダー・色・リンク先） ----------
     商品ページと、共通ページ（ブランドストーリー・お知らせ・販売店さまへ・ご利用ガイド）で使う */
  function setBrand(isJ) {
    var b = document.body, page = isJ ? 'deenj.html' : 'deen.html';
    remember('deen_last_brand', isJ ? 'DEEN.J' : 'DEEN');
    b.classList.toggle('brand-j', isJ); b.classList.toggle('brand-d', !isJ);
    $$('.logo-k, .logo-w').forEach(function (img) {
      img.src = isJ ? 'assets/img/logo_deenj_t.png' : (img.classList.contains('logo-k') ? 'assets/img/logo_deen_k.svg' : 'assets/img/logo_deen_w.svg');
      if (img.classList.contains('logo-k')) img.alt = isJ ? 'DEEN.J' : 'DEEN';
    });
    var hpage = '#' + page.replace('.html', ''); // 公開確認用の1ファイル版では #deen / #deenj
    $$('.bsw a').forEach(function (a) { var h = a.getAttribute('href'), on = h === page || h === hpage; if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $$('a[href^="deen.html#"], a[href^="deenj.html#"]').forEach(function (a) { a.setAttribute('href', a.getAttribute('href').replace(/^deenj?\.html/, page)); });
    $$('a[href^="#deen--"], a[href^="#deenj--"]').forEach(function (a) { a.setAttribute('href', a.getAttribute('href').replace(/^#deenj?--/, hpage + '--')); });
    var fl = $('.foot-brand img'); if (fl) fl.src = isJ ? 'assets/img/logo_deenj_t.png' : 'assets/img/logo_deen_w.svg';
    $$('[data-brand-text]').forEach(function (el) { var t = el.getAttribute('data-brand-text').split('|'); el.textContent = isJ ? (t[1] || t[0]) : t[0]; });
  }
  // 最後に見たブランドを覚えて、共通ページの見た目をそろえる
  var myBrand = document.body.getAttribute('data-brand');
  if (myBrand === 'DEEN' || myBrand === 'DEEN.J') remember('deen_last_brand', myBrand);
  if (document.body.hasAttribute('data-brand-auto')) {
    var last = ''; try { last = sessionStorage.getItem('deen_last_brand') || ''; } catch (e) {}
    setBrand(last === 'DEEN.J');
  }

  paint();
  window.DEEN = { setBrand: setBrand, $: $, $$: $$, yen: yen, esc: esc, slug: slug, byCode: byCode, bySlug: bySlug, card: card, noPhoto: noPhoto, href: href, add: add, closeAll: closeAll, reduce: reduce, products: PRODUCTS, reveal: reveal, brand: document.body.getAttribute('data-brand') || 'all' };
  }
  // 公開用の1ファイル版（DEEN_SPA）では、画面を切り替えるたびに呼び出す
  if (window.DEEN_SPA) window.DEEN_BOOT_COMMON = boot; else boot();
})();
