/* ==========================================================================
   KOKI NAKAJIMA PORTFOLIO — main.js
   Phase 1: ヘッダーのスクロール状態・SPナビゲーション
   （GSAP / タブ切替 / ライトボックスは後続フェーズで追加）
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- Header: スクロール時の背景切替 ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- SP Navigation ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('global-nav');

  const setNav = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    nav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };

  toggle.addEventListener('click', () => {
    setNav(toggle.getAttribute('aria-expanded') !== 'true');
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setNav(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) setNav(false);
  });
})();
