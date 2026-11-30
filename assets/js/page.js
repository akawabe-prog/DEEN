/* ==========================================================
   deen.customjapan.net — page.js（共通ページ）
   ブランドストーリー・お知らせ・販売店さまへ・ご利用ガイドで使う
   ========================================================== */
(function () {
  'use strict';
  function boot() {
  var D = window.DEEN, $ = D.$, $$ = D.$$;
  var page = document.body.getAttribute('data-page') || '';

  // いまいるページのメニューに印を付ける
  $$('.gnav > a, .gnav-dd > a, .drawer-nav a').forEach(function (a) {
    var h = (a.getAttribute('href') || '').replace(/^#/, '').split(/[#.]|--/)[0];
    if (h === page) a.setAttribute('aria-current', 'page');
  });

  // 同じページの中の移動（# を書き換えずにスクロールだけ）
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href').slice(1); if (!id) return;
    var t = document.getElementById(id); if (!t || !$('main').contains(t)) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: D.reduce ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- お知らせ：ブランドで絞り込む ---------- */
  var nf = $('#newsFilter');
  if (nf) {
    var btns = $$('button', nf);
    function apply(v) {
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === v ? 'true' : 'false'); });
      $$('.news-list li[data-b]').forEach(function (li) { li.hidden = v !== 'all' && li.getAttribute('data-b') !== v; });
      $$('[data-year]').forEach(function (y) {
        var list = y.nextElementSibling, any = list && $$('li[data-b]', list).some(function (li) { return !li.hidden; });
        y.hidden = list.hidden = !any;
      });
      var empty = $('#newsEmpty'); if (empty) empty.hidden = $$('.news-list li[data-b]').some(function (li) { return !li.hidden; });
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { apply(b.getAttribute('data-v')); }); });
    apply('all');
  }

  /* ---------- ご利用ガイド：いま読んでいる項目に印 ---------- */
  var idx = $('.gidx');
  if (idx && 'IntersectionObserver' in window) {
    var links = $$('a', idx);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + en.target.id ? 'true' : 'false'); });
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    $$('.gsec').forEach(function (s) { io.observe(s); });
  }

  /* ---------- 業販のご相談：試作のため送信しない ---------- */
  var form = $('#applyForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      // 入力内容はどこにも送らない・保存しない（試作）。本番は CJ のフォームの仕組みにつなぐ
      form.reset();
      var done = $('#applyDone'); if (done) { done.hidden = false; done.focus(); }
    });
  }

  D.reveal();
  }
  // 公開用の1ファイル版（DEEN_SPA）では、画面を切り替えるたびに呼び出す
  if (window.DEEN_SPA) window.DEEN_BOOT_PAGE = boot; else boot();
})();
