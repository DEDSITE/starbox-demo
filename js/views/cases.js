// ============================================================================
// CASES MODULE (Design v3 Zero-Slop)
// 2D Gift Showcases + Animated Mini-Games Preview + 3D Multi-Roulette (x1–x5 + Skip)
// ============================================================================

import { CASES, CASE_MAP, GIFT_MAP, MINI_GAMES, RARITIES, formatStars, formatTon, getCaseDropStats } from '../data.js?v=3';
import { ICONS, FROST_RIM_SVG } from '../icons.js';
import { store } from '../state.js';
import { pfPickWeighted } from '../pf.js';
import { sound } from '../audio.js';

let activeSpinCancel = null;
let selectedCount = 1;
let isSpinning = false;

export function renderCasesView(root, ctx) {
  if (store.data.activeCaseId) {
    renderCaseDetail(root, ctx, CASE_MAP[store.data.activeCaseId]);
  } else {
    renderCasesCatalog(root, ctx);
  }
}

function renderCasesCatalog(root, ctx) {
  const isWinter = store.data.theme === 'winter';
  const filter = store.data.caseFilter;
  const heroCase = isWinter ? CASE_MAP['santa_pepe_100'] : CASE_MAP['pepe_100'];
  const heroGift = GIFT_MAP[heroCase.heroGift];

  let list = [...CASES];
  if (isWinter && filter === 'all') {
    list.sort((a, b) => Number(b.winter) - Number(a.winter));
  }
  if (filter === 'hit100') list = list.filter(c => c.price === 100);
  if (filter === 'winter') list = list.filter(c => c.winter);
  if (filter === 'premium') list = list.filter(c => c.price >= 500);

  root.innerHTML = `
    <section class="hero-banner">
      ${FROST_RIM_SVG}
      <div class="hero-copy">
        <h1 class="hero-title">${isWinter ? 'Новогодний Дроп 2027' : 'Пепе Дроп за 100'}</h1>
        <p class="hero-sub">${isWinter ? 'Праздничные 2D-подарки Telegram, Santa Pepe и мгновенный апгрейд' : 'Открывай до 5 кейсов сразу с 3D-прокруткой и честным Provably Fair'}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="cta cta-gold cta-sm tnum" id="hero-open-btn">
            <span>Открыть · ${heroCase.price}</span>${ICONS.star(13)}
          </button>
          <button class="cta cta-ghost cta-sm" id="hero-pf-btn">
            ${ICONS.shield}<span>Честность</span>
          </button>
        </div>
      </div>
      <div class="hero-art">
        <img src="${heroGift.img}" alt="${heroGift.name}" />
      </div>
    </section>

    <!-- Animated Illustrated Mini-Games Showcase (RubUP-inspired magnetic cover cards!) -->
    <div class="section-head-row">
      <h2 class="section-heading">Быстрые игры</h2>
      <button class="section-link" id="home-all-games">Все игры →</button>
    </div>

    <div class="games-cover-grid">
      ${MINI_GAMES.map(g => `
        <article class="anim-game-card" data-g="${g.id}" data-launch-game="${g.id}" style="--g-accent:${g.accent}">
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

    <!-- Cases Section -->
    <div class="section-head-row" style="margin-top:6px">
      <h2 class="section-heading">Кейсы с подарками</h2>
      <span style="font-size:12px;color:var(--ink-2);font-weight:600">${CASES.length} боксов</span>
    </div>

    <div class="filter-row">
      <button class="chip ${filter === 'all' ? 'active' : ''}" data-filter="all">Все (${CASES.length})</button>
      <button class="chip ${filter === 'hit100' ? 'active' : ''}" data-filter="hit100">${ICONS.flame}<span>Хит 100</span></button>
      <button class="chip ${filter === 'winter' ? 'active' : ''}" data-filter="winter">${ICONS.snow}<span>Новогодние</span></button>
      <button class="chip ${filter === 'premium' ? 'active' : ''}" data-filter="premium">${ICONS.crown}<span>Премиум</span></button>
    </div>

    <div class="cases-grid">
      ${list.map(c => {
        const hero = GIFT_MAP[c.heroGift];
        const sides = c.floatGifts.slice(0, 3).map(id => GIFT_MAP[id]);
        return `
          <article class="pro-case" data-tilt data-open-case="${c.id}">
            ${FROST_RIM_SVG}
            <div class="pro-case-canvas">
              <div class="pro-case-spot" style="background:${c.spotlight}"></div>
              <span class="pro-case-badge">
                ${c.winter ? ICONS.snow : ICONS.star(12)}
                <span>${c.tag}</span>
              </span>
              ${sides.map((g, idx) => `<img class="pro-case-side s${idx}" src="${g.img}" alt="" loading="lazy" />`).join('')}
              <img class="pro-case-hero" src="${hero.img}" alt="${c.name}" />
            </div>
            <div class="pro-case-foot">
              <div class="pro-case-name">${c.name}</div>
              <div class="price-pill tnum">${ICONS.star(12)}<span>${formatStars(c.price)}</span></div>
            </div>
          </article>
        `;
      }).join('')}
    </div>
  `;

  root.querySelector('#hero-open-btn').addEventListener('click', () => {
    sound.click();
    store.data.activeCaseId = heroCase.id;
    store.emit('nav');
  });

  root.querySelector('#hero-pf-btn').addEventListener('click', () => {
    sound.click();
    ctx.openPFModal();
  });

  root.querySelector('#home-all-games').addEventListener('click', () => {
    sound.click();
    store.data.activeGame = null;
    store.data.activeTab = 'games';
    store.emit('nav');
  });

  root.querySelectorAll('[data-launch-game]').forEach(card => {
    card.addEventListener('click', () => {
      sound.click();
      store.data.activeGame = card.dataset.launchGame;
      store.data.activeTab = 'games';
      store.emit('nav');
    });
  });

  root.querySelectorAll('[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      sound.click();
      store.data.caseFilter = btn.dataset.filter;
      renderCasesCatalog(root, ctx);
    });
  });

  root.querySelectorAll('[data-open-case]').forEach(card => {
    card.addEventListener('click', () => {
      sound.click();
      store.data.activeCaseId = card.dataset.openCase;
      store.emit('nav');
    });
  });
}

function renderCaseDetail(root, ctx, caseObj) {
  const dropStats = getCaseDropStats(caseObj).sort((a, b) => b.gift.price - a.gift.price);
  const totalCost = caseObj.price * selectedCount;
  const compact = selectedCount >= 2;

  root.innerHTML = `
    <div class="screen-head">
      <button class="ui-back" id="btn-back-cases">${ICONS.back}<span>Назад</span></button>
      <h2 class="screen-title">${caseObj.name}</h2>
      <button class="icon-btn" id="btn-case-pf" aria-label="Provably Fair" title="Проверить честность">${ICONS.shield}</button>
    </div>

    <div class="roulette-stack ${compact ? 'compact' : ''}" id="roulette-stack">
      ${Array.from({ length: selectedCount }, (_, lane) => `
        <div class="roulette-viewport" id="reel-vp-${lane}">
          <div class="roulette-needle"></div>
          <div class="roulette-strip" id="reel-strip-${lane}"></div>
        </div>
      `).join('')}
    </div>

    <div class="case-controls-bar">
      <div class="seg-rail" role="group" aria-label="Количество кейсов">
        ${[1, 2, 3, 4, 5].map(n => `
          <button class="seg-opt ${selectedCount === n ? 'active' : ''}" data-mult="${n}" ${isSpinning ? 'disabled' : ''}>×${n}</button>
        `).join('')}
      </div>

      <button class="hw-switch" id="btn-fast-toggle" aria-pressed="${String(store.data.fastSpin)}">
        <span class="sw-ico">${ICONS.bolt}</span>
        <span>Быстро</span>
        <span class="sw-track"><span class="sw-thumb"></span></span>
      </button>
    </div>

    <div class="case-cta-row">
      <button class="cta cta-gold cta-full tnum" id="btn-spin-case">
        <span>Открыть ${selectedCount > 1 ? `×${selectedCount} · ` : '· '}${formatStars(totalCost)}</span>${ICONS.star(14)}
      </button>
      <button class="cta cta-ghost" id="btn-demo-spin">Демо</button>
    </div>

    <div class="section-head-row">
      <h3 class="section-heading" style="font-size:13.5px">Состав кейса</h3>
      <span style="font-size:12px;color:var(--ink-2);font-weight:600">Реальные 2D-подарки</span>
    </div>

    <div class="gifts-grid">
      ${dropStats.map(d => {
        const r = RARITIES[d.gift.rarity];
        return `
          <article class="pro-gift tier-${d.gift.rarity}" data-tilt style="--r-border:${r.border};--r-accent:${r.color};--r-accent-2:${r.accent2};--r-spot:${r.spot};--r-pill-bg:${r.pillBg};--r-pill-ink:${r.pillInk}">
            <span class="rarity-tag">${r.label}</span>
            <div class="gift-stage">
              <img src="${d.gift.img}" alt="${d.gift.name}" />
            </div>
            <div class="gift-name">${d.gift.name}</div>
            <div class="gift-price tnum">${ICONS.star(11)}<span>${formatStars(d.gift.price)}</span></div>
          </article>
        `;
      }).join('')}
    </div>
  `;

  for (let lane = 0; lane < selectedCount; lane++) {
    const strip = root.querySelector(`#reel-strip-${lane}`);
    renderStripDOM(strip, buildStripItems(caseObj, null, 18));
    strip.style.transform = `translate3d(-120px, 0, 0)`;
  }

  root.querySelector('#btn-back-cases').addEventListener('click', () => {
    if (isSpinning && activeSpinCancel) activeSpinCancel();
    isSpinning = false;
    sound.click();
    store.data.activeCaseId = null;
    store.emit('nav');
  });

  root.querySelector('#btn-case-pf').addEventListener('click', () => {
    sound.click();
    ctx.openPFModal();
  });

  root.querySelectorAll('[data-mult]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (isSpinning) return;
      sound.click();
      selectedCount = Number(btn.dataset.mult);
      renderCaseDetail(root, ctx, caseObj);
    });
  });

  root.querySelector('#btn-fast-toggle').addEventListener('click', (e) => {
    sound.click();
    store.data.fastSpin = !store.data.fastSpin;
    store.emit('settings');
    e.currentTarget.setAttribute('aria-pressed', String(store.data.fastSpin));
  });

  const spinBtn = root.querySelector('#btn-spin-case');
  const demoBtn = root.querySelector('#btn-demo-spin');

  const triggerSpin = async (isDemo) => {
    if (isSpinning) {
      if (activeSpinCancel) activeSpinCancel();
      return;
    }
    const cost = caseObj.price * selectedCount;
    if (!isDemo && !store.spendBalance(cost)) {
      ctx.toast('Не хватает звёзд! Нажми «+» в шапке для демо-пополнения');
      sound.lose();
      return;
    }

    isSpinning = true;
    let skipQueued = false;
    activeSpinCancel = () => { skipQueued = true; };
    sound.boxOpen();
    demoBtn.disabled = true;
    spinBtn.className = 'cta cta-sky cta-full';
    spinBtn.innerHTML = `${ICONS.bolt}<span>Скип анимации</span>`;
    root.querySelectorAll('[data-mult]').forEach(b => b.disabled = true);

    const nonce = store.nextNonce();
    const winners = [];
    for (let lane = 0; lane < selectedCount; lane++) {
      const res = await pfPickWeighted(
        store.data.pf.serverSeed,
        store.data.pf.clientSeed,
        nonce,
        caseObj.drops,
        lane
      );
      winners.push({ lane, gift: GIFT_MAP[res.drop.giftId], pf: res });
    }

    const winIdx = 38;
    const totalCards = 46;
    const cardW = compact ? 78 : 100;
    const gap = 8;
    const step = cardW + gap;
    const baseDur = store.data.fastSpin ? 620 : 4000;

    const laneStates = winners.map((w, lane) => {
      const vp = root.querySelector(`#reel-vp-${lane}`);
      const strip = root.querySelector(`#reel-strip-${lane}`);
      renderStripDOM(strip, buildStripItems(caseObj, w.gift, totalCards, winIdx));

      const vpW = vp.clientWidth;
      const jitter = (Math.random() - 0.5) * (cardW * 0.52);
      const targetX = -(winIdx * step + cardW / 2 - vpW / 2 + jitter);
      return {
        lane,
        strip,
        cards: Array.from(strip.children),
        vpW,
        targetX,
        dur: baseDur + lane * (store.data.fastSpin ? 65 : 170),
        lastIdx: -1,
        winner: w,
      };
    });

    let skipped = false;
    let rafId = null;
    const startTime = performance.now();

    const finishAll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      activeSpinCancel = null;

      for (const ls of laneStates) {
        ls.strip.style.transform = `translate3d(${ls.targetX.toFixed(1)}px, 0, 0)`;
        ls.cards.forEach((c, i) => {
          c.style.transform = i === winIdx ? 'scale(1.06) translateZ(18px)' : '';
        });
        ls.cards[winIdx]?.classList.add('winner-glow');
      }

      isSpinning = false;
      demoBtn.disabled = false;
      spinBtn.className = 'cta cta-gold cta-full tnum';
      spinBtn.innerHTML = `<span>Открыть ${selectedCount > 1 ? `×${selectedCount} · ` : '· '}${formatStars(totalCost)}</span>${ICONS.star(14)}`;
      root.querySelectorAll('[data-mult]').forEach(b => b.disabled = false);

      const awarded = [];
      let bestTier = 0;
      let bestGift = winners[0].gift;
      for (const w of winners) {
        const tier = RARITIES[w.gift.rarity].revealTier;
        if (tier > bestTier || w.gift.price > bestGift.price) {
          bestTier = tier;
          bestGift = w.gift;
        }
        if (!isDemo) {
          awarded.push({ invItem: store.addGift(w.gift.id, caseObj.name), gift: w.gift });
        } else {
          awarded.push({ invItem: null, gift: w.gift });
        }
      }

      if (!isDemo) {
        store.data.stats.opened += selectedCount;
        store.logRound({
          game: `Кейс · ${caseObj.name} (×${selectedCount})`,
          nonce,
          stake: cost,
          payout: winners.reduce((s, w) => s + w.gift.price, 0),
          summary: winners.map(w => w.gift.name).join(', '),
          hex: winners[0].pf.hex,
        });
      }

      sound.dropReveal(bestTier);
      const bestRarity = RARITIES[bestGift.rarity];
      if (bestTier >= 3) {
        ctx.fx.epicShow(bestRarity.color);
        document.getElementById('app-shell').classList.add('shake-screen');
        setTimeout(() => document.getElementById('app-shell').classList.remove('shake-screen'), 440);
      } else if (bestTier >= 1) {
        ctx.fx.burst(window.innerWidth / 2, window.innerHeight * 0.42, bestRarity.color, 1.4);
      }

      showDropRevealModal(ctx, awarded, isDemo, caseObj, () => triggerSpin(isDemo));
    };

    activeSpinCancel = () => {
      if (skipped) return;
      skipped = true;
      sound.click();
      finishAll();
    };

    if (skipQueued) {
      activeSpinCancel();
      return;
    }

    const tick = (now) => {
      if (skipped) return;
      const elapsed = now - startTime;
      let allDone = true;

      for (const ls of laneStates) {
        const t = Math.min(1, elapsed / ls.dur);
        const ease = 1 - Math.pow(1 - t, 4.15);
        const curX = ls.targetX * ease;
        ls.strip.style.transform = `translate3d(${curX.toFixed(1)}px, 0, 0)`;

        const centerWorld = -curX + ls.vpW / 2;
        const curIdx = Math.floor(centerWorld / step);

        if (ls.lane === 0 && curIdx !== ls.lastIdx && t < 0.995) {
          ls.lastIdx = curIdx;
          sound.rouletteTick(1 - t);
        }

        const from = Math.max(0, curIdx - 4);
        const to = Math.min(ls.cards.length - 1, curIdx + 4);
        for (let i = from; i <= to; i++) {
          const cardCenter = i * step + cardW / 2;
          const distNorm = Math.max(-1, Math.min(1, (cardCenter - centerWorld) / (ls.vpW * 0.52)));
          ls.cards[i].style.transform = `rotateY(${(-distNorm * 16).toFixed(1)}deg) scale(${(1.03 - Math.abs(distNorm) * 0.09).toFixed(3)})`;
        }

        if (t < 1) allDone = false;
      }

      if (allDone) finishAll();
      else rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
  };

  spinBtn.addEventListener('click', () => triggerSpin(false));
  demoBtn.addEventListener('click', () => triggerSpin(true));
}

