// ============================================================================
// DESIGN KIT v3 — Interactive Pro Showcase
// Zero Emoji Icons · 60 FPS Precision Upgrader Wheel · 3D Foil & Parallax Cards
// ============================================================================

import { CASES, GIFTS, GIFT_MAP, formatStars } from './data.js?v=3';
import { sound } from './audio.js';

// Authoritative SVG Icon Set (Uniform 2px stroke, round caps — ZERO emojis!)
const SVG = {
  star: `<svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M10 1.6l2.47 5.01 5.53.8-4 3.9.94 5.51L10 14.22l-4.94 2.6.94-5.51-4-3.9 5.53-.8L10 1.6z"/></svg>`,
  back: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>`,
  bolt: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  snow: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
  swords: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M14.5 6.5L18 3h3v3l-3.5 3.5M5 14l4 4"/></svg>`,
  flame: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2c.5 4.5-3 6.5-3 10a5 5 0 0 0 10 0c0-3.5-2.5-6-4-7.5-.5 2-1.5 3-3 3 0-2.5 1-4 0-5.5z"/></svg>`,
  duck: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15c0 3 2.5 5 7 5s8-2 8-5.5c0-2-1.5-3.5-4-3.5h-2.5c-.5-2-2-4-4.5-4-2 0-3.5 1.5-3.5 3.2 0 1 .4 1.8 1 2.3L3 13.5l1 1.5z"/><circle cx="7.5" cy="9.5" r="0.8" fill="currentColor"/></svg>`,
  wheel: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3v6.5M12 14.5V21M3 12h6.5M14.5 12H21M5.6 5.6l4.6 4.6M13.8 13.8l4.6 4.6"/></svg>`,
  plinko: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="1.5" fill="currentColor"/><circle cx="8" cy="11" r="1.5" fill="currentColor"/><circle cx="16" cy="11" r="1.5" fill="currentColor"/><circle cx="5" cy="17" r="1.5" fill="currentColor"/><circle cx="12" cy="17" r="1.5" fill="currentColor"/><circle cx="19" cy="17" r="1.5" fill="currentColor"/></svg>`,
  rocket: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg>`,
};

const FROST_SVG = `
  <svg class="frost-rim" viewBox="0 0 240 18" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 0 H240 V6 C220 14, 198 4, 174 11 C150 17, 134 5, 112 10 C88 15, 64 4, 40 11 C20 16, 10 8, 0 10 Z" fill="rgba(224,242,254,0.88)"/>
  </svg>
`;

const RARITY_STYLES = {
  common:    { label: 'Обычный',     border: 'rgba(148,163,184,0.22)', accent: '#94A3B8', spot: 'rgba(148,163,184,0.22)', pillBg: 'rgba(148,163,184,0.14)', pillInk: '#CBD5E1' },
  uncommon:  { label: 'Необычный',   border: 'rgba(56,189,248,0.30)',  accent: '#38BDF8', spot: 'rgba(56,189,248,0.28)',  pillBg: 'rgba(56,189,248,0.16)',  pillInk: '#7DD3FC' },
  rare:      { label: 'Редкий',      border: 'rgba(59,130,246,0.38)',  accent: '#3B82F6', spot: 'rgba(59,130,246,0.32)',  pillBg: 'rgba(59,130,246,0.20)',  pillInk: '#93C5FD' },
  epic:      { label: 'Эпический',   border: 'rgba(236,72,153,0.44)',  accent: '#EC4899', spot: 'rgba(236,72,153,0.36)',  pillBg: 'rgba(236,72,153,0.20)',  pillInk: '#F9A8D4' },
  legendary: { label: 'Легендарный', border: 'rgba(244,63,94,0.55)',   accent: '#F43F5E', accent2: '#FB923C', spot: 'rgba(244,63,94,0.40)',  pillBg: 'rgba(244,63,94,0.22)',   pillInk: '#FDA4AF' },
  mythic:    { label: 'Мифический',  border: 'rgba(250,204,21,0.65)',  accent: '#FACC15', accent2: '#F59E0B', spot: 'rgba(250,204,21,0.46)', pillBg: 'rgba(250,204,21,0.22)',  pillInk: '#FDE047' },
};

