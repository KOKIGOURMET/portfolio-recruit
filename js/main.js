/* ==========================================================================
   KOKI NAKAJIMA PORTFOLIO — main.js（トップLP ＋ 実績詳細ページ共通）
   1. Header（スクロール時の背景切替）
   2. SP Navigation
   3. Tabs（出張料理ギャラリー）
   4. Lightbox（画像拡大表示）
   5. 経歴・実績：Sticky ビジュアル連動
   6. GSAP + ScrollTrigger アニメーション
   ========================================================================== */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = () => Boolean(window.gsap && window.ScrollTrigger);
  if (hasGsap()) window.gsap.registerPlugin(window.ScrollTrigger);

  /* ---------- 1. Header ---------- */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- 2. SP Navigation ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('global-nav');
  const setNav = (open) => {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('is-locked', open);
  };
  if (toggle && nav) {
    toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setNav(false)));
  }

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
      if (hasGsap()) window.ScrollTrigger.refresh();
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
    panels.forEach((panel) => panel.addEventListener('animationend', () => panel.classList.remove('is-entering')));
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
      [current - 1, current + 1].forEach((i) => {
        const n = group[(i + group.length) % group.length];
        if (n) new Image().src = n.getAttribute('href');
      });
      if (hasGsap() && !prefersReducedMotion) {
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
      if (hasGsap() && !prefersReducedMotion) {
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
        const focusables = [btnClose, btnPrev, btnNext].filter((b) => !b.hidden);
        const idx = focusables.indexOf(document.activeElement);
        e.preventDefault();
        focusables[(idx + (e.shiftKey ? -1 : 1) + focusables.length) % focusables.length].focus();
      }
    });

    let touchX = null;
    lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      touchX = null;
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav && nav.classList.contains('is-open')) setNav(false);
  });

  /* ---------- 5. 経歴・実績：Sticky ビジュアル連動 ---------- */
  const phases = Array.from(document.querySelectorAll('[data-phase]'));
  const stages = Array.from(document.querySelectorAll('[data-stage]'));
  const stageCounter = document.querySelector('[data-stage-current]');
  if (phases.length) {
    let activeIndex = -1;
    const setActive = (i) => {
      if (i === activeIndex) return;
      activeIndex = i;
      phases.forEach((p, n) => p.classList.toggle('is-active', n === i));
      stages.forEach((s) => s.classList.toggle('is-active', Number(s.dataset.stage) === i));
      if (stageCounter) stageCounter.textContent = String(i + 1).padStart(2, '0');
    };
    setActive(0);

    if (hasGsap()) {
      // スクロール中のフェーズ（画面中央付近）に合わせて左のビジュアルをクロスフェード
      phases.forEach((phase, i) => {
        window.ScrollTrigger.create({
          trigger: phase,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => { if (self.isActive) setActive(i); },
        });
      });
    } else if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(phases.indexOf(entry.target));
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      phases.forEach((p) => io.observe(p));
    }
  }

  /* ---------- 6. GSAP + ScrollTrigger アニメーション ---------- */
  // CDN読み込み失敗時・モーション軽減設定時は静的表示のまま
  if (!hasGsap() || prefersReducedMotion) return;
  const { gsap, ScrollTrigger } = window;
  gsap.defaults({ ease: 'power3.out', duration: 1 });

  /* Hero：テキストを順に表示し、写真はマスクから現れる */
  const heroItems = document.querySelectorAll('[data-hero]');
  if (heroItems.length) {
    gsap.timeline({ delay: 0.1 })
      .from('.hero__visual', { clipPath: 'inset(0 0 100% 0)', duration: 1.4, ease: 'power4.inOut' })
      .from(heroItems, { y: 28, opacity: 0, stagger: 0.08, duration: 0.9 }, '-=0.9');
  }

  /* 数値カウントアップ（画面に入ったタイミングで開始） */
  document.querySelectorAll('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const useComma = el.textContent.includes(',');
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 1.6,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => {
        const n = Math.round(obj.v);
        el.textContent = useComma ? n.toLocaleString('ja-JP') : String(n);
      },
    });
  });

  /* 指標ビジュアル：バーが伸びる・縦棒が下から立つ・折れ線が左から描かれる */
  gsap.utils.toArray('[data-metric]').forEach((metric) => {
    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: { trigger: metric, start: 'top 85%', once: true },
    });
    tl.from(metric, { y: 24, opacity: 0, duration: 0.8 });

    // ① 水平バー
    const hbars = metric.querySelectorAll('.m-hbar__track i');
    if (hbars.length) tl.from(hbars, { scaleX: 0, duration: 1.1, stagger: 0.25 }, 0.3);

    // ② 縦棒
    const vbars = metric.querySelectorAll('.m-vbar__bar');
    if (vbars.length) {
      tl.from(vbars, { scaleY: 0, duration: 1, stagger: 0.25 }, 0.3)
        .from(metric.querySelectorAll('.m-vbar__val, .m-vbar__arrow'), { opacity: 0, y: 6, duration: 0.5, stagger: 0.15 }, 0.9);
    }

    // ③ 折れ線（pathLength=1 の破線オフセットで左から描画）
    const line = metric.querySelector('.m-spark__line');
    if (line) {
      tl.fromTo(line, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 0.3)
        .from(metric.querySelector('.m-spark__area'), { opacity: 0, duration: 0.8 }, 1.1)
        .from(metric.querySelectorAll('.m-spark__pt'), { scale: 0, transformOrigin: '50% 50%', duration: 0.4, stagger: 0.2 }, 0.5);
    }

    // ④ ステップ
    const links = metric.querySelectorAll('.m-step__link');
    if (links.length) {
      tl.from(metric.querySelectorAll('.m-step__node'), { opacity: 0, duration: 0.5, stagger: 0.35 }, 0.3)
        .from(links, { scaleX: 0, duration: 0.7, stagger: 0.35 }, 0.45);
    }

    // ⑤ 構成比・ドット・ユニット・バッジ
    const share = metric.querySelector('.m-share__bar i');
    if (share) tl.from(share, { scaleX: 0, duration: 1.1 }, 0.3);
    const dots = metric.querySelectorAll('.m-dots i');
    if (dots.length) tl.from(dots, { scale: 0, duration: 0.3, stagger: 0.06 }, 0.8);
    const unitEls = metric.querySelectorAll('.m-units > span');
    if (unitEls.length) tl.from(unitEls, { opacity: 0, y: 10, duration: 0.5, stagger: 0.12 }, 0.3);
    const seal = metric.querySelector('.m-seal');
    if (seal) tl.from(seal, { opacity: 0, scale: 0.92, duration: 0.8 }, 0.3);
  });

  /* 汎用フェードイン */
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.from(el, { y: 32, opacity: 0, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  gsap.utils.toArray('[data-stagger]').forEach((parent) => {
    gsap.from(parent.children, {
      y: 32,
      opacity: 0,
      stagger: 0.12,
      scrollTrigger: { trigger: parent, start: 'top 85%', once: true },
    });
  });

  /* 生成AIインフォグラフィックのバー伸長 */
  const viz = document.querySelector('.ai-viz');
  if (viz) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: viz, start: 'top 85%', once: true } });
    tl.from(viz.querySelectorAll('.ai-viz__row b i'), { scaleX: 0, stagger: 0.2, duration: 1.1 }, 0.3)
      .from(viz.querySelectorAll('.ai-viz__col i'), { scaleY: 0, stagger: 0.2, duration: 1.1 }, 0.5)
      .from(viz.querySelector('.ai-viz__badge'), { opacity: 0, y: 8, duration: 0.6 }, 1.1);
  }

  /* 経歴フェーズ（PC）：カードの登場 */
  phases.forEach((phase) => {
    gsap.from(phase.querySelectorAll('.phase__year, .phase__title, .chips, .phase__text, .btn-detail'), {
      y: 20,
      opacity: 0,
      stagger: 0.06,
      duration: 0.8,
      scrollTrigger: { trigger: phase, start: 'top 80%', once: true },
    });
  });

  /* 詳細ページ：メタ情報・プロセス・ギャラリー */
  gsap.utils.toArray('.work-meta, .work-links, .work-cta').forEach((el) => {
    gsap.from(el, { y: 24, opacity: 0, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  gsap.utils.toArray('.story').forEach((story) => {
    gsap.from(story.querySelectorAll('.story__step'), {
      y: 24,
      opacity: 0,
      stagger: 0.1,
      duration: 0.8,
      scrollTrigger: { trigger: story, start: 'top 85%', once: true },
    });
  });
  gsap.utils.toArray('.gallery').forEach((gallery) => {
    if (gallery.closest('.tabs__panel')) return; // 非表示タブ内は対象外
    gsap.from(gallery.querySelectorAll('.gallery__item'), {
      clipPath: 'inset(100% 0 0 0)',
      stagger: 0.06,
      duration: 1.1,
      ease: 'power4.out',
      scrollTrigger: { trigger: gallery, start: 'top 88%', once: true },
    });
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
