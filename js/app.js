// ============================================================================
// STARBOX v3 — Zero-Slop Interactive Telegram Mini App Entry Point
// ============================================================================

import { GIFT_MAP, RARITIES, formatStars } from './data.js?v=3';
import { ICONS } from './icons.js';
import { store } from './state.js';
import { sound } from './audio.js';
import { FXEngine, attach3DTilt } from './fx.js';
import { sha256Hex } from './pf.js';
import { renderCasesView } from './views/cases.js';
import { renderUpgradeView, cleanupUpgrade } from './views/upgrade.js';
import { renderBattlesView } from './views/battles.js';
import { renderGamesView, cleanupGames } from './views/games.js';
import { renderBagView } from './views/bag.js';

const tg = window.Telegram?.WebApp;
if (tg) {
  try {
    tg.ready();
    tg.expand();
    tg.setHeaderColor('#0B111E');
    tg.setBackgroundColor('#0B111E');
  } catch {}
}

const fx = new FXEngine(
  document.getElementById('bg-canvas'),
  document.getElementById('fg-canvas')
);
attach3DTilt('[data-tilt]');

const mainView = document.getElementById('main-view');
const modalRoot = document.getElementById('modal-root');
const toastRoot = document.getElementById('toast-root');
const liveTrack = document.getElementById('live-track');
const balanceVal = document.getElementById('balance-val');
const bagCount = document.getElementById('bag-count');
const onlineCount = document.getElementById('online-count');
const livePauseBtn = document.getElementById('btn-live-pause');

let livePaused = false;
livePauseBtn.innerHTML = ICONS.pause;

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  toastRoot.appendChild(el);
  setTimeout(() => el.remove(), 2500);
}

function openModal(innerHTML, onMount) {
  modalRoot.innerHTML = `<div class="modal-card">${innerHTML}</div>`;
  modalRoot.classList.add('open');
  modalRoot.setAttribute('aria-hidden', 'false');
  if (onMount) onMount(modalRoot.querySelector('.modal-card'));
}

function closeModal() {
  modalRoot.classList.remove('open');
  modalRoot.setAttribute('aria-hidden', 'true');
  modalRoot.innerHTML = '';
}

modalRoot.addEventListener('click', (e) => {
  if (e.target === modalRoot) { sound.click(); closeModal(); }
});

function openPFModal() {
  const pf = store.data.pf;
  openModal(`
    <div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
        <div style="font-family:var(--font-display);font-size:15px;font-weight:700;display:flex;align-items:center;gap:7px">
          ${ICONS.shield}<span>Provably Fair</span>
        </div>
        <button class="icon-btn" id="pf-x" style="width:32px;height:32px" aria-label="Закрыть">${ICONS.close}</button>
      </div>
      <div style="font-size:12.5px;color:var(--ink-2);margin-bottom:10px;line-height:1.45">
        Каждый исход вычисляется детерминированно по формуле <code>HMAC_SHA256(server_seed, client_seed:nonce:cursor)</code> через Web Crypto API.
      </div>

      <div style="font-size:12px;font-weight:600;color:var(--ink-2);margin-bottom:4px">SHA-256 хэш активного Server Seed</div>
      <div class="mono-box" style="margin-bottom:10px">${pf.serverSeedHash || 'вычисляется...'}</div>

      <div style="display:grid;grid-template-columns:1fr auto;gap:6px;margin-bottom:10px;align-items:end">
        <div>
          <div style="font-size:12px;font-weight:600;color:var(--ink-2);margin-bottom:4px">Ваш Client Seed</div>
          <input id="pf-client-input" value="${pf.clientSeed}" style="width:100%;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg-well);color:var(--ink);font-family:var(--font-ui);font-size:13px" />
        </div>
        <div class="mono-box tnum" style="text-align:center">Nonce<br/><strong>${pf.nonce}</strong></div>
      </div>

      <button class="cta cta-sky cta-sm cta-full" id="pf-rotate" style="margin-bottom:12px">
        ${ICONS.refresh}<span>Ротировать и раскрыть Server Seed</span>
      </button>

      ${pf.revealedHistory.length ? `
        <div style="font-size:12px;font-weight:700;color:var(--emerald-hi);margin-bottom:4px">Раскрытый сид проверен SHA-256</div>
        <div class="mono-box" style="margin-bottom:10px;color:#86EFAC">seed: ${pf.revealedHistory[0].serverSeed}</div>
      ` : ''}

      <div style="font-size:12px;font-weight:600;color:var(--ink-2);margin-bottom:6px">Последние раунды (${store.data.rounds.length})</div>
      <div style="max-height:145px;overflow-y:auto;display:flex;flex-direction:column;gap:5px">
        ${store.data.rounds.slice(0, 8).map(r => `
          <div style="background:var(--bg-well);border:1px solid var(--line);border-radius:10px;padding:7px 10px;font-size:12px">
            <div style="display:flex;justify-content:space-between;font-weight:700">
              <span>${r.game}</span>
              <span class="tnum" style="color:${r.payout >= r.stake ? 'var(--emerald-hi)' : 'var(--ink-2)'}">#${r.nonce} · ${formatStars(r.payout)}</span>
            </div>
            <div style="color:var(--ink-2);margin-top:2px">${r.summary}</div>
          </div>
        `).join('') || '<div style="font-size:12.5px;color:var(--ink-2);text-align:center;padding:12px">Сыграй первый раунд, чтобы увидеть хэши</div>'}
      </div>
    </div>
  `, (m) => {
    m.querySelector('#pf-x').addEventListener('click', () => { sound.click(); closeModal(); });
    m.querySelector('#pf-rotate').addEventListener('click', async () => {
      const nextClient = m.querySelector('#pf-client-input').value;
      const old = await store.rotateSeed(nextClient);
      const valid = (await sha256Hex(old.serverSeed)) === old.serverSeedHash;
      sound.dropReveal(1);
      toast(valid ? 'Сид раскрыт и верифицирован SHA-256' : 'Ошибка проверки');
      openPFModal();
    });
  });
}

