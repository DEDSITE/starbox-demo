// ============================================================================
// STARBOX — Telegram Collectible Gifts & Cases Catalog (2D Stylized Edition)
// Rename BRAND_NAME in one place whenever you choose the final brand!
// ============================================================================

export const BRAND_NAME = 'STARBOX';
export const TON_PER_STAR = 0.0042; // Illustrative demo rate (100 ★ ≈ 0.42 TON)

export const RARITIES = {
  common:    { key: 'common',    label: 'Обычный',     color: '#94A3B8', accent2: '#64748B', border: 'rgba(148,163,184,0.22)', spot: 'rgba(148,163,184,0.24)', pillBg: 'rgba(148,163,184,0.14)', pillInk: '#CBD5E1', glow: 'rgba(148,163,184,0.45)', bg: 'linear-gradient(180deg, rgba(148,163,184,0.06) 0%, rgba(148,163,184,0.18) 100%)', revealTier: 0 },
  uncommon:  { key: 'uncommon',  label: 'Необычный',   color: '#38BDF8', accent2: '#0284C7', border: 'rgba(56,189,248,0.32)',  spot: 'rgba(56,189,248,0.30)',  pillBg: 'rgba(56,189,248,0.16)',  pillInk: '#7DD3FC', glow: 'rgba(56,189,248,0.50)',  bg: 'linear-gradient(180deg, rgba(56,189,248,0.06) 0%, rgba(56,189,248,0.22) 100%)',  revealTier: 0 },
  rare:      { key: 'rare',      label: 'Редкий',      color: '#3B82F6', accent2: '#60A5FA', border: 'rgba(59,130,246,0.40)',  spot: 'rgba(59,130,246,0.34)',  pillBg: 'rgba(59,130,246,0.20)',  pillInk: '#93C5FD', glow: 'rgba(59,130,246,0.55)',  bg: 'linear-gradient(180deg, rgba(59,130,246,0.08) 0%, rgba(59,130,246,0.24) 100%)',  revealTier: 1 },
  epic:      { key: 'epic',      label: 'Эпический',   color: '#EC4899', accent2: '#F472B6', border: 'rgba(236,72,153,0.46)',  spot: 'rgba(236,72,153,0.36)',  pillBg: 'rgba(236,72,153,0.20)',  pillInk: '#F9A8D4', glow: 'rgba(236,72,153,0.60)',  bg: 'linear-gradient(180deg, rgba(236,72,153,0.10) 0%, rgba(236,72,153,0.28) 100%)',  revealTier: 2 },
  legendary: { key: 'legendary', label: 'Легендарный', color: '#F43F5E', accent2: '#FB923C', border: 'rgba(244,63,94,0.56)',   spot: 'rgba(244,63,94,0.42)',   pillBg: 'rgba(244,63,94,0.22)',   pillInk: '#FDA4AF', glow: 'rgba(244,63,94,0.70)',   bg: 'linear-gradient(180deg, rgba(244,63,94,0.12) 0%, rgba(244,63,94,0.32) 100%)',   revealTier: 3 },
  mythic:    { key: 'mythic',    label: 'Мифический',  color: '#FACC15', accent2: '#F59E0B', border: 'rgba(250,204,21,0.68)',  spot: 'rgba(250,204,21,0.48)',  pillBg: 'rgba(250,204,21,0.22)',  pillInk: '#FDE047', glow: 'rgba(250,204,21,0.85)',  bg: 'linear-gradient(180deg, rgba(250,204,21,0.14) 0%, rgba(250,204,21,0.36) 100%)',  revealTier: 4 },
};

