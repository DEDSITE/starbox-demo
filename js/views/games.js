// ============================================================================
// MINI-GAMES HUB & 4 PLAYABLE 60 FPS CANVAS GAMES (Design v3 Zero-Slop)
// RubUP-inspired Animated Illustrated Game Cover Cards + Unified Control Dock
// ============================================================================

import { MINI_GAMES, formatStars } from '../data.js?v=3';
import { ICONS, FROST_RIM_SVG } from '../icons.js';
import { store } from '../state.js';
import { pfFloat, pfCrashPoint } from '../pf.js';
import { sound } from '../audio.js';

let activeCleanup = null;

export function cleanupGames() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
}

export function renderGamesView(root, ctx) {
  cleanupGames();
  const active = store.data.activeGame;

  if (!active) {
    renderGamesHub(root, ctx);
    return;
  }

  const meta = MINI_GAMES.find(g => g.id === active) || MINI_GAMES[0];
  root.innerHTML = `
    <div class="screen-head">
      <button class="ui-back" id="btn-back-games">${ICONS.back}<span>Игры</span></button>
      <h2 class="screen-title">${meta.name}</h2>
      <button class="icon-btn" id="games-pf-btn" aria-label="Provably Fair">${ICONS.shield}</button>
    </div>
    <div id="game-mount"></div>
  `;

  root.querySelector('#btn-back-games').addEventListener('click', () => {
    sound.click();
    store.data.activeGame = null;
    renderGamesView(root, ctx);
  });
  root.querySelector('#games-pf-btn').addEventListener('click', () => { sound.click(); ctx.openPFModal(); });

  const mount = root.querySelector('#game-mount');
  if (active === 'ducks') mountDuckRoad(mount, ctx);
  else if (active === 'wheel') mountWheel(mount, ctx);
  else if (active === 'plinko') mountPlinko(mount, ctx);
  else mountRocket(mount, ctx);
}

function renderGamesHub(root, ctx) {
  root.innerHTML = `
    <div class="screen-head">
      <h2 class="screen-title">Мини-игры</h2>
      <button class="icon-btn" id="hub-pf-btn" aria-label="Provably Fair">${ICONS.shield}</button>
    </div>

    <div class="games-cover-grid">
      ${MINI_GAMES.map(g => `
        <article class="anim-game-card" data-g="${g.id}" data-open-game="${g.id}" style="--g-accent:${g.accent}">
          <img class="anim-game-bg" src="${g.img}" alt="${g.name}" />
          <div class="anim-game-sparkles" aria-hidden="true">
            <span class="g-spark p1"></span>
            <span class="g-spark p2"></span>
            <span class="g-spark p3"></span>
          </div>
          <div class="anim-game-scrim"></div>
          <div class="anim-game-live tnum"><span class="status-dot"></span>${g.online} играют</div>
          <div class="anim-game-foot">
            <div class="anim-game-title">${g.name}</div>
            <div class="anim-game-sub">${g.sub}</div>
          </div>
        </article>
      `).join('')}
    </div>
  `;

  root.querySelector('#hub-pf-btn').addEventListener('click', () => { sound.click(); ctx.openPFModal(); });
  root.querySelectorAll('[data-open-game]').forEach(card => {
    card.addEventListener('click', () => {
      sound.click();
      store.data.activeGame = card.dataset.openGame;
      renderGamesView(root, ctx);
    });
  });
}

function setupHiDPICanvas(canvas, h = 245) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.parentElement.clientWidth || 380;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  const c = canvas.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { c, w, h };
}

function bindBetControls(container, getBet, setBet) {
  const input = container.querySelector('.js-bet-input');
  input.addEventListener('input', () => setBet(Math.max(5, Math.min(5000, Number(input.value) || 5))));
  container.querySelector('[data-bq="half"]').addEventListener('click', () => {
    sound.click(); const v = Math.max(5, Math.floor(getBet() / 2)); setBet(v); input.value = v;
  });
  container.querySelector('[data-bq="double"]').addEventListener('click', () => {
    sound.click(); const v = Math.min(Math.max(5, Math.floor(store.data.balance)), getBet() * 2, 5000); setBet(v); input.value = v;
  });
  container.querySelector('[data-bq="max"]').addEventListener('click', () => {
    sound.click(); const v = Math.min(Math.max(5, Math.floor(store.data.balance)), 5000); setBet(v); input.value = v;
  });
}

