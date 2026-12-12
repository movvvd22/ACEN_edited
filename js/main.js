/**
 * ACEN — Cairo Atelier Motion & Storefront Engine
 * Clean, zero-dependency vanilla JS for PC & Mobile UI/GUI.
 *
 * Architecture:
 *  1. Explicit Motion Toggle (html.reduced-motion — immune to Windows OS reduced-motion false positives)
 *  2. Splash Loader (Obsidian Gold stage, 000 -> 100 counter, ?splash=1 replay)
 *  3. Adaptive Light/Dark Sticky Header (auto-switches over Carbon vs Stone chapters)
 *  4. Capricorn-Inspired Pinned Two-Stage Hero Reveal (Desktop >= 768px; native 60fps on Mobile)
 *  5. 3D Tilt & Dynamic Specular Light-Sheen Falcon Centerpiece + Floating Parallax Watermarks
 *  6. Scroll Clip/Rise Choreography, Layer Spotlights & Archive Chapter Tabs
 *  7. Interactive Cairo Fit Finder / Size Chart Modal
 *  8. Persistent Local Bag Drawer, Mobile Sticky Add-to-Bag Bar, Live Home Filtering & Product Gallery
 */

(function () {
  'use strict';

  const MOTION_KEY = 'acen:reduced-motion';
  const CART_KEY = 'acen:cart';

  const isReducedMotion = () => document.documentElement.classList.contains('reduced-motion');
  const isCoarsePointer = () => window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const isDesktop = () => window.innerWidth >= 768;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  /* ==========================================================================
     1. EXPLICIT MOTION CONTROLLER
     ========================================================================== */
  function initMotionToggle() {
    try {
      if (localStorage.getItem(MOTION_KEY) === '1') {
        document.documentElement.classList.add('reduced-motion');
      }
    } catch (_) {}

    const btns = document.querySelectorAll('[data-toggle-motion]');
    function syncLabels() {
      const off = isReducedMotion();
      btns.forEach((b) => {
        b.textContent = off ? 'Motion: Reduced' : 'Motion: On';
        b.setAttribute('aria-pressed', String(!off));
      });
    }

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextOff = !isReducedMotion();
        document.documentElement.classList.toggle('reduced-motion', nextOff);
        try {
          localStorage.setItem(MOTION_KEY, nextOff ? '1' : '0');
        } catch (_) {}
        syncLabels();
        showToast(nextOff ? 'Reduced motion enabled' : 'Full motion choreography enabled');
      });
    });

    syncLabels();
  }

  /* ==========================================================================
     2. SPLASH SCREEN LOADER
     ========================================================================== */
  function initSplash() {
    const splash = document.querySelector('[data-acen-splash]');
    if (!splash) return;

    const forceReplay = new URLSearchParams(window.location.search).get('splash') === '1';
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem('acen:splash-seen') === '1';
    } catch (_) {}

    if ((alreadySeen && !forceReplay) || isReducedMotion()) {
      splash.classList.add('is-done');
      return;
    }

    const counterEl = splash.querySelector('[data-splash-counter]');
    const durationMs = 1300;
    const start = performance.now();

    function finishSplash() {
      try {
        sessionStorage.setItem('acen:splash-seen', '1');
      } catch (_) {}
      splash.classList.add('is-leaving');
      setTimeout(() => {
        splash.classList.add('is-done');
      }, 1050);
    }

    const safetyTimer = setTimeout(finishSplash, 2600);

    function tick(now) {
      const elapsed = Math.min(1, (now - start) / durationMs);
      const eased = elapsed < 0.5 ? 2 * elapsed * elapsed : 1 - Math.pow(-2 * elapsed + 2, 2) / 2;
      if (counterEl) {
        counterEl.textContent = String(Math.round(eased * 100)).padStart(3, '0');
      }
      if (elapsed < 1) {
        requestAnimationFrame(tick);
      } else {
        clearTimeout(safetyTimer);
        setTimeout(finishSplash, 110);
      }
    }

    requestAnimationFrame(tick);
  }

  /* ==========================================================================
     3. SCROLL PROGRESS HAIRLINE & ADAPTIVE LIGHT/DARK STICKY HEADER
     ========================================================================== */
  function initHeaderAndProgress() {
    const bar = document.querySelector('[data-scroll-progress]');
    const header = document.querySelector('header[data-site-header]');
    const themedSections = Array.from(document.querySelectorAll('[data-theme], footer'));
    const pinnedHero = document.querySelector('[data-pinned-hero]');

    let lastY = window.scrollY;

    function updateThemeAndProgress() {
      const y = window.scrollY;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;

      if (bar) {
        const p = max > 0 ? clamp(y / max, 0, 1) : 0;
        bar.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      if (!header) return;

      const hideThreshold = pinnedHero && isDesktop() ? pinnedHero.offsetHeight * 0.88 : 160;
      if (y > hideThreshold && y > lastY + 6) {
        header.classList.add('is-hidden');
      } else if (y < 140 || y < lastY - 5) {
        header.classList.remove('is-hidden');
      }
      lastY = y;

      const probeY = 36;
      let activeTheme = header.getAttribute('data-initial-theme') || 'dark';
      for (const sec of themedSections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          activeTheme = sec.getAttribute('data-theme') || (sec.tagName === 'FOOTER' ? 'dark' : 'light');
          break;
        }
      }

      header.classList.toggle('acen-nav-dark', activeTheme === 'dark');
      header.classList.toggle('acen-nav-light', activeTheme !== 'dark');
    }

    window.addEventListener('scroll', updateThemeAndProgress, { passive: true });
    window.addEventListener('resize', updateThemeAndProgress, { passive: true });
    updateThemeAndProgress();

    if (header) {
      const brandWrap = header.querySelector('[data-magnetic-brand]');
      if (brandWrap && !isCoarsePointer()) {
        brandWrap.style.transition = 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
        brandWrap.addEventListener('mousemove', (e) => {
          if (isReducedMotion()) return;
          const rect = brandWrap.getBoundingClientRect();
          const dx = (e.clientX - rect.left - rect.width / 2) * 0.22;
          const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
          brandWrap.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
        });
        brandWrap.addEventListener('mouseleave', () => {
          brandWrap.style.transform = 'translate(0px, 0px)';
        });
      }
    }
  }

  /* ==========================================================================
     4. CAPRICORN-STYLE PINNED TWO-STAGE HERO REVEAL
     ========================================================================== */
  function initPinnedHero() {
    const track = document.querySelector('[data-pinned-hero]');
    if (!track) return;

    const heroTitle = track.querySelector('[data-hero-title]');
    const emblem = track.querySelector('[data-hero-emblem]');
    const headlineLines = track.querySelectorAll('[data-hero-headline-line]');
    const subCopy = track.querySelector('[data-hero-sub]');
    const ctaRow = track.querySelector('[data-hero-ctas]');
    const scrollCue = track.querySelector('[data-hero-scroll-cue]');

    function resetForMobileOrReduced() {
      [heroTitle, emblem, subCopy, ctaRow, scrollCue].forEach((el) => {
        if (!el) return;
        el.style.transform = '';
        el.style.opacity = '';
        el.style.pointerEvents = '';
      });
      headlineLines.forEach((line) => {
        line.style.transform = '';
      });
    }

    function scrubHero() {
      if (!isDesktop() || isReducedMotion()) {
        resetForMobileOrReduced();
        return;
      }

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const progress = clamp(-rect.top / scrollable, 0, 1);

      const p1 = clamp(progress / 0.52, 0, 1);
      const ease1 = 1 - Math.pow(1 - p1, 2.2);

      if (heroTitle) {
        heroTitle.style.transform = `translate3d(0, ${(-ease1 * 40).toFixed(1)}px, 0) scale(${(1 - ease1 * 0.08).toFixed(3)})`;
        heroTitle.style.opacity = String((1 - ease1 * 0.95).toFixed(3));
      }
      if (emblem) {
        const scale = 1 + ease1 * 0.32;
        const liftY = -ease1 * 50;
        const fade = 1 - clamp((progress - 0.18) / 0.55, 0, 1) * 0.78;
        emblem.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        emblem.style.opacity = String(fade.toFixed(3));
      }

      headlineLines.forEach((line, idx) => {
        const start = 0.22 + idx * 0.07;
        const lp = clamp((progress - start) / 0.42, 0, 1);
        const easedLine = 1 - Math.pow(1 - lp, 3);
        line.style.transform = `translate3d(0, ${((1 - easedLine) * 110).toFixed(1)}%, 0)`;
      });

      const pSub = clamp((progress - 0.38) / 0.38, 0, 1);
      const easeSub = 1 - Math.pow(1 - pSub, 2.5);
      if (subCopy) {
        subCopy.style.opacity = String(easeSub.toFixed(3));
        subCopy.style.transform = `translate3d(0, ${((1 - easeSub) * 24).toFixed(1)}px, 0)`;
      }

      const pCta = clamp((progress - 0.46) / 0.38, 0, 1);
      const easeCta = 1 - Math.pow(1 - pCta, 2.5);
      if (ctaRow) {
        ctaRow.style.opacity = String(easeCta.toFixed(3));
        ctaRow.style.transform = `translate3d(0, ${((1 - easeCta) * 26).toFixed(1)}px, 0)`;
        ctaRow.style.pointerEvents = easeCta > 0.25 ? 'auto' : 'none';
      }

      if (scrollCue) {
        scrollCue.style.opacity = String((1 - clamp(progress / 0.24, 0, 1)).toFixed(3));
      }
    }

    window.addEventListener('scroll', scrubHero, { passive: true });
    window.addEventListener('resize', scrubHero, { passive: true });
    scrubHero();
  }

  /* ==========================================================================
     5. 3D TILT & LIGHT-SHEEN FALCON + FLOATING PARALLAX WATERMARKS
     ========================================================================== */
  function initFalcon3DAndWatermarks() {
    const stages = document.querySelectorAll('[data-falcon-3d]');
    stages.forEach((stage) => {
      const gimbal = stage.querySelector('.acen-falcon-gimbal');
      const sheenGrad = stage.querySelector('[data-falcon-sheen-grad]');
      if (!gimbal) return;

      const container = stage.closest('section') || stage;

      if (!isCoarsePointer()) {
        container.addEventListener(
          'mousemove',
          (e) => {
            if (isReducedMotion()) return;
            const rect = container.getBoundingClientRect();
            const nx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
            const ny = clamp((e.clientY - rect.top) / rect.height, 0, 1);

            const rotY = (nx - 0.5) * 26;
            const rotX = (0.5 - ny) * 20;
            gimbal.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
            stage.style.setProperty('--sheen-x', `${(nx * 100).toFixed(1)}%`);
            stage.style.setProperty('--sheen-y', `${(ny * 100).toFixed(1)}%`);

            if (sheenGrad) {
              const x1 = 90 + nx * 180;
              const y1 = 140 + ny * 90;
              sheenGrad.setAttribute('x1', x1.toFixed(0));
              sheenGrad.setAttribute('y1', y1.toFixed(0));
              sheenGrad.setAttribute('x2', (x1 + 140).toFixed(0));
              sheenGrad.setAttribute('y2', (y1 + 110).toFixed(0));
            }
          },
          { passive: true }
        );

        container.addEventListener('mouseleave', () => {
          gimbal.style.transform = 'rotateX(0deg) rotateY(0deg)';
          stage.style.setProperty('--sheen-x', '50%');
          stage.style.setProperty('--sheen-y', '45%');
        });
      }

      let phase = 0;
      function idleSheen() {
        if (!isReducedMotion() && sheenGrad && isCoarsePointer()) {
          phase += 0.018;
          const sweep = (Math.sin(phase) + 1) * 0.5;
          const x1 = 100 + sweep * 170;
          sheenGrad.setAttribute('x1', x1.toFixed(0));
          sheenGrad.setAttribute('x2', (x1 + 135).toFixed(0));
        }
        requestAnimationFrame(idleSheen);
      }
      if (isCoarsePointer()) requestAnimationFrame(idleSheen);
    });

    const watermarks = Array.from(document.querySelectorAll('[data-falcon-watermark]'));
    if (watermarks.length > 0) {
      function updateWatermarks() {
        if (isReducedMotion()) return;
        const vh = window.innerHeight;
        watermarks.forEach((wm) => {
          const parent = wm.parentElement;
          if (!parent) return;
          const rect = parent.getBoundingClientRect();
          if (rect.bottom < -120 || rect.top > vh + 120) return;
          const centerOffset = rect.top + rect.height / 2 - vh / 2;
          const speed = Number(wm.getAttribute('data-speed') || -0.08);
          const shiftX = wm.classList.contains('-translate-x-1/2') ? '-50%' : '0';
          wm.style.transform = `translate3d(${shiftX}, ${(centerOffset * speed).toFixed(1)}px, 0)`;
        });
      }
      window.addEventListener('scroll', updateWatermarks, { passive: true });
      updateWatermarks();
    }
  }

  /* ==========================================================================
     6. SCROLL CLIP/RISE REVEALS, LAYER SPOTLIGHTS & ARCHIVE TABS
     ========================================================================== */
  function initScrollRevealsAndChapters() {
    const revealEls = document.querySelectorAll('[data-reveal], [data-clip-reveal]');
    if ('IntersectionObserver' in window && revealEls.length > 0) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const delay = Number(entry.target.getAttribute('data-delay') || 0);
              if (delay > 0 && !isReducedMotion()) {
                setTimeout(() => entry.target.classList.add('is-revealed'), delay);
              } else {
                entry.target.classList.add('is-revealed');
              }
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.10, rootMargin: '0px 0px -30px 0px' }
      );
      revealEls.forEach((el) => io.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
    }

    document.querySelectorAll('[data-layer-card]').forEach((card) => {
      const glow = card.querySelector('[data-layer-glow]');
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const mx = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1) + '%';
        const my = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1) + '%';
        card.style.setProperty('--mx', mx);
        card.style.setProperty('--my', my);
        if (glow) glow.style.opacity = '1';
      });
      card.addEventListener('mouseleave', () => {
        if (glow) glow.style.opacity = '0';
      });
      card.addEventListener('click', () => {
        const layerVal = card.getAttribute('data-layer-card');
        const layerSelect = document.querySelector('[data-filter-layer]');
        const productsSec = document.getElementById('products');
        if (layerSelect && layerVal) {
          layerSelect.value = layerVal;
          layerSelect.dispatchEvent(new Event('change'));
        }
        if (productsSec) productsSec.scrollIntoView({ behavior: 'smooth' });
      });
    });

    const archiveTabs = document.querySelectorAll('[data-archive-tab]');
    const archivePanels = document.querySelectorAll('[data-archive-panel]');
    archiveTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-archive-tab');
        archiveTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('text-[#F0EAE3]', active);
          t.classList.toggle('border-b-2', active);
          t.classList.toggle('border-[#C79C52]', active);
          t.classList.toggle('text-[#F0EAE3]/50', !active);
        });
        archivePanels.forEach((panel) => {
          panel.classList.toggle('hidden', panel.getAttribute('data-archive-panel') !== target);
        });
      });
    });
  }

  /* ==========================================================================
     7. NAVIGATION MENU DRAWER
     ========================================================================== */
  function initMenuDrawer() {
    const drawer = document.querySelector('[data-menu-drawer]');
    const openBtns = document.querySelectorAll('[aria-label="Open navigation menu"], [data-open-menu]');
    if (!drawer) return;

    const closeBtns = drawer.querySelectorAll('[data-close-menu], [data-drawer-backdrop]');
    const links = drawer.querySelectorAll('[data-drawer-link]');

    links.forEach((link, idx) => {
      link.style.transitionDelay = `${70 + idx * 35}ms`;
    });

    function openMenu() {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    openBtns.forEach((btn) => btn.addEventListener('click', openMenu));
    closeBtns.forEach((btn) => btn.addEventListener('click', closeMenu));
    links.forEach((link) => link.addEventListener('click', closeMenu));

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeMenu();
    });
  }

  /* ==========================================================================
     8. CAIRO FIT FINDER / SIZE CHART MODAL
     ========================================================================== */
  let applyGlobalSize = () => {};

  function initFitFinderModal() {
    const modal = document.querySelector('[data-fit-modal]');
    if (!modal) return;

    const openers = document.querySelectorAll('[data-open-fit-finder]');
    const closers = modal.querySelectorAll('[data-close-fit-modal]');
    const heightInput = modal.querySelector('[data-fit-height]');
    const weightInput = modal.querySelector('[data-fit-weight]');
    const heightVal = modal.querySelector('[data-fit-height-val]');
    const weightVal = modal.querySelector('[data-fit-weight-val]');
    const drapeBtns = modal.querySelectorAll('[data-fit-drape]');
    const resultSizeEl = modal.querySelector('[data-fit-result-size]');
    const resultNoteEl = modal.querySelector('[data-fit-result-note]');
    const applyBtn = modal.querySelector('[data-fit-apply]');
    const rows = modal.querySelectorAll('[data-size-row]');

    let drape = 'atelier';
    let recommended = 'M';

    function computeFit() {
      const h = Number(heightInput ? heightInput.value : 176);
      const w = Number(weightInput ? weightInput.value : 74);
      if (heightVal) heightVal.textContent = `${h} cm`;
      if (weightVal) weightVal.textContent = `${w} kg`;

      let score = (h - 165) * 0.45 + (w - 62) * 0.65;
      if (drape === 'closer') score -= 8;
      if (drape === 'oversized') score += 9;

      if (score < 7) recommended = 'S';
      else if (score < 21) recommended = 'M';
      else recommended = 'L';

      const specs = {
        S: 'Half-chest 61 cm · Length 63 cm — clean boxy crop on frames up to 174 cm.',
        M: 'Half-chest 62 cm · Length 65 cm — signature Cairo Atelier shoulder drop & drape.',
        L: 'Half-chest 65 cm · Length 67 cm — generous architectural volume & full torso length.',
      };

      if (resultSizeEl) resultSizeEl.textContent = recommended;
      if (resultNoteEl) resultNoteEl.textContent = specs[recommended];
      if (applyBtn) applyBtn.textContent = `Select Size ${recommended}`;

      rows.forEach((row) => {
        const match = row.getAttribute('data-size-row') === recommended;
        row.style.backgroundColor = match ? 'rgba(199, 156, 82, 0.18)' : '';
        row.style.fontWeight = match ? '700' : '';
      });
    }

    function openModal() {
      const menuDrawer = document.querySelector('[data-menu-drawer]');
      if (menuDrawer && menuDrawer.classList.contains('is-open')) {
        menuDrawer.classList.remove('is-open');
        menuDrawer.setAttribute('aria-hidden', 'true');
      }
      computeFit();
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    openers.forEach((btn) => btn.addEventListener('click', openModal));
    closers.forEach((btn) => btn.addEventListener('click', closeModal));

    document.querySelectorAll('button').forEach((btn) => {
      if ((btn.textContent || '').trim().toLowerCase() === 'find my size' && !btn.hasAttribute('data-open-fit-finder')) {
        btn.addEventListener('click', openModal);
      }
    });

    if (heightInput) heightInput.addEventListener('input', computeFit);
    if (weightInput) weightInput.addEventListener('input', computeFit);

    drapeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        drape = btn.getAttribute('data-fit-drape') || 'atelier';
        drapeBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('bg-[#14110F]', active);
          b.classList.toggle('text-[#F0EAE3]', active);
          b.classList.toggle('border-[#14110F]', active);
        });
        computeFit();
      });
    });

    if (applyBtn) {
      applyBtn.addEventListener('click', () => {
        applyGlobalSize(recommended);
        closeModal();
        showToast(`Size ${recommended} selected`);
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
    });
  }

  /* ==========================================================================
     9. SHOPPING BAG DRAWER, PRODUCT CONTROLS & HOME LIVE FILTERING
     ========================================================================== */
  function readCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function writeCart(items) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch (_) {}
  }

  function formatEGP(amount) {
    return `EGP ${Number(amount || 0).toLocaleString('en-US')}`;
  }

  let openCartFn = () => {};

  function initCartDrawer() {
    const drawer = document.querySelector('[data-cart-drawer]');
    const openBtns = document.querySelectorAll('[data-open-cart], [aria-label^="Open shopping cart"]');
    if (!drawer) return;

    const backdrop = drawer.querySelector('[data-cart-backdrop]');
    const closeBtn = drawer.querySelector('[aria-label="Close cart"]');
    const titleEl = drawer.querySelector('[data-cart-title]');
    const bodyEl = drawer.querySelector('[data-cart-body]');

    function openCart() {
      renderCart();
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeCart() {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    openCartFn = openCart;

    function renderCart() {
      const items = readCart();
      const totalCount = items.reduce((sum, item) => sum + (item.qty || 1), 0);

      openBtns.forEach((btn) => {
        btn.textContent = `Cart (${totalCount})`;
        btn.setAttribute('aria-label', `Open shopping cart (${totalCount} items)`);
      });

      if (titleEl) {
        titleEl.textContent = totalCount > 0 ? `Your Bag (${totalCount})` : 'Your Bag';
      }

      if (!bodyEl) return;

      if (items.length === 0) {
        bodyEl.innerHTML = `
          <div class="text-center mt-10">
            <p class="text-sm text-stone/70">Your bag is empty.</p>
            <button type="button" data-continue-shopping class="mt-4 text-xs uppercase tracking-widest font-bold text-carbon underline underline-offset-4 hover:opacity-75 transition-opacity cursor-pointer">
              Explore Drop 01
            </button>
          </div>
        `;
        const contBtn = bodyEl.querySelector('[data-continue-shopping]');
        if (contBtn) contBtn.addEventListener('click', closeCart);
        return;
      }

      const subtotal = items.reduce((sum, it) => sum + (it.price || 0) * (it.qty || 1), 0);
      bodyEl.innerHTML = `
        <div class="flex flex-col gap-5 flex-1">
          ${items
            .map(
              (item, idx) => `
            <div class="flex gap-3 border-b border-ash/60 pb-4">
              <div class="relative w-20 aspect-[4/5] rounded-sm overflow-hidden bg-sand shrink-0">
                ${item.image ? `<img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover" />` : ''}
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-bold text-carbon truncate">${item.title}</p>
                <p class="text-xs text-stone mt-0.5">Size: ${item.size || 'M'}</p>
                <p class="font-mono text-xs text-carbon mt-1">${formatEGP(item.price)}</p>
                <div class="flex items-center justify-between mt-2.5">
                  <div class="flex items-center border border-ash rounded-sm">
                    <button type="button" data-qty-dec="${idx}" aria-label="Decrease quantity" class="px-2.5 py-1 text-xs font-bold hover:bg-carbon/10 cursor-pointer">-</button>
                    <span class="px-2.5 text-xs font-semibold">${item.qty}</span>
                    <button type="button" data-qty-inc="${idx}" aria-label="Increase quantity" class="px-2.5 py-1 text-xs font-bold hover:bg-carbon/10 cursor-pointer">+</button>
                  </div>
                  <button type="button" data-remove-item="${idx}" class="text-[11px] uppercase tracking-wider text-stone hover:text-carbon underline cursor-pointer">Remove</button>
                </div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
        <div class="border-t border-ash pt-4 mt-auto space-y-3">
          <div class="flex items-center justify-between text-xs uppercase tracking-widest">
            <span class="text-stone">Subtotal</span>
            <span class="font-bold text-sm text-carbon">${formatEGP(subtotal)}</span>
          </div>
          <p class="text-[11px] text-stone">Flat EGP 80 shipping across Egypt · Cash on Delivery, InstaPay or Card.</p>
          <button type="button" data-checkout-btn class="w-full py-3.5 bg-carbon text-editorial-cream text-xs font-bold uppercase tracking-[0.18em] hover:opacity-90 transition-opacity cursor-pointer">
            Proceed to Checkout
          </button>
        </div>
      `;

      bodyEl.querySelectorAll('[data-qty-dec]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.qtyDec);
          const list = readCart();
          if (!list[idx]) return;
          if (list[idx].qty <= 1) list.splice(idx, 1);
          else list[idx].qty -= 1;
          writeCart(list);
          renderCart();
        });
      });

      bodyEl.querySelectorAll('[data-qty-inc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.qtyInc);
          const list = readCart();
          if (!list[idx]) return;
          list[idx].qty += 1;
          writeCart(list);
          renderCart();
        });
      });

      bodyEl.querySelectorAll('[data-remove-item]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.removeItem);
          const list = readCart();
          list.splice(idx, 1);
          writeCart(list);
          renderCart();
        });
      });

      const checkoutBtn = bodyEl.querySelector('[data-checkout-btn]');
      if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
          showToast('Local preview mode — connect checkout endpoint to process orders');
        });
      }
    }

    openBtns.forEach((btn) => btn.addEventListener('click', openCart));
    if (backdrop) backdrop.addEventListener('click', closeCart);
    if (closeBtn) closeBtn.addEventListener('click', closeCart);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeCart();
    });

    renderCart();
  }

  function initProductAndPageControls() {
    document.querySelectorAll('[data-scroll-to]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-scroll-to');
        const target = id ? document.getElementById(id) : null;
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
    });

    document.querySelectorAll('button[data-cursor="Shop"]').forEach((plate) => {
      plate.addEventListener('click', () => {
        const cat = plate.getAttribute('data-shop-cat') || 'all';
        const catBtn = document.querySelector(`[data-cat-pill="${cat}"]`);
        if (catBtn) catBtn.click();
        const el = document.getElementById('products');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        else window.location.href = 'collections.html';
      });
    });

    const productCards = Array.from(document.querySelectorAll('[data-product-card]'));
    const productGrid = document.querySelector('[data-product-grid]');
    const catPills = document.querySelectorAll('[data-cat-pill]');
    const layerSelect = document.querySelector('[data-filter-layer]');
    const sortSelect = document.querySelector('[data-sort-products]');
    const countLabel = document.querySelector('[data-product-count]');

    if (productCards.length > 0 && productGrid) {
      let activeCat = 'all';

      function updateProductGrid() {
        const activeLayer = layerSelect ? layerSelect.value : 'all';
        const sortMode = sortSelect ? sortSelect.value : 'featured';

        let visibleCount = 0;
        productCards.forEach((card) => {
          const cCat = card.getAttribute('data-cat') || 'tops';
          const cLayer = card.getAttribute('data-layer') || 'gold';
          const matchCat = activeCat === 'all' || cCat === activeCat;
          const matchLayer = activeLayer === 'all' || cLayer === activeLayer;
          const show = matchCat && matchLayer;
          card.classList.toggle('hidden', !show);
          if (show) visibleCount += 1;
        });

        const sorted = [...productCards].sort((a, b) => {
          const pa = Number(a.getAttribute('data-price') || 0);
          const pb = Number(b.getAttribute('data-price') || 0);
          const ta = (a.getAttribute('data-title') || '').toLowerCase();
          const tb = (b.getAttribute('data-title') || '').toLowerCase();
          if (sortMode === 'price-asc') return pa - pb;
          if (sortMode === 'price-desc') return pb - pa;
          if (sortMode === 'title-asc') return ta.localeCompare(tb);
          if (sortMode === 'title-desc') return tb.localeCompare(ta);
          return Number(a.getAttribute('data-order') || 0) - Number(b.getAttribute('data-order') || 0);
        });
        sorted.forEach((c) => productGrid.appendChild(c));

        if (countLabel) {
          countLabel.textContent = `${visibleCount} ${visibleCount === 1 ? 'Piece' : 'Pieces'}`;
        }
      }

      catPills.forEach((pill) => {
        pill.addEventListener('click', () => {
          activeCat = pill.getAttribute('data-cat-pill') || 'all';
          catPills.forEach((p) => {
            const active = p === pill;
            p.classList.toggle('bg-carbon', active);
            p.classList.toggle('text-editorial-cream', active);
            p.classList.toggle('shadow-sm', active);
            p.classList.toggle('bg-transparent', !active);
            p.classList.toggle('text-carbon', !active);
          });
          updateProductGrid();
        });
      });

      if (layerSelect) layerSelect.addEventListener('change', updateProductGrid);
      if (sortSelect) sortSelect.addEventListener('change', updateProductGrid);
    }

    document.querySelectorAll('button[aria-expanded]').forEach((btn) => {
      const gridPanel = btn.nextElementSibling;
      if (!gridPanel) return;
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        gridPanel.style.gridTemplateRows = expanded ? '0fr' : '1fr';
        const icon = btn.querySelector('svg');
        if (icon) {
          icon.innerHTML = expanded
            ? '<path d="M5 12h14"></path><path d="M12 5v14"></path>'
            : '<path d="M5 12h14"></path>';
        }
      });
    });

    const thumbBtns = Array.from(document.querySelectorAll('button[aria-label^="Show image"]'));
    const dotBtns = Array.from(document.querySelectorAll('button[aria-label^="Go to image"]'));
    const prevBtn = document.querySelector('button[aria-label="Previous image"]');
    const nextBtn = document.querySelector('button[aria-label="Next image"]');

    if (thumbBtns.length > 0 && prevBtn) {
      const stage = prevBtn.parentElement;
      const mainImg = stage ? stage.querySelector('img') : null;
      const sources = thumbBtns
        .map((b) => {
          const im = b.querySelector('img');
          return im ? im.getAttribute('src') : null;
        })
        .filter(Boolean);

      let activeIdx = 0;
      let zoomLevel = 1;

      function setSlide(index) {
        if (!mainImg || sources.length === 0) return;
        activeIdx = (index + sources.length) % sources.length;
        mainImg.setAttribute('src', sources[activeIdx]);
        zoomLevel = 1;
        mainImg.style.transform = 'scale(1)';
        thumbBtns.forEach((b, i) => {
          b.classList.toggle('ring-2', i === activeIdx);
          b.classList.toggle('ring-carbon', i === activeIdx);
        });
      }

      thumbBtns.forEach((b, i) => b.addEventListener('click', () => setSlide(i)));
      dotBtns.forEach((b, i) => b.addEventListener('click', () => setSlide(i)));
      prevBtn.addEventListener('click', () => setSlide(activeIdx - 1));
      if (nextBtn) nextBtn.addEventListener('click', () => setSlide(activeIdx + 1));

      const zoomIn = document.querySelector('button[aria-label="Zoom in"]');
      const zoomOut = document.querySelector('button[aria-label="Zoom out"]');
      if (zoomIn && mainImg) {
        mainImg.style.transition = 'transform 0.3s ease';
        zoomIn.addEventListener('click', () => {
          zoomLevel = Math.min(2.2, zoomLevel + 0.4);
          mainImg.style.transform = `scale(${zoomLevel})`;
          if (zoomOut) zoomOut.disabled = zoomLevel <= 1;
        });
      }
      if (zoomOut && mainImg) {
        zoomOut.addEventListener('click', () => {
          zoomLevel = Math.max(1, zoomLevel - 0.4);
          mainImg.style.transform = `scale(${zoomLevel})`;
          zoomOut.disabled = zoomLevel <= 1;
        });
      }
    }

    let selectedSize = 'M';
    const mainSizeBtns = Array.from(document.querySelectorAll('button')).filter(
      (b) => ['S', 'M', 'L', 'XL'].includes((b.textContent || '').trim()) && !b.hasAttribute('data-mobile-size')
    );
    const mobileSizeBtns = Array.from(document.querySelectorAll('[data-mobile-size]'));

    function selectSize(sz) {
      selectedSize = sz;
      mainSizeBtns.forEach((b) => {
        const active = b.textContent.trim() === sz;
        b.style.backgroundColor = active ? '#14110F' : '';
        b.style.color = active ? '#F0EAE3' : '';
        b.style.borderColor = active ? '#14110F' : '';
      });
      mobileSizeBtns.forEach((b) => {
        const active = b.getAttribute('data-mobile-size') === sz;
        b.classList.toggle('bg-[#F0EAE3]', active);
        b.classList.toggle('text-[#14110F]', active);
        b.classList.toggle('border-[#F0EAE3]', active);
        b.classList.toggle('text-[#F0EAE3]/70', !active);
      });
    }

    applyGlobalSize = selectSize;

    mainSizeBtns.forEach((btn) => btn.addEventListener('click', () => selectSize(btn.textContent.trim())));
    mobileSizeBtns.forEach((btn) => btn.addEventListener('click', () => selectSize(btn.getAttribute('data-mobile-size') || 'M')));
    if (mainSizeBtns.length > 0 || mobileSizeBtns.length > 0) selectSize('M');

    const addBtn = Array.from(document.querySelectorAll('button')).find(
      (b) => (b.textContent || '').trim().toLowerCase() === 'add to cart'
    );
    const buyBtn = Array.from(document.querySelectorAll('button')).find(
      (b) => (b.textContent || '').trim().toLowerCase() === 'buy now'
    );
    const mobileAddBtn = document.querySelector('[data-mobile-add-bag]');

    function handleAddProduct() {
      const h1 = document.querySelector('h1');
      const title = h1 ? h1.textContent.trim() : 'ACEN Piece';
      const priceMatch = document.body.innerText.match(/EGP\s*([0-9,]+)/);
      const price = priceMatch ? Number(priceMatch[1].replace(/,/g, '')) : 800;
      const firstThumb = document.querySelector('button[aria-label^="Show image"] img');
      const imgSrc = firstThumb ? firstThumb.getAttribute('src') : '';

      const items = readCart();
      const existing = items.find((it) => it.title === title && it.size === selectedSize);
      if (existing) existing.qty += 1;
      else items.push({ title, size: selectedSize, price, qty: 1, image: imgSrc });
      writeCart(items);
      openCartFn();
    }

    if (addBtn) addBtn.addEventListener('click', handleAddProduct);
    if (buyBtn) buyBtn.addEventListener('click', handleAddProduct);
    if (mobileAddBtn) mobileAddBtn.addEventListener('click', handleAddProduct);

    document.querySelectorAll('form').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Received — thank you from ACEN Cairo Atelier');
        form.reset();
      });
    });
  }

  /* ==========================================================================
     10. DESKTOP INTERACTIVE RING CURSOR & TOAST
     ========================================================================== */
  

  function showToast(message) {
    let toast = document.querySelector('.acen-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'acen-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-shown');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.remove('is-shown');
    }, 3000);
  }

  /* ==========================================================================
     11. CURTAIN WIPE PAGE TRANSITIONS FOR INTERNAL LINKS
     ========================================================================== */
  function initPageTransitions() {
    const curtain = document.createElement('div');
    curtain.style.cssText = 'position:fixed;inset:0;background:#14110F;z-index:9999;opacity:0;pointer-events:none;transition:opacity 0.45s cubic-bezier(0.16,1,0.3,1);';
    document.body.appendChild(curtain);

    document.querySelectorAll('a[href]').forEach((a) => {
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel') || a.getAttribute('target') === '_blank') return;
      a.addEventListener('click', (e) => {
        if (isReducedMotion()) return;
        e.preventDefault();
        curtain.style.pointerEvents = 'auto';
        curtain.style.opacity = '1';
        setTimeout(() => {
          window.location.href = href;
        }, 420);
      });
    });
  }

  /* ==========================================================================
     BOOT
     ========================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initMotionToggle();
    initSplash();
    initHeaderAndProgress();
    initPinnedHero();
    initFalcon3DAndWatermarks();
    initScrollRevealsAndChapters();
    initPageTransitions();
    initMenuDrawer();
    initFitFinderModal();
    initCartDrawer();
    initProductAndPageControls();
    
  });
})();