function openTopupModal() {
  openModal(`
    <div style="text-align:center">
      <div style="font-family:var(--font-display);font-size:16px;font-weight:700;margin-bottom:6px">Пополнение (Демо)</div>
      <div style="font-size:13px;color:var(--ink-2);margin-bottom:14px">
        В боевой версии подключаются Telegram Stars (XTR), TON Connect и депозит подарков. В прототипе добавь звёзды бесплатно:
      </div>
      <div style="display:grid;gap:8px;margin-bottom:12px">
        <button class="cta cta-gold cta-full tnum" data-add-bal="500">+ 500 ${ICONS.star(13)}</button>
        <button class="cta cta-sky cta-full tnum" data-add-bal="2500">+ 2 500 ${ICONS.star(13)}</button>
        <button class="cta cta-emerald cta-full tnum" data-add-bal="10000">+ 10 000 ${ICONS.star(13)}</button>
      </div>
      <button class="cta cta-ghost cta-sm cta-full" id="topup-close">Закрыть</button>
    </div>
  `, (m) => {
    m.querySelectorAll('[data-add-bal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const amt = Number(btn.dataset.addBal);
        store.addBalance(amt);
        sound.dropReveal(1);
        fx.burst(window.innerWidth / 2, 70, '#FACC15', 1.1);
        toast(`Баланс пополнен на +${formatStars(amt)}`);
        closeModal();
      });
    });
    m.querySelector('#topup-close').addEventListener('click', () => { sound.click(); closeModal(); });
  });
}

const ctx = { fx, toast, openModal, closeModal, openPFModal, openTopupModal };

function syncChrome() {
  document.documentElement.dataset.theme = store.data.theme;
  document.documentElement.dataset.view = store.data.viewMode;
  fx.setTheme(store.data.theme);
  sound.enabled = store.data.soundOn;

  balanceVal.textContent = formatStars(store.data.balance);
  bagCount.textContent = store.data.inventory.length;
  bagCount.style.display = store.data.inventory.length > 0 ? 'grid' : 'none';
  document.getElementById('sound-icon').innerHTML = store.data.soundOn ? ICONS.soundOn : ICONS.soundOff;
  document.getElementById('view-icon').innerHTML = store.data.viewMode === 'mobile' ? ICONS.desktop : ICONS.mobile;
  document.getElementById('btn-theme').setAttribute('aria-pressed', String(store.data.theme === 'winter'));

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === store.data.activeTab);
  });
}

