// ============================================================================
// CASE BATTLES MODULE (Design v3 Zero-Slop)
// 1v1 / 1v1v1 / 2v2 + Crazy Mode + Split-Screen 60 FPS Vertical Reels
// ============================================================================

import { CASES, CASE_MAP, GIFT_MAP, RARITIES, BOT_PLAYERS, formatStars } from '../data.js?v=3';
import { ICONS } from '../icons.js';
import { store } from '../state.js';
import { pfPickWeighted } from '../pf.js';
import { sound } from '../audio.js';

let activeBattle = null;
let builderCases = ['pepe_100', 'santa_pepe_100'];
let builderPlayers = 2;
let builderCrazy = false;
let cancelRoundAnim = null;

const PRESET_LOBBIES = [
  { id: 'lob_1', players: 2, crazy: false, cases: ['pepe_100', 'cat_party_250'], host: BOT_PLAYERS[0] },
  { id: 'lob_2', players: 2, crazy: true,  cases: ['santa_pepe_100', 'santa_pepe_100', 'snow_magic_50'], host: BOT_PLAYERS[3] },
  { id: 'lob_3', players: 3, crazy: false, cases: ['star_box', 'pepe_100', 'royal_cap_500'], host: BOT_PLAYERS[1] },
  { id: 'lob_4', players: 4, crazy: false, cases: ['pepe_100', 'pepe_100'], host: BOT_PLAYERS[5] },
];

export function renderBattlesView(root, ctx) {
  if (activeBattle) renderBattleArena(root, ctx);
  else renderBattleLobby(root, ctx);
}