// ============================================================================
// 1. Render Case Cards Showcase (8 Cases with 3D Parallax + Specular Light)
// ============================================================================
function renderCaseCards() {
  const el = document.getElementById('cases-showcase');
  el.innerHTML = CASES.map(c => {
    const hero = GIFT_MAP[c.heroGift];
    const sides = c.floatGifts.slice(0, 3).map(id => GIFT_MAP[id]);
    return `
      <article class="pro-case" data-pro-tilt>
        ${FROST_SVG}
        <div class="pro-case-canvas">
          <div class="pro-case-spot" style="background:${c.spotlight}"></div>
          <span class="pro-case-badge">
            ${c.winter ? SVG.snow : SVG.star}
            <span>${c.tag}</span>
          </span>
          ${sides.map((g, i) => `<img class="pro-case-side s${i}" src="${g.img}" alt="" />`).join('')}
          <img class="pro-case-hero" src="${hero.img}" alt="${c.name}" />
        </div>
        <div class="pro-case-foot">
          <div class="pro-case-name">${c.name}</div>
          <div class="price-pill tnum">${SVG.star}<span>${formatStars(c.price)}</span></div>
        </div>
      </article>
    `;
  }).join('');
}

// ============================================================================
// 2. Render Gift Cards across all 6 Rarity Materials (12 Telegram Gifts)
// ============================================================================
function renderGiftCards() {
  const el = document.getElementById('gifts-showcase');
  el.innerHTML = GIFTS.map(g => {
    const r = RARITY_STYLES[g.rarity];
    return `
      <article class="pro-gift tier-${g.rarity}" data-pro-tilt style="--r-border:${r.border};--r-accent:${r.accent};--r-accent-2:${r.accent2 || r.accent};--r-spot:${r.spot};--r-pill-bg:${r.pillBg};--r-pill-ink:${r.pillInk}">
        ${FROST_SVG}
        <div class="gift-top-row">
          <span class="rarity-tag">${r.label}</span>
        </div>
        <div class="gift-stage">
          <img src="${g.img}" alt="${g.name}" />
        </div>
        <div class="gift-title">${g.name}</div>
        <div class="gift-sub">${g.sub}</div>
        <div class="gift-price tnum">${SVG.star}<span>${formatStars(g.price)}</span></div>
      </article>
    `;
  }).join('');

  // Compact LIVE drop cards strip
  const liveEl = document.getElementById('live-strip-showcase');
  const sampleLive = [
    { user: 'pepe_king',  gift: GIFT_MAP['plush_pepe'] },
    { user: 'kris_ny27',  gift: GIFT_MAP['santa_pepe'] },
    { user: 'dima_ton',   gift: GIFT_MAP['durov_cap'] },
    { user: 'sasha_star', gift: GIFT_MAP['scared_cat'] },
    { user: 'katya_gift', gift: GIFT_MAP['heart_locket'] },
    { user: 'vanya_cs2',  gift: GIFT_MAP['snow_globe'] },
  ];
  liveEl.innerHTML = sampleLive.map(({ user, gift }) => {
    const r = RARITY_STYLES[gift.rarity];
    return `
      <div class="pro-live-card" style="--r-border:${r.border}">
        <img src="${gift.img}" alt="${gift.name}" />
        <div class="pro-live-meta">
          <div class="pro-live-name">${gift.name}</div>
          <div class="pro-live-user">@${user}</div>
          <div class="tnum" style="font-size:12px;font-weight:700;color:var(--gold);display:inline-flex;align-items:center;gap:3px">${SVG.star}${formatStars(gift.price)}</div>
        </div>
      </div>
    `;
  }).join('');
}