function buildStripItems(caseObj, winGift, count, winIdx = -1) {
  const pool = caseObj.drops.map(d => GIFT_MAP[d.giftId]);
  return Array.from({ length: count }, (_, i) => (i === winIdx && winGift) ? winGift : pool[Math.floor(Math.random() * pool.length)]);
}

function renderStripDOM(strip, items) {
  strip.innerHTML = items.map(g => {
    const r = RARITIES[g.rarity];
    return `
      <div class="reel-card" style="--r-border:${r.border};--r-accent:${r.color};background:${r.bg}">
        <img src="${g.img}" alt="${g.name}" />
        <span class="reel-card-name">${g.name}</span>
      </div>
    `;
  }).join('');
}

function showDropRevealModal(ctx, awarded, isDemo, caseObj, onSpinAgain) {
  const totalVal = awarded.reduce((s, a) => s + a.gift.price, 0);
  const top = [...awarded].sort((a, b) => b.gift.price - a.gift.price)[0];
  const r = RARITIES[top.gift.rarity];
  const isEpic = r.revealTier >= 2;

  const html = `
    <div style="text-align:center">
      <div style="margin-bottom:10px">
        <span class="rarity-tag" style="--r-pill-bg:${r.pillBg};--r-pill-ink:${r.pillInk}">${isDemo ? 'Демо · ' : ''}${r.label}</span>
      </div>

      ${awarded.length === 1 ? `
        <div class="reveal-card-3d" style="--r-accent:${r.color};--r-spot:${r.spot}">
          ${isEpic ? '<div class="reveal-god-rays"></div>' : ''}
          <img class="reveal-sticker-hero" src="${top.gift.img}" alt="${top.gift.name}" />
          <div style="position:relative;z-index:3;font-family:var(--font-display);font-size:18px;font-weight:700;margin-top:8px">${top.gift.name}</div>
          <div style="position:relative;z-index:3;font-size:12.5px;color:var(--ink-2)">${top.gift.sub}</div>
          <div class="tnum" style="position:relative;z-index:3;font-family:var(--font-display);font-size:16px;font-weight:700;color:var(--gold);margin-top:8px;display:inline-flex;align-items:center;gap:5px">
            ${ICONS.star(14)}<span>${formatStars(top.gift.price)}</span>
            <span style="font-family:var(--font-ui);font-size:12px;color:var(--ink-2);font-weight:600">(≈ ${formatTon(top.gift.price)} TON)</span>
          </div>
        </div>
      ` : `
        <div class="reveal-card-3d" style="--r-accent:${r.color};--r-spot:${r.spot};padding:14px 10px">
          ${isEpic ? '<div class="reveal-god-rays"></div>' : ''}
          <div style="position:relative;z-index:3;display:grid;grid-template-columns:repeat(${Math.min(3, awarded.length)}, 1fr);gap:8px;width:100%">
            ${awarded.map(a => {
              const ar = RARITIES[a.gift.rarity];
              return `
                <div style="background:var(--surface);border:1px solid ${ar.border};border-radius:12px;padding:8px 4px;display:flex;flex-direction:column;align-items:center">
                  <img src="${a.gift.img}" style="width:50px;height:50px;object-fit:contain" />
                  <div style="font-size:11.5px;font-weight:700;margin-top:3px">${a.gift.name}</div>
                  <div class="tnum" style="font-size:11.5px;font-weight:700;color:var(--gold)">${formatStars(a.gift.price)}</div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="tnum" style="position:relative;z-index:3;font-family:var(--font-display);font-size:15px;font-weight:700;color:var(--gold);margin-top:10px;display:inline-flex;align-items:center;gap:5px">
            <span>Итого: ${formatStars(totalVal)}</span>${ICONS.star(13)}
          </div>
        </div>
      `}

      <div style="display:grid;gap:8px">
        ${!isDemo ? `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <button class="cta cta-sky cta-sm" id="rev-upgrade">${ICONS.bolt}<span>В Апгрейд</span></button>
            <button class="cta cta-emerald cta-sm tnum" id="rev-sell">Продать · ${formatStars(totalVal)}</button>
          </div>
        ` : ''}
        <button class="cta cta-gold cta-full" id="rev-again">Крутить ещё · ${caseObj.name}</button>
        <button class="cta cta-ghost cta-sm cta-full" id="rev-close">${isDemo ? 'Закрыть' : 'Оставить в инвентаре'}</button>
      </div>
    </div>
  `;

  ctx.openModal(html, (modalEl) => {
    modalEl.querySelector('#rev-close')?.addEventListener('click', () => { sound.click(); ctx.closeModal(); });
    modalEl.querySelector('#rev-again')?.addEventListener('click', () => { ctx.closeModal(); onSpinAgain(); });
    modalEl.querySelector('#rev-sell')?.addEventListener('click', () => {
      let sold = 0;
      for (const a of awarded) if (a.invItem) sold += store.sellGift(a.invItem.uid);
      sound.click();
      ctx.toast(`Продано за +${formatStars(sold)} ★`);
      ctx.closeModal();
    });
    modalEl.querySelector('#rev-upgrade')?.addEventListener('click', () => {
      sound.click();
      store.data.upgradeSelection.inputUids = [top.invItem.uid];
      store.data.upgradeSelection.extraStars = 0;
      const nextTarget = Object.values(GIFT_MAP).find(g => g.price >= top.gift.price * 1.8) || GIFT_MAP['plush_pepe'];
      store.data.upgradeSelection.targetGiftId = nextTarget.id;
      store.data.activeTab = 'upgrade';
      store.data.activeCaseId = null;
      ctx.closeModal();
      store.emit('nav');
    });
  });
}
