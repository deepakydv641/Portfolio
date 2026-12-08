/* script.js — Deepak Yadav Portfolio */

/* ══════════════════════════════════════════════════════
   1. PARTICLE CANVAS BACKGROUND
   ══════════════════════════════════════════════════════ */
(function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, particles = [], animFrame;

  const PARTICLE_COUNT = 80;
  const ORANGE = 'rgba(234,88,12,';
  const INDIGO  = 'rgba(67,56,202,';

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function rand(min, max) { return Math.random() * (max - min) + min; }

  function createParticle() {
    return {
      x:    rand(0, W),
      y:    rand(0, H),
      r:    rand(0.5, 2.5),
      dx:   rand(-0.3, 0.3),
      dy:   rand(-0.3, 0.3),
      alpha:rand(0.08, 0.35),
      color: Math.random() > 0.5 ? ORANGE : INDIGO,
    };
  }

  function init() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(createParticle());
  }

  function drawGrid() {
    ctx.strokeStyle = 'rgba(0,0,0,0.04)';
    ctx.lineWidth   = 1;
    const step = 60;
    for (let x = 0; x < W; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  }

  function connectParticles() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < 120) {
          const opacity = (1 - dist / 120) * 0.08;
          ctx.strokeStyle = `rgba(234,88,12,${opacity})`;
          ctx.lineWidth   = 0.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    drawGrid();

    particles.forEach(p => {
      p.x += p.dx;
      p.y += p.dy;

      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color + p.alpha + ')';
      ctx.fill();
    });

    connectParticles();
    animFrame = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => { resize(); init(); });
  resize();
  init();
  draw();
})();


/* ══════════════════════════════════════════════════════
   2. NAVBAR — SCROLL + ACTIVE SECTION + HAMBURGER
   ══════════════════════════════════════════════════════ */
const navbar    = document.getElementById('navbar');
const navLinks  = document.querySelectorAll('.nav-link');
const hamburger = document.getElementById('hamburger');
const navMenu   = document.getElementById('nav-links');

// Scroll: add/remove .scrolled class
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
  highlightActiveSection();
});

// Hamburger toggle
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navMenu.classList.toggle('open');
});

// Close menu on link click (mobile)
navLinks.forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navMenu.classList.remove('open');
  });
});

// Smooth scroll for all links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = document.querySelector('.navbar').offsetHeight;
    window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
  });
});

// Highlight active nav link
function highlightActiveSection() {
  const sections = document.querySelectorAll('section[id]');
  const scrollY  = window.scrollY + 120;
  sections.forEach(sec => {
    const top    = sec.offsetTop;
    const height = sec.offsetHeight;
    const id     = sec.getAttribute('id');
    const link   = document.querySelector(`.nav-link[href="#${id}"]`);
    if (link) link.classList.toggle('active', scrollY >= top && scrollY < top + height);
  });
}
window.addEventListener('scroll', highlightActiveSection);
highlightActiveSection();


/* ══════════════════════════════════════════════════════
   3. TYPING ANIMATION
   ══════════════════════════════════════════════════════ */
(function initTyping() {
  const roles  = ['Software Developer', 'Competitive Programmer', 'ML Enthusiast'];
  const el     = document.getElementById('typed-text');
  if (!el) return;

  let roleIdx  = 0;
  let charIdx  = 0;
  let deleting = false;
  let pausing  = false;
  const TYPING_SPEED  = 80;
  const DELETE_SPEED  = 40;
  const PAUSE_AFTER   = 1800;
  const PAUSE_BEFORE  = 400;

  function type() {
    const current = roles[roleIdx];
    if (pausing) return;

    if (!deleting) {
      el.textContent = current.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === current.length) {
        pausing = true;
        setTimeout(() => { pausing = false; deleting = true; type(); }, PAUSE_AFTER);
        return;
      }
      setTimeout(type, TYPING_SPEED);
    } else {
      el.textContent = current.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting = false;
        roleIdx  = (roleIdx + 1) % roles.length;
        setTimeout(type, PAUSE_BEFORE);
        return;
      }
      setTimeout(type, DELETE_SPEED);
    }
  }

  type();
})();