export const MINI_GAMES = [
  { id: 'ducks',  name: 'Уточки',         sub: 'Перебежка · до ×72',  online: 842,  accent: '#22C55E', img: './assets/games/ducks.jpg'  },
  { id: 'rocket', name: 'Ракета',         sub: 'Краш · до ×50',       online: 1240, accent: '#F43F5E', img: './assets/games/rocket.jpg' },
  { id: 'plinko', name: 'Плинко',         sub: 'Шарики · до ×29',     online: 930,  accent: '#38BDF8', img: './assets/games/plinko.jpg' },
  { id: 'wheel',  name: 'Колесо Фортуны', sub: 'Секторы · до ×11.5',  online: 615,  accent: '#FACC15', img: './assets/games/wheel.jpg'  },
];

export const GIFTS = [
  { id: 'lol_pop',      name: 'Lol Pop',       sub: 'Rainbow Swirl',   price: 35,   rarity: 'common',    img: './assets/gifts/lol_pop.png',      winter: false },
  { id: 'bday_candle',  name: 'B-Day Candle',  sub: 'Sparkle Flame',   price: 55,   rarity: 'common',    img: './assets/gifts/bday_candle.png',  winter: false },
  { id: 'cake',         name: 'Homemade Cake', sub: 'Berry Cream',     price: 85,   rarity: 'uncommon',  img: './assets/gifts/cake.png',         winter: false },
  { id: 'star_trophy',  name: 'Star Trophy',   sub: 'Golden Plush',    price: 140,  rarity: 'rare',      img: './assets/gifts/star_trophy.png',  winter: false },
  { id: 'snow_globe',   name: 'Snow Globe',    sub: 'Winter Cabin',    price: 220,  rarity: 'rare',      img: './assets/gifts/snow_globe.png',   winter: true  },
  { id: 'scared_cat',   name: 'Scared Cat',    sub: 'Ginger Shock',    price: 310,  rarity: 'epic',      img: './assets/gifts/scared_cat.png',   winter: false },
  { id: 'heart_locket', name: 'Heart Locket',  sub: 'Ruby Gold',       price: 520,  rarity: 'epic',      img: './assets/gifts/heart_locket.png', winter: false },
  { id: 'signet_ring',  name: 'Signet Ring',   sub: 'Cyan Diamond',    price: 780,  rarity: 'legendary', img: './assets/gifts/signet_ring.png',  winter: false },
  { id: 'loot_bag',     name: 'Loot Bag',      sub: 'Royal Stars',     price: 1250, rarity: 'legendary', img: './assets/gifts/loot_bag.png',     winter: false },
  { id: 'durov_cap',    name: "Durov's Cap",   sub: 'Founder Black',   price: 1950, rarity: 'legendary', img: './assets/gifts/durov_cap.png',    winter: false },
  { id: 'santa_pepe',   name: 'Santa Pepe',    sub: 'Holiday 2027',    price: 3600, rarity: 'mythic',    img: './assets/gifts/santa_pepe.png',   winter: true  },
  { id: 'plush_pepe',   name: 'Plush Pepe',    sub: 'Original Mint',   price: 4800, rarity: 'mythic',    img: './assets/gifts/plush_pepe.png',   winter: false },
];

export const GIFT_MAP = Object.fromEntries(GIFTS.map(g => [g.id, g]));