// 1. DUCK ROAD («Уточки»)
function mountDuckRoad(mount, ctx) {
  const DIFFS = {
    easy:   { label: 'Лёгкая',  crashProb: 0.14, mults: [1.14, 1.32, 1.56, 1.88, 2.30, 2.90, 3.80, 5.20] },
    medium: { label: 'Средняя', crashProb: 0.24, mults: [1.28, 1.68, 2.25, 3.10, 4.40, 6.50, 10.2, 16.5] },
    hard:   { label: 'Хардкор', crashProb: 0.36, mults: [1.50, 2.35, 3.80, 6.40, 11.2, 20.5, 38.0, 72.0] },
  };
  let bet = 50, diff = 'easy', playing = false, crashed = false, step = -1;
  let duckX = 34, targetDuckX = 34, hopPhase = 0, cars = [], raf = null;

  mount.innerHTML = `
    <div class="game-canvas-card">${FROST_RIM_SVG}<canvas class="game-canvas" id="duck-canvas"></canvas></div>
    <div class="control-dock">
      <div class="bet-row">
        <span style="color:var(--gold);display:inline-flex">${ICONS.star(14)}</span>
        <input class="js-bet-input tnum" type="number" value="${bet}" min="5" max="5000" />
        <button class="bet-quick" data-bq="half">½</button>
        <button class="bet-quick" data-bq="double">2×</button>
        <button class="bet-quick" data-bq="max">Макс</button>
      </div>
      <div class="risk-row">
        ${Object.entries(DIFFS).map(([k, d]) => `<button class="risk-btn ${diff === k ? 'active' : ''}" data-ddiff="${k}">${d.label}</button>`).join('')}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px" id="duck-actions"></div>
    </div>
  `;

  const canvas = mount.querySelector('#duck-canvas');
  const { c, w, h } = setupHiDPICanvas(canvas, 240);
  const laneCount = 5, laneW = (w - 64) / laneCount;

  const initCars = () => {
    cars = Array.from({ length: 8 }, (_, idx) => ({
      y: Math.random() * h,
      speed: (idx % 2 === 0 ? 1 : -1) * (1.8 + Math.random() * 1.9),
      color: ['#F43F5E', '#38BDF8', '#FB923C', '#FACC15'][idx % 4],
      crashing: false,
    }));
  };
  initCars();

  const updateButtons = () => {
    const box = mount.querySelector('#duck-actions');
    const cfg = DIFFS[diff];
    if (!playing) {
      box.innerHTML = `<button class="cta cta-gold cta-full tnum" id="duck-go" style="grid-column:1/-1"><span>Начать · ${formatStars(bet)}</span>${ICONS.star(13)}</button>`;
      box.querySelector('#duck-go').addEventListener('click', startDuck);
    } else {
      const curMult = step >= 0 ? cfg.mults[step] : 1;
      const winNow = Math.round(bet * curMult);
      const nextMult = cfg.mults[step + 1];
      box.innerHTML = `
        <button class="cta cta-sky tnum" id="duck-hop">${nextMult ? `Шаг → ×${nextMult}` : 'Финиш'}</button>
        <button class="cta cta-emerald tnum" id="duck-cash" ${step < 0 ? 'disabled' : ''}>Забрать · ${formatStars(winNow)}</button>
      `;
      box.querySelector('#duck-hop').addEventListener('click', hopForward);
      box.querySelector('#duck-cash').addEventListener('click', cashoutDuck);
    }
  };

  const startDuck = () => {
    if (!store.spendBalance(bet)) { ctx.toast('Не хватает звёзд!'); sound.lose(); return; }
    sound.click(); playing = true; crashed = false; step = -1; duckX = 32; targetDuckX = 32; initCars(); updateButtons();
  };

  const hopForward = async () => {
    if (!playing || crashed) return;
    const cfg = DIFFS[diff];
    const nextStep = step + 1;
    if (nextStep >= cfg.mults.length) { cashoutDuck(); return; }
    const nonce = store.nextNonce();
    const res = await pfFloat(store.data.pf.serverSeed, store.data.pf.clientSeed, nonce, nextStep);
    const hit = res.float < cfg.crashProb;
    step = nextStep; hopPhase = 1;
    const scrollOffset = Math.max(0, step - 2);
    targetDuckX = 64 + (step - scrollOffset) * laneW + laneW / 2;

    if (hit) {
      crashed = true; playing = false; cars[step].crashing = true; cars[step].y = h * 0.52 - 22;
      sound.rocketBoom();
      ctx.toast(`Уточку сбили на полосе ${step + 1}`);
      store.logRound({ game: 'Уточки', nonce, stake: bet, payout: 0, summary: `Столкновение на шаге ${step + 1}`, hex: res.hex });
      setTimeout(() => updateButtons(), 500);
    } else {
      sound.duckHop(step);
      ctx.fx.burst(canvas.getBoundingClientRect().left + targetDuckX, canvas.getBoundingClientRect().top + h * 0.52, '#22C55E', 0.6);
      if (step === cfg.mults.length - 1) setTimeout(() => cashoutDuck(), 300);
      else updateButtons();
    }
  };

  const cashoutDuck = () => {
    if (!playing || step < 0) return;
    const mult = DIFFS[diff].mults[step];
    const win = Math.round(bet * mult);
    playing = false; store.addBalance(win);
    sound.dropReveal(mult >= 3 ? 3 : 1);
    ctx.fx.burst(window.innerWidth / 2, window.innerHeight * 0.42, '#FACC15', mult >= 3 ? 2 : 1.2);
    ctx.toast(`Выигрыш +${formatStars(win)} ★ (×${mult})`);
    store.logRound({ game: 'Уточки', nonce: store.data.pf.nonce, stake: bet, payout: win, summary: `Забрал ×${mult}`, hex: 'duck_win' });
    updateButtons();
  };

  bindBetControls(mount, () => bet, (v) => { bet = v; if (!playing) updateButtons(); });
  mount.querySelectorAll('[data-ddiff]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (playing) return;
      sound.click(); diff = btn.dataset.ddiff;
      mount.querySelectorAll('[data-ddiff]').forEach(b => b.classList.toggle('active', b.dataset.ddiff === diff));
    });
  });
  updateButtons();

  const draw = () => {
    const isWinter = store.data.theme === 'winter';
    c.clearRect(0, 0, w, h);
    c.fillStyle = isWinter ? '#CBD5E1' : '#1E2D47';
    c.fillRect(0, 0, 62, h);

    const cfg = DIFFS[diff];
    const scrollOffset = Math.max(0, step - 2);
    for (let i = 0; i < laneCount; i++) {
      const laneIdx = i + scrollOffset;
      const lx = 62 + i * laneW;
      c.fillStyle = laneIdx % 2 === 0 ? '#0C1425' : '#101B30';
      c.fillRect(lx, 0, laneW, h);
      c.strokeStyle = 'rgba(186,210,245,0.16)';
      c.setLineDash([7, 7]);
      c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, h); c.stroke();
      c.setLineDash([]);

      if (laneIdx < cfg.mults.length) {
        const passed = laneIdx <= step && !crashed;
        const cx = lx + laneW / 2, cy = h * 0.52;
        c.fillStyle = passed ? 'rgba(34,197,94,0.24)' : 'rgba(24,36,61,0.92)';
        c.strokeStyle = passed ? '#22C55E' : 'rgba(250,204,21,0.45)';
        c.lineWidth = 2;
        c.beginPath(); c.arc(cx, cy, 22, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = passed ? '#86EFAC' : '#FACC15';
        c.font = '700 11.5px "Onest", sans-serif';
        c.textAlign = 'center';
        c.fillText(`×${cfg.mults[laneIdx]}`, cx, cy + 4);

        const car = cars[laneIdx];
        if (car) {
          if (passed) {
            c.fillStyle = '#FACC15';
            c.fillRect(cx - 17, cy - 48, 34, 6);
          } else {
            if (!car.crashing) {
              car.y += car.speed;
              if (car.y > h + 40) car.y = -48;
              if (car.y < -48) car.y = h + 40;
              if (Math.abs(car.y - cy) < 34 && !crashed) car.y += car.speed * 2;
            }
            c.fillStyle = car.color;
            c.beginPath(); c.roundRect(cx - 14, car.y - 20, 28, 40, 8); c.fill();
            c.fillStyle = 'rgba(11,17,30,0.75)';
            c.fillRect(cx - 10, car.y - 9, 20, 11);
          }
        }
      }
    }

    duckX += (targetDuckX - duckX) * 0.2;
    hopPhase = Math.max(0, hopPhase - 0.08);
    const hopLift = Math.sin(hopPhase * Math.PI) * 18;
    const duckY = h * 0.52 - hopLift;

    // Drawn vector stylized yellow duck (crisp, platform-independent — zero OS emoji!)
    c.fillStyle = 'rgba(0,0,0,0.42)';
    c.beginPath(); c.ellipse(duckX, h * 0.52 + 15, 14 - hopLift * 0.2, 5, 0, 0, Math.PI * 2); c.fill();
    c.save();
    c.translate(duckX, duckY);
    if (crashed) c.rotate(1.2);
    // Body
    c.fillStyle = '#FACC15';
    c.beginPath(); c.ellipse(0, 4, 14, 11, 0, 0, Math.PI * 2); c.fill();
    // Head
    c.beginPath(); c.arc(3, -8, 10, 0, Math.PI * 2); c.fill();
    // Shades
    c.fillStyle = '#0B111E';
    c.beginPath(); c.roundRect(0, -12, 11, 5, 2); c.fill();
    // Beak
    c.fillStyle = '#F97316';
    c.beginPath(); c.ellipse(13, -7, 5, 3, 0, 0, Math.PI * 2); c.fill();
    c.restore();

    raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);
  activeCleanup = () => { if (raf) cancelAnimationFrame(raf); };
}