/* ══════════════════════════════════════════════════════
   4. SCROLL-REVEAL (IntersectionObserver)
   ══════════════════════════════════════════════════════ */
(function initReveal() {
  const targets = document.querySelectorAll('.reveal, .reveal-right');

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Staggered delay for sibling cards
        const siblings = [...entry.target.parentElement.children]
          .filter(c => c.classList.contains('reveal') || c.classList.contains('reveal-right'));
        const idx = siblings.indexOf(entry.target);
        entry.target.style.transitionDelay = `${idx * 80}ms`;
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach(t => obs.observe(t));
})();


/* ══════════════════════════════════════════════════════
   5. COUNT-UP ANIMATION
   ══════════════════════════════════════════════════════ */
function animateCount(el) {
  const target   = parseFloat(el.dataset.target);
  const suffix   = el.dataset.suffix   || '';
  const decimal  = el.dataset.decimal  === 'true';
  const duration = 1800;
  const steps    = 60;
  const stepTime = duration / steps;
  let current    = 0;
  let step       = 0;

  const timer = setInterval(() => {
    step++;
    current = target * (step / steps);
    if (decimal) {
      el.textContent = current.toFixed(2) + suffix;
    } else {
      el.textContent = Math.floor(current) + suffix;
    }
    if (step >= steps) {
      el.textContent = (decimal ? target.toFixed(2) : target) + suffix;
      clearInterval(timer);
    }
  }, stepTime);
}

// Trigger count-up when element enters viewport
const countEls = document.querySelectorAll('[data-target]');
const countObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCount(entry.target);
      countObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
countEls.forEach(el => countObs.observe(el));


/* ══════════════════════════════════════════════════════
   6. HERO PARALLAX (subtle)
   ══════════════════════════════════════════════════════ */
(function initParallax() {
  const terminal = document.querySelector('.hero-terminal');
  if (!terminal) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrolled = window.scrollY;
        if (scrolled < window.innerHeight) {
          terminal.style.transform = `translateY(${scrolled * 0.06}px)`;
        }
        ticking = false;
      });
      ticking = true;
    }
  });
})();


/* ══════════════════════════════════════════════════════
   7. SKILL BADGE HOVER RIPPLE (optional micro-interaction)
   ══════════════════════════════════════════════════════ */
document.querySelectorAll('.skill-badge').forEach(badge => {
  badge.addEventListener('mouseenter', function() {
    this.style.setProperty('--cat-color', getComputedStyle(
      this.closest('.skill-category-card')
    ).getPropertyValue('--cat-color'));
  });
});

/* ══════════════════════════════════════════════════════
   8. DRAGGABLE DIE-CUT STICKERS
   ══════════════════════════════════════════════════════ */
document.querySelectorAll('.sticker').forEach(sticker => {
  let isDragging = false;
  let startX = 0, startY = 0;
  let offsetX = 0, offsetY = 0;

  sticker.addEventListener('pointerdown', (e) => {
    isDragging = true;
    sticker.classList.add('dragging');
    sticker.setPointerCapture(e.pointerId);
    startX = e.clientX - offsetX;
    startY = e.clientY - offsetY;
  });

  sticker.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    offsetX = e.clientX - startX;
    offsetY = e.clientY - startY;
    sticker.style.transform = `translate(${offsetX}px, ${offsetY}px) rotate(2deg) scale(1.1)`;
  });

  const stopDrag = () => {
    if (!isDragging) return;
    isDragging = false;
    sticker.classList.remove('dragging');
    sticker.style.transform = `translate(${offsetX}px, ${offsetY}px) rotate(var(--rot, -4deg))`;
  };

  sticker.addEventListener('pointerup', stopDrag);
  sticker.addEventListener('pointercancel', stopDrag);
});


/* ══════════════════════════════════════════════════════
   8. NAVBAR INITIAL STATE
   ══════════════════════════════════════════════════════ */
// Mark navbar as scrolled if page is not at top on load
if (window.scrollY > 20) navbar.classList.add('scrolled');
