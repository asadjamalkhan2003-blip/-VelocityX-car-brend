/* ═══════════════════════════════════════════════════════
   VelocityX — script.js  |  GSAP Power-Animations
   ═══════════════════════════════════════════════════════ */

// ─── GSAP Plugin Registration ───────────────────────────
gsap.registerPlugin(ScrollTrigger, TextPlugin, ScrollToPlugin);

// ─── Utilities ──────────────────────────────────────────
const select  = (s)  => document.querySelector(s);
const selectAll = (s) => document.querySelectorAll(s);

// ═══════════════════════════════════════════════════════
// 1. PRELOADER
// ═══════════════════════════════════════════════════════
(function initPreloader() {
  const preloader     = select('#preloader');
  const bar           = select('#preloaderBar');
  const percentEl     = select('#preloaderPercent');
  let   progress      = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 8 + 2;
    if (progress >= 100) { progress = 100; clearInterval(interval); finishPreloader(); }
    bar.style.width      = progress + '%';
    percentEl.textContent = Math.round(progress) + '%';
  }, 80);

  function finishPreloader() {
    gsap.to(preloader, {
      opacity: 0,
      duration: 0.8,
      delay: 0.3,
      ease: 'power2.inOut',
      onComplete() {
        preloader.style.display = 'none';
        initHeroAnimation();
      }
    });
  }
})();

// ═══════════════════════════════════════════════════════
// 2. CUSTOM CURSOR
// ═══════════════════════════════════════════════════════
(function initCursor() {
  const cursor   = select('#cursor');
  const follower = select('#cursorFollower');
  if (!cursor || !follower) return;

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    gsap.to(cursor, { x: mouseX, y: mouseY, duration: 0.08, ease: 'none' });
  });

  // Smooth follower
  function followCursor() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    gsap.set(follower, { x: followerX, y: followerY });
    requestAnimationFrame(followCursor);
  }
  followCursor();

  // Hover interactions
  const hoverEls = 'a, button, .car-card, .gallery-item, .testi-card, .card-btn, .nav-link';
  document.querySelectorAll(hoverEls).forEach((el) => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('active');
      follower.classList.add('active');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('active');
      follower.classList.remove('active');
    });
  });
})();

// ═══════════════════════════════════════════════════════
// 3. NAVBAR SCROLL EFFECT
// ═══════════════════════════════════════════════════════
(function initNavbar() {
  const navbar     = select('#navbar');
  const hamburger  = select('#hamburger');
  const navLinks   = select('#navLinks');

  // Add overlay element
  const overlay = document.createElement('div');
  overlay.classList.add('nav-overlay');
  document.body.appendChild(overlay);

  ScrollTrigger.create({
    start: 'top -80',
    onUpdate(self) {
      navbar.classList.toggle('scrolled', self.scroll() > 80);
    }
  });

  // Hamburger
  hamburger && hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
    overlay.classList.toggle('show');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  overlay.addEventListener('click', closeMenu);
  navLinks && navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

  function closeMenu() {
    hamburger && hamburger.classList.remove('open');
    navLinks  && navLinks.classList.remove('open');
    overlay.classList.remove('show');
    document.body.style.overflow = '';
  }
})();

// ═══════════════════════════════════════════════════════
// 4. SMOOTH SCROLL FOR NAV LINKS
// ═══════════════════════════════════════════════════════
selectAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const target = select(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    gsap.to(window, {
      scrollTo: { y: target, offsetY: 70 },
      duration: 1.2,
      ease: 'power3.inOut'
    });
  });
});

