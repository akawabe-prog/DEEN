/* ==========================================================
   deen.customjapan.net — product.js（商品ページ）
   product.html#品番 で表示。品番の / などは - に置き換え（common.js の slug）
   details.js に詳しい内容がある商品は、特長・動画も出す
   ========================================================== */
(function () {
  'use strict';
  function boot() {
  var D = window.DEEN, $ = D.$, $$ = D.$$, esc = D.esc, yen = D.yen;
  var DETAILS = window.DEEN_DETAILS || {};
  var GROUP_LABEL = { '収納': '収納・工具箱', 'セット': '工具セット' };

  var NON_PRODUCT = { login: 1, apply: 1, guide: 1, co: 1, main: 1 };
  function show(e) {
    var key = (e ? '' : window.DEEN_PRODUCT_KEY) || decodeURIComponent((location.hash || '').slice(1)) || 'DNR-60TWS';
    if (NON_PRODUCT[key]) { if (e) return; key = 'DNR-60TWS'; }
    var p = D.bySlug[key] || D.byCode[key];
    var root = $('#pdp');
    if (!p && e) return; // ページ内リンクなど、商品以外の # は無視
    if (!p) {
      document.title = '商品が見つかりません | DEEN Custom Japan';
      root.innerHTML = '<div class="wrap pdp-missing"><h1>商品が見つかりませんでした。</h1><p>販売を終えたか、品番が変わった可能性があります。</p><a class="btn btn-k" href="products.html">商品一覧へ</a></div>';
      return;
    }
    var d = DETAILS[p.code] || {};
    var gallery = (p.gal && p.gal.length ? p.gal : null) || d.gallery || (p.img ? [p.img] : []); // メーカー支給の写真を優先
    setBrand(p.brand === 'DEEN.J');
    var group = GROUP_LABEL[p.group] || p.group;
    document.title = p.name + '（' + p.code + '）| ' + p.brand + ' | Custom Japan';

    // パンくず
    $('#crumb').innerHTML = '<a href="index.html">' + esc(p.brand) + '</a><span>/</span><a href="products.html" data-group="' + esc(p.group) + '">' + esc(group) + '</a><span>/</span><span aria-current="page">' + esc(p.name) + '</span>';

    // ギャラリー（メーカー通販と同じく、複数の写真を横に送って見る。最後に動画）
    var vid = d.video || p.video;
    var slides = gallery.map(function (g, i) { return { img: g, alt: p.name + '（' + (i + 1) + '枚目）' }; });
    if (vid && vid.img) slides.push({ img: vid.img, video: vid.yt, alt: (vid.title || '動画') });
    var n = slides.length;
    var html;
    if (!n) {
      html = '<div class="gal-main none">' + D.noPhoto(p) + '<span>写真は準備中です</span></div>';
    } else {
      html = '<div class="gal-stage">' +
        '<div class="gal-track" id="galTrack" tabindex="0" aria-roledescription="スライド" aria-label="商品の写真">' +
        slides.map(function (sl, i) {
          return sl.video
            ? '<a class="gal-slide is-video" href="' + esc(sl.video) + '" target="_blank" rel="noopener" aria-label="動画を見る：' + esc(sl.alt) + '（YouTube）"><img src="' + esc(sl.img) + '" alt="" loading="lazy"><span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 7l8 5-8 5z"/></svg></span></a>'
            : '<div class="gal-slide gal-main"><img src="' + esc(sl.img) + '" alt="' + esc(sl.alt) + '"' + (i ? ' loading="lazy"' : ' id="galImg"') + '></div>';
        }).join('') + '</div>' +
        (n > 1 ? '<button class="gal-arrow prev" type="button" data-gal-step="-1" aria-label="前の写真">‹</button><button class="gal-arrow next" type="button" data-gal-step="1" aria-label="次の写真">›</button><span class="gal-count" aria-live="polite"><b id="galNow">1</b> / ' + n + '</span>' : '') +
      '</div>';
      if (n > 1) html += '<div class="gal-thumbs" role="tablist" aria-label="写真を選ぶ">' + slides.map(function (sl, i) {
        return '<button type="button" role="tab" data-gal-to="' + i + '"' + (i === 0 ? ' aria-current="true"' : '') + ' aria-label="' + (sl.video ? '動画' : (i + 1) + '枚目') + '"><img src="' + esc(sl.img) + '" alt="" loading="lazy">' + (sl.video ? '<span class="play sm" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 7l8 5-8 5z"/></svg></span>' : '') + '</button>';
      }).join('') + '</div>';
    }
    $('#gallery').innerHTML = html;
    $('#gallery').classList.toggle('has-thumbs', n > 1);
    bindGallery();

    // 右側（購入）
    var specRows = d.spec || [['品番', p.code], ['ブランド', p.brand], ['種類', group]].concat(p.sq ? [['差込角', p.sq + 'sq']] : []);
    var body = d.body || ['メーカー品番 ' + p.code + '。この商品の詳しい説明と写真は準備中です。'];
    $('#buy').innerHTML =
      '<span class="pdp-brand">' + esc(p.brand) + '</span>' +
      '<h1 class="pdp-name">' + esc(p.name) + '</h1>' +
      '<div class="pdp-code">' + esc(p.code) + (d.jan ? '<span>JAN ' + esc(d.jan) + '</span>' : '') + '</div>' +
      (d.lead ? '<p class="pdp-lead">' + esc(d.lead) + '</p>' : '') +
      '<div class="pdp-price">' + (p.price ? yen(p.price) + '<small>税込</small>' : '<small>価格は準備中</small>') + '</div>' +
      (p.stock === undefined ? '' : '<div class="pdp-stock' + (p.stock ? ' ok' : '') + '">' + (p.stock ? '在庫品・通常すぐに出荷します' : '取り寄せ品・お届けまで日数がかかります') + '</div>') +
      (p.sq ? '<div class="pdp-opt"><span>差込角</span><b>' + esc(p.sq) + 'sq</b></div>' : '') +
      '<div class="pdp-cart">' +
        '<label class="pdp-qty" for="qty"><span class="sr">数量</span><button type="button" data-step="-1" aria-label="1つ減らす">−</button><input id="qty" type="number" inputmode="numeric" min="1" max="99" value="1"><button type="button" data-step="1" aria-label="1つ増やす">＋</button></label>' +
        '<button class="btn btn-k pdp-add" type="button" data-add="' + esc(p.code) + '" data-qty-from="#qty">カートに入れる</button>' +
      '</div>' +
      '<p class="pdp-biz">販売店さまは <a href="dealers.html#login">BIZ ログイン</a>で業販価格を表示</p>' +
      '<ul class="pdp-trust"><li>DEEN 正規代理店</li><li>カスタムジャパン公式通販のカートで購入</li><li>品番・JAN で同じ商品を確認できます</li></ul>' +
      '<div class="acc">' +
        acc('商品説明', body.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join(''), true) +
        acc('仕様', '<dl class="pdp-spec" id="spec">' + specRows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>') +
        acc('配送・返品', '<p>カスタムジャパン公式通販の規約に沿ってお届けします。送料無料ラインや返品の条件は、<a href="guide.html#shipping">ご利用ガイド</a>をご覧ください。</p><p class="tbd">※ 内容は仮です。公式通販の規約に合わせて書き換えます。</p>') +
        acc('販売店さま（BIZ）', '<p>BIZ 会員としてログインすると、このページに業販価格が表示されます。業販のご相談は <a href="dealers.html#apply">販売店さまへ</a> から。</p>') +
      '</div>';

    // 商品説明（メーカー通販と同じく、見出し・大きな写真・文章が続く読み物）
    var st = $('#story');
    if (d.story && d.story.length) {
      st.hidden = false;
      $('#storyBody').innerHTML = d.story.map(function (b) {
        if (b.h) return '<h3 class="st-h">' + esc(b.h) + '</h3>';
        if (b.p) return '<p class="st-p">' + esc(b.p) + '</p>';
        if (b.imgs) return '<div class="st-pair">' + b.imgs.map(function (g, i) { return '<figure class="st-fig"><img src="' + esc(g) + '" alt="' + esc((b.alt || [])[i] || '') + '" loading="lazy"></figure>'; }).join('') + '</div>';
        if (b.video) return '<a class="st-video" href="' + esc(b.video.yt) + '" target="_blank" rel="noopener" aria-label="動画を見る：' + esc(b.video.title || '') + '（YouTube）"><img src="' + esc(b.video.img) + '" alt="" loading="lazy"><span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 7l8 5-8 5z"/></svg></span><span class="st-video-cap">' + esc(b.video.title || '') + '<small>YouTube で見る ↗</small></span></a>';
        if (b.img) return '<figure class="st-fig wide"><img src="' + esc(b.img) + '" alt="' + esc(b.alt || '') + '" loading="lazy"></figure>';
        return '';
      }).join('');
    } else { st.hidden = true; }

    // 特長（商品説明がない商品だけ）
    var pts = $('#points');
    if (d.points && !(d.story && d.story.length)) {
      pts.hidden = false;
      $('#pointsList').innerHTML = d.points.map(function (pt, i) {
        return '<article class="pnt' + (i % 2 ? ' rev' : '') + '"><div class="pnt-pic"><img src="' + esc(pt.img) + '" alt="" loading="lazy"></div><div class="pnt-tx"><span class="eyebrow">Point ' + (i + 1) + '</span><h3>' + esc(pt.title) + '</h3><p>' + esc(pt.text) + '</p></div></article>';
      }).join('');
      $('#pointsMore').hidden = !d.feature;
      if (d.feature) $('#pointsMore').href = d.feature;
    } else { pts.hidden = true; }

    // 動画
    var vs = $('#pvideo');
    if (d.video) {
      vs.hidden = false;
      $('#pvLink').href = d.video.yt; $('#pvImg').src = d.video.img;
      $('#pvTitle').textContent = d.video.title; $('#pvSub').textContent = d.video.sub;
    } else { vs.hidden = true; }

    // ページの中の移動（商品TOP・商品説明・仕様・動画・関連商品）。ない項目は出さない
    var tabs = $('#pdpTabs');
    if (tabs) {
      tabs.hidden = false;
      $$('[data-tab]', tabs).forEach(function (a) { var t = a.getAttribute('data-tab'); a.hidden = (t === 'story' && st.hidden) || (t === 'pvideo' && vs.hidden); });
    }

    // 関連商品（同じ種類）
    var rel = D.products.filter(function (x) { return x.group === p.group && x.code !== p.code; })
      .sort(function (a, b) { return ((b.img ? 2 : 0) + (b.stock ? 1 : 0)) - ((a.img ? 2 : 0) + (a.stock ? 1 : 0)); }).slice(0, 4);
    $('#related').innerHTML = rel.map(D.card).join('');
    $('#relTitle').textContent = group + 'のほかの商品';
    $('#relMore').setAttribute('data-group', p.group);

    // 構造化データ（検索結果に価格を出すため）
    var ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.code, brand: { '@type': 'Brand', name: p.brand },
      offers: { '@type': 'Offer', priceCurrency: 'JPY', price: p.price, availability: p.stock ? 'https://schema.org/InStock' : 'https://schema.org/BackOrder' } };
    if (d.jan) ld.gtin13 = d.jan;
    if (gallery.length) ld.image = gallery;
    $('#ld').textContent = JSON.stringify(ld);

    window.scrollTo(0, 0);
    // 開くときの動き（ページを開くたびに）
    var b = document.body; b.classList.remove('pdp-open'); void b.offsetWidth; b.classList.add('pdp-open');
    D.reveal();
  }

  // 商品のブランドに合わせて、ヘッダー・色・リンク先を切り替える（common.js）
  var setBrand = D.setBrand;
  function acc(title, html, open) {
    return '<details class="acc-i"' + (open ? ' open' : '') + '><summary>' + esc(title) + '</summary><div class="acc-b">' + html + '</div></details>';
  }

  // ギャラリーの切り替え・数量
  document.addEventListener('click', function (e) {
    var tb = e.target.closest('#pdpTabs a');
    if (tb) {
      e.preventDefault();
      var id = tb.getAttribute('href').slice(1), t = document.getElementById(id);
      if (id === 'spec' && t) { var dt = t.closest('details'); if (dt) dt.open = true; }
      if (t) t.scrollIntoView({ behavior: D.reduce ? 'auto' : 'smooth', block: id === 'spec' ? 'center' : 'start' });
      return;
    }
    var s = e.target.closest('[data-step]');
    if (s) { var q = $('#qty'); q.value = Math.min(99, Math.max(1, (+q.value || 1) + (+s.getAttribute('data-step')))); }
  });
  // ギャラリーの動き：矢印・サムネイル・キーボード・スワイプ（横スクロール）で送る
  function bindGallery() {
    var track = $('#galTrack'); if (!track) return;
    var slides = $$('.gal-slide', track), thumbs = $$('[data-gal-to]'), now = $('#galNow'), cur = 0;
    function go(i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: slides[i].offsetLeft, behavior: D.reduce ? 'auto' : 'smooth' });
    }
    function mark(i) {
      cur = i; if (now) now.textContent = i + 1;
      thumbs.forEach(function (t, k) { t.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      var t = thumbs[i]; if (t && t.parentElement.scrollTo) { var box = t.parentElement; box.scrollTo({ left: t.offsetLeft - box.clientWidth / 2 + t.clientWidth / 2, top: t.offsetTop - box.clientHeight / 2 + t.clientHeight / 2, behavior: 'smooth' }); }
      $$('.gal-arrow').forEach(function (b) { b.disabled = (b.classList.contains('prev') && i === 0) || (b.classList.contains('next') && i === slides.length - 1); });
    }
    var st; track.addEventListener('scroll', function () { clearTimeout(st); st = setTimeout(function () { mark(Math.round(track.scrollLeft / Math.max(1, track.clientWidth))); }, 60); }, { passive: true });
    thumbs.forEach(function (t) { t.addEventListener('click', function () { go(+t.getAttribute('data-gal-to')); }); });
    $$('[data-gal-step]').forEach(function (b) { b.addEventListener('click', function () { go(cur + (+b.getAttribute('data-gal-step'))); }); });
    track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } });
    mark(0);
    // マウスを乗せると、カーソルの位置を拡大して見られる（ルーペ）
    if (window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches && !D.reduce) {
      $$('.gal-main', track).forEach(function (box) {
        var img = $('img', box);
        box.addEventListener('mousemove', function (e) {
          var r = box.getBoundingClientRect();
          img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
          img.style.transform = 'scale(1.9)';
        });
        box.addEventListener('mouseleave', function () { img.style.transform = ''; });
      });
    }
  }
  window.addEventListener('hashchange', show);
  show();
  }
  // 公開用の1ファイル版（DEEN_SPA）では、画面を切り替えるたびに呼び出す
  if (window.DEEN_SPA) window.DEEN_BOOT_PRODUCT = boot; else boot();
})();