// ============================================================================
// 3. Render Battle Cards & Mini-Game Cards
// ============================================================================
function renderBattlesAndGames() {
  const bEl = document.getElementById('battles-showcase');
  const sampleBattles = [
    { mode: '1v1', crazy: false, host: 'dima_ton', cost: 350, cases: ['pepe_100', 'cat_party_250'] },
    { mode: '1v1v1', crazy: true, host: 'kris_ny27', cost: 250, cases: ['santa_pepe_100', 'santa_pepe_100', 'snow_magic_50'] },
    { mode: '2v2', crazy: false, host: 'pepe_king', cost: 600, cases: ['pepe_100', 'royal_cap_500'] },
  ];
  bEl.innerHTML = sampleBattles.map(b => `
    <article class="pro-battle">
      <div class="pro-battle-head">
        <div class="tag-row">
          <span class="meta-pill">${SVG.swords}<span>${b.mode}</span></span>
          <span class="meta-pill">${b.cases.length} раунда</span>
          ${b.crazy ? `<span class="meta-pill crazy">${SVG.flame}<span>Crazy</span></span>` : ''}
        </div>
        <div class="tnum" style="font-family:var(--font-display);font-size:13px;font-weight:600;color:var(--gold)">
          Банк ${formatStars(b.cost * (b.mode === '1v1' ? 2 : b.mode === '1v1v1' ? 3 : 4))}
        </div>
      </div>
      <div class="battle-strip-cases">
        ${b.cases.map(id => {
          const c = CASES.find(x => x.id === id);
          return `<div class="b-case-chip"><img src="${GIFT_MAP[c.heroGift].img}" alt="" /><span>${c.name}</span></div>`;
        }).join('')}
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
        <div style="font-size:13px;color:var(--ink-2);font-weight:500">
          <span class="status-dot"></span>@${b.host} ждёт соперника
        </div>
        <button class="cta cta-sky tnum" style="height:38px;padding:0 16px;font-size:13.5px;white-space:nowrap;flex-shrink:0">
          Войти · ${formatStars(b.cost)} ${SVG.star}
        </button>
      </div>
    </article>
  `).join('');

  const gEl = document.getElementById('games-showcase');
  const games = [
    { name: 'Уточки', desc: 'Перебегай полосы и забирай растущий множитель на каждом шаге', online: 842, col: '#22C55E', glow: 'radial-gradient(circle, rgba(34,197,94,0.22), transparent 70%)', ico: SVG.duck },
    { name: 'Колесо Фортуны', desc: '12 секторов, выбор риска и быстрый скип анимации', online: 615, col: '#FACC15', glow: 'radial-gradient(circle, rgba(250,204,21,0.22), transparent 70%)', ico: SVG.wheel },
    { name: 'Плинко', desc: 'Физика шариков на 60 FPS — запускай сразу серию бросков', online: 930, col: '#38BDF8', glow: 'radial-gradient(circle, rgba(56,189,248,0.22), transparent 70%)', ico: SVG.plinko },
    { name: 'Ракета', desc: 'Динамический рост коэффициента и мгновенный кэшаут', online: 1240, col: '#F43F5E', glow: 'radial-gradient(circle, rgba(244,63,94,0.22), transparent 70%)', ico: SVG.rocket },
  ];
  gEl.innerHTML = games.map(g => `
    <article class="pro-game-card" style="--g-col:${g.col}">
      <div class="pro-game-glow" style="background:${g.glow}"></div>
      <div>
        <div class="pro-game-ico">${g.ico}</div>
        <div class="pro-game-title">${g.name}</div>
        <div class="pro-game-desc">${g.desc}</div>
      </div>
      <div class="pro-game-foot">
        <span><span class="status-dot"></span><span class="tnum">${g.online}</span> играют</span>
        <span style="color:var(--ink)">Открыть →</span>
      </div>
    </article>
  `).join('');
}

