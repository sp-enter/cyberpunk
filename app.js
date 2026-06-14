/* ═══════════════════════════════════════════
   Custom Cursor
═══════════════════════════════════════════ */
const cursor = document.getElementById('cursor');
const trail  = document.getElementById('cursorTrail');
let mouseX = 0, mouseY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';
  setTimeout(() => {
    trail.style.left = e.clientX + 'px';
    trail.style.top  = e.clientY + 'px';
  }, 80);
});

document.querySelectorAll('a, button, .feature-card, .hex, .planet-card').forEach(el => {
  el.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
  el.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
});

/* ═══════════════════════════════════════════
   Canvas — Animated Grid + Particles
═══════════════════════════════════════════ */
const canvas = document.getElementById('bgCanvas');
const ctx    = canvas.getContext('2d');
let W, H, particles = [];

function resize() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', () => { resize(); initParticles(); });

class Particle {
  constructor() { this.reset(true); }
  reset(init = false) {
    this.x  = Math.random() * W;
    this.y  = init ? Math.random() * H : H + 10;
    this.vy = -(Math.random() * 0.4 + 0.1);
    this.vx = (Math.random() - 0.5) * 0.2;
    this.size   = Math.random() * 1.5 + 0.3;
    this.alpha  = Math.random() * 0.5 + 0.1;
    this.color  = Math.random() > 0.5 ? '0,245,255' : '255,45,120';
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.y < -10) this.reset();
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${this.color},${this.alpha})`;
    ctx.fill();
  }
}

function initParticles() {
  particles = Array.from({ length: 120 }, () => new Particle());
}
initParticles();

/* Mouse-reactive grid shift */
let gridOffsetX = 0, gridOffsetY = 0;
let targetGX = 0, targetGY = 0;
document.addEventListener('mousemove', e => {
  targetGX = (e.clientX / W - 0.5) * 30;
  targetGY = (e.clientY / H - 0.5) * 30;
});

function drawGrid() {
  gridOffsetX += (targetGX - gridOffsetX) * 0.04;
  gridOffsetY += (targetGY - gridOffsetY) * 0.04;

  const spacing = 60;
  ctx.strokeStyle = 'rgba(0,245,255,0.04)';
  ctx.lineWidth = 1;

  const startX = (gridOffsetX % spacing) - spacing;
  const startY = (gridOffsetY % spacing) - spacing;

  for (let x = startX; x < W + spacing; x += spacing) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = startY; y < H + spacing; y += spacing) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
}

function drawGlowOrbs() {
  const time = Date.now() * 0.001;
  [[W * 0.2, H * 0.3, '0,245,255', 0.06], [W * 0.8, H * 0.6, '255,45,120', 0.05], [W * 0.5, H * 0.8, '155,93,229', 0.04]].forEach(([x, y, color, alpha]) => {
    const r = 300 + Math.sin(time * 0.5) * 50;
    const grd = ctx.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, `rgba(${color},${alpha})`);
    grd.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);
  });
}

function animate() {
  ctx.clearRect(0, 0, W, H);
  drawGlowOrbs();
  drawGrid();
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(animate);
}
animate();

/* ═══════════════════════════════════════════
   Navbar scroll
═══════════════════════════════════════════ */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

/* ═══════════════════════════════════════════
   Smooth scroll for nav links
═══════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

/* ═══════════════════════════════════════════
   Intersection Observer — Reveal + Bars
═══════════════════════════════════════════ */
const revealEls = document.querySelectorAll(
  '.section-title, .section-tag, .about-text, .about-visual, .feature-card, .contact-form, .contact-sub, .hero-stats'
);
revealEls.forEach(el => el.classList.add('reveal'));

const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const delay = el.dataset.index ? el.dataset.index * 0.12 : 0;
    el.style.transitionDelay = delay + 's';
    el.classList.add('visible');
    revealObs.unobserve(el);
  });
}, { threshold: 0.12 });

revealEls.forEach(el => revealObs.observe(el));

/* Animate progress bars on reveal */
const barObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.querySelectorAll('.feature-fill').forEach(fill => {
      fill.style.width = fill.dataset.width + '%';
    });
    barObs.unobserve(entry.target);
  });
}, { threshold: 0.3 });

document.querySelectorAll('.features-grid').forEach(el => barObs.observe(el));

/* ═══════════════════════════════════════════
   Counter animation
═══════════════════════════════════════════ */
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const duration = 1800;
  const start = performance.now();
  const update = (now) => {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.floor(eased * target).toLocaleString();
    if (p < 1) requestAnimationFrame(update);
    else el.textContent = target.toLocaleString();
  };
  requestAnimationFrame(update);
}

const counterObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.querySelectorAll('.stat-num').forEach(animateCounter);
    counterObs.unobserve(entry.target);
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) counterObs.observe(heroStats);

/* ═══════════════════════════════════════════
   Contact form
═══════════════════════════════════════════ */
function handleSubmit(e) {
  e.preventDefault();
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  form.style.display = 'none';
  success.classList.add('visible');
}

/* ═══════════════════════════════════════════
   Random glitch trigger on logo hover
═══════════════════════════════════════════ */
document.querySelectorAll('[data-glitch]').forEach(el => {
  el.addEventListener('mouseenter', () => {
    el.classList.add('glitch');
    setTimeout(() => el.classList.remove('glitch'), 800);
  });
});
