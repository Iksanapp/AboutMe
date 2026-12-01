/**
 * Muhammad Iksan, S.H — Interactive Portfolio Script
 * Pure Vanilla JavaScript (Standard Native Scroll Without Lag)
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     1. Standard Native Scroll Engine & Anchor Navigation
     ========================================================================== */
  let scrollVelocity = 0;
  let lastScrollY = window.scrollY;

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
     2. Loading Screen Animation (Matches Loading Screen.png)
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
      // Completed 100%
      if (loaderPercent) loaderPercent.textContent = '100%';
      if (loaderBarFill) loaderBarFill.style.width = '100%';

      setTimeout(() => {
        if (loadingScreen) {
          loadingScreen.classList.add('hidden');
        }
        // Initialize visible elements in hero section
        triggerInitialElements();
      }, 350);
    }
  }

  requestAnimationFrame(updateLoader);

  /* ==========================================================================
     3. Universal 2-Second Fade In & Fade Out on Scroll
     ========================================================================== */
  const fadeElements = document.querySelectorAll('.fade-elem');

  const fadeObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        } else {
          // Fade Out when leaving viewport as requested
          entry.target.classList.remove('visible');
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  fadeElements.forEach((el) => fadeObserver.observe(el));

  function triggerInitialElements() {
    const heroElements = document.querySelectorAll('#hero .fade-elem');
    heroElements.forEach((el, index) => {
      setTimeout(() => {
        el.classList.add('visible');
      }, index * 160);
    });
  }

  /* ==========================================================================
     4. 3D Interactive Mouse Parallax / Tilt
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

      const xPct = (mouseX / bounds.width - 0.5) * 2; // -1 to +1
      const yPct = (mouseY / bounds.height - 0.5) * 2; // -1 to +1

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
     5. Funded Certificate Vertical Text Ticker Animation
     - Slow automatic movement from top to bottom when page is stationary
     - Dynamically accelerates with scroll velocity
     - Alternating staggered speeds for 3 columns with seamless infinite loop
     ========================================================================== */
  const tickerCols = [
    { id: '#ticker-col-1', baseSpeed: 0.75, boostFactor: 0.45, offset: -400 },
    { id: '#ticker-col-2', baseSpeed: 1.10, boostFactor: 0.65, offset: -800 },
    { id: '#ticker-col-3', baseSpeed: 0.55, boostFactor: 0.35, offset: -200 },
  ];

  const tracks = tickerCols.map((col) => {
    const el = document.querySelector(`${col.id} .ticker-track`);
    if (el) {
      // Duplicate text content to ensure endless, glitch-free vertical looping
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
    // Smooth velocity decay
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
     6. Library Asset Allocation Donut Chart Interaction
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
     7. Image Lightbox Zoom Feature (Certificates & E-Books)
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
     8. Footer Brand Color Reveal on Hover / Click
     ========================================================================== */
  const socialBtns = document.querySelectorAll('.social-btn');

  socialBtns.forEach((btn) => {
    btn.addEventListener('click', function () {
      socialBtns.forEach((b) => b.classList.remove('active'));
      this.classList.add('active');
      
      // Auto-remove active state after 2 seconds
      setTimeout(() => {
        this.classList.remove('active');
      }, 2000);
    });
  });

  /* ==========================================================================
     9. Navbar Active Link Update on Scroll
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

    // CTA ABOUT mencakup Hero Section (#hero) dan bagian Sertifikat (#certificates)
    const activeTarget = (current === 'hero' || current === 'certificates') ? '#hero' : `#${current}`;

    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === activeTarget) {
        link.classList.add('active');
      }
    });
  }, { passive: true });

});