// 2. WHEEL OF FORTUNE («Колесо Фортуны»)
function mountWheel(mount, ctx) {
  const WHEELS = {
    low:    [0, 1.2, 1.5, 0, 1.2, 2.0, 0, 1.2, 1.5, 0, 1.2, 3.0],
    medium: [0, 0, 1.5, 0, 2.0, 0, 3.0, 0, 1.5, 0, 5.0, 0],
    high:   [0, 0, 0, 0, 3.0, 0, 0, 0, 0, 0, 0, 11.5],
  };
  let bet = 50, risk = 'medium', angle = 0, spinning = false, cancelSpin = null, raf = null;

  mount.innerHTML = `
    <div class="game-canvas-card">${FROST_RIM_SVG}<canvas class="game-canvas" id="wheel-canvas"></canvas></div>
    <div class="control-dock">
      <div class="bet-row">
        <span style="color:var(--gold);display:inline-flex">${ICONS.star(14)}</span>
        <input class="js-bet-input tnum" type="number" value="${bet}" min="5" max="5000" />
        <button class="bet-quick" data-bq="half">½</button>
        <button class="bet-quick" data-bq="double">2×</button>
        <button class="bet-quick" data-bq="max">Макс</button>
      </div>
      <div class="risk-row">
        <button class="risk-btn ${risk === 'low' ? 'active' : ''}" data-wrisk="low">Низкий</button>
        <button class="risk-btn ${risk === 'medium' ? 'active' : ''}" data-wrisk="medium">Средний</button>
        <button class="risk-btn ${risk === 'high' ? 'active' : ''}" data-wrisk="high">Высокий</button>
      </div>
      <button class="cta cta-gold cta-full tnum" id="wheel-spin"><span>Крутить · ${formatStars(bet)}</span>${ICONS.star(13)}</button>
    </div>
  `;

  const canvas = mount.querySelector('#wheel-canvas');
  const { c, w, h } = setupHiDPICanvas(canvas, 245);
  const cx = w / 2, cy = h / 2 + 6, R = 102;
  const spinBtn = mount.querySelector('#wheel-spin');

  const colorFor = (m) => m === 0 ? '#18243D' : m >= 10 ? '#FACC15' : m >= 3 ? '#E11D48' : m >= 2 ? '#EC4899' : m >= 1.5 ? '#0284C7' : '#16A34A';

  const drawWheel = () => {
    const segs = WHEELS[risk], n = segs.length, step = (Math.PI * 2) / n;
    c.clearRect(0, 0, w, h);
    c.beginPath(); c.arc(cx, cy, R + 8, 0, Math.PI * 2);
    c.fillStyle = '#0C1425'; c.strokeStyle = 'rgba(250,204,21,0.5)'; c.lineWidth = 2.5; c.fill(); c.stroke();

    c.save(); c.translate(cx, cy); c.rotate(angle);
    for (let i = 0; i < n; i++) {
      const a0 = i * step - Math.PI / 2, a1 = a0 + step;
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a0, a1); c.closePath();
      c.fillStyle = colorFor(segs[i]); c.fill();
      c.strokeStyle = '#070C17'; c.lineWidth = 2; c.stroke();

      c.save(); c.rotate(a0 + step / 2);
      c.fillStyle = segs[i] >= 10 ? '#0B111E' : '#FFFFFF';
      c.font = '700 12px "Onest", sans-serif';
      c.textAlign = 'right'; c.textBaseline = 'middle';
      c.fillText(segs[i] === 0 ? '0×' : `×${segs[i]}`, R - 12, 0);
      c.restore();

      c.beginPath(); c.arc(Math.cos(a0) * (R - 2), Math.sin(a0) * (R - 2), 3, 0, Math.PI * 2);
      c.fillStyle = '#FDE047'; c.fill();
    }
    c.beginPath(); c.arc(0, 0, 22, 0, Math.PI * 2);
    c.fillStyle = '#0B111E'; c.strokeStyle = '#FACC15'; c.lineWidth = 2.5; c.fill(); c.stroke();
    c.restore();

    c.fillStyle = '#FACC15';
    c.beginPath(); c.moveTo(cx - 10, cy - R - 13); c.lineTo(cx + 10, cy - R - 13); c.lineTo(cx, cy - R + 7); c.closePath(); c.fill();
  };
  drawWheel();

  bindBetControls(mount, () => bet, (v) => { bet = v; if (!spinning) spinBtn.innerHTML = `<span>Крутить · ${formatStars(bet)}</span>${ICONS.star(13)}`; });
  mount.querySelectorAll('[data-wrisk]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (spinning) return;
      sound.click(); risk = btn.dataset.wrisk;
      mount.querySelectorAll('[data-wrisk]').forEach(b => b.classList.toggle('active', b.dataset.wrisk === risk));
      drawWheel();
    });
  });

  spinBtn.addEventListener('click', async () => {
    if (spinning) { if (cancelSpin) cancelSpin(); return; }
    if (!store.spendBalance(bet)) { ctx.toast('Не хватает звёзд!'); sound.lose(); return; }
    spinning = true; sound.boxOpen();
    spinBtn.className = 'cta cta-sky cta-full'; spinBtn.innerHTML = `${ICONS.bolt}<span>Скип</span>`;

    const segs = WHEELS[risk];
    const nonce = store.nextNonce();
    const res = await pfFloat(store.data.pf.serverSeed, store.data.pf.clientSeed, nonce, 0);
    const winIdx = Math.floor(res.float * segs.length);
    const mult = segs[winIdx];

    const step = (Math.PI * 2) / segs.length;
    const targetSectorAngle = -(winIdx * step + step / 2) + (Math.random() - 0.5) * step * 0.55;
    const startAngle = angle % (Math.PI * 2);
    const delta = Math.PI * 2 * 6 + ((targetSectorAngle - startAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const dur = store.data.fastSpin ? 580 : 3300;
    const t0 = performance.now();
    let lastPeg = -1;

    const finish = () => {
      if (raf) cancelAnimationFrame(raf);
      cancelSpin = null; angle = startAngle + delta; drawWheel(); spinning = false;
      spinBtn.className = 'cta cta-gold cta-full tnum';
      spinBtn.innerHTML = `<span>Крутить · ${formatStars(bet)}</span>${ICONS.star(13)}`;
      const win = Math.round(bet * mult);
      store.logRound({ game: 'Колесо Фортуны', nonce, stake: bet, payout: win, summary: `×${mult}`, hex: res.hex });
      if (win > 0) {
        store.addBalance(win); sound.dropReveal(mult >= 5 ? 3 : 1);
        ctx.fx.burst(window.innerWidth / 2, window.innerHeight * 0.36, colorFor(mult), mult >= 5 ? 2 : 1.2);
        ctx.toast(`Выпало ×${mult}! Выигрыш +${formatStars(win)} ★`);
      } else { sound.lose(); ctx.toast('Сектор 0× — крути ещё'); }
    };
    cancelSpin = () => { sound.click(); finish(); };
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      angle = startAngle + delta * (1 - Math.pow(1 - p, 4));
      drawWheel();
      const peg = Math.floor(angle / step);
      if (peg !== lastPeg && p < 0.99) { lastPeg = peg; sound.rouletteTick(1 - p); }
      if (p < 1) raf = requestAnimationFrame(tick); else finish();
    };
    raf = requestAnimationFrame(tick);
  });
  activeCleanup = () => { if (raf) cancelAnimationFrame(raf); };
}