function renderBattleLobby(root, ctx) {
  const buildCost = builderCases.reduce((s, id) => s + CASE_MAP[id].price, 0);

  root.innerHTML = `
    <div class="screen-head">
      <h2 class="screen-title">Баттлы кейсов</h2>
      <span class="online-pill"><span class="status-dot"></span>PvP Live</span>
    </div>

    <div class="pro-battle">
      <div class="pro-battle-head">
        <span style="font-weight:700;font-size:14px">Создать баттл</span>
        <span class="tnum" style="font-family:var(--font-display);font-size:13px;font-weight:600;color:var(--gold);display:inline-flex;align-items:center;gap:4px">
          ${formatStars(buildCost)} ${ICONS.star(12)}
        </span>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
        <div class="seg-rail">
          ${[2, 3, 4].map(n => `
            <button class="seg-opt ${builderPlayers === n ? 'active' : ''}" data-bplayers="${n}">${n === 2 ? '1v1' : n === 3 ? '1v1v1' : '2v2'}</button>
          `).join('')}
        </div>

        <button class="hw-switch" id="btn-crazy" aria-pressed="${String(builderCrazy)}">
          <span class="sw-ico">${ICONS.flame}</span>
          <span>Crazy</span>
          <span class="sw-track"><span class="sw-thumb"></span></span>
        </button>
      </div>

      <div class="battle-strip-cases">
        ${builderCases.map((id, i) => {
          const c = CASE_MAP[id];
          return `
            <button class="b-case-chip" data-rem-bcase="${i}" style="cursor:pointer" title="Убрать кейс">
              <img src="${GIFT_MAP[c.heroGift].img}" alt="" />
              <span>${c.name}</span>
              <span style="color:var(--crimson-hi)">×</span>
            </button>
          `;
        }).join('') || '<span style="font-size:12.5px;color:var(--ink-2);padding:4px">Добавь хотя бы 1 кейс ниже</span>'}
      </div>

      <div class="filter-row" style="margin-bottom:2px">
        ${CASES.slice(0, 6).map(c => `
          <button class="chip tnum" data-add-bcase="${c.id}">+ ${c.name} (${c.price})</button>
        `).join('')}
      </div>

      <button class="cta cta-gold cta-full tnum" id="btn-create-battle" ${builderCases.length === 0 ? 'disabled' : ''}>
        <span>Создать (${builderPlayers === 2 ? '1v1' : builderPlayers === 3 ? '1v1v1' : '2v2'}) · ${formatStars(buildCost)}</span>${ICONS.star(13)}
      </button>
    </div>

    <div class="section-head-row" style="margin-top:4px">
      <h3 class="section-heading" style="font-size:13.5px">Открытые комнаты</h3>
      <span style="font-size:12px;color:var(--ink-2);font-weight:600">Победитель забирает всё</span>
    </div>

    ${PRESET_LOBBIES.map(lob => {
      const cost = lob.cases.reduce((s, id) => s + CASE_MAP[id].price, 0);
      return `
        <article class="pro-battle">
          <div class="pro-battle-head">
            <div class="tag-row">
              <span class="meta-pill">${ICONS.swords}<span>${lob.players === 2 ? '1v1' : lob.players === 3 ? '1v1v1' : '2v2'}</span></span>
              <span class="meta-pill">${lob.cases.length} раунда</span>
              ${lob.crazy ? `<span class="meta-pill crazy">${ICONS.flame}<span>Crazy</span></span>` : ''}
            </div>
            <span class="tnum" style="font-family:var(--font-display);font-size:12.5px;font-weight:600;color:var(--gold)">
              ~${formatStars(cost * lob.players)}
            </span>
          </div>

          <div class="battle-strip-cases">
            ${lob.cases.map(id => {
              const c = CASE_MAP[id];
              return `<div class="b-case-chip"><img src="${GIFT_MAP[c.heroGift].img}" alt="" /><span>${c.name}</span></div>`;
            }).join('')}
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
            <div style="font-size:12.5px;font-weight:600;color:var(--ink-2);display:flex;align-items:center;gap:6px">
              <span class="status-dot"></span><span>@${lob.host.name} ждёт</span>
            </div>
            <button class="cta cta-sky cta-sm tnum" data-join-lob="${lob.id}">
              <span>Войти · ${formatStars(cost)}</span>${ICONS.star(12)}
            </button>
          </div>
        </article>
      `;
    }).join('')}
  `;

  root.querySelectorAll('[data-bplayers]').forEach(btn => {
    btn.addEventListener('click', () => { sound.click(); builderPlayers = Number(btn.dataset.bplayers); renderBattleLobby(root, ctx); });
  });
  root.querySelector('#btn-crazy').addEventListener('click', () => { sound.click(); builderCrazy = !builderCrazy; renderBattleLobby(root, ctx); });
  root.querySelectorAll('[data-add-bcase]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (builderCases.length >= 5) { ctx.toast('Максимум 5 кейсов в одном баттле'); return; }
      sound.click(); builderCases.push(btn.dataset.addBcase); renderBattleLobby(root, ctx);
    });
  });
  root.querySelectorAll('[data-rem-bcase]').forEach(btn => {
    btn.addEventListener('click', () => { sound.click(); builderCases.splice(Number(btn.dataset.remBcase), 1); renderBattleLobby(root, ctx); });
  });
  root.querySelector('#btn-create-battle').addEventListener('click', () => startBattle(root, ctx, [...builderCases], builderPlayers, builderCrazy));
  root.querySelectorAll('[data-join-lob]').forEach(btn => {
    btn.addEventListener('click', () => {
      const lob = PRESET_LOBBIES.find(l => l.id === btn.dataset.joinLob);
      if (lob) startBattle(root, ctx, [...lob.cases], lob.players, lob.crazy);
    });
  });
}

function startBattle(root, ctx, caseIds, playerCount, crazy) {
  const cost = caseIds.reduce((s, id) => s + CASE_MAP[id].price, 0);
  if (!store.spendBalance(cost)) {
    ctx.toast('Не хватает звёзд! Пополни баланс через «+»');
    sound.lose();
    return;
  }
  sound.boxOpen();
  const bots = [...BOT_PLAYERS].sort(() => Math.random() - 0.5).slice(0, playerCount - 1);
  activeBattle = {
    caseIds, crazy, cost, round: 0, finished: false,
    players: [
      { id: 0, name: 'Вы', isMe: true, score: 0, drops: [] },
      ...bots.map((b, i) => ({ id: i + 1, name: `@${b.name}`, isMe: false, score: 0, drops: [] })),
    ],
  };
  renderBattleArena(root, ctx);
  runNextBattleRound(root, ctx);
}