// Cases — styled as crisp 2D Telegram Gift Showcases (1 Hero 2D Gift + 3-4 floating gifts)
export const CASES = [
  {
    id: 'star_box',
    name: 'Стар Бокс',
    tag: 'Стартовый',
    category: 'popular',
    winter: false,
    price: 50,
    accent: '#38BDF8',
    spotlight: 'radial-gradient(circle at 50% 48%, rgba(56,189,248,0.42), rgba(17,24,39,0) 70%)',
    heroGift: 'star_trophy',
    floatGifts: ['lol_pop', 'bday_candle', 'cake', 'scared_cat'],
    drops: [
      { giftId: 'lol_pop',     weight: 48000 },
      { giftId: 'bday_candle', weight: 28000 },
      { giftId: 'cake',        weight: 16000 },
      { giftId: 'star_trophy', weight: 6200  },
      { giftId: 'scared_cat',  weight: 1500  },
      { giftId: 'heart_locket',weight: 300   },
    ],
  },
  {
    id: 'pepe_100',
    name: 'Пепе Дроп',
    tag: 'Хит 100',
    category: 'hit100',
    winter: false,
    price: 100,
    accent: '#22C55E',
    spotlight: 'radial-gradient(circle at 50% 48%, rgba(34,197,94,0.42), rgba(17,24,39,0) 70%)',
    heroGift: 'plush_pepe',
    floatGifts: ['cake', 'star_trophy', 'scared_cat', 'durov_cap'],
    drops: [
      { giftId: 'lol_pop',      weight: 30000 },
      { giftId: 'bday_candle',  weight: 26000 },
      { giftId: 'cake',         weight: 22000 },
      { giftId: 'star_trophy',  weight: 13500 },
      { giftId: 'scared_cat',   weight: 6000  },
      { giftId: 'heart_locket', weight: 1850  },
      { giftId: 'durov_cap',    weight: 480   },
      { giftId: 'plush_pepe',   weight: 170   },
    ],
  },
  {
    id: 'santa_pepe_100',
    name: 'Санта Пепе',
    tag: 'НГ Хит 100',
    category: 'winter',
    winter: true,
    price: 100,
    accent: '#F43F5E',
    spotlight: 'radial-gradient(circle at 50% 48%, rgba(244,63,94,0.45), rgba(14,30,54,0) 72%)',
    heroGift: 'santa_pepe',
    floatGifts: ['snow_globe', 'cake', 'heart_locket', 'star_trophy'],
    drops: [
      { giftId: 'lol_pop',      weight: 28000 },
      { giftId: 'bday_candle',  weight: 24000 },
      { giftId: 'cake',         weight: 22000 },
      { giftId: 'star_trophy',  weight: 13000 },
      { giftId: 'snow_globe',   weight: 9000  },
      { giftId: 'heart_locket', weight: 2900  },
      { giftId: 'loot_bag',     weight: 820   },
      { giftId: 'santa_pepe',   weight: 280   },
    ],
  },
  {
    id: 'snow_magic_50',
    name: 'Снежный Шар',
    tag: 'Новогодний',
    category: 'winter',
    winter: true,
    price: 50,
    accent: '#5CD6FF',
    spotlight: 'radial-gradient(circle at 50% 48%, rgba(92,214,255,0.45), rgba(14,30,54,0) 72%)',
    heroGift: 'snow_globe',
    floatGifts: ['bday_candle', 'lol_pop', 'star_trophy', 'santa_pepe'],
    drops: [
      { giftId: 'lol_pop',      weight: 45000 },
      { giftId: 'bday_candle',  weight: 30000 },
      { giftId: 'cake',         weight: 14500 },
      { giftId: 'star_trophy',  weight: 6000  },
      { giftId: 'snow_globe',   weight: 4200  },
      { giftId: 'santa_pepe',   weight: 300   },
    ],
  },
  {
    id: 'cat_party_250',
    name: 'Кото-Бум',
    tag: 'Популярный',
    category: 'popular',
    winter: false,
    price: 250,
    accent: '#FB923C',
    spotlight: 'radial-gradient(circle at 50% 48%, rgba(251,146,60,0.45), rgba(17,24,39,0) 70%)',
    heroGift: 'scared_cat',
    floatGifts: ['star_trophy', 'heart_locket', 'signet_ring', 'loot_bag'],
    drops: [
      { giftId: 'cake',         weight: 26000 },
      { giftId: 'star_trophy',  weight: 32000 },
      { giftId: 'scared_cat',   weight: 26000 },
      { giftId: 'heart_locket', weight: 10500 },
      { giftId: 'signet_ring',  weight: 3800  },
      { giftId: 'loot_bag',     weight: 1300  },
      { giftId: 'durov_cap',    weight: 400   },
    ],
  },
  {
    id: 'royal_cap_500',
    name: 'Кепка Дурова',
    tag: 'Премиум',
    category: 'premium',
    winter: false,
    price: 500,
    accent: '#FACC15',
    spotlight: 'radial-gradient(circle at 50% 48%, rgba(250,204,21,0.45), rgba(17,24,39,0) 70%)',
    heroGift: 'durov_cap',
    floatGifts: ['scared_cat', 'heart_locket', 'signet_ring', 'plush_pepe'],
    drops: [
      { giftId: 'star_trophy',  weight: 20000 },
      { giftId: 'scared_cat',   weight: 34000 },
      { giftId: 'heart_locket', weight: 25000 },
      { giftId: 'signet_ring',  weight: 12500 },
      { giftId: 'loot_bag',     weight: 5200  },
      { giftId: 'durov_cap',    weight: 2500  },
      { giftId: 'plush_pepe',   weight: 800   },
    ],
  },
  {
    id: 'ny_jackpot_500',
    name: 'Джекпот 2027',
    tag: 'Лимитка НГ',
    category: 'winter',
    winter: true,
    price: 500,
    accent: '#FBBF24',
    spotlight: 'radial-gradient(circle at 50% 48%, rgba(251,191,36,0.48), rgba(14,30,54,0) 72%)',
    heroGift: 'loot_bag',
    floatGifts: ['snow_globe', 'signet_ring', 'santa_pepe', 'durov_cap'],
    drops: [
      { giftId: 'snow_globe',   weight: 36000 },
      { giftId: 'scared_cat',   weight: 24000 },
      { giftId: 'heart_locket', weight: 20000 },
      { giftId: 'signet_ring',  weight: 10500 },
      { giftId: 'loot_bag',     weight: 5800  },
      { giftId: 'durov_cap',    weight: 2300  },
      { giftId: 'santa_pepe',   weight: 1400  },
    ],
  },
  {
    id: 'oligarch_1500',
    name: 'Олигарх',
    tag: 'VIP',
    category: 'premium',
    winter: false,
    price: 1500,
    accent: '#EC4899',
    spotlight: 'radial-gradient(circle at 50% 48%, rgba(236,72,153,0.45), rgba(17,24,39,0) 70%)',
    heroGift: 'signet_ring',
    floatGifts: ['heart_locket', 'loot_bag', 'durov_cap', 'plush_pepe'],
    drops: [
      { giftId: 'heart_locket', weight: 24000 },
      { giftId: 'signet_ring',  weight: 28000 },
      { giftId: 'loot_bag',     weight: 24000 },
      { giftId: 'durov_cap',    weight: 16500 },
      { giftId: 'santa_pepe',   weight: 4200  },
      { giftId: 'plush_pepe',   weight: 3300  },
    ],
  },
];

