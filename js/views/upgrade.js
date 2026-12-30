// ============================================================================
// UPGRADER MODULE (Design v3 Flagship 60 FPS Machined Kinetic Canvas Wheel!)
// ============================================================================

import { GIFTS, GIFT_MAP, RARITIES, formatStars } from '../data.js?v=3';
import { ICONS } from '../icons.js';
import { store } from '../state.js';
import { pfFloat } from '../pf.js';
import { sound } from '../audio.js';

const HOUSE_EDGE = 0.06;
let pickerTab = 'target';
let isUpgrading = false;
let cancelUpgradeSpin = null;
let wheelLoopRaf = null;
let currentPointerDeg = 0;
let wheelSparks = [];
let flashWin = 0;
let flashLose = 0;

export function cleanupUpgrade() {
  if (wheelLoopRaf) {
    cancelAnimationFrame(wheelLoopRaf);
    wheelLoopRaf = null;
  }
}

export function renderUpgradeView(root, ctx) {
  cleanupUpgrade();

  const sel = store.data.upgradeSelection;
  const validUids = new Set(store.data.inventory.map(i => i.uid));
  sel.inputUids = sel.inputUids.filter(id => validUids.has(id));

  const selectedItems = store.data.inventory.filter(i => sel.inputUids.includes(i.uid));
  const giftsValue = selectedItems.reduce((s, i) => s + (GIFT_MAP[i.giftId]?.price || 0), 0);
  const maxExtra = Math.min(2000, Math.floor(store.data.balance));
  if (sel.extraStars > maxExtra) sel.extraStars = maxExtra;

  const totalStake = giftsValue + sel.extraStars;
  const target = GIFT_MAP[sel.targetGiftId] || GIFT_MAP['scared_cat'];

  const rawChance = totalStake > 0 ? (totalStake / target.price) * (1 - HOUSE_EDGE) * 100 : 0;
  const validChance = rawChance >= 1 && rawChance <= 75;
  const clampedChance = Math.max(0, Math.min(75, rawChance));
  const mult = totalStake > 0 ? target.price / totalStake : 0;
  const firstInputGift = selectedItems[0] ? GIFT_MAP[selectedItems[0].giftId] : null;

  const arcPalette = (ch) => {
    if (!validChance) return { main: '#E11D48', hi: '#FDA4AF', glow: 'rgba(225,29,72,0.34)' };
    if (ch >= 45) return { main: '#22C55E', hi: '#86EFAC', glow: 'rgba(34,197,94,0.34)' };
    if (ch >= 20) return { main: '#FACC15', hi: '#FEF08A', glow: 'rgba(250,204,21,0.38)' };
    return { main: '#F43F5E', hi: '#FDA4AF', glow: 'rgba(244,63,94,0.40)' };
  };

  root.innerHTML = `
    <div class="screen-head">
      <h2 class="screen-title">Апгрейдер</h2>
      <button class="icon-btn" id="up-pf-btn" aria-label="Provably Fair">${ICONS.shield}</button>
    </div>

    <!-- Flagship 60 FPS Machined Kinetic Canvas Wheel -->
    <div class="wheel-chassis">
      <canvas class="wheel-canvas" id="up-wheel-canvas"></canvas>
      <div class="wheel-hub">
        <div class="wheel-mult tnum">${mult > 0 ? `×${mult.toFixed(2)}` : '—'}</div>
        <div class="wheel-pct tnum" style="color:${arcPalette(clampedChance).hi}">
          ${clampedChance.toFixed(1)}% шанс
        </div>
        <div class="wheel-dir" role="group" aria-label="Направление сектора">
          <button class="${sel.direction === 'under' ? 'active' : ''}" data-dir="under">Меньше</button>
          <button class="${sel.direction === 'over' ? 'active' : ''}" data-dir="over">Больше</button>
        </div>
      </div>
    </div>

    <div class="upgrade-pair">
      <div class="up-slot" id="slot-mine">
        <div class="up-slot-lbl">Ваша ставка</div>
        ${firstInputGift
          ? `<img src="${firstInputGift.img}" alt="" /><div class="up-slot-name">${selectedItems.length > 1 ? `${selectedItems.length} подарка` : firstInputGift.name}</div>`
          : `<div style="color:var(--gold);margin:10px 0">${ICONS.star(28)}</div><div class="up-slot-name">${sel.extraStars > 0 ? 'Баланс звёзд' : 'Выбери подарок'}</div>`
        }
        <div class="up-slot-val tnum">${ICONS.star(11)}<span>${formatStars(totalStake)}</span></div>
      </div>

      <div style="color:var(--ink-2)">${ICONS.arrowRight}</div>

      <div class="up-slot target" id="slot-target">
        <div class="up-slot-lbl" style="color:var(--gold)">Цель</div>
        <img src="${target.img}" alt="${target.name}" />
        <div class="up-slot-name">${target.name}</div>
        <div class="up-slot-val tnum">${ICONS.star(11)}<span>${formatStars(target.price)}</span></div>
      </div>
    </div>

    <div class="extra-stars-box">
      <div class="extra-stars-head">
        <span>Доплата со звёзд</span>
        <span class="tnum" style="color:var(--gold);display:inline-flex;align-items:center;gap:3px">+${formatStars(sel.extraStars)} ${ICONS.star(11)}</span>
      </div>
      <input type="range" id="up-extra-slider" min="0" max="${maxExtra}" step="10" value="${sel.extraStars}" />
    </div>

    <div class="mult-chips">
      ${[1.5, 2, 3, 5, 10].map(m => `<button class="mult-chip tnum" data-pick-mult="${m}">×${m}</button>`).join('')}
    </div>

    <button class="cta cta-gold cta-full tnum" id="btn-run-upgrade" ${(!validChance && !isUpgrading) ? 'disabled' : ''}>
      ${validChance
        ? `Улучшить · ${clampedChance.toFixed(1)}%`
        : (totalStake === 0 ? 'Выбери подарок или звёзды' : (rawChance > 75 ? 'Макс. шанс 75% — выбери цель дороже' : 'Мин. шанс 1% — увеличь ставку'))
      }
    </button>

    <div class="picker-tabs">
      <button class="cta cta-sm ${pickerTab === 'mine' ? 'cta-sky' : 'cta-ghost'}" data-ptab="mine">Мой инвентарь (${store.data.inventory.length})</button>
      <button class="cta cta-sm ${pickerTab === 'target' ? 'cta-sky' : 'cta-ghost'}" data-ptab="target">Выбрать цель (${GIFTS.length})</button>
    </div>

    <div class="gifts-grid">
      ${pickerTab === 'mine'
        ? (store.data.inventory.length
          ? store.data.inventory.map(item => {
              const g = GIFT_MAP[item.giftId];
              const isSel = sel.inputUids.includes(item.uid);
              return `
                <div class="pick-card ${isSel ? 'selected' : ''}" data-toggle-inv="${item.uid}">
                  <img src="${g.img}" alt="${g.name}" />
                  <div class="gift-name">${g.name}</div>
                  <div class="gift-price tnum">${ICONS.star(10)}<span>${formatStars(g.price)}</span></div>
                </div>
              `;
            }).join('')
          : `<div style="grid-column:1/-1;text-align:center;padding:20px;color:var(--ink-2)">Инвентарь пуст — открой кейс или сдвинь ползунок доплаты выше</div>`)
        : GIFTS.map(g => {
            const isSel = sel.targetGiftId === g.id;
            return `
              <div class="pick-card ${isSel ? 'selected' : ''}" data-pick-target="${g.id}">
                <img src="${g.img}" alt="${g.name}" />
                <div class="gift-name">${g.name}</div>
                <div class="gift-price tnum">${ICONS.star(10)}<span>${formatStars(g.price)}</span></div>
              </div>
            `;
          }).join('')
      }
    </div>
  `;

  // Mount 60 FPS Machined Canvas Renderer
  const canvas = root.querySelector('#up-wheel-canvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = 280;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  const c = canvas.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cx = size / 2, cy = size / 2;

  const drawWheelLoop = () => {
    flashWin = Math.max(0, flashWin - 0.025);
    flashLose = Math.max(0, flashLose - 0.03);
    c.clearRect(0, 0, size, size);

    const pal = arcPalette(clampedChance);

    // Recessed track well
    c.beginPath();
    c.arc(cx, cy, 108, 0, Math.PI * 2);
    c.strokeStyle = '#070C17';
    c.lineWidth = 24;
    c.stroke();

    for (const r of [96, 120]) {
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(186,210,245,0.14)';
      c.lineWidth = 1;
      c.stroke();
    }

    // 60 Precision calibrated ticks
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const major = i % 5 === 0;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * (major ? 123 : 126), cy + Math.sin(a) * (major ? 123 : 126));
      c.lineTo(cx + Math.cos(a) * 133, cy + Math.sin(a) * 133);
      c.strokeStyle = major ? 'rgba(226,232,240,0.45)' : 'rgba(148,163,184,0.18)';
      c.lineWidth = major ? 2 : 1;
      c.stroke();
    }

    // Energy probability arc
    if (clampedChance > 0) {
      const sweep = (clampedChance / 100) * Math.PI * 2;
      const startA = sel.direction === 'under' ? -Math.PI / 2 : -Math.PI / 2 - sweep;
      const endA = sel.direction === 'under' ? -Math.PI / 2 + sweep : -Math.PI / 2;

      c.beginPath();
      c.arc(cx, cy, 108, startA, endA);
      c.strokeStyle = pal.glow;
      c.lineWidth = 20;
      c.stroke();

      const grad = c.createLinearGradient(cx - 105, cy - 105, cx + 105, cy + 105);
      grad.addColorStop(0, pal.hi);
      grad.addColorStop(1, pal.main);
      c.beginPath();
      c.arc(cx, cy, 108, startA, endA);
      c.strokeStyle = grad;
      c.lineWidth = 12;
      c.lineCap = 'round';
      c.stroke();

      c.beginPath();
      c.arc(cx, cy, 111, startA + 0.03, Math.max(startA + 0.04, endA - 0.03));
      c.strokeStyle = 'rgba(255,255,255,0.48)';
      c.lineWidth = 1.8;
      c.lineCap = 'round';
      c.stroke();
    }

    if (flashWin > 0 || flashLose > 0) {
      c.beginPath();
      c.arc(cx, cy, 108, 0, Math.PI * 2);
      c.strokeStyle = flashWin > 0 ? `rgba(34,197,94,${flashWin * 0.55})` : `rgba(244,63,94,${flashLose * 0.45})`;
      c.lineWidth = 24 * (flashWin || flashLose);
      c.stroke();
    }

    // Sparks
    for (let i = wheelSparks.length - 1; i >= 0; i--) {
      const s = wheelSparks[i];
      s.x += s.vx; s.y += s.vy; s.life -= 0.045;
      if (s.life <= 0) { wheelSparks.splice(i, 1); continue; }
      c.fillStyle = s.col;
      c.globalAlpha = s.life;
      c.beginPath();
      c.arc(s.x, s.y, 2.2 * s.life, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 1;
    }

    // Sculpted metallic pointer needle
    const pRad = ((currentPointerDeg - 90) * Math.PI) / 180;
    c.save();
    c.translate(cx, cy);
    c.rotate(pRad);
    c.shadowColor = 'rgba(0,0,0,0.65)';
    c.shadowBlur = 7;
    c.beginPath();
    c.moveTo(92, 0);
    c.lineTo(122, -9);
    c.lineTo(131, 0);
    c.lineTo(122, 9);
    c.closePath();
    const pGrad = c.createLinearGradient(92, -9, 131, 9);
    pGrad.addColorStop(0, '#FFFFFF');
    pGrad.addColorStop(0.55, '#E2E8F0');
    pGrad.addColorStop(1, '#94A3B8');
    c.fillStyle = pGrad;
    c.fill();
    c.shadowBlur = 0;
    c.beginPath();
    c.arc(118, 0, 3.2, 0, Math.PI * 2);
    c.fillStyle = pal.main;
    c.fill();
    c.restore();

    wheelLoopRaf = requestAnimationFrame(drawWheelLoop);
  };
  wheelLoopRaf = requestAnimationFrame(drawWheelLoop);

  // Event Bindings
  root.querySelector('#up-pf-btn').addEventListener('click', () => { sound.click(); ctx.openPFModal(); });
  root.querySelector('#slot-mine').addEventListener('click', () => { sound.click(); pickerTab = 'mine'; renderUpgradeView(root, ctx); });
  root.querySelector('#slot-target').addEventListener('click', () => { sound.click(); pickerTab = 'target'; renderUpgradeView(root, ctx); });

  root.querySelectorAll('[data-dir]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (isUpgrading) return;
      sound.click();
      sel.direction = btn.dataset.dir;
      renderUpgradeView(root, ctx);
    });
  });

  root.querySelector('#up-extra-slider').addEventListener('input', (e) => {
    if (isUpgrading) return;
    sel.extraStars = Number(e.target.value);
    renderUpgradeView(root, ctx);
  });

  root.querySelectorAll('[data-pick-mult]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (isUpgrading) return;
      sound.click();
      const wantMult = Number(btn.dataset.pickMult);
      const base = totalStake > 0 ? totalStake : 100;
      if (totalStake === 0) sel.extraStars = Math.min(100, Math.floor(store.data.balance));
      const ideal = base * wantMult;
      const best = [...GIFTS].sort((a, b) => Math.abs(a.price - ideal) - Math.abs(b.price - ideal))[0];
      sel.targetGiftId = best.id;
      renderUpgradeView(root, ctx);
    });
  });

  root.querySelectorAll('[data-ptab]').forEach(btn => {
    btn.addEventListener('click', () => { sound.click(); pickerTab = btn.dataset.ptab; renderUpgradeView(root, ctx); });
  });

  root.querySelectorAll('[data-toggle-inv]').forEach(card => {
    card.addEventListener('click', () => {
      if (isUpgrading) return;
      sound.click();
      const uid = card.dataset.toggleInv;
      sel.inputUids = sel.inputUids.includes(uid) ? sel.inputUids.filter(id => id !== uid) : [...sel.inputUids, uid];
      renderUpgradeView(root, ctx);
    });
  });

  root.querySelectorAll('[data-pick-target]').forEach(card => {
    card.addEventListener('click', () => {
      if (isUpgrading) return;
      sound.click();
      sel.targetGiftId = card.dataset.pickTarget;
      renderUpgradeView(root, ctx);
    });
  });

  const runBtn = root.querySelector('#btn-run-upgrade');
  runBtn.addEventListener('click', async () => {
    if (isUpgrading) {
      if (cancelUpgradeSpin) cancelUpgradeSpin();
      return;
    }
    if (!validChance) return;
    if (sel.extraStars > 0 && !store.spendBalance(sel.extraStars)) {
      ctx.toast('Не хватает звёзд на балансе');
      return;
    }

    const usedUids = [...sel.inputUids];
    const chanceUsed = clampedChance;
    const dirUsed = sel.direction;
    store.removeGifts(usedUids);
    sel.extraStars = 0;

    isUpgrading = true;
    let skipQueued = false;
    cancelUpgradeSpin = () => { skipQueued = true; };
    runBtn.disabled = false;
    runBtn.className = 'cta cta-sky cta-full';
    runBtn.innerHTML = `${ICONS.bolt}<span>Скип анимации</span>`;
    sound.boxOpen();

    const nonce = store.nextNonce();
    const res = await pfFloat(store.data.pf.serverSeed, store.data.pf.clientSeed, nonce, 0);
    const roll = res.float * 100;
    const won = dirUsed === 'under' ? (roll < chanceUsed) : (roll >= 100 - chanceUsed);

    const startDeg = currentPointerDeg % 360;
    const targetDeg = (roll / 100) * 360;
    const delta = 360 * 5 + ((targetDeg - startDeg + 360) % 360);
    const dur = store.data.fastSpin ? 620 : 3400;
    const t0 = performance.now();
    let rafId = null;
    let lastTick = -1;

    const finish = () => {
      if (rafId) cancelAnimationFrame(rafId);
      cancelUpgradeSpin = null;
      currentPointerDeg = startDeg + delta;
      isUpgrading = false;

      store.logRound({
        game: `Апгрейд → ${target.name}`,
        nonce,
        stake: totalStake,
        payout: won ? target.price : 0,
        summary: `${won ? 'Победа' : 'Мимо'} (${roll.toFixed(2)}% при шансе ${chanceUsed.toFixed(1)}%)`,
        hex: res.hex,
      });

      if (won) {
        flashWin = 1;
        const wonItem = store.addGift(target.id, 'Апгрейдер');
        store.data.stats.upgradesWon += 1;
        const r = RARITIES[target.rarity];
        sound.dropReveal(Math.max(2, r.revealTier));
        ctx.fx.epicShow(r.color);
        document.getElementById('app-shell').classList.add('shake-screen');
        setTimeout(() => document.getElementById('app-shell').classList.remove('shake-screen'), 420);

        ctx.openModal(`
          <div style="text-align:center">
            <div style="margin-bottom:8px">
              <span class="rarity-tag" style="--r-pill-bg:rgba(34,197,94,0.2);--r-pill-ink:#86EFAC">Апгрейд успешен · ${roll.toFixed(2)}%</span>
            </div>
            <div class="reveal-card-3d" style="--r-accent:${r.color};--r-spot:${r.spot}">
              <div class="reveal-god-rays"></div>
              <img class="reveal-sticker-hero" src="${target.img}" alt="${target.name}" />
              <div style="position:relative;z-index:3;font-family:var(--font-display);font-size:18px;font-weight:700;margin-top:8px">${target.name}</div>
              <div class="tnum" style="position:relative;z-index:3;font-family:var(--font-display);font-size:16px;font-weight:700;color:var(--gold);margin-top:6px;display:inline-flex;align-items:center;gap:4px">${ICONS.star(14)}<span>${formatStars(target.price)}</span></div>
            </div>
            <div style="display:grid;gap:8px">
              <button class="cta cta-gold cta-full" id="up-chain">${ICONS.bolt}<span>Апгрейднуть дальше</span></button>
              <button class="cta cta-emerald cta-sm cta-full tnum" id="up-sell-win">Продать за ${formatStars(target.price)}</button>
              <button class="cta cta-ghost cta-sm cta-full" id="up-ok">В инвентарь</button>
            </div>
          </div>
        `, (m) => {
          m.querySelector('#up-chain').addEventListener('click', () => {
            sound.click();
            sel.inputUids = [wonItem.uid];
            const higher = GIFTS.find(g => g.price > target.price * 1.4) || GIFT_MAP['plush_pepe'];
            sel.targetGiftId = higher.id;
            ctx.closeModal();
            renderUpgradeView(root, ctx);
          });
          m.querySelector('#up-sell-win').addEventListener('click', () => {
            store.sellGift(wonItem.uid);
            sound.click();
            ctx.toast(`Продано за +${formatStars(target.price)} ★`);
            ctx.closeModal();
            renderUpgradeView(root, ctx);
          });
          m.querySelector('#up-ok').addEventListener('click', () => {
            sound.click();
            ctx.closeModal();
            renderUpgradeView(root, ctx);
          });
        });
      } else {
        flashLose = 1;
        sound.lose();
        ctx.toast(`Мимо (${roll.toFixed(2)}%) — попробуй ещё раз`);
        setTimeout(() => renderUpgradeView(root, ctx), 700);
      }
    };

    cancelUpgradeSpin = () => { sound.click(); finish(); };
    if (skipQueued) { cancelUpgradeSpin(); return; }

    const stepAnim = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      let ease;
      if (p < 0.92) {
        const u = p / 0.92;
        ease = (1 - Math.pow(1 - u, 3.8)) * 1.008;
      } else {
        const u = (p - 0.92) / 0.08;
        ease = 1.008 - 0.008 * (1 - Math.pow(1 - u, 2));
      }
      currentPointerDeg = startDeg + delta * ease;

      if (p < 0.85 && Math.random() < 0.6) {
        const rad = ((currentPointerDeg - 90) * Math.PI) / 180;
        wheelSparks.push({
          x: cx + Math.cos(rad) * 108,
          y: cy + Math.sin(rad) * 108,
          vx: (Math.random() - 0.5) * 1.5,
          vy: (Math.random() - 0.5) * 1.5,
          life: 1,
          col: arcPalette(chanceUsed).hi,
        });
      }

      const sec = Math.floor(currentPointerDeg / 18);
      if (sec !== lastTick && p < 0.96) {
        lastTick = sec;
        sound.rouletteTick(1 - p);
      }

      if (p < 1) rafId = requestAnimationFrame(stepAnim);
      else finish();
    };
    rafId = requestAnimationFrame(stepAnim);
  });
}