// ============================================================================
// 4. HERO UPGRADER WHEEL — 60 FPS Multi-Layer Machined Kinetic Canvas Mechanism
// ============================================================================
function initHeroUpgraderWheel() {
  const canvas = document.getElementById('hero-wheel-canvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = 316;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cx = size / 2;
  const cy = size / 2;
  const slider = document.getElementById('wheel-chance-slider');
  const multOut = document.getElementById('wheel-mult-out');
  const pctOut = document.getElementById('wheel-pct-out');
  const statusOut = document.getElementById('wheel-status');
  const testBtn = document.getElementById('wheel-test-spin');

  let chance = 38.5;
  let dir = 'under'; // 'under' | 'over'
  let pointerDeg = 0; // 0 deg = 12 o'clock
  let spinning = false;
  let spinCancel = null;
  let sparks = [];
  let flashWin = 0;
  let flashLose = 0;
  let ambientPhase = 0;

  const arcColors = (ch) => {
    if (ch >= 45) return { main: '#22C55E', hi: '#86EFAC', glow: 'rgba(34, 197, 94, 0.35)' };
    if (ch >= 20) return { main: '#FACC15', hi: '#FEF08A', glow: 'rgba(250, 204, 21, 0.38)' };
    return { main: '#F43F5E', hi: '#FDA4AF', glow: 'rgba(244, 63, 94, 0.40)' };
  };

  const syncLabels = () => {
    const mult = (94 / chance);
    multOut.textContent = `×${mult.toFixed(2)}`;
    pctOut.textContent = `${chance.toFixed(1)}% шанс`;
    pctOut.style.color = arcColors(chance).hi;
  };
  syncLabels();

  slider.addEventListener('input', () => {
    if (spinning) return;
    chance = Number(slider.value);
    syncLabels();
  });

  document.querySelectorAll('[data-wdir]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (spinning) return;
      sound.click();
      dir = btn.dataset.wdir;
      document.querySelectorAll('[data-wdir]').forEach(b => b.classList.toggle('active', b.dataset.wdir === dir));
    });
  });

  testBtn.addEventListener('click', () => {
    if (spinning) {
      if (spinCancel) spinCancel();
      return;
    }
    spinning = true;
    sound.boxOpen();
    testBtn.textContent = 'Скип анимации';
    statusOut.textContent = 'Идёт расчёт и вращение механизма...';

    const roll = Math.random() * 100;
    const won = dir === 'under' ? roll < chance : roll >= (100 - chance);
    const targetAngle = (roll / 100) * 360;
    const startDeg = pointerDeg % 360;
    const delta = 360 * 5 + ((targetAngle - startDeg + 360) % 360);
    const dur = 3400;
    const t0 = performance.now();
    let lastTick = -1;
    let rafId = null;

    const finish = () => {
      if (rafId) cancelAnimationFrame(rafId);
      spinCancel = null;
      pointerDeg = startDeg + delta;
      spinning = false;
      testBtn.textContent = 'Тест вращения колеса';

      if (won) {
        flashWin = 1;
        sound.dropReveal(3);
        statusOut.textContent = `Победа! Выпало ${roll.toFixed(2)}% (нужно ${dir === 'under' ? `< ${chance.toFixed(1)}%` : `≥ ${(100 - chance).toFixed(1)}%`})`;
        statusOut.style.color = '#86EFAC';
      } else {
        flashLose = 1;
        sound.lose();
        statusOut.textContent = `Мимо: ${roll.toFixed(2)}% — попробуй ещё раз`;
        statusOut.style.color = '#FDA4AF';
      }
    };

    spinCancel = () => { sound.click(); finish(); };

    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      // Heavy mechanical deceleration with tiny tactile overshoot settle at 0.94..1.0
      let ease;
      if (p < 0.92) {
        const u = p / 0.92;
        ease = (1 - Math.pow(1 - u, 3.8)) * 1.008;
      } else {
        const u = (p - 0.92) / 0.08;
        ease = 1.008 - 0.008 * (1 - Math.pow(1 - u, 2));
      }
      pointerDeg = startDeg + delta * ease;

      // Spawn subtle kinetic sparks behind spinning pointer tip
      if (p < 0.86 && Math.random() < 0.65) {
        const rad = ((pointerDeg - 90) * Math.PI) / 180;
        const r = 122;
        sparks.push({
          x: cx + Math.cos(rad) * r,
          y: cy + Math.sin(rad) * r,
          vx: (Math.random() - 0.5) * 1.6,
          vy: (Math.random() - 0.5) * 1.6,
          life: 1,
          col: arcColors(chance).hi,
        });
      }

      const tickIdx = Math.floor(pointerDeg / 18);
      if (tickIdx !== lastTick && p < 0.96) {
        lastTick = tickIdx;
        sound.rouletteTick(1 - p);
      }

      if (p < 1) rafId = requestAnimationFrame(step);
      else finish();
    };
    rafId = requestAnimationFrame(step);
  });

  // 60 FPS Continuous Machined Wheel Renderer
  const draw = () => {
    ambientPhase += 0.025;
    flashWin = Math.max(0, flashWin - 0.025);
    flashLose = Math.max(0, flashLose - 0.03);

    ctx.clearRect(0, 0, size, size);
    const pal = arcColors(chance);

    // 1. Recessed inner dark track well
    ctx.beginPath();
    ctx.arc(cx, cy, 122, 0, Math.PI * 2);
    ctx.strokeStyle = '#070C17';
    ctx.lineWidth = 28;
    ctx.stroke();

    // Fine metallic inner & outer track rails
    for (const r of [108, 136]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(186, 210, 245, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 2. 60 Precision Calibrated Degree Ticks along the outer bezel
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const major = i % 5 === 0;
      const r0 = major ? 139 : 142;
      const r1 = 149;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.strokeStyle = major ? 'rgba(226, 232, 240, 0.45)' : 'rgba(148, 163, 184, 0.18)';
      ctx.lineWidth = major ? 2 : 1;
      ctx.stroke();
    }

    // 3. Winning Probability Energy Arc (Dual-layer beveled metallic progress)
    const sweep = (chance / 100) * Math.PI * 2;
    const startA = dir === 'under' ? -Math.PI / 2 : -Math.PI / 2 - sweep;
    const endA = dir === 'under' ? -Math.PI / 2 + sweep : -Math.PI / 2;

    // Soft internal chamber wash inside track
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 122, startA, endA);
    ctx.strokeStyle = pal.glow;
    ctx.lineWidth = 24;
    ctx.lineCap = 'butt';
    ctx.stroke();

    // Primary crisp beveled arc
    const grad = ctx.createLinearGradient(cx - 120, cy - 120, cx + 120, cy + 120);
    grad.addColorStop(0, pal.hi);
    grad.addColorStop(1, pal.main);
    ctx.beginPath();
    ctx.arc(cx, cy, 122, startA, endA);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Inner specular highlight filament
    ctx.beginPath();
    ctx.arc(cx, cy, 126, startA + 0.03, Math.max(startA + 0.04, endA - 0.03));
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();

    // Win/Lose reaction ring flash
    if (flashWin > 0 || flashLose > 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, 122, 0, Math.PI * 2);
      ctx.strokeStyle = flashWin > 0
        ? `rgba(34, 197, 94, ${flashWin * 0.55})`
        : `rgba(244, 63, 94, ${flashLose * 0.45})`;
      ctx.lineWidth = 28 * (flashWin || flashLose);
      ctx.stroke();
    }

    // 4. Sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx; s.y += s.vy; s.life -= 0.04;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.fillStyle = s.col;
      ctx.globalAlpha = s.life;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.2 * s.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // 5. Sculpted Machined Pointer Needle on Rotating Track
    const pRad = ((pointerDeg - 90) * Math.PI) / 180;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(pRad);

    // Metallic needle carrier fin
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(104, 0);     // sharp inner tip pointing into hub
    ctx.lineTo(138, -10);
    ctx.lineTo(148, 0);
    ctx.lineTo(138, 10);
    ctx.closePath();
    const pGrad = ctx.createLinearGradient(104, -10, 148, 10);
    pGrad.addColorStop(0, '#FFFFFF');
    pGrad.addColorStop(0.55, '#E2E8F0');
    pGrad.addColorStop(1, '#94A3B8');
    ctx.fillStyle = pGrad;
    ctx.fill();

    // Accent core jewel inside pointer
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(134, 0, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = pal.main;
    ctx.fill();
    ctx.restore();

    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

// ============================================================================
// 5. Pointer-Tracked 3D Tilt + Specular Reflection & Winter Snow Canvas
// ============================================================================
function initPointer3D() {
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest('[data-pro-tilt]');
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const px = x / r.width - 0.5;
    const py = y / r.height - 0.5;
    card.style.setProperty('--mx', `${x.toFixed(0)}px`);
    card.style.setProperty('--my', `${y.toFixed(0)}px`);
    card.style.transform = `perspective(800px) rotateX(${(-py * 10).toFixed(2)}deg) rotateY(${(px * 10).toFixed(2)}deg) translateY(-4px)`;
  });
  document.addEventListener('pointerout', (e) => {
    const card = e.target.closest('[data-pro-tilt]');
    if (card && !card.contains(e.relatedTarget)) {
      card.style.transform = '';
    }
  });
}