function renderLiveDrops() {
  liveTrack.innerHTML = store.data.liveDrops.map(d => {
    const g = GIFT_MAP[d.giftId];
    if (!g) return '';
    const r = RARITIES[g.rarity];
    return `
      <div class="live-card" data-ld="${d.id}" style="--r-border:${r.border}" title="${d.user}: ${g.name}">
        <img src="${g.img}" alt="${g.name}" />
        <div class="live-card-meta">
          <div class="live-card-name">${g.name}</div>
          <div class="live-card-price tnum">${ICONS.star(10)}<span>${formatStars(g.price)}</span></div>
        </div>
      </div>
    `;
  }).join('');

  liveTrack.querySelectorAll('[data-ld]').forEach(el => {
    el.addEventListener('click', () => {
      const d = store.data.liveDrops.find(x => x.id === el.dataset.ld);
      if (!d) return;
      const g = GIFT_MAP[d.giftId];
      const r = RARITIES[g.rarity];
      sound.click();
      openModal(`
        <div style="text-align:center">
          <div style="margin-bottom:8px"><span class="rarity-tag" style="--r-pill-bg:${r.pillBg};--r-pill-ink:${r.pillInk}">${d.caseName}</span></div>
          <img src="${g.img}" style="width:94px;height:94px;object-fit:contain;margin:6px auto" />
          <div style="font-family:var(--font-display);font-size:17px;font-weight:700">${g.name}</div>
          <div class="tnum" style="font-family:var(--font-display);font-size:16px;color:var(--gold);margin:5px 0 10px;display:inline-flex;align-items:center;gap:4px">${ICONS.star(13)}<span>${formatStars(g.price)}</span></div>
          <div style="font-size:13px;color:var(--ink-2);margin-bottom:14px">Выбил игрок: <strong style="color:var(--ink)">@${d.user}</strong></div>
          <button class="cta cta-ghost cta-full" id="ld-ok">Закрыть</button>
        </div>
      `, (m) => m.querySelector('#ld-ok').addEventListener('click', () => { sound.click(); closeModal(); }));
    });
  });
}

function renderCurrentTab() {
  cleanupGames();
  cleanupUpgrade();
  syncChrome();
  const tab = store.data.activeTab;
  if (tab === 'cases') renderCasesView(mainView, ctx);
  else if (tab === 'games') renderGamesView(mainView, ctx);
  else if (tab === 'upgrade') renderUpgradeView(mainView, ctx);
  else if (tab === 'battles') renderBattlesView(mainView, ctx);
  else if (tab === 'bag') renderBagView(mainView, ctx);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

document.getElementById('btn-home').addEventListener('click', () => {
  sound.click(); store.data.activeTab = 'cases'; store.data.activeCaseId = null; renderCurrentTab();
});
document.getElementById('btn-theme').addEventListener('click', () => {
  sound.click();
  store.data.theme = store.data.theme === 'regular' ? 'winter' : 'regular';
  toast(store.data.theme === 'winter' ? 'Включена Новогодняя тема 2027' : 'Включена Обычная тема');
  store.emit('theme');
  renderCurrentTab();
});
document.getElementById('btn-viewmode').addEventListener('click', () => {
  sound.click();
  store.data.viewMode = store.data.viewMode === 'mobile' ? 'desktop' : 'mobile';
  store.emit('view');
  renderCurrentTab();
});
document.getElementById('btn-sound').addEventListener('click', () => {
  store.data.soundOn = !store.data.soundOn;
  sound.enabled = store.data.soundOn;
  if (sound.enabled) sound.click();
  store.emit('settings');
  syncChrome();
});
document.getElementById('btn-topup').addEventListener('click', () => { sound.click(); openTopupModal(); });
livePauseBtn.addEventListener('click', () => {
  sound.click();
  livePaused = !livePaused;
  livePauseBtn.innerHTML = livePaused ? ICONS.play : ICONS.pause;
});

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    sound.click();
    store.data.activeTab = btn.dataset.tab;
    if (btn.dataset.tab === 'cases') store.data.activeCaseId = null;
    if (btn.dataset.tab === 'games') store.data.activeGame = null;
    renderCurrentTab();
  });
});

store.subscribe((topic) => {
  syncChrome();
  if (topic === 'live') renderLiveDrops();
  if (topic === 'nav') renderCurrentTab();
});

setInterval(() => {
  if (!livePaused && !document.hidden) store.spawnAmbientDrop();
  onlineCount.textContent = (4240 + Math.floor(Math.random() * 140)).toLocaleString('ru-RU');
}, 4400);

syncChrome();
renderLiveDrops();
renderCurrentTab();