export const CASE_MAP = Object.fromEntries(CASES.map(c => [c.id, c]));

export const BOT_PLAYERS = [
  { name: 'dima_ton',    avatar: 'DT', color: '#38BDF8' },
  { name: 'pepe_king',   avatar: 'PK', color: '#22C55E' },
  { name: 'sasha_star',  avatar: 'SS', color: '#FACC15' },
  { name: 'kris_ny27',   avatar: 'KN', color: '#EC4899' },
  { name: 'lucky_maks',  avatar: 'LM', color: '#FB923C' },
  { name: 'durov_fan',   avatar: 'DF', color: '#60A5FA' },
  { name: 'vanya_cs2',   avatar: 'VC', color: '#F43F5E' },
  { name: 'katya_gift',  avatar: 'KG', color: '#A855F7' },
];

export function formatStars(n) {
  return Math.round(n).toLocaleString('ru-RU');
}

export function formatTon(stars) {
  return (stars * TON_PER_STAR).toFixed(2);
}

export function getCaseDropStats(caseObj) {
  const total = caseObj.drops.reduce((s, d) => s + d.weight, 0);
  return caseObj.drops.map(d => ({
    ...d,
    gift: GIFT_MAP[d.giftId],
    chance: (d.weight / total) * 100,
  }));
}