function initAmbientSnow() {
  const c = document.getElementById('snow-bg');
  const ctx = c.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = window.innerWidth, h = window.innerHeight;
  const resize = () => {
    w = window.innerWidth; h = window.innerHeight;
    c.width = w * dpr; c.height = h * dpr;
    c.style.width = `${w}px`; c.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const flakes = Array.from({ length: 42 }, () => ({
    x: Math.random() * w, y: Math.random() * h,
    r: 1.2 + Math.random() * 2.4, vy: 0.4 + Math.random() * 0.9,
    sw: Math.random() * Math.PI * 2,
  }));

  const loop = () => {
    ctx.clearRect(0, 0, w, h);
    if (document.documentElement.dataset.theme === 'winter') {
      for (const f of flakes) {
        f.y += f.vy; f.sw += 0.015; f.x += Math.sin(f.sw) * 0.45;
        if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
        ctx.fillStyle = 'rgba(224, 242, 254, 0.42)';
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// ============================================================================
// Wire Studio Interactive Controls
// ============================================================================
document.getElementById('btn-kit-theme').addEventListener('click', (e) => {
  sound.click();
  const cur = document.documentElement.dataset.theme === 'winter' ? 'regular' : 'winter';
  document.documentElement.dataset.theme = cur;
  e.currentTarget.setAttribute('aria-pressed', String(cur === 'winter'));
});

document.getElementById('demo-fast-sw').addEventListener('click', (e) => {
  sound.click();
  const next = e.currentTarget.getAttribute('aria-pressed') !== 'true';
  e.currentTarget.setAttribute('aria-pressed', String(next));
});

document.querySelectorAll('#demo-seg .seg-opt').forEach(btn => {
  btn.addEventListener('click', () => {
    sound.click();
    document.querySelectorAll('#demo-seg .seg-opt').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

renderCaseCards();
renderGiftCards();
renderBattlesAndGames();
initHeroUpgraderWheel();
initPointer3D();
initAmbientSnow();