// 3. PLINKO («Плинко»)
function mountPlinko(mount, ctx) {
  const BUCKETS = {
    low:    [5.6, 2.1, 1.4, 1.1, 0.7, 0.5, 0.7, 1.1, 1.4, 2.1, 5.6],
    medium: [13,  3.2, 1.7, 1.1, 0.5, 0.3, 0.5, 1.1, 1.7, 3.2, 13 ],
    high:   [29,  6.5, 2.2, 0.6, 0.2, 0.2, 0.2, 0.6, 2.2, 6.5, 29 ],
  };
  let bet = 25, risk = 'medium', rows = 10, balls = [], pegGlows = [], bucketFlash = Array(11).fill(0), raf = null;

  mount.innerHTML = `
    <div class="game-canvas-card">${FROST_RIM_SVG}<canvas class="game-canvas" id="plinko-canvas"></canvas></div>
    <div class="control-dock">
      <div class="bet-row">
        <span style="color:var(--gold);display:inline-flex">${ICONS.star(14)}</span>
        <input class="js-bet-input tnum" type="number" value="${bet}" min="5" max="5000" />
        <button class="bet-quick" data-bq="half">½</button>
        <button class="bet-quick" data-bq="double">2×</button>
        <button class="bet-quick" data-bq="max">Макс</button>
      </div>
      <div class="risk-row">
        <button class="risk-btn ${risk === 'low' ? 'active' : ''}" data-prisk="low">Низкий</button>
        <button class="risk-btn ${risk === 'medium' ? 'active' : ''}" data-prisk="medium">Средний</button>
        <button class="risk-btn ${risk === 'high' ? 'active' : ''}" data-prisk="high">Высокий</button>
      </div>
      <button class="cta cta-gold cta-full tnum" id="plinko-drop"><span>Бросить шарик · ${formatStars(bet)}</span>${ICONS.star(13)}</button>
    </div>
  `;

  const canvas = mount.querySelector('#plinko-canvas');
  const { c, w, h } = setupHiDPICanvas(canvas, 255);
  const dropBtn = mount.querySelector('#plinko-drop');
  const topY = 20, botY = h - 38, rowGap = (botY - topY) / rows, colGap = Math.min(28, (w - 36) / (rows + 2));
  const pegPos = (r, i) => ({ x: w / 2 + (i - (r + 2) / 2) * colGap, y: topY + r * rowGap });
  const bucketColor = (m) => m >= 10 ? '#E11D48' : m >= 3 ? '#EC4899' : m >= 1.4 ? '#F97316' : m >= 1 ? '#FACC15' : '#16A34A';

  bindBetControls(mount, () => bet, (v) => { bet = v; dropBtn.innerHTML = `<span>Бросить шарик · ${formatStars(bet)}</span>${ICONS.star(13)}`; });
  mount.querySelectorAll('[data-prisk]').forEach(btn => {
    btn.addEventListener('click', () => {
      sound.click(); risk = btn.dataset.prisk;
      mount.querySelectorAll('[data-prisk]').forEach(b => b.classList.toggle('active', b.dataset.prisk === risk));
    });
  });

  dropBtn.addEventListener('click', async () => {
    if (!store.spendBalance(bet)) { ctx.toast('Не хватает звёзд!'); sound.lose(); return; }
    sound.click();
    const nonce = store.nextNonce();
    let rightCount = 0;
    const points = [{ x: w / 2 + (Math.random() - 0.5) * 6, y: 6 }];
    let curCol = 1;
    for (let r = 0; r < rows; r++) {
      const res = await pfFloat(store.data.pf.serverSeed, store.data.pf.clientSeed, nonce, r);
      const dir = res.float >= 0.5 ? 1 : 0;
      rightCount += dir; curCol += dir;
      const p = pegPos(r, curCol);
      points.push({ x: p.x, y: p.y - 5 });
    }
    points.push({ x: w / 2 + (rightCount - rows / 2) * colGap, y: botY + 10 });
    balls.push({ points, seg: 0, t: 0, stake: bet, bucket: rightCount, riskSnap: risk, nonce });
  });

  const loop = () => {
    c.clearRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < r + 3; i++) {
        const p = pegPos(r, i);
        c.fillStyle = '#E2E8F0';
        c.beginPath(); c.arc(p.x, p.y, 3, 0, Math.PI * 2); c.fill();
      }
    }
    for (let i = pegGlows.length - 1; i >= 0; i--) {
      const g = pegGlows[i]; g.life -= 0.06;
      if (g.life <= 0) { pegGlows.splice(i, 1); continue; }
      c.strokeStyle = `rgba(250,204,21,${g.life})`; c.lineWidth = 2;
      c.beginPath(); c.arc(g.x, g.y, 4 + (1 - g.life) * 11, 0, Math.PI * 2); c.stroke();
    }
    const mults = BUCKETS[risk], bw = colGap - 3;
    for (let i = 0; i <= rows; i++) {
      const bx = w / 2 + (i - rows / 2) * colGap - bw / 2;
      const bounce = bucketFlash[i] * 4;
      bucketFlash[i] = Math.max(0, bucketFlash[i] - 0.08);
      c.fillStyle = bucketColor(mults[i]);
      c.beginPath(); c.roundRect(bx, botY + bounce, bw, 24, 6); c.fill();
      c.fillStyle = mults[i] >= 1 && mults[i] < 10 ? '#0B111E' : '#FFFFFF';
      c.font = '700 9.5px "Onest", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(`${mults[i]}×`, bx + bw / 2, botY + 12 + bounce);
    }
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i]; b.t += 0.14;
      if (b.t >= 1) {
        b.t = 0; b.seg += 1;
        if (b.seg < b.points.length - 1) {
          pegGlows.push({ x: b.points[b.seg].x, y: b.points[b.seg].y + 5, life: 1 });
          sound.plinkoPeg(b.seg);
        } else {
          const m = BUCKETS[b.riskSnap][b.bucket];
          const win = Math.round(b.stake * m);
          bucketFlash[b.bucket] = 1; sound.plinkoHit(m);
          if (win > 0) store.addBalance(win);
          store.logRound({ game: 'Плинко', nonce: b.nonce, stake: b.stake, payout: win, summary: `×${m}`, hex: 'plinko_' + b.nonce });
          balls.splice(i, 1); continue;
        }
      }
      const p0 = b.points[b.seg], p1 = b.points[b.seg + 1];
      c.fillStyle = '#FACC15';
      c.beginPath(); c.arc(p0.x + (p1.x - p0.x) * b.t, p0.y + (p1.y - p0.y) * b.t - Math.sin(b.t * Math.PI) * 6, 5.2, 0, Math.PI * 2); c.fill();
    }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  activeCleanup = () => { if (raf) cancelAnimationFrame(raf); };
}