function renderBattleArena(root, ctx) {
  const b = activeBattle;
  const curCase = CASE_MAP[b.caseIds[Math.min(b.round, b.caseIds.length - 1)]];
  const totalPot = b.players.reduce((s, p) => s + p.score, 0);
  const sorted = [...b.players].sort((a, z) => b.crazy ? a.score - z.score : z.score - a.score);
  const leaderId = totalPot > 0 ? sorted[0].id : -1;

  root.innerHTML = `
    <div class="screen-head">
      <button class="ui-back" id="btn-exit-battle">${ICONS.back}<span>Лобби</span></button>
      <h2 class="screen-title tnum">Раунд ${Math.min(b.round + 1, b.caseIds.length)} / ${b.caseIds.length}</h2>
      ${b.crazy ? `<span class="meta-pill crazy">${ICONS.flame}<span>Crazy</span></span>` : `<span class="tnum" style="font-family:var(--font-display);font-size:13px;color:var(--gold)">${formatStars(totalPot)}</span>`}
    </div>

    <div style="text-align:center;font-size:13px;color:var(--ink-2);margin-bottom:10px">
      Кейс раунда: <strong style="color:var(--ink)">${curCase.name}</strong>
    </div>

    <div class="battle-arena-grid cols-${b.players.length}">
      ${b.players.map(p => `
        <div class="battle-lane ${p.id === leaderId ? 'leading' : ''}">
          <div class="lane-player">${p.name}</div>
          <div class="lane-score tnum">${formatStars(p.score)}</div>
          <div class="vreel-viewport">
            <div class="vreel-line"></div>
            <div class="vreel-strip" id="bvstrip-${p.id}"></div>
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;margin-top:6px;min-height:24px">
            ${p.drops.map(g => `<img src="${g.img}" title="${g.name}" style="width:24px;height:24px;object-fit:contain" />`).join('')}
          </div>
        </div>
      `).join('')}
    </div>

    <button class="cta cta-sky cta-full" id="btn-skip-battle">${ICONS.bolt}<span>Скип раунда</span></button>
  `;

  root.querySelector('#btn-exit-battle').addEventListener('click', () => {
    if (cancelRoundAnim) cancelRoundAnim(true);
    activeBattle = null;
    sound.click();
    renderBattleLobby(root, ctx);
  });
  root.querySelector('#btn-skip-battle').addEventListener('click', () => {
    if (cancelRoundAnim) cancelRoundAnim(false);
  });
}