// ═══════════════════════════════════════════════════════
// 5. HERO INTRO ANIMATION (GSAP MASTER TIMELINE)
// ═══════════════════════════════════════════════════════
function initHeroAnimation() {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

  // Title lines — reveal from bottom (clip reveal)
  tl.to(['#titleLine1', '#titleLine2', '#titleLine3'], {
    y: 0,
    opacity: 1,
    stagger: 0.12,
    duration: 1.1
  })
  .to('#heroBadge', { opacity: 1, y: 0, duration: 0.7 }, '-=0.6')
  .to('#heroSub',   { opacity: 1, y: 0, duration: 0.7 }, '-=0.5')
  .to('#heroActions', { opacity: 1, y: 0, duration: 0.7 }, '-=0.5')
  .to('#heroStats',   { opacity: 1, y: 0, duration: 0.7 }, '-=0.4')
  .to('#heroCarImg',  { opacity: 1, y: 0, duration: 1.2, ease: 'power2.out' }, '-=0.8')
  .to('#scrollIndicator', { opacity: 1, duration: 0.6 }, '-=0.3');

  // Hero parallax on scroll
  gsap.to('#heroCarWrapper', {
    yPercent: -25,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 1.5
    }
  });

  gsap.to('.hero-content', {
    yPercent: 20,
    opacity: 0.3,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 1
    }
  });

  // Particle spawn
  spawnParticles();

  // Hero stat counter (runs right after hero appears)
  animateCounters('.stat-num');
}