// 4. STAR ROCKET («Ракета» / Crash)
function mountRocket(mount, ctx) {
  let bet = 50, flying = false, crashed = false, cashedOut = false, curMult = 1.0, crashAt = 2.0, startTime = 0;
  let history = [1.42, 3.85, 1.09, 7.24, 2.15], curNonce = 0, curHex = '', raf = null;

  mount.innerHTML = `
    <div class="game-canvas-card">
      ${FROST_RIM_SVG}
      <div id="rocket-hist" style="position:absolute;top:10px;left:10px;right:10px;z-index:3;display:flex;gap:5px;overflow:hidden"></div>
      <canvas class="game-canvas" id="rocket-canvas"></canvas>
    </div>
    <div class="control-dock">
      <div class="bet-row">
        <span style="color:var(--gold);display:inline-flex">${ICONS.star(14)}</span>
        <input class="js-bet-input tnum" type="number" value="${bet}" min="5" max="5000" />
        <button class="bet-quick" data-bq="half">½</button>
        <button class="bet-quick" data-bq="double">2×</button>
        <button class="bet-quick" data-bq="max">Макс</button>
      </div>
      <button class="cta cta-gold cta-full tnum" id="rocket-btn"><span>Запустить · ${formatStars(bet)}</span>${ICONS.star(13)}</button>
    </div>
  `;

  const canvas = mount.querySelector('#rocket-canvas');
  const { c, w, h } = setupHiDPICanvas(canvas, 245);
  const btn = mount.querySelector('#rocket-btn');
  const histEl = mount.querySelector('#rocket-hist');

  const renderHist = () => {
    histEl.innerHTML = history.slice(0, 6).map(v => {
      const col = v >= 3 ? '#FDE047' : v >= 1.8 ? '#86EFAC' : '#FDA4AF';
      return `<span class="tnum" style="padding:3px 8px;border-radius:7px;background:rgba(7,12,23,0.82);border:1px solid rgba(186,210,245,0.16);color:${col};font-size:11.5px;font-weight:700">${v.toFixed(2)}×</span>`;
    }).join('');
  };
  renderHist();

  bindBetControls(mount, () => bet, (v) => { bet = v; if (!flying) btn.innerHTML = `<span>Запустить · ${formatStars(bet)}</span>${ICONS.star(13)}`; });

  btn.addEventListener('click', async () => {
    if (flying && !cashedOut) {
      cashedOut = true;
      const win = Math.round(bet * curMult);
      store.addBalance(win);
      sound.dropReveal(curMult >= 3 ? 3 : 1);
      ctx.fx.burst(window.innerWidth / 2, window.innerHeight * 0.36, '#22C55E', 1.6);
      ctx.toast(`Забрал на ×${curMult.toFixed(2)} · +${formatStars(win)} ★`);
      store.logRound({ game: 'Ракета', nonce: curNonce, stake: bet, payout: win, summary: `Забрал ×${curMult.toFixed(2)}`, hex: curHex });
      btn.disabled = true; btn.textContent = `Забрано +${formatStars(win)}`;
      return;
    }
    if (flying) return;
    if (!store.spendBalance(bet)) { ctx.toast('Не хватает звёзд!'); sound.lose(); return; }
    sound.boxOpen();
    curNonce = store.nextNonce();
    const res = await pfCrashPoint(store.data.pf.serverSeed, store.data.pf.clientSeed, curNonce, 0.04);
    crashAt = res.crashPoint; curHex = res.hex; curMult = 1.0; flying = true; crashed = false; cashedOut = false; startTime = performance.now();
    btn.disabled = false; btn.className = 'cta cta-emerald cta-full tnum';
  });

  const loop = (now) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = 'rgba(186,210,245,0.08)'; c.lineWidth = 1;
    for (let y = 50; y < h; y += 44) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }

    if (flying) {
      curMult = Math.pow(Math.E, 0.19 * ((now - startTime) / 1000));
      if (curMult >= crashAt) {
        curMult = crashAt; flying = false; crashed = true; history.unshift(crashAt); renderHist();
        sound.rocketBoom();
        if (!cashedOut) {
          store.logRound({ game: 'Ракета', nonce: curNonce, stake: bet, payout: 0, summary: `Краш ×${crashAt.toFixed(2)}`, hex: curHex });
          ctx.toast(`Краш на ×${crashAt.toFixed(2)}`);
        }
        btn.disabled = false; btn.className = 'cta cta-gold cta-full tnum';
        btn.innerHTML = `<span>Запустить · ${formatStars(bet)}</span>${ICONS.star(13)}`;
      } else if (!cashedOut) {
        btn.textContent = `Забрать · ${formatStars(Math.round(bet * curMult))} (×${curMult.toFixed(2)})`;
      }
    }

    const prog = Math.min(1, (curMult - 1) / 3.5);
    const rx = 32 + prog * (w - 84);
    const ry = h - 34 - Math.pow(prog, 0.85) * (h - 96);

    const grad = c.createLinearGradient(32, h - 34, rx, ry);
    grad.addColorStop(0, 'rgba(56,189,248,0.2)');
    grad.addColorStop(1, crashed ? '#E11D48' : '#FACC15');
    c.strokeStyle = grad; c.lineWidth = 4.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(32, h - 34); c.quadraticCurveTo(rx * 0.62, h - 38, rx, ry); c.stroke();

    // Crisp vector rocket on canvas (zero OS emoji!)
    c.save(); c.translate(rx, ry); c.rotate(-0.62);
    if (!crashed) {
      c.fillStyle = '#FB923C';
      c.beginPath(); c.moveTo(-10, -5); c.lineTo(-24 - Math.random() * 6, 0); c.lineTo(-10, 5); c.closePath(); c.fill();
      c.fillStyle = '#FACC15';
      c.beginPath(); c.ellipse(2, 0, 14, 8, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#E11D48';
      c.beginPath(); c.moveTo(10, -6); c.lineTo(19, 0); c.lineTo(10, 6); c.closePath(); c.fill();
      c.fillStyle = '#38BDF8';
      c.beginPath(); c.arc(4, 0, 3.5, 0, Math.PI * 2); c.fill();
    } else {
      c.fillStyle = '#E11D48';
      c.beginPath(); c.arc(0, 0, 16, 0, Math.PI * 2); c.fill();
    }
    c.restore();

    c.fillStyle = crashed ? '#FDA4AF' : (cashedOut ? '#86EFAC' : '#FFFFFF');
    c.font = '700 38px "Unbounded", sans-serif';
    c.textAlign = 'center';
    c.fillText(`${curMult.toFixed(2)}×`, w / 2, h / 2);

    c.fillStyle = '#9FB3D1';
    c.font = '600 12px "Onest", sans-serif';
    c.fillText(crashed ? 'Краш · сделай новую ставку' : (flying ? (cashedOut ? 'Успел забрать выигрыш' : 'Набирает высоту') : 'Готова к старту'), w / 2, h / 2 + 26);

    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  activeCleanup = () => { if (raf) cancelAnimationFrame(raf); };
}
