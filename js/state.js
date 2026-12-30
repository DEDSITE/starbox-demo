// ============================================================================
// Reactive Client State Store (Persisted in localStorage for smooth prototyping)
// ============================================================================

import { GIFTS, GIFT_MAP, BOT_PLAYERS } from './data.js?v=3';
import { randomHex, sha256Hex } from './pf.js';

const STORAGE_KEY = 'starbox_proto_v3';

class AppState {
  constructor() {
    this.listeners = new Set();
    this.data = this.load();
    this.ensurePFHash();
  }

  defaultState() {
    const serverSeed = randomHex(32);
    return {
      balance: 2500,
      theme: 'regular', // 'regular' | 'winter'
      viewMode: 'mobile', // 'mobile' | 'desktop'
      soundOn: true,
      fastSpin: false,
      activeTab: 'cases', // 'cases' | 'battles' | 'upgrade' | 'games' | 'bag'
      activeCaseId: null,
      activeGame: null, // null (Hub) | 'ducks' | 'wheel' | 'plinko' | 'rocket'
      caseFilter: 'all',
      inventory: [
        { uid: 'inv_start_1', giftId: 'cake',       obtainedFrom: 'Стартовый бонус', at: Date.now() - 120000 },
        { uid: 'inv_start_2', giftId: 'star_trophy', obtainedFrom: 'Пепе Дроп',      at: Date.now() - 60000 },
      ],
      liveDrops: [
        { id: 'ld1', user: 'pepe_king',  avatar: 'PK', giftId: 'plush_pepe',   caseName: 'Пепе Дроп' },
        { id: 'ld2', user: 'kris_ny27',  avatar: 'KN', giftId: 'santa_pepe',   caseName: 'Санта Пепе' },
        { id: 'ld3', user: 'dima_ton',   avatar: 'DT', giftId: 'durov_cap',    caseName: 'Кепка Дурова' },
        { id: 'ld4', user: 'sasha_star', avatar: 'SS', giftId: 'scared_cat',   caseName: 'Кото-Бум' },
        { id: 'ld5', user: 'katya_gift', avatar: 'KG', giftId: 'heart_locket', caseName: 'Джекпот 2027' },
        { id: 'ld6', user: 'vanya_cs2',  avatar: 'VC', giftId: 'snow_globe',   caseName: 'Снежный Шар' },
        { id: 'ld7', user: 'lucky_maks', avatar: 'LM', giftId: 'loot_bag',     caseName: 'Олигарх' },
      ],
      pf: {
        serverSeed,
        serverSeedHash: '',
        clientSeed: 'starbox_player_' + randomHex(4),
        nonce: 0,
        revealedHistory: [],
      },
      rounds: [],
      stats: {
        opened: 0,
        upgradesWon: 0,
        battlesWon: 0,
      },
      upgradeSelection: {
        inputUids: ['inv_start_2'],
        extraStars: 0,
        targetGiftId: 'scared_cat',
        direction: 'under', // 'under' | 'over'
      },
    };
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return this.defaultState();
      const parsed = JSON.parse(raw);
      return { ...this.defaultState(), ...parsed };
    } catch {
      return this.defaultState();
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {}
  }