// ═══════════════════════════════════════════════════════
// 6. FLOATING PARTICLES
// ═══════════════════════════════════════════════════════
function spawnParticles() {
  const container = select('#particles');
  if (!container) return;

  for (let i = 0; i < 60; i++) {
    const p = document.createElement('div');
    p.classList.add('particle');
    const size = Math.random() * 3 + 1;
    p.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random() * 100}%;
      animation-duration:${Math.random() * 10 + 8}s;
      animation-delay:${Math.random() * 8}s;
      opacity:0;
    `;
    // Random colors: gold or cyan
    p.style.background = Math.random() > 0.6 ? '#00d4ff' : '#c9a84c';
    container.appendChild(p);
  }
}

// ═══════════════════════════════════════════════════════
// 7. COUNTER ANIMATION
// ═══════════════════════════════════════════════════════
function animateCounters(selector) {
  selectAll(selector).forEach((el) => {
    const target = parseInt(el.dataset.target, 10);
    gsap.to(el, {
      innerHTML: target,
      duration: 2.5,
      ease: 'power2.out',
      snap: { innerHTML: 1 },
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        once: true
      }
    });
  });
}

// Run counters for spec section
animateCounters('.count-num');

// ═══════════════════════════════════════════════════════
// 8. CAR CARDS — STAGGER REVEAL
// ═══════════════════════════════════════════════════════
gsap.to('.car-card', {
  opacity: 1,
  y: 0,
  stagger: {
    amount: 0.6,
    from: 'start'
  },
  duration: 0.9,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#carsGrid',
    start: 'top 80%'
  }
});

// 3D tilt effect on cards
selectAll('.car-card').forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width  - 0.5;
    const y = (e.clientY - rect.top)  / rect.height - 0.5;
    gsap.to(card, {
      rotateY: x * 15,
      rotateX: -y * 12,
      transformPerspective: 800,
      ease: 'power1.out',
      duration: 0.4
    });
  });

  card.addEventListener('mouseleave', () => {
    gsap.to(card, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.6,
      ease: 'elastic.out(1, 0.5)'
    });
  });
});

// ═══════════════════════════════════════════════════════
// 9. SHOWCASE SECTION — SPLIT REVEAL
// ═══════════════════════════════════════════════════════
gsap.timeline({
  scrollTrigger: {
    trigger: '.showcase',
    start: 'top 70%',
    once: true
  }
})
.from('.showcase-text .section-tag', { opacity: 0, x: -40, duration: 0.7, ease: 'power3.out' })
.from('.showcase-text .section-title', { opacity: 0, x: -50, duration: 0.8, ease: 'power3.out' }, '-=0.4')
.from('.showcase-desc', { opacity: 0, y: 30, duration: 0.7, ease: 'power3.out' }, '-=0.4')
.from('.showcase-features li', {
  opacity: 0, x: -30, stagger: 0.15, duration: 0.6, ease: 'power3.out'
}, '-=0.3')
.from('.showcase-btn', { opacity: 0, y: 20, duration: 0.6, ease: 'power3.out' }, '-=0.2')
.from('#showcaseCar', { opacity: 0, x: 80, scale: 0.9, duration: 1.2, ease: 'power3.out' }, '-=1')
.from('.data-point', {
  opacity: 0, scale: 0.8, stagger: 0.2, duration: 0.5, ease: 'back.out(1.7)'
}, '-=0.5');

// Showcase car mouse parallax
const showcaseSection = select('.showcase');
if (showcaseSection) {
  showcaseSection.addEventListener('mousemove', (e) => {
    const rect    = showcaseSection.getBoundingClientRect();
    const centerX = rect.width  / 2;
    const centerY = rect.height / 2;
    const x = (e.clientX - rect.left - centerX) / centerX;
    const y = (e.clientY - rect.top  - centerY) / centerY;

    gsap.to('#showcaseCar', {
      x: x * 20,
      y: y * 10,
      rotateY: x * 8,
      rotateX: -y * 5,
      transformPerspective: 1000,
      duration: 0.6,
      ease: 'power2.out'
    });
  });

  showcaseSection.addEventListener('mouseleave', () => {
    gsap.to('#showcaseCar', {
      x: 0, y: 0, rotateY: 0, rotateX: 0,
      duration: 1,
      ease: 'elastic.out(1, 0.5)'
    });
  });
}

// ═══════════════════════════════════════════════════════
// 10. SPEC BLOCKS — STAGGER SCALE-IN
// ═══════════════════════════════════════════════════════
gsap.to('.spec-block', {
  opacity: 1,
  y: 0,
  stagger: {
    amount: 0.5,
    from: 'center'
  },
  duration: 0.8,
  ease: 'back.out(1.5)',
  scrollTrigger: {
    trigger: '.specs-grid',
    start: 'top 80%',
    once: true
  }
});

// ═══════════════════════════════════════════════════════
// 11. GALLERY — STAGGER + SCALE REVEAL
// ═══════════════════════════════════════════════════════
gsap.to('.gallery-item', {
  opacity: 1,
  scale: 1,
  stagger: {
    amount: 0.5,
    from: 'random'
  },
  duration: 0.8,
  ease: 'power3.out',
  scrollTrigger: {
    trigger: '#galleryGrid',
    start: 'top 80%',
    once: true
  }
});

// ═══════════════════════════════════════════════════════
// 12. GENERIC [data-scroll] REVEAL
// ═══════════════════════════════════════════════════════
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        gsap.to(entry.target, {
          opacity: 1,
          y: 0,
          duration: 0.8,
          delay: 0.05 * i,
          ease: 'power3.out',
          onStart() { entry.target.classList.add('revealed'); }
        });
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
);

selectAll('[data-scroll]').forEach((el) => observer.observe(el));

// ═══════════════════════════════════════════════════════
// 13. TESTIMONIALS SLIDER
// ═══════════════════════════════════════════════════════
(function initTestimonials() {
  const track  = select('#testimonialsTrack');
  const dots   = selectAll('.testi-dot');
  const cards  = selectAll('.testi-card');
  let   current = 0;
  let   autoPlay;
  const cardWidth = () => cards[0] ? cards[0].offsetWidth + 24 : 0; // 24 = gap

  function goTo(index) {
    if (index < 0) index = cards.length - 1;
    if (index >= cards.length) index = 0;
    current = index;

    gsap.to(track, {
      x: -current * cardWidth(),
      duration: 0.7,
      ease: 'power3.inOut'
    });

    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  select('#testiNext') && select('#testiNext').addEventListener('click', () => {
    goTo(current + 1);
    resetAutoPlay();
  });

  select('#testiPrev') && select('#testiPrev').addEventListener('click', () => {
    goTo(current - 1);
    resetAutoPlay();
  });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goTo(i); resetAutoPlay(); });
  });

  // Auto-play
  function startAutoPlay() {
    autoPlay = setInterval(() => goTo(current + 1), 4500);
  }

  function resetAutoPlay() {
    clearInterval(autoPlay);
    startAutoPlay();
  }

  startAutoPlay();

  // Touch / swipe
  let touchStartX = 0;
  track && track.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  track && track.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) {
      goTo(dx < 0 ? current + 1 : current - 1);
      resetAutoPlay();
    }
  });

  // Re-calc on resize
  window.addEventListener('resize', () => goTo(current));
})();

// ═══════════════════════════════════════════════════════
// 14. CONTACT FORM REVEAL + SUBMIT
// ═══════════════════════════════════════════════════════
gsap.timeline({
  scrollTrigger: {
    trigger: '.contact',
    start: 'top 70%',
    once: true
  }
})
.from('.contact-text > *', {
  opacity: 0, x: -40, stagger: 0.15, duration: 0.7, ease: 'power3.out'
})
.from('#contactForm > *', {
  opacity: 0, y: 30, stagger: 0.1, duration: 0.6, ease: 'power3.out'
}, '-=0.4');

const contactForm = select('#contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = select('#formSubmit');
    gsap.to(btn, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 });

    // Fake success
    setTimeout(() => {
      gsap.to(contactForm, {
        opacity: 0,
        y: -20,
        duration: 0.4,
        onComplete() {
          contactForm.innerHTML = `
            <div class="form-success">
              <div style="font-size:3rem;margin-bottom:1rem;">&#10003;</div>
              <h3>Request Sent!</h3>
              <p>Our concierge team will contact you within 24 hours.<br/>Thank you for choosing VelocityX.</p>
            </div>`;
          gsap.fromTo(contactForm, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' });
        }
      });
    }, 600);
  });
}

// ═══════════════════════════════════════════════════════
// 15. MARQUEE PAUSE ON HOVER
// ═══════════════════════════════════════════════════════
const marqueeTrack = select('.marquee-track');
if (marqueeTrack) {
  const strip = select('.marquee-strip');
  strip.addEventListener('mouseenter', () => {
    marqueeTrack.style.animationPlayState = 'paused';
  });
  strip.addEventListener('mouseleave', () => {
    marqueeTrack.style.animationPlayState = 'running';
  });
}

// ═══════════════════════════════════════════════════════
// 16. HERO 3D MOUSE PARALLAX
// ═══════════════════════════════════════════════════════
const heroSection = select('.hero');
if (heroSection) {
  heroSection.addEventListener('mousemove', (e) => {
    const rect = heroSection.getBoundingClientRect();
    const x    = (e.clientX - rect.left) / rect.width  - 0.5;
    const y    = (e.clientY - rect.top)  / rect.height - 0.5;

    gsap.to('#car3dStage', {
      rotateY: x * 20,
      rotateX: -y * 10,
      transformPerspective: 1000,
      duration: 0.5,
      ease: 'power2.out'
    });

    gsap.to('.car-glow', {
      x: x * 30,
      y: y * 20,
      duration: 0.6,
      ease: 'power2.out'
    });
  });

  heroSection.addEventListener('mouseleave', () => {
    gsap.to('#car3dStage', {
      rotateY: 0, rotateX: 0,
      duration: 1.2,
      ease: 'elastic.out(1, 0.4)'
    });
  });
}

// ═══════════════════════════════════════════════════════
// 17. SCROLL PROGRESS — NAVBAR BRAND GLOW
// ═══════════════════════════════════════════════════════
ScrollTrigger.create({
  start: 'top top',
  end: 'bottom bottom',
  onUpdate(self) {
    const logoIcon = select('.logo-icon');
    if (logoIcon) {
      const hue = Math.round(self.progress * 60); // gold → warm
      logoIcon.style.filter = `hue-rotate(${hue}deg) brightness(${1 + self.progress * 0.3})`;
    }
  }
});

// ═══════════════════════════════════════════════════════
// 18. SECTION ENTRY ANIMATIONS — SECTION TAGS & TITLES
// ═══════════════════════════════════════════════════════
selectAll('.section-tag').forEach((tag) => {
  gsap.from(tag, {
    opacity: 0,
    scaleX: 0,
    transformOrigin: 'left center',
    duration: 0.6,
    ease: 'power3.out',
    scrollTrigger: { trigger: tag, start: 'top 85%', once: true }
  });
});

selectAll('.section-title').forEach((title) => {
  gsap.from(title, {
    opacity: 0,
    y: 50,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: { trigger: title, start: 'top 85%', once: true }
  });
});

// ═══════════════════════════════════════════════════════
// 19. FOOTER REVEAL
// ═══════════════════════════════════════════════════════
gsap.from('.footer-brand', {
  opacity: 0, x: -40, duration: 0.8, ease: 'power3.out',
  scrollTrigger: { trigger: '.footer', start: 'top 85%', once: true }
});

gsap.from('.footer-col', {
  opacity: 0, y: 30, stagger: 0.12, duration: 0.7, ease: 'power3.out',
  scrollTrigger: { trigger: '.footer-links', start: 'top 85%', once: true }
});

// ═══════════════════════════════════════════════════════
// 20. MAGNETIC BUTTON EFFECT
// ═══════════════════════════════════════════════════════
selectAll('.btn-primary, .btn-secondary, .nav-cta').forEach((btn) => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x    = (e.clientX - rect.left - rect.width  / 2) * 0.3;
    const y    = (e.clientY - rect.top  - rect.height / 2) * 0.3;
    gsap.to(btn, { x, y, duration: 0.4, ease: 'power2.out' });
  });

  btn.addEventListener('mouseleave', () => {
    gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
  });
});

// ═══════════════════════════════════════════════════════
// 21. ACTIVE NAV LINK HIGHLIGHT
// ═══════════════════════════════════════════════════════
const sections = selectAll('section[id]');
const navLinkEls = selectAll('.nav-link');

function setActiveNav() {
  let current = '';
  sections.forEach((s) => {
    const top = s.offsetTop - 120;
    if (window.scrollY >= top) current = s.id;
  });
  navLinkEls.forEach((link) => {
    const href = link.getAttribute('href').replace('#', '');
    link.style.color = href === current ? '#c9a84c' : '';
  });
}

window.addEventListener('scroll', setActiveNav, { passive: true });
setActiveNav();

// ═══════════════════════════════════════════════════════
// 22. SPECS SECTION HORIZONTAL SCROLL FEEL (pin)
// ═══════════════════════════════════════════════════════
// Pin specs grid briefly for impact
ScrollTrigger.create({
  trigger: '.specs',
  pin: false,  // keep false for better mobile compat
  start: 'top top',
  end: '+=200'
});

// ═══════════════════════════════════════════════════════
// 23. PAGE LOADED — BODY REVEAL
// ═══════════════════════════════════════════════════════
document.body.style.opacity = '0';
window.addEventListener('DOMContentLoaded', () => {
  gsap.to(document.body, { opacity: 1, duration: 0.3, ease: 'none' });
});

// Handle refresh (body already visible)
if (document.readyState !== 'loading') {
  gsap.to(document.body, { opacity: 1, duration: 0.1, ease: 'none' });
}

// ─── Console Easter Egg ─────────────────────────────────
console.log(
  '%c🚗 VelocityX — Premium Car Showroom',
  'font-size:18px; font-weight:bold; color:#c9a84c; font-family:monospace;'
);
console.log(
  '%cBuilt with GSAP + Pure HTML/CSS/JS  |  Crafted with passion ⚡',
  'color:#8892a4; font-size:12px; font-family:monospace;'
);
