// ===== INTRO =====
const greetings = ["HELLO, WELCOME", "BUILT WITH PASSION", "ADAPT. EXECUTE. ELEVATE."];
let gIdx = 0, introDone = false;
const introText = document.getElementById('introText');
const introBar = document.getElementById('introBar');
introText.style.transition = 'opacity .25s';

const cycleInterval = setInterval(() => {
  if (introDone) return;
  gIdx = (gIdx + 1) % greetings.length;
  introText.style.opacity = 0;
  setTimeout(() => {
    introText.textContent = greetings[gIdx];
    introText.style.opacity = 1;
  }, 140);
}, 820);

let prog = 0;
const barTimer = setInterval(() => {
  if (introDone) return;
  prog += 4;
  introBar.style.width = Math.min(100, prog) + '%';
  if (prog >= 100) finishIntro();
}, 90);

function finishIntro() {
  if (introDone) return;
  introDone = true;
  clearInterval(cycleInterval);
  clearInterval(barTimer);
  document.getElementById('intro').classList.add('done');
}
function skipIntro() { finishIntro(); }
window.skipIntro = skipIntro;
setTimeout(() => { if (!introDone) finishIntro(); }, 3200);

// ===== PARTICLES =====
(function initParticles() {
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, particles = [];
  const COUNT = 36;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < COUNT; i++) {
    particles.push({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
      r: Math.random() * 1.8 + .6
    });
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < COUNT; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(96,165,250,.55)'; ctx.fill();
      for (let j = i + 1; j < COUNT; j++) {
        const q = particles[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < 130) {
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = 'rgba(59,130,246,' + ((1 - dist / 130) * .18) + ')';
          ctx.lineWidth = .8; ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
})();

// ===== SPOTLIGHT & TILT =====
const spot = document.getElementById('spotlight');
const blob = document.getElementById('blob');
const portrait = document.getElementById('portrait');
window.addEventListener('mousemove', e => {
  spot.style.left = e.clientX + 'px';
  spot.style.top = e.clientY + 'px';
  const rx = (e.clientX / window.innerWidth - .5) * 20;
  const ry = (e.clientY / window.innerHeight - .5) * 20;
  if (blob) blob.style.transform = 'translate(' + (rx * .6) + 'px,' + (ry * .6) + 'px)';
  if (portrait) {
    const tiltX = (e.clientY / window.innerHeight - .5) * -8;
    const tiltY = (e.clientX / window.innerWidth - .5) * 8;
    portrait.style.transform = 'translate(' + (-rx * .2) + 'px,' + (-ry * .2) + 'px) rotateX(' + tiltX + 'deg) rotateY(' + tiltY + 'deg)';
  }
});

// ===== TYPEWRITER =====
const phrases = ["Experiences", "Trading Communities", "Startup Ecosystems"];
const typeEl = document.getElementById('typeLine');
let pIdx = 0, cIdx = phrases[0].length, deleting = true;
setInterval(() => {
  const word = phrases[pIdx];
  if (!deleting) {
    cIdx++;
    typeEl.textContent = word.slice(0, cIdx);
    if (cIdx >= word.length) deleting = true;
  } else {
    cIdx--;
    typeEl.textContent = word.slice(0, cIdx);
    if (cIdx <= 0) {
      deleting = false;
      pIdx = (pIdx + 1) % phrases.length;
    }
  }
}, 100);

// ===== COUNTERS =====
let countersStarted = false;
function runCounters() {
  if (countersStarted) return;
  countersStarted = true;
  document.querySelectorAll('.counter').forEach(el => {
    const target = +el.dataset.target;
    const dur = 1300, t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}
new IntersectionObserver(entries => {
  if (entries[0].isIntersecting) runCounters();
}, { threshold: .3 }).observe(document.getElementById('stats'));

// ===== SCROLL REVEAL =====
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      en.target.classList.add('visible');
      revealObs.unobserve(en.target);
    }
  });
}, { threshold: .12 });
function attachReveals() {
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => revealObs.observe(el));
}

