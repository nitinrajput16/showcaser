/* ========================================
   SHOWCASER — Animation Engine
   Futuristic motion system: scroll reveals,
   particles, parallax, stagger effects
   ======================================== */

(() => {
  'use strict';

  // ========================================
  //  SCROLL REVEAL — Intersection Observer
  // ========================================
  const REVEAL_SELECTORS = [
    '.reveal',
    '.reveal-left',
    '.reveal-right',
    '.reveal-scale',
    '.section-header',
    '.footer-brand',
    '.footer-links'
  ];

  function initScrollReveal() {
    const targets = document.querySelectorAll(REVEAL_SELECTORS.join(','));
    if (!targets.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    targets.forEach(el => observer.observe(el));
  }

  // ========================================
  //  STAGGER CHILDREN — Auto-delay groups
  // ========================================
  function initStaggerGroups() {
    document.querySelectorAll('[data-stagger]').forEach(container => {
      const children = container.children;
      const baseDelay = parseFloat(container.dataset.stagger) || 0.1;
      Array.from(children).forEach((child, i) => {
        child.style.transitionDelay = `${i * baseDelay}s`;
      });
    });
  }

  // ========================================
  //  PARTICLE SYSTEM — Canvas-based
  // ========================================
  let particleCanvas, particleCtx;
  let particles = [];
  let mouseX = 0, mouseY = 0;
  let animationId;

  const PARTICLE_CONFIG = {
    count: 50,
    maxSize: 2.5,
    minSize: 0.5,
    speed: 0.3,
    connectDistance: 150,
    mouseInfluence: 80,
    colors: [
      'rgba(212, 160, 23, 0.4)',   // gold
      'rgba(245, 197, 24, 0.3)',   // light gold
      'rgba(139, 92, 246, 0.3)',   // purple
      'rgba(167, 139, 250, 0.2)',  // light purple
      'rgba(255, 255, 255, 0.15)'  // white
    ]
  };

  class Particle {
    constructor(w, h) {
      this.reset(w, h);
    }

    reset(w, h) {
      this.x = Math.random() * w;
      this.y = Math.random() * h;
      this.size = PARTICLE_CONFIG.minSize + Math.random() * (PARTICLE_CONFIG.maxSize - PARTICLE_CONFIG.minSize);
      this.speedX = (Math.random() - 0.5) * PARTICLE_CONFIG.speed;
      this.speedY = (Math.random() - 0.5) * PARTICLE_CONFIG.speed;
      this.color = PARTICLE_CONFIG.colors[Math.floor(Math.random() * PARTICLE_CONFIG.colors.length)];
      this.opacity = 0.2 + Math.random() * 0.6;
      this.pulseSpeed = 0.005 + Math.random() * 0.01;
      this.pulseOffset = Math.random() * Math.PI * 2;
    }

    update(w, h, time) {
      this.x += this.speedX;
      this.y += this.speedY;

      // Wrap around
      if (this.x < -10) this.x = w + 10;
      if (this.x > w + 10) this.x = -10;
      if (this.y < -10) this.y = h + 10;
      if (this.y > h + 10) this.y = -10;

      // Mouse repulsion
      const dx = this.x - mouseX;
      const dy = this.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < PARTICLE_CONFIG.mouseInfluence && dist > 0) {
        const force = (PARTICLE_CONFIG.mouseInfluence - dist) / PARTICLE_CONFIG.mouseInfluence;
        this.x += (dx / dist) * force * 1.5;
        this.y += (dy / dist) * force * 1.5;
      }

      // Pulse opacity
      this.currentOpacity = this.opacity * (0.7 + 0.3 * Math.sin(time * this.pulseSpeed + this.pulseOffset));
    }

    draw(ctx) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color.replace(/[\d.]+\)$/, `${this.currentOpacity})`);
      ctx.fill();
    }
  }

  function initParticles() {
    particleCanvas = document.getElementById('particleCanvas');
    if (!particleCanvas) return;

    particleCtx = particleCanvas.getContext('2d');
    resizeCanvas();
    window.addEventListener('resize', debounce(resizeCanvas, 200));
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    // Create particles
    const w = particleCanvas.width;
    const h = particleCanvas.height;
    particles = [];
    for (let i = 0; i < PARTICLE_CONFIG.count; i++) {
      particles.push(new Particle(w, h));
    }

    animateParticles();
  }

  function resizeCanvas() {
    if (!particleCanvas) return;
    particleCanvas.width = window.innerWidth;
    particleCanvas.height = window.innerHeight;
  }

  function animateParticles() {
    if (!particleCtx) return;
    const w = particleCanvas.width;
    const h = particleCanvas.height;
    const time = performance.now();

    particleCtx.clearRect(0, 0, w, h);

    // Update & draw particles
    particles.forEach(p => {
      p.update(w, h, time);
      p.draw(particleCtx);
    });

    // Draw connections
    particleCtx.lineWidth = 0.5;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < PARTICLE_CONFIG.connectDistance) {
          const alpha = (1 - dist / PARTICLE_CONFIG.connectDistance) * 0.12;
          particleCtx.beginPath();
          particleCtx.moveTo(particles[i].x, particles[i].y);
          particleCtx.lineTo(particles[j].x, particles[j].y);
          particleCtx.strokeStyle = `rgba(212, 160, 23, ${alpha})`;
          particleCtx.stroke();
        }
      }
    }

    animationId = requestAnimationFrame(animateParticles);
  }

  // ========================================
  //  PARALLAX — Subtle depth on hero
  // ========================================
  function initParallax() {
    const hero = document.querySelector('.hero');
    const device = document.querySelector('.hero-device');
    if (!hero || !device) return;

    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      requestAnimationFrame(() => {
        device.style.transform =
          `perspective(1200px) rotateY(${-8 + x * 6}deg) rotateX(${4 - y * 6}deg) translateY(${-y * 10}px)`;
      });
    });

    hero.addEventListener('mouseleave', () => {
      device.style.transition = 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
      device.style.transform = 'perspective(1200px) rotateY(-8deg) rotateX(4deg) translateY(0)';
      setTimeout(() => { device.style.transition = ''; }, 800);
    });
  }

  // ========================================
  //  MAGNETIC BUTTONS
  // ========================================
  function initMagneticButtons() {
    document.querySelectorAll('.btn-primary, .btn-outline').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
        btn.style.transform = '';
        setTimeout(() => { btn.style.transition = ''; }, 400);
      });
    });
  }

  // ========================================
  //  TILT CARDS — 3D hover on showcase cards
  // ========================================
  function initTiltCards() {
    document.querySelectorAll('.showcase-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        const rotateX = (0.5 - y) * 8;
        const rotateY = (x - 0.5) * 8;

        card.style.transform =
          `translateY(-4px) perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
        card.style.transform = '';
        setTimeout(() => { card.style.transition = ''; }, 500);
      });
    });
  }

  // Re-attach 3D tilt when new cards appear (MutationObserver)
  function initCardObserver() {
    const grids = document.querySelectorAll('.grid, #categoriesGrid');
    if (!grids.length) return;

    const mo = new MutationObserver(() => {
      initTiltCards();
    });

    grids.forEach(grid => {
      mo.observe(grid, { childList: true });
    });
  }

  // ========================================
  //  SMOOTH COUNTER — Enhanced stat counting
  // ========================================
  function initCounterObserver() {
    const stats = document.querySelectorAll('.stat-number');
    if (!stats.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('counting');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    stats.forEach(stat => observer.observe(stat));
  }

  // ========================================
  //  NAVBAR SCROLL EFFECT
  // ========================================
  function initNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    let lastScroll = 0;
    window.addEventListener('scroll', () => {
      const currentScroll = window.scrollY;

      if (currentScroll > 100) {
        navbar.style.background = 'rgba(5,5,5,0.98)';
        navbar.style.boxShadow = '0 4px 30px rgba(0,0,0,0.5)';
      } else {
        navbar.style.background = 'rgba(5,5,5,0.92)';
        navbar.style.boxShadow = 'none';
      }

      lastScroll = currentScroll;
    }, { passive: true });
  }

  // ========================================
  //  CURSOR GLOW TRAIL (subtle)
  // ========================================
  function initCursorGlow() {
    // Only on desktop
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    glow.style.cssText = `
      position: fixed; width: 300px; height: 300px; border-radius: 50%;
      background: radial-gradient(circle, rgba(212,160,23,0.04) 0%, rgba(139,92,246,0.02) 40%, transparent 70%);
      pointer-events: none; z-index: 0; transform: translate(-50%, -50%);
      transition: opacity 0.3s ease; opacity: 0;
    `;
    document.body.appendChild(glow);

    let glowX = 0, glowY = 0, targetX = 0, targetY = 0;

    document.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      glow.style.opacity = '1';
    });

    document.addEventListener('mouseleave', () => {
      glow.style.opacity = '0';
    });

    function updateGlow() {
      glowX += (targetX - glowX) * 0.08;
      glowY += (targetY - glowY) * 0.08;
      glow.style.left = glowX + 'px';
      glow.style.top = glowY + 'px';
      requestAnimationFrame(updateGlow);
    }
    updateGlow();
  }

  // ========================================
  //  GLITCH TEXT — Random micro-glitch
  // ========================================
  function initGlitchText() {
    const titles = document.querySelectorAll('.hero-title, .page-title');
    titles.forEach(title => {
      setInterval(() => {
        if (Math.random() > 0.95) {
          title.style.textShadow = `
            ${(Math.random() - 0.5) * 3}px 0 rgba(212,160,23,0.4),
            ${(Math.random() - 0.5) * 3}px 0 rgba(139,92,246,0.3)
          `;
          setTimeout(() => { title.style.textShadow = 'none'; }, 80);
        }
      }, 200);
    });
  }

  // ========================================
  //  UTILITY
  // ========================================
  function debounce(fn, ms) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), ms);
    };
  }

  // ========================================
  //  INIT — Fire everything on DOM ready
  // ========================================
  function init() {
    // Respect reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Still init scroll reveal for the fade-in
      document.querySelectorAll(REVEAL_SELECTORS.join(',')).forEach(el => {
        el.classList.add('revealed');
      });
      return;
    }

    initScrollReveal();
    initStaggerGroups();
    initParticles();
    initParallax();
    initMagneticButtons();
    initTiltCards();
    initCardObserver();
    initCounterObserver();
    initNavbarScroll();
    initCursorGlow();
    initGlitchText();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
