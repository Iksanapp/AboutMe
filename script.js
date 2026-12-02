/**
 * Muhammad Iksan, S.H — Interactive Portfolio Script
 * Pure Vanilla JavaScript (Standard Native Scroll + Typography & Scroll Reveal)
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     1. Standard Native Scroll Engine & Anchor Navigation
     ========================================================================== */
  let scrollVelocity = 0;
  let lastScrollY = window.scrollY;
  let loaderDone = false;

  // Lightweight native passive scroll listener to drive ticker acceleration
  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;
    scrollVelocity = Math.abs(currentScrollY - lastScrollY);
    lastScrollY = currentScrollY;
  }, { passive: true });

  // Native smooth scrolling for anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId && targetId !== '#') {
        const targetElem = document.querySelector(targetId);
        if (targetElem) {
          e.preventDefault();
          targetElem.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });

  /* ==========================================================================
     2. Typography Animation Engines
        - Split Text Reveal (.anim-split)
        - Scramble Typography (.anim-scramble)
        - TypeWriter Overlay (.anim-typewriter)
     ========================================================================== */

  // --- A. Split Text Reveal ---
  function prepareSplitText(el) {
    if (!el || el.dataset.splitPrepared) return;
    const rawText = el.textContent.trim();
    el.setAttribute('aria-label', rawText);
    const baseDelay = parseInt(el.dataset.splitDelay || '0', 10);
    const stepDelay = parseInt(el.dataset.splitStep || '35', 10);

    el.innerHTML = '';
    const chars = Array.from(rawText);
    chars.forEach((ch, idx) => {
      if (ch === ' ') {
        const spaceSpan = document.createElement('span');
        spaceSpan.innerHTML = '&nbsp;';
        spaceSpan.style.display = 'inline-block';
        el.appendChild(spaceSpan);
      } else {
        const mask = document.createElement('span');
        mask.className = 'split-mask';
        mask.setAttribute('aria-hidden', 'true');

        const inner = document.createElement('span');
        inner.className = 'split-char';
        inner.textContent = ch;
        inner.style.transitionDelay = `${baseDelay + idx * stepDelay}ms`;

        mask.appendChild(inner);
        el.appendChild(mask);
      }
    });

    el.dataset.splitPrepared = 'true';
  }

  function triggerSplitText(el, show) {
    if (!el) return;
    if (show) {
      requestAnimationFrame(() => el.classList.add('split-active'));
    } else {
      el.classList.remove('split-active');
    }
  }

  // --- B. Scramble Typography ---
  const SCRAMBLE_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const SCRAMBLE_MIXED = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

  function prepareScramble(el) {
    if (!el || el.dataset.scramblePrepared) return;
    const rawHtml = el.innerHTML;
    const lines = rawHtml.split(/<br\s*\/?>/i).map((line) => line.replace(/<[^>]+>/g, '').trim());

    el.innerHTML = '';
    lines.forEach((lineText, idx) => {
      const span = document.createElement('span');
      span.className = 'scramble-line';
      span.dataset.targetText = lineText;
      span.textContent = lineText;
      el.appendChild(span);
      if (idx < lines.length - 1) {
        el.appendChild(document.createElement('br'));
      }
    });
    el.dataset.scramblePrepared = 'true';
  }

  function triggerScramble(el) {
    if (!el) return;
    if (el._scrambleRaf) cancelAnimationFrame(el._scrambleRaf);

    const mode = el.dataset.scrambleMode === 'upper' ? SCRAMBLE_UPPER : SCRAMBLE_MIXED;
    const lines = el.querySelectorAll('.scramble-line');
    const duration = 1250;
    const start = performance.now();

    function frame(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);

      lines.forEach((lineEl, lineIdx) => {
        const target = lineEl.dataset.targetText || '';
        const chars = Array.from(target);
        // Stagger reveal slightly per line
        const lineProgress = Math.max(0, Math.min(1, (progress - lineIdx * 0.08) / (1 - Math.min(0.4, (lines.length - 1) * 0.08))));
        const lockedCount = Math.floor(lineProgress * chars.length);

        let output = '';
        for (let i = 0; i < chars.length; i++) {
          const ch = chars[i];
          if (/[\s“”":.,\-&]/.test(ch)) {
            output += ch;
          } else if (i < lockedCount || progress >= 1) {
            output += ch;
          } else {
            output += mode[Math.floor(Math.random() * mode.length)];
          }
        }
        lineEl.textContent = output;
      });

      if (progress < 1) {
        el._scrambleRaf = requestAnimationFrame(frame);
      } else {
        lines.forEach((lineEl) => {
          lineEl.textContent = lineEl.dataset.targetText || '';
        });
      }
    }

    el._scrambleRaf = requestAnimationFrame(frame);
  }

  // --- C. TypeWriter Animation (Zero Layout Shift) ---
  function prepareTypewriter(el) {
    if (!el || el.dataset.twPrepared) return;
    const fullText = el.textContent.replace(/\s+/g, ' ').trim();
    el.dataset.fullText = fullText;
    el.innerHTML = '';

    const ghost = document.createElement('span');
    ghost.className = 'tw-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.textContent = fullText;

    const live = document.createElement('span');
    live.className = 'tw-live';
    live.textContent = '';

    el.appendChild(ghost);
    el.appendChild(live);
    el.dataset.twPrepared = 'true';
  }

  function triggerTypewriter(el, show) {
    if (!el) return;
    if (el._twRaf) cancelAnimationFrame(el._twRaf);

    const live = el.querySelector('.tw-live');
    const fullText = el.dataset.fullText || '';
    if (!live) return;

    if (!show) {
      live.textContent = '';
      live.classList.remove('typing');
      return;
    }

    const chars = Array.from(fullText);
    const duration = Math.min(2300, Math.max(1200, chars.length * 10));
    const start = performance.now();
    live.classList.add('typing');

    function step(now) {
      const elapsed = now - start;
      const ratio = Math.min(elapsed / duration, 1);
      const count = Math.floor(ratio * chars.length);

      live.textContent = chars.slice(0, count).join('');

      if (ratio < 1) {
        el._twRaf = requestAnimationFrame(step);
      } else {
        live.textContent = fullText;
        live.classList.remove('typing');
      }
    }

    el._twRaf = requestAnimationFrame(step);
  }

  // Prepare all typography elements immediately on load
  document.querySelectorAll('.anim-split').forEach(prepareSplitText);
  document.querySelectorAll('.anim-scramble').forEach(prepareScramble);
  document.querySelectorAll('.anim-typewriter').forEach(prepareTypewriter);

  // Trigger Split Text Reveal on Loading Screen immediately
  const loaderKanji = document.querySelector('.loader-kanji');
  const loaderPinyin = document.querySelector('.loader-pinyin');
  requestAnimationFrame(() => {
    triggerSplitText(loaderKanji, true);
    triggerSplitText(loaderPinyin, true);
  });

  /* ==========================================================================
     3. Loading Screen Progress Animation (Matches Loading Screen.png)
     ========================================================================== */
  const loadingScreen = document.getElementById('loading-screen');
  const loaderPercent = document.getElementById('loader-percent');
  const loaderBarFill = document.getElementById('loader-bar-fill');

  let loadProgress = 0;
  const loadDuration = 2200; // 2.2 seconds total duration
  const startTime = performance.now();

  function updateLoader(currentTime) {
    const elapsed = currentTime - startTime;
    const progressRatio = Math.min(elapsed / loadDuration, 1);

    // EaseOutCubic curve for natural progress feel
    loadProgress = Math.floor(100 * (1 - Math.pow(1 - progressRatio, 3)));

    if (loaderPercent) loaderPercent.textContent = `${loadProgress}%`;
    if (loaderBarFill) loaderBarFill.style.width = `${loadProgress}%`;

    if (progressRatio < 1) {
      requestAnimationFrame(updateLoader);
    } else {
      if (loaderPercent) loaderPercent.textContent = '100%';
      if (loaderBarFill) loaderBarFill.style.width = '100%';

      setTimeout(() => {
        if (loadingScreen) {
          loadingScreen.classList.add('hidden');
        }
        loaderDone = true;
        triggerInitialElements();
      }, 350);
    }
  }

  requestAnimationFrame(updateLoader);

  /* ==========================================================================
     4. Scroll Reveal + Crossfade via Intersection Observer
        (Applies to all elements across the website EXCEPT FootNote)
     ========================================================================== */
  function activateContainerTypography(container, show) {
    if (!container) return;

    if (container.classList.contains('anim-split')) {
      triggerSplitText(container, show);
    }
    container.querySelectorAll('.anim-split').forEach((el) => triggerSplitText(el, show));

    if (show) {
      if (container.classList.contains('anim-scramble')) {
        triggerScramble(container);
      }
      container.querySelectorAll('.anim-scramble').forEach((el) => triggerScramble(el));
    }

    if (container.classList.contains('anim-typewriter')) {
      triggerTypewriter(container, show);
    }
    container.querySelectorAll('.anim-typewriter').forEach((el) => triggerTypewriter(el, show));
  }

  const fadeElements = document.querySelectorAll('.fade-elem, .scroll-reveal');

  const scrollRevealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        const insideHero = Boolean(el.closest('#hero'));

        // Wait until loading screen finishes before revealing Hero
        if (insideHero && !loaderDone) return;

        if (entry.isIntersecting) {
          if (!el.classList.contains('visible')) {
            el.classList.add('visible');
            activateContainerTypography(el, true);
          }
        } else {
          if (el.classList.contains('visible')) {
            el.classList.remove('visible');
            activateContainerTypography(el, false);
          }
        }
      });
    },
    {
      threshold: [0.06, 0.14],
      rootMargin: '-25px 0px -25px 0px',
    }
  );

  fadeElements.forEach((el) => scrollRevealObserver.observe(el));

  function triggerInitialElements() {
    const heroElements = document.querySelectorAll('#hero .fade-elem, #hero .scroll-reveal');
    heroElements.forEach((el, index) => {
      setTimeout(() => {
        el.classList.add('visible');
        activateContainerTypography(el, true);
      }, index * 140);
    });
  }

  /* ==========================================================================
     5. 3D Interactive Mouse Parallax / Tilt
     Applied to: Character Card, Certificate Images, and E-Books
     ========================================================================== */
  const tiltCards = document.querySelectorAll('.tilt-card');

  tiltCards.forEach((card) => {
    let bounds;
    const maxTilt = parseFloat(card.dataset.tiltMax) || 14;

    function onMouseEnter() {
      bounds = card.getBoundingClientRect();
    }

    function onMouseMove(e) {
      if (!bounds) bounds = card.getBoundingClientRect();
      const mouseX = e.clientX - bounds.left;
      const mouseY = e.clientY - bounds.top;

      const xPct = (mouseX / bounds.width - 0.5) * 2;
      const yPct = (mouseY / bounds.height - 0.5) * 2;

      const rotateX = -yPct * maxTilt;
      const rotateY = xPct * maxTilt;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.025, 1.025, 1.025)`;
    }

    function onMouseLeave() {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    }

    card.addEventListener('mouseenter', onMouseEnter);
    card.addEventListener('mousemove', onMouseMove);
    card.addEventListener('mouseleave', onMouseLeave);
  });

  /* ==========================================================================
     6. Funded Certificate Vertical Text Ticker Animation
     ========================================================================== */
  const tickerCols = [
    { id: '#ticker-col-1', baseSpeed: 0.75, boostFactor: 0.45, offset: -400 },
    { id: '#ticker-col-2', baseSpeed: 1.10, boostFactor: 0.65, offset: -800 },
    { id: '#ticker-col-3', baseSpeed: 0.55, boostFactor: 0.35, offset: -200 },
  ];

  const tracks = tickerCols.map((col) => {
    const el = document.querySelector(`${col.id} .ticker-track`);
    if (el) {
      el.innerHTML += el.innerHTML;
    }
    return {
      el: el,
      pos: col.offset,
      baseSpeed: col.baseSpeed,
      boostFactor: col.boostFactor,
    };
  });

  function animateTicker() {
    scrollVelocity *= 0.93;
    if (scrollVelocity < 0.01) scrollVelocity = 0;

    tracks.forEach((track) => {
      if (!track.el) return;
      const halfHeight = track.el.scrollHeight / 2 || 1400;
      const currentSpeed = track.baseSpeed + scrollVelocity * track.boostFactor;

      track.pos += currentSpeed;
      if (track.pos >= 0) {
        track.pos -= halfHeight;
      }

      track.el.style.transform = `translate3d(0, ${track.pos.toFixed(2)}px, 0)`;
    });

    requestAnimationFrame(animateTicker);
  }

  requestAnimationFrame(animateTicker);

  /* ==========================================================================
     7. Library Asset Allocation Donut Chart Interaction
     ========================================================================== */
  const donutSegments = document.querySelectorAll('.donut-segment');
  const chartValText = document.getElementById('chart-active-val');

  donutSegments.forEach((segment) => {
    segment.addEventListener('mouseenter', function () {
      const label = this.getAttribute('data-label');
      if (chartValText && label) {
        chartValText.textContent = label.split(':')[1]?.trim() || label;
      }
    });

    segment.addEventListener('mouseleave', function () {
      if (chartValText) {
        chartValText.textContent = '100%';
      }
    });
  });

  /* ==========================================================================
     8. Image Lightbox Zoom Feature (Certificates & E-Books)
     ========================================================================== */
  const lightbox = document.getElementById('image-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const zoomableImgs = document.querySelectorAll('.zoomable-img');

  zoomableImgs.forEach((img) => {
    img.addEventListener('click', (e) => {
      e.stopPropagation();
      if (lightbox && lightboxImg) {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  if (lightbox) {
    lightbox.addEventListener('click', () => {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  /* ==========================================================================
     9. Footer Brand Color Reveal on Hover / Click
     ========================================================================== */
  const socialBtns = document.querySelectorAll('.social-btn');

  socialBtns.forEach((btn) => {
    btn.addEventListener('click', function () {
      socialBtns.forEach((b) => b.classList.remove('active'));
      this.classList.add('active');

      setTimeout(() => {
        this.classList.remove('active');
      }, 2000);
    });
  });

  /* ==========================================================================
     10. Navbar Active Link Update on Scroll
     (ABOUT mencakup Hero Section dan Funded Certificate Section)
     ========================================================================== */
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section');

  window.addEventListener('scroll', () => {
    let current = 'hero';
    const scrollPos = window.scrollY + 220;

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        current = section.getAttribute('id');
      }
    });

    const activeTarget = (current === 'hero' || current === 'certificates') ? '#hero' : `#${current}`;

    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === activeTarget) {
        link.classList.add('active');
      }
    });
  }, { passive: true });

});