// ===== AUTO REMOVE WHITE BG LOGO =====
const logoCache = {};
function loadLogoTransparent(url, cb) {
  if (logoCache[url]) return cb(logoCache[url]);
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const max = 160;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h);
      const d = data.data;

      function isWhite(x, y) {
        const i = (y * w + x) * 4;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        return r > 225 && g > 225 && b > 225 && (Math.max(r, g, b) - Math.min(r, g, b)) < 30;
      }
      const visited = new Uint8Array(w * h);
      const stack = [];
      for (let x = 0; x < w; x++) { stack.push([x, 0], [x, h - 1]); }
      for (let y = 0; y < h; y++) { stack.push([0, y], [w - 1, y]); }
      while (stack.length) {
        const [x, y] = stack.pop();
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const idx = y * w + x;
        if (visited[idx]) continue;
        if (!isWhite(x, y)) continue;
        visited[idx] = 1;
        d[idx * 4 + 3] = 0;
        stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const idx = y * w + x, i = idx * 4;
          if (d[i + 3] === 0) continue;
          const r = d[i], g = d[i + 1], b = d[i + 2];
          if (r > 210 && g > 210 && b > 210) {
            const n0 = (y * w + x - 1) * 4 + 3, n1 = (y * w + x + 1) * 4 + 3;
            const n2 = ((y - 1) * w + x) * 4 + 3, n3 = ((y + 1) * w + x) * 4 + 3;
            if (d[n0] === 0 || d[n1] === 0 || d[n2] === 0 || d[n3] === 0) d[i + 3] = 120;
          }
        }
      }
      ctx.putImageData(data, 0, 0);
      logoCache[url] = c.toDataURL('image/png');
      cb(logoCache[url]);
    } catch {
      logoCache[url] = url;
      cb(url);
    }
  };
  img.onerror = () => { logoCache[url] = null; cb(null); };
  img.src = url;
}

// ===== EXPERIENCE =====
const experiences = [
  { id: 1, role: "Founder", org: "Startup Talk", year: "2026 – Present", cat: "founder",
    logo: "assets/logos/startup-talk.png",
    desc: "Founded Startup Talk to connect early-stage founders, builders, and strategic investors through curated networking and pitch opportunities.",
    tags: ["Founder", "Startup Ecosystem", "Community"], extra: true },
  { id: 2, role: "Founder", org: "Aksinara", year: "2025 – Present", cat: "founder",
    logo: "assets/logos/aksinara.png",
    desc: "Leading brand direction, digital initiatives, and product execution under Aksinara with the motto Adapt, Execute, Elevate.",
    tags: ["Founder", "Brand Strategy", "Product"] },
  { id: 3, role: "Co-Founder", org: "Tradelab.id", year: "2025 – Present", cat: "cofounder",
    logo: "assets/logos/tradelab.png",
    desc: "Co-founded Tradelab.id to build practical trading education, market insights, and structured learning tools for retail traders.",
    tags: ["Co-Founder", "EdTech", "Trading Lab"] },
  { id: 4, role: "Community Lead", org: "Velite Society", year: "2025 – Present", cat: "cofounder",
    logo: "assets/logos/velite.png",
    desc: "Leading Velite Society trading community operations, member engagement, mentorship rituals, and high-retention programs.",
    tags: ["Community Lead", "Trading Society", "Leadership"] },
  { id: 5, role: "Promotion & Handling Team", org: "Primary Flow (Handling Academy Retail Trader)", year: "2025 – 2026", cat: "growth",
    logo: "assets/logos/primary-flow.png",
    desc: "Driving promotional campaigns and retail trader onboarding for Handling Academy under Primary Flow across 2025 and 2026.",
    tags: ["Promotion", "Handling Academy", "Retail Trader"] },
  { id: 6, role: "Promotion & Handling Team", org: "Traderz Belajar Bareng", year: "2025 – 2026", cat: "growth",
    logo: "assets/logos/belajar-bareng.png",
    desc: "Managing community growth, promotional funnels, and member handling for Traderz Belajar Bareng throughout 2025–2026.",
    tags: ["Promotion", "Community Handling", "Traderz"] }
];

