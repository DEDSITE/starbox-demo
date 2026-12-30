// ============================================================================
// INVENTORY & PROFILE MODULE (Design v3 Zero-Slop)
// ============================================================================

import { GIFT_MAP, RARITIES, formatStars, formatTon } from '../data.js?v=3';
import { ICONS } from '../icons.js';
import { store } from '../state.js';
import { sound } from '../audio.js';

export function renderBagView(root, ctx) {
  const inv = store.data.inventory;
  const totalStars = inv.reduce((s, i) => s + (GIFT_MAP[i.giftId]?.price || 0), 0);

  root.innerHTML = `
    <div class="screen-head">
      <h2 class="screen-title">Инвентарь</h2>
      <button class="cta cta-ghost cta-sm" id="bag-pf-btn">${ICONS.shield}<span>Честность</span></button>
    </div>

    <div class="bag-summary">
      <div>
        <div style="font-size:12px;font-weight:600;color:var(--ink-2)">Стоимость инвентаря</div>
        <div class="tnum" style="font-family:var(--font-display);font-size:18px;font-weight:700;color:var(--gold);display:flex;align-items:center;gap:5px;margin-top:2px">
          ${ICONS.star(15)}<span>${formatStars(totalStars)}</span>
          <span style="font-family:var(--font-ui);font-size:12px;color:var(--ink-2);font-weight:600">(≈ ${formatTon(totalStars)} TON)</span>
        </div>
      </div>
      <button class="cta cta-emerald cta-sm" id="btn-sell-all" ${inv.length === 0 ? 'disabled' : ''}>Продать всё</button>
    </div>

    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px">
      <div class="pro-battle" style="margin:0;padding:10px;text-align:center;gap:2px">
        <div class="tnum" style="font-family:var(--font-display);font-size:16px;font-weight:700">${store.data.stats.opened}</div>
        <div style="font-size:12px;color:var(--ink-2)">Кейсов</div>
      </div>
      <div class="pro-battle" style="margin:0;padding:10px;text-align:center;gap:2px">
        <div class="tnum" style="font-family:var(--font-display);font-size:16px;font-weight:700;color:var(--emerald-hi)">${store.data.stats.upgradesWon}</div>
        <div style="font-size:12px;color:var(--ink-2)">Апгрейдов</div>
      </div>
      <div class="pro-battle" style="margin:0;padding:10px;text-align:center;gap:2px">
        <div class="tnum" style="font-family:var(--font-display);font-size:16px;font-weight:700;color:var(--sky-hi)">${store.data.stats.battlesWon}</div>
        <div style="font-size:12px;color:var(--ink-2)">Баттлов</div>
      </div>
    </div>

    ${inv.length === 0 ? `
      <div class="pro-battle" style="text-align:center;padding:28px 16px;align-items:center">
        <div style="color:var(--gold);margin-bottom:4px">${ICONS.gift}</div>
        <div style="font-family:var(--font-display);font-size:15px;font-weight:700">Инвентарь пуст</div>
        <div style="font-size:13px;color:var(--ink-2);margin-bottom:6px">Открой кейс за 50–100 звёзд или зайди в баттл</div>
        <button class="cta cta-gold" id="bag-go-cases">Открыть кейсы</button>
      </div>
    ` : `
      <div class="bag-grid">
        ${inv.map(item => {
          const g = GIFT_MAP[item.giftId];
          const r = RARITIES[g.rarity];
          return `
            <article class="pro-gift tier-${g.rarity}" data-tilt style="padding:11px;--r-border:${r.border};--r-accent:${r.color};--r-accent-2:${r.accent2};--r-spot:${r.spot};--r-pill-bg:${r.pillBg};--r-pill-ink:${r.pillInk}">
              <span class="rarity-tag">${r.label}</span>
              <div class="gift-stage"><img src="${g.img}" alt="${g.name}" /></div>
              <div class="gift-name">${g.name}</div>
              <div class="gift-price tnum">${ICONS.star(11)}<span>${formatStars(g.price)}</span></div>
              <div class="bag-actions">
                <button class="cta cta-sky cta-sm" data-bag-up="${item.uid}" style="padding:0 8px">Апгрейд</button>
                <button class="cta cta-emerald cta-sm" data-bag-sell="${item.uid}" style="padding:0 8px">Продать</button>
              </div>
              <button class="cta cta-ghost cta-sm cta-full" data-bag-withdraw="${item.uid}" style="margin-top:6px">
                ${ICONS.send}<span>Вывести в TG</span>
              </button>
            </article>
          `;
        }).join('')}
      </div>
    `}
  `;

  root.querySelector('#bag-pf-btn').addEventListener('click', () => { sound.click(); ctx.openPFModal(); });
  root.querySelector('#bag-go-cases')?.addEventListener('click', () => { sound.click(); store.data.activeTab = 'cases'; store.emit('nav'); });
  root.querySelector('#btn-sell-all').addEventListener('click', () => {
    const sold = store.sellAllGifts();
    sound.click(); ctx.toast(`Продано всё за +${formatStars(sold)} ★`); renderBagView(root, ctx);
  });
  root.querySelectorAll('[data-bag-sell]').forEach(btn => {
    btn.addEventListener('click', () => {
      const price = store.sellGift(btn.dataset.bagSell);
      sound.click(); ctx.toast(`Продано за +${formatStars(price)} ★`); renderBagView(root, ctx);
    });
  });
  root.querySelectorAll('[data-bag-up]').forEach(btn => {
    btn.addEventListener('click', () => {
      sound.click();
      store.data.upgradeSelection.inputUids = [btn.dataset.bagUp];
      store.data.upgradeSelection.extraStars = 0;
      store.data.activeTab = 'upgrade';
      store.emit('nav');
    });
  });
  root.querySelectorAll('[data-bag-withdraw]').forEach(btn => {
    btn.addEventListener('click', () => {
      const uid = btn.dataset.bagWithdraw;
      const item = store.data.inventory.find(i => i.uid === uid);
      if (!item) return;
      const g = GIFT_MAP[item.giftId];
      sound.click();
      ctx.openModal(`
        <div style="text-align:center">
          <div style="font-size:12px;font-weight:700;color:var(--sky-hi);margin-bottom:8px">Симуляция вывода · Bot API 10.x</div>
          <img src="${g.img}" style="width:92px;height:92px;object-fit:contain;margin:4px auto 8px" />
          <div style="font-family:var(--font-display);font-size:17px;font-weight:700;margin-bottom:6px">${g.name}</div>
          <div style="font-size:13px;color:var(--ink-2);margin-bottom:14px">
            В боевой версии здесь вызывается официальный <code>transferGift</code> из Hot Vault на твой Telegram-аккаунт за 5–15 сек.
          </div>
          <div class="mono-box" style="text-align:left;margin-bottom:14px">
            method: transferGift<br/>vault: hot_vault_01 (Business API)<br/>fee: 25 stars (included)
          </div>
          <div style="display:grid;gap:8px">
            <button class="cta cta-gold cta-full" id="w-confirm">Отправить подарок (демо)</button>
            <button class="cta cta-ghost cta-sm cta-full" id="w-cancel">Отмена</button>
          </div>
        </div>
      `, (m) => {
        m.querySelector('#w-cancel').addEventListener('click', () => { sound.click(); ctx.closeModal(); });
        m.querySelector('#w-confirm').addEventListener('click', () => {
          store.removeGifts([uid]);
          sound.dropReveal(2);
          ctx.fx.burst(window.innerWidth / 2, window.innerHeight * 0.45, '#38BDF8', 1.4);
          ctx.toast(`Подарок ${g.name} отправлен (демо)`);
          ctx.closeModal();
          renderBagView(root, ctx);
        });
      });
    });
  });
}
