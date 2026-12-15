/* ==========================================================================
   KOKI NAKAJIMA PORTFOLIO — main.js
   1. Header（スクロール時の背景切替）
   2. SP Navigation
   3. Tabs（出張料理ギャラリー）
   4. Lightbox（画像拡大表示）
   5. GSAP + ScrollTrigger アニメーション
   ========================================================================== */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Header ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- 2. SP Navigation ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('global-nav');

  const setNav = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('is-locked', open);
  };

  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setNav(false)));

  /* ---------- 3. Tabs（WAI-ARIA Tabs パターン準拠） ---------- */
  document.querySelectorAll('[data-tabs]').forEach((root) => {
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

    const select = (index, focus = false) => {
      tabs.forEach((tab, i) => {
        const active = i === index;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        panels[i].hidden = !active;
        panels[i].classList.toggle('is-entering', active);
      });
      if (focus) tabs[index].focus();
      // パネルの高さが変わるため、以降のScrollTriggerの位置を再計算
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', (e) => {
        const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
        if (!(e.key in keys)) return;
        e.preventDefault();
        select((keys[e.key] + tabs.length) % tabs.length, true);
      });
    });

    panels.forEach((panel) => {
      panel.addEventListener('animationend', () => panel.classList.remove('is-entering'));
    });
  });

  /* ---------- 4. Lightbox ---------- */
  const lb = document.getElementById('lightbox');
  if (lb) {
    const lbImg = lb.querySelector('.lightbox__img');
    const lbText = lb.querySelector('.lightbox__text');
    const lbCount = lb.querySelector('.lightbox__count');
    const btnPrev = lb.querySelector('.lightbox__prev');
    const btnNext = lb.querySelector('.lightbox__next');
    const btnClose = lb.querySelector('.lightbox__close');

    let group = [];
    let current = 0;
    let lastFocus = null;

    const render = () => {
      const item = group[current];
      const caption = item.dataset.caption || item.querySelector('img')?.alt || '';
      lbImg.src = item.getAttribute('href');
      lbImg.alt = caption;
      lbText.textContent = caption;
      lbCount.textContent = group.length > 1 ? `${current + 1} / ${group.length}` : '';
      btnPrev.hidden = btnNext.hidden = group.length < 2;

      // 前後の画像を先読み
      [current - 1, current + 1].forEach((i) => {
        const n = group[(i + group.length) % group.length];
        if (n) new Image().src = n.getAttribute('href');
      });

      if (window.gsap && !prefersReducedMotion) {
        window.gsap.fromTo(lbImg, { opacity: 0, scale: 0.98 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' });
      }
    };

    const open = (link) => {
      group = Array.from(document.querySelectorAll(`[data-lightbox="${link.dataset.lightbox}"]`));
      current = group.indexOf(link);
      lastFocus = document.activeElement;
      lb.hidden = false;
      document.body.classList.add('is-locked');
      render();
      btnClose.focus();
      if (window.gsap && !prefersReducedMotion) {
        window.gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' });
      }
    };

    const close = () => {
      lb.hidden = true;
      lbImg.removeAttribute('src');
      document.body.classList.remove('is-locked');
      if (lastFocus) lastFocus.focus();
    };

    const step = (dir) => {
      if (group.length < 2) return;
      current = (current + dir + group.length) % group.length;
      render();
    };

    document.addEventListener('click', (e) => {
      const link = e.target.closest('[data-lightbox]');
      if (!link) return;
      e.preventDefault();
      open(link);
    });

    lb.querySelectorAll('[data-lb-close]').forEach((el) => el.addEventListener('click', close));
    btnPrev.addEventListener('click', () => step(-1));
    btnNext.addEventListener('click', () => step(1));

    document.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'Tab') {
        // フォーカスをライトボックス内に閉じ込める
        const focusables = [btnClose, btnPrev, btnNext].filter((b) => !b.hidden);
        const idx = focusables.indexOf(document.activeElement);
        e.preventDefault();
        focusables[(idx + (e.shiftKey ? -1 : 1) + focusables.length) % focusables.length].focus();
      }
    });

    // SPスワイプ操作
    let touchX = null;
    lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      touchX = null;
    });
  }

  /* SPナビ用Escape（ライトボックス非表示時のみ） */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) setNav(false);
  });

  /* ---------- 5. GSAP + ScrollTrigger ----------
     LP構成：① Hero → ② 導入（Problem & Solution）→ ③ Value → ④ 経歴・Works（証拠）→ ⑤ Skills / About / Closing */
  // CDN読み込みに失敗した場合やモーション軽減設定時は、静的表示のままにする
  if (!window.gsap || !window.ScrollTrigger || prefersReducedMotion) return;

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out', duration: 1 });

  /* Hero：ファーストビューの登場演出 */
  gsap.timeline({ delay: 0.1 })
    .from('.hero__eyebrow', { y: 16, opacity: 0, duration: 0.8 })
    .from('.hero__name', { y: 32, opacity: 0, duration: 1.1 }, '-=0.5')
    .from('.hero__catch', { y: 24, opacity: 0 }, '-=0.7')
    .from('.hero__sub', { y: 16, opacity: 0, duration: 0.8 }, '-=0.7')
    .from('.kpi-card', { y: 32, opacity: 0, stagger: 0.12, duration: 0.9 }, '-=0.5')
    .from('.hero__scroll', { opacity: 0, duration: 0.8 }, '-=0.3');

  /* KPI数値のカウントアップ */
  document.querySelectorAll('.kpi-card__value .num').forEach((el, i) => {
    const target = parseFloat(el.textContent.replace(/,/g, ''));
    const hasComma = el.textContent.includes(',');
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 1.6,
      delay: 0.9 + i * 0.08,
      ease: 'power2.out',
      onUpdate: () => {
        const n = Math.round(obj.v);
        el.textContent = hasComma ? n.toLocaleString('ja-JP') : String(n);
      },
    });
  });

  /* セクション見出し・汎用フェードイン */
  gsap.utils.toArray('.section-head, [data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 40,
      opacity: 0,
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    });
  });

  /* グループ単位で順番に表示 */
  [
    ['.problem__list', '.problem-item'],
    ['.value-grid', '.value-card'],
    ['.skills-grid', '[data-reveal-item]'],
    ['.process', '[data-reveal-item]'],
    ['.works-index ol', 'li'],
  ].forEach(([parentSel, childSel]) => {
    document.querySelectorAll(parentSel).forEach((parent) => {
      gsap.from(parent.querySelectorAll(childSel), {
        y: 32,
        opacity: 0,
        stagger: 0.12,
        scrollTrigger: { trigger: parent, start: 'top 85%', once: true },
      });
    });
  });

  /* プロフィールカード */
  gsap.from('.profile-card', {
    y: 40,
    opacity: 0,
    scrollTrigger: { trigger: '.career__layout', start: 'top 80%', once: true },
  });

  /* 経歴タイムライン：スクロール量に連動して縦ラインが伸び、通過したフェーズをハイライト */
  const timeline = document.querySelector('[data-timeline]');
  if (timeline) {
    gsap.fromTo('[data-timeline-progress]', { scaleY: 0 }, {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: timeline,
        start: 'top 60%',
        end: 'bottom 60%',
        scrub: 0.6,
      },
    });

    timeline.querySelectorAll('[data-timeline-item]').forEach((item) => {
      gsap.from(item.children, {
        x: 24,
        opacity: 0,
        stagger: 0.08,
        duration: 0.9,
        scrollTrigger: { trigger: item, start: 'top 80%', once: true },
      });
      ScrollTrigger.create({
        trigger: item,
        start: 'top 60%',
        onEnter: () => item.classList.add('is-active'),
        onLeaveBack: () => item.classList.remove('is-active'),
      });
    });
  }

  /* Works：案件ごとの見出し・メタ情報・本文ステップ */
  gsap.utils.toArray('.work').forEach((work) => {
    gsap.from(work.querySelectorAll('.work__head, .work-meta, .work-links, .work-cta'), {
      y: 32,
      opacity: 0,
      stagger: 0.1,
      scrollTrigger: { trigger: work, start: 'top 80%', once: true },
    });
    gsap.from(work.querySelectorAll('.story__step'), {
      y: 24,
      opacity: 0,
      stagger: 0.1,
      duration: 0.8,
      scrollTrigger: { trigger: work.querySelector('.story'), start: 'top 85%', once: true },
    });
  });

  /* ギャラリー：画像がマスクから現れる演出（タブ内の非表示パネルは対象外） */
  gsap.utils.toArray('.gallery').forEach((gallery) => {
    if (gallery.closest('.tabs__panel')) return;
    gsap.from(gallery.querySelectorAll('.gallery__item'), {
      clipPath: 'inset(100% 0 0 0)',
      stagger: 0.08,
      duration: 1.2,
      ease: 'power4.out',
      scrollTrigger: { trigger: gallery, start: 'top 85%', once: true },
    });
  });
  gsap.utils.toArray('.tabs').forEach((tabs) => {
    gsap.from(tabs, {
      y: 32,
      opacity: 0,
      scrollTrigger: { trigger: tabs, start: 'top 85%', once: true },
    });
  });

  /* 遅延読み込み画像の高さ確定後に位置を再計算 */
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