let expFilter = 'all';
function renderExp() {
  const list = document.getElementById('expList');
  const filtered = expFilter === 'all' ? experiences : experiences.filter(e => e.cat === expFilter);
  list.innerHTML = filtered.map((e, idx) => `
    <div class="exp-card reveal" style="transition-delay:${idx * 65}ms" onclick="openExpModal(${e.id})">
      <div class="exp-logo">
        <img data-logo="${e.logo}" alt="${e.org}">
      </div>
      <div class="exp-content">
        <div class="exp-top">
          <div>
            <div class="exp-role">${e.role}</div>
            <div class="exp-org">${e.org}</div>
          </div>
          <span class="exp-year">${e.year}</span>
        </div>
        <p class="exp-desc">${e.desc}</p>
        <div class="exp-tags">${e.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('img[data-logo]').forEach(img => {
    const url = img.dataset.logo;
    const org = img.alt;
    loadLogoTransparent(url, dataUrl => {
      if (dataUrl) img.src = dataUrl;
      else img.parentNode.innerHTML = `<span class="monogram">${org[0]}</span>`;
    });
  });
  attachReveals();
}
function filterExp(cat, btn) {
  expFilter = cat;
  document.querySelectorAll('.exp-filters .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderExp();
}
window.filterExp = filterExp;
renderExp();

// ===== PROJECTS =====
const WA_NUMBER = '6285971762555';

const projects = [
  {
    id: 1, title: 'GoFounder Platform',
    desc: 'Startup & investor matchmaking web app featuring pitch deck spoiler previews, founder/investor dashboards, and interest tracking.',
    tags: ['Node.js', 'SQLite', 'Pitch Deck', 'Startup'],
    color: 'linear-gradient(135deg,#1d4ed8,#3b82f6)'
  },
  {
    id: 2, title: 'Startup Talk Network',
    desc: 'Community-driven initiative connecting founders with early-stage collaborators and investors.',
    tags: ['Startup Talk', 'Community', 'Networking'],
    color: 'linear-gradient(135deg,#0f172a,#2563eb)'
  },
  {
    id: 3, title: 'Tradelab.id & Velite Ecosystem',
    desc: 'Trading education ecosystem combining structured learning modules, promotion funnels, and active community mentorship.',
    tags: ['Tradelab.id', 'Velite Society', 'Education'],
    color: 'linear-gradient(135deg,#1e3a8a,#60a5fa)'
  },
  {
    id: 4, title: 'Handling Academy — Primary Flow',
    desc: 'Retail trader handling and promotional growth system built for scale across 2025–2026.',
    tags: ['Primary Flow', 'Promotion', 'Retail Trader'],
    color: 'linear-gradient(135deg,#1d4ed8,#93c5fd)'
  },
  {
    id: 5,
    title: 'Morial Ecosystem — Smart Agritech',
    desc: 'Integrated supply chain, production & quality management system for Moringa Powder — from farm cultivation & IoT logistics to QC, packaging, and global B2B distribution.',
    tags: ['Health', 'Smart Agritech', 'Supply Chain', 'Upcoming'],
    locked: true,
    image: 'assets/projects/morial.jpg',
    category: 'Health · Agritech'
  },
  {
    id: 6,
    title: 'Negoin — Project Bidding Platform',
    desc: 'Transparent project management, auction & negotiation platform connecting clients, vendors, contracts, escrow, and milestone-based execution tracking.',
    tags: ['Technology', 'Bidding', 'Escrow', 'Upcoming'],
    locked: true,
    image: 'assets/projects/negoin.jpg',
    category: 'Technology · B2B Platform'
  }
];

document.getElementById('projectsGrid').innerHTML = projects.map((p, idx) => {
  if (p.locked) {
    const waMsg = encodeURIComponent('Hi Aksin, I am interested in your upcoming project: ' + p.title);
    return `
      <div class="proj-card locked reveal" style="transition-delay:${idx * 70}ms">
        <div class="proj-thumb locked-thumb">
          <img src="${p.image}" alt="${p.title}">
          <div class="lock-overlay">
            <div class="lock-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="4" y="11" width="16" height="10" rx="2"/>
                <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
                <circle cx="12" cy="16" r="1.2" fill="currentColor"/>
              </svg>
            </div>
            <span class="lock-badge">Locked Preview</span>
          </div>
        </div>
        <div class="proj-body">
          <span class="proj-status">${p.category} • Coming Soon</span>
          <h3>${p.title}</h3>
          <p>${p.desc}</p>
          <div class="proj-tags">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
          <a class="unlock-btn" href="https://wa.me/${WA_NUMBER}?text=${waMsg}" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="4" y="11" width="16" height="10" rx="2"/>
              <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
            </svg>
            Click to Unlock →
          </a>
        </div>
      </div>
    `;
  }
  return `
    <div class="proj-card reveal" style="transition-delay:${idx * 70}ms" onclick="openModal(${p.id})">
      <div class="proj-thumb" style="background:${p.color}">${p.title}</div>
      <div class="proj-body">
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
        <div class="proj-tags">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
      </div>
    </div>
  `;
}).join('');

const ICONS = {
  tiktok: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298 0 .595.044.88.13V9.4a6.84 6.84 0 0 0-.88-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>`,
  instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`
};

function openExpModal(id) {
  const e = experiences.find(x => x.id === id);
  if (!e) return;
  document.getElementById('mTitle').textContent = e.org + ' — ' + e.role;
  document.getElementById('mDesc').textContent = e.desc;
  document.getElementById('mTags').innerHTML = e.tags.map(t => `<span class="tag">${t}</span>`).join('');
  const extraBox = document.getElementById('mExtra');
  if (e.extra) {
    extraBox.innerHTML = `
      <div style="font-size:12px;color:#93c5fd;font-weight:700;margin-bottom:8px;">OFFICIAL CHANNELS</div>
      <div class="social-btn-row">
        <a class="social-btn" href="https://tiktok.com/@startuptalk.id" target="_blank" rel="noopener">${ICONS.tiktok}<span>TikTok — @startuptalk.id</span></a>
        <a class="social-btn" href="https://www.instagram.com/startuptalk.id" target="_blank" rel="noopener">${ICONS.instagram}<span>Instagram — @startuptalk.id</span></a>
        <a class="social-btn" href="https://startuptalk.web.id" target="_blank" rel="noopener">${ICONS.globe}<span>Website — startuptalk.web.id</span></a>
      </div>`;
    extraBox.style.display = 'block';
  } else {
    extraBox.innerHTML = '';
    extraBox.style.display = 'none';
  }
  document.getElementById('projModal').classList.add('open');
}
window.openExpModal = openExpModal;

function openModal(id) {
  const p = projects.find(x => x.id === id);
  if (!p) return;
  document.getElementById('mTitle').textContent = p.title;
  document.getElementById('mDesc').textContent = p.desc;
  document.getElementById('mTags').innerHTML = p.tags.map(t => `<span class="tag">${t}</span>`).join('');
  document.getElementById('mExtra').style.display = 'none';
  document.getElementById('projModal').classList.add('open');
}
function closeModal() { document.getElementById('projModal').classList.remove('open'); }
window.openModal = openModal;
window.closeModal = closeModal;

function copyEmail() {
  navigator.clipboard?.writeText('aksinara25@gmail.com').catch(()=>{});
  const t = document.getElementById('toast');
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}
window.copyEmail = copyEmail;

const navLinks = document.querySelectorAll('nav a');
window.addEventListener('scroll', () => {
  let cur = 'home';
  ['home','experience','work','contact'].forEach(id => {
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 180) cur = id;
  });
  navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
}, { passive: true });

attachReveals();