async function runNextBattleRound(root, ctx) {
  const b = activeBattle;
  if (!b || b.round >= b.caseIds.length) return;
  const caseObj = CASE_MAP[b.caseIds[b.round]];
  const nonce = store.nextNonce();
  const winIdx = 26, totalItems = 32, itemH = 76, gap = 6, step = itemH + gap, vpH = 168;

  const roundWinners = [];
  for (let pIdx = 0; pIdx < b.players.length; pIdx++) {
    const res = await pfPickWeighted(store.data.pf.serverSeed, store.data.pf.clientSeed, nonce, caseObj.drops, pIdx);
    const winGift = GIFT_MAP[res.drop.giftId];
    const strip = root.querySelector(`#bvstrip-${pIdx}`);
    const pool = caseObj.drops.map(d => GIFT_MAP[d.giftId]);
    const items = Array.from({ length: totalItems }, (_, i) => i === winIdx ? winGift : pool[Math.floor(Math.random() * pool.length)]);
    strip.innerHTML = items.map(g => {
      const r = RARITIES[g.rarity];
      return `<div class="vreel-item" style="border-color:${r.border};background:${r.bg}"><img src="${g.img}" alt="" /><span class="tnum">${formatStars(g.price)}</span></div>`;
    }).join('');
    roundWinners.push({ pIdx, winGift, strip, targetY: -(winIdx * step + itemH / 2 - vpH / 2) });
  }

  const dur = store.data.fastSpin ? 580 : 2700;
  const start = performance.now();
  let rafId = null, aborted = false, lastIdx = -1;

  const finishRound = (isAbort) => {
    if (rafId) cancelAnimationFrame(rafId);
    cancelRoundAnim = null;
    if (isAbort || !activeBattle) { aborted = true; return; }
    for (const rw of roundWinners) {
      rw.strip.style.transform = `translate3d(0, ${rw.targetY.toFixed(1)}px, 0)`;
      b.players[rw.pIdx].score += rw.winGift.price;
      b.players[rw.pIdx].drops.push(rw.winGift);
    }
    sound.dropReveal(1);
    b.round += 1;
    if (b.round < b.caseIds.length) {
      renderBattleArena(root, ctx);
      setTimeout(() => { if (activeBattle) runNextBattleRound(root, ctx); }, 600);
    } else {
      b.finished = true;
      renderBattleArena(root, ctx);
      concludeBattle(root, ctx, b, nonce);
    }
  };

  cancelRoundAnim = (isAbort) => { sound.click(); finishRound(isAbort); };

  const loop = (now) => {
    if (aborted) return;
    const t = Math.min(1, (now - start) / dur);
    const ease = 1 - Math.pow(1 - t, 3.8);
    for (const rw of roundWinners) {
      const y = rw.targetY * ease;
      rw.strip.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      if (rw.pIdx === 0) {
        const idx = Math.floor((-y + vpH / 2) / step);
        if (idx !== lastIdx && t < 0.99) { lastIdx = idx; sound.rouletteTick(1 - t); }
      }
    }
    if (t < 1) rafId = requestAnimationFrame(loop);
    else finishRound(false);
  };
  rafId = requestAnimationFrame(loop);
}

function concludeBattle(root, ctx, b, nonce) {
  const sorted = [...b.players].sort((a, z) => b.crazy ? a.score - z.score : z.score - a.score);
  const winner = sorted[0];
  const allLoot = b.players.flatMap(p => p.drops);
  const totalLootVal = allLoot.reduce((s, g) => s + g.price, 0);

  store.logRound({
    game: `Баттл ${b.players.length}p${b.crazy ? ' Crazy' : ''}`,
    nonce, stake: b.cost, payout: winner.isMe ? totalLootVal : 0,
    summary: `Победил ${winner.name} (${formatStars(totalLootVal)})`, hex: 'battle_' + nonce,
  });

  if (winner.isMe) {
    store.data.stats.battlesWon += 1;
    for (const g of allLoot) store.addGift(g.id, `Баттл ${b.players.length}p`);
    sound.dropReveal(3);
    ctx.fx.epicShow('#22C55E');
  } else {
    sound.lose();
  }

  ctx.openModal(`
    <div style="text-align:center">
      <div style="margin-bottom:8px">
        <span class="rarity-tag" style="--r-pill-bg:${winner.isMe ? 'rgba(34,197,94,0.2)' : 'rgba(225,29,72,0.2)'};--r-pill-ink:${winner.isMe ? '#86EFAC' : '#FDA4AF'}">
          ${winner.isMe ? 'Победа в баттле' : 'Баттл завершён'}
        </span>
      </div>
      <div style="font-family:var(--font-display);font-size:17px;font-weight:700;margin-bottom:6px">
        ${winner.name} забирает банк
      </div>
      <div class="tnum" style="font-family:var(--font-display);font-size:20px;color:var(--gold);margin-bottom:12px;display:inline-flex;align-items:center;gap:5px">
        ${ICONS.star(16)}<span>${formatStars(totalLootVal)}</span>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:16px">
        ${allLoot.map(g => `<img src="${g.img}" title="${g.name}" style="width:46px;height:46px;object-fit:contain;background:var(--bg-well);border:1px solid var(--line);border-radius:11px;padding:4px" />`).join('')}
      </div>
      <button class="cta cta-gold cta-full" id="b-close-btn">${winner.isMe ? 'Забрать всё и в лобби' : 'Вернуться в лобби'}</button>
    </div>
  `, (m) => {
    m.querySelector('#b-close-btn').addEventListener('click', () => {
      sound.click(); activeBattle = null; ctx.closeModal(); renderBattleLobby(root, ctx);
    });
  });
}
