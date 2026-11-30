/* ==========================================================
   deen.customjapan.net — list.js（商品一覧ページ products.html）
   ブランド・種類・差込角・在庫・品番や商品名で絞り込む
   DEEN だけを表示する（2026/11/26 DEEN.J を外した）
   ========================================================== */
(function () {
  'use strict';
  function boot() {
  var D = window.DEEN, $ = D.$, $$ = D.$$, reduce = D.reduce;
  var GROUPS = ['すべて', 'ラチェット', 'ソケット・ビット', 'レンチ・スパナ', 'アダプター', 'ドライバー', 'プライヤー', '収納', 'セット', 'ライト', 'エア・電動', 'その他'];
  var LABEL = { '収納': '収納・工具箱', 'セット': '工具セット' };
  var PAGE = 24;
  var state = { brand: 'DEEN', g: 'すべて', sq: '', stk: false, sort: 'rec', q: '', n: PAGE };
  var tabs = $('#tabs'), grid = $('#grid'), count = $('#count'), more = $('#more'), pq = $('#pq');

  // ほかのページから来たときの条件（種類・差込角・検索語・ブランド）
  try {
    var g = sessionStorage.getItem('deen_group'), sq = sessionStorage.getItem('deen_sq'), q = sessionStorage.getItem('deen_q'), b = sessionStorage.getItem('deen_brand');
    if (g) state.g = g; if (sq) state.sq = sq; if (q) state.q = q;
    ['deen_group', 'deen_sq', 'deen_q', 'deen_brand'].forEach(function (k) { sessionStorage.removeItem(k); });
  } catch (e) {}

  function groupsOf(brand) {
    var has = {}; D.products.forEach(function (p) { if (p.brand === brand) has[p.group] = 1; });
    return GROUPS.filter(function (g) { return g === 'すべて' || has[g]; });
  }
  // ブランドに合わせて、種類のボタン・カテゴリ・見た目をそろえる
  function applyBrand() {
    var isJ = state.brand === 'DEEN.J';
    if (document.body.classList.contains('brand-j') !== isJ) D.setBrand(isJ);
    var gs = groupsOf(state.brand);
    if (gs.indexOf(state.g) < 0) state.g = 'すべて';
    tabs.innerHTML = '';
    gs.forEach(function (g) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = LABEL[g] || g; b.setAttribute('data-g', g);
      b.addEventListener('click', function () { set({ g: g }); });
      tabs.appendChild(b);
    });
    $$('#pcats [data-group]').forEach(function (a) { a.hidden = gs.indexOf(a.getAttribute('data-group')) < 0; });
    $$('[data-pbrand]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-pbrand') === state.brand ? 'true' : 'false'); });
    var t = $('#plTitle'); if (t) t.textContent = state.brand + ' の商品';
  }
  function sync() {
    $$('button', tabs).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-g') === state.g ? 'true' : 'false'); });
    $$('#pcats [data-group]').forEach(function (a) { a.setAttribute('aria-pressed', a.getAttribute('data-group') === state.g ? 'true' : 'false'); });
    $$('[data-sq]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-sq') === state.sq ? 'true' : 'false'); });
    $('#stk').checked = state.stk; $('#sort').value = state.sort;
    if (pq && pq.value !== state.q) pq.value = state.q;
  }
  function set(o) {
    var brandChanged = o.brand && o.brand !== state.brand;
    for (var k in o) state[k] = o[k];
    state.n = PAGE;
    if (brandChanged) applyBrand();
    sync(); render();
  }
  function list() {
    var q = state.q.trim().toLowerCase();
    var r = D.products.filter(function (p) {
      if (p.brand !== state.brand) return false;
      if (state.g !== 'すべて' && p.group !== state.g) return false;
      if (state.sq && p.sq !== state.sq) return false;
      if (state.stk && !p.stock) return false;
      if (q && (p.code + ' ' + p.name).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var score = function (p) { return (p.img ? 2 : 0) + (p.stock ? 1 : 0); };
    if (state.sort === 'pa') r.sort(function (a, b) { return (a.price || 0) - (b.price || 0); });
    else if (state.sort === 'pd') r.sort(function (a, b) { return (b.price || 0) - (a.price || 0); });
    else if (state.sort === 'code') r.sort(function (a, b) { return a.code < b.code ? -1 : 1; });
    else r.sort(function (a, b) { return score(b) - score(a); });
    return r;
  }
  function render() {
    var r = list();
    count.textContent = r.length + ' 件';
    if (!r.length) {
      grid.innerHTML = '<div class="empty"><b>条件に合う商品が見つかりませんでした。</b>条件を減らすか、品番の一部で探してみてください。</div>';
      more.hidden = true; return;
    }
    grid.innerHTML = r.slice(0, state.n).map(D.card).join('');
    more.hidden = r.length <= state.n;
    more.textContent = 'さらに表示（残り ' + (r.length - state.n) + ' 件）';
    D.reveal(grid);
  }
  function toList() { var t = $('#grid'); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }

  more.addEventListener('click', function () { state.n += PAGE; render(); });
  $$('[data-sq]').forEach(function (b) { b.addEventListener('click', function () { set({ sq: b.getAttribute('data-sq') }); }); });
  $$('[data-pbrand]').forEach(function (b) { b.addEventListener('click', function () { set({ brand: b.getAttribute('data-pbrand'), g: 'すべて', sq: '' }); }); });
  $('#stk').addEventListener('change', function (e) { set({ stk: e.target.checked }); });
  $('#sort').addEventListener('change', function (e) { set({ sort: e.target.value }); });

  // このページの中の「種類」リンク（カテゴリ・メニュー）は、ページを開き直さずに絞り込む
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-group]'); if (!a) return;
    if (a.tagName === 'A' && !/products(\.html)?$/.test(a.getAttribute('href') || '')) return;
    e.preventDefault();
    set({ g: a.getAttribute('data-group'), q: '' }); D.closeAll();
    if (a.closest('#pcats') === null) toList();
  });

  // 検索（ページ内の入力欄と、ヘッダーの検索）
  var qt;
  if (pq) pq.addEventListener('input', function () { clearTimeout(qt); qt = setTimeout(function () { state.q = pq.value; state.n = PAGE; render(); }, 150); });
  var hq = $('#q');
  if (hq) hq.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); set({ q: hq.value }); D.closeAll(); toList(); }
  });

  applyBrand(); sync(); render();
  }
  // 公開用の1ファイル版（DEEN_SPA）では、画面を切り替えるたびに呼び出す
  if (window.DEEN_SPA) window.DEEN_BOOT_LIST = boot; else boot();
})();