  async ensurePFHash() {
    if (!this.data.pf.serverSeedHash) {
      this.data.pf.serverSeedHash = await sha256Hex(this.data.pf.serverSeed);
      this.save();
      this.emit('pf');
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(topic = 'all') {
    this.save();
    for (const fn of this.listeners) fn(topic, this.data);
  }

  addBalance(amount) {
    this.data.balance = Math.max(0, Math.round((this.data.balance + amount) * 100) / 100);
    this.emit('balance');
  }

  spendBalance(amount) {
    if (this.data.balance < amount) return false;
    this.data.balance = Math.round((this.data.balance - amount) * 100) / 100;
    this.emit('balance');
    return true;
  }

  addGift(giftId, obtainedFrom) {
    const item = {
      uid: 'inv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      giftId,
      obtainedFrom,
      at: Date.now(),
    };
    this.data.inventory.unshift(item);
    this.pushLiveDrop('Вы', 'ВЫ', giftId, obtainedFrom);
    this.emit('inventory');
    return item;
  }

  removeGifts(uids) {
    const set = new Set(uids);
    this.data.inventory = this.data.inventory.filter(i => !set.has(i.uid));
    this.data.upgradeSelection.inputUids = this.data.upgradeSelection.inputUids.filter(id => !set.has(id));
    this.emit('inventory');
  }

  sellGift(uid) {
    const idx = this.data.inventory.findIndex(i => i.uid === uid);
    if (idx === -1) return 0;
    const item = this.data.inventory[idx];
    const price = GIFT_MAP[item.giftId]?.price || 0;
    this.data.inventory.splice(idx, 1);
    this.data.upgradeSelection.inputUids = this.data.upgradeSelection.inputUids.filter(id => id !== uid);
    this.addBalance(price);
    this.emit('inventory');
    return price;
  }

  sellAllGifts() {
    let total = 0;
    for (const i of this.data.inventory) {
      total += GIFT_MAP[i.giftId]?.price || 0;
    }
    this.data.inventory = [];
    this.data.upgradeSelection.inputUids = [];
    if (total > 0) this.addBalance(total);
    this.emit('inventory');
    return total;
  }

  pushLiveDrop(user, avatar, giftId, caseName) {
    this.data.liveDrops.unshift({
      id: 'ld_' + Date.now() + Math.random().toString(36).slice(2, 5),
      user, avatar, giftId, caseName,
    });
    if (this.data.liveDrops.length > 18) this.data.liveDrops.pop();
    this.emit('live');
  }

  spawnAmbientDrop() {
    const bot = BOT_PLAYERS[Math.floor(Math.random() * BOT_PLAYERS.length)];
    const pool = this.data.theme === 'winter'
      ? ['snow_globe', 'santa_pepe', 'cake', 'heart_locket', 'star_trophy', 'durov_cap', 'scared_cat']
      : GIFTS.map(g => g.id);
    const giftId = pool[Math.floor(Math.random() * pool.length)];
    const names = ['Пепе Дроп', 'Санта Пепе', 'Кото-Бум', 'Кепка Дурова', 'Апгрейд', 'Баттл 1v1'];
    this.pushLiveDrop(bot.name, bot.avatar, giftId, names[Math.floor(Math.random() * names.length)]);
  }

  nextNonce() {
    this.data.pf.nonce += 1;
    this.save();
    return this.data.pf.nonce;
  }

  logRound(entry) {
    this.data.rounds.unshift({
      id: 'r_' + Date.now(),
      at: Date.now(),
      serverSeedHash: this.data.pf.serverSeedHash,
      clientSeed: this.data.pf.clientSeed,
      ...entry,
    });
    if (this.data.rounds.length > 40) this.data.rounds.pop();
    this.emit('pf');
  }

  async rotateSeed(newClientSeed) {
    const old = {
      serverSeed: this.data.pf.serverSeed,
      serverSeedHash: this.data.pf.serverSeedHash,
      clientSeed: this.data.pf.clientSeed,
      totalNonces: this.data.pf.nonce,
      rotatedAt: Date.now(),
    };
    this.data.pf.revealedHistory.unshift(old);
    if (this.data.pf.revealedHistory.length > 10) this.data.pf.revealedHistory.pop();

    const nextServer = randomHex(32);
    this.data.pf.serverSeed = nextServer;
    this.data.pf.serverSeedHash = await sha256Hex(nextServer);
    if (newClientSeed && newClientSeed.trim()) {
      this.data.pf.clientSeed = newClientSeed.trim().slice(0, 48);
    }
    this.data.pf.nonce = 0;
    this.emit('pf');
    return old;
  }
}

export const store = new AppState();
