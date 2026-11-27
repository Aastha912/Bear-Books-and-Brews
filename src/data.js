export const img = (p) => `/assets/${p}.webp`;
export const DAY_LEN = 60;
// Isometric café: the scene art is 1920x1080 and is drawn bigger than before (ISO.s) so the café fills the screen.
export const ISO = { s: 1.08, y: -10 };
// Scene -> stage coordinates (the isometric scene is scaled by ISO.s, ISO.y px down, centred).
export const toStage = (x, y) => ({ x: 960 + ISO.s * (x - 960), y: ISO.y + ISO.s * y });
// The wooden floor of the café in scene coordinates: back corner, right corner, front corner, left corner.
// floorAt(u, v) maps a spot on the floor (0..1 across, 0..1 along) to a scene point, so customers always stand on the ground.
const FLOOR = { T: [864, 350], R: [1695, 594], B: [1055, 857], L: [310, 508] };
export const floorAt = (u, v) => [0, 1].map((i) => (1 - u) * (1 - v) * FLOOR.T[i] + u * (1 - v) * FLOOR.R[i] + u * v * FLOOR.B[i] + (1 - u) * v * FLOOR.L[i]);
// Where customers stand (feet, scene px). Each seat is a free floor tile in an aisle; `need` = the piece that unlocks it.
// The first three are always open; the rest open up as pieces are bought (garden set, reading nook, and each Round table).
const SEAT_SPOTS = [
  { at: [790, 512] }, { at: [1085, 690] }, { at: [1460, 535] },
  { at: [1215, 700], need: 'decor1' }, { at: [650, 548], need: 'nook1' },
  { at: [1200, 800], need: 'tables1' }, { at: [980, 650], need: 'tables1x2' },
];
export const SLOTS = SEAT_SPOTS.map((p) => ({ ...toStage(p.at[0], p.at[1]), need: p.need }));
// Door they walk in from (the café entrance on the front step).
export const DOOR = toStage(710, 869);
export const ROSTER = { 1: ['normal', 'angry'], 2: ['happy'], 3: ['normal', 'happy', 'angry'], 4: ['normal', 'happy'], 5: ['angry'], 6: ['normal'], 7: ['happy'], 8: ['angry'] };
export const sprite = (id, mood) => { const m = ROSTER[id]; return img(`customers/customer_${id}_${m.includes(mood) ? mood : m[0]}`); };
export const ITEMS = [
  { k: 'book_red', p: 'items/book_red', price: 8 }, { k: 'book_blue', p: 'items/book_blue', price: 8 },
  { k: 'book_green', p: 'items/book_green', price: 8 }, { k: 'drink_coffee', p: 'items/drink_coffee', price: 8 },
  { k: 'drink_tea', p: 'items/drink_tea', price: 8 }, { k: 'snack_cookie', p: 'items/snack_cookie', price: 5 },
  { k: 'drink_cocoa', p: 'items/drink_cocoa', price: 8, unlock: 'counter1' }, { k: 'book_gold', p: 'items/book_gold', price: 10, unlock: 'shelf2' },
];
// ---------------------------------------------------------------------------------------------
// 16 levels, three café walls (6 + 5 + 5):
//   wall 1 (run-down)  -> levels 1-6
//   wall 2 (restored)  -> levels 7-11, once every Level 1 piece is bought
//   wall 3 (thriving)  -> levels 12-16, once every Level 2 piece is bought
// A player who has not bought everything can still keep playing (levels are never blocked) - the wall just stays put.
export const WALL_LEVELS = [6, 11, 16]; // last level that belongs to wall 1 / 2 / 3
export const capOf = (level) => (level <= WALL_LEVELS[0] ? 1 : level <= WALL_LEVELS[1] ? 2 : 3);
// Wall art. x / y / s line the wall image up with the scene coordinates every piece and seat is placed in.
export const WALLS = [
  { src: 'iso/level1', x: 0, y: 0, s: 1 },
  { src: 'iso/level2', x: 0, y: 0, s: 1 },
  { src: 'iso/level3', x: 0, y: 0, s: 1 },
];
export const STAGES = ['Run-down', 'Cozy', 'Thriving'];

// Shop cards. Tier 1 = the 9 Level 1 pieces (worn), tier 2 = the 10 Level 2 pieces (restored versions of the same things).
// copies = how many you can buy (the number in the display image file names: "only 1", "only 2", "only 3"); every copy costs `cost`.
// replaces = the Level 1 card this one upgrades (copy 1 replaces copy 1, ...). The first card uses the Flagsmith price (cost: null).
const copiesFor = (id, n) => Array.from({ length: n }, (_, i) => (i ? `${id}x${i + 1}` : id));
const card = (id, name, tier, cost, qty = 1, replaces) => ({ id, name, tier, icon: id, cost, copies: copiesFor(id, qty), ...(replaces ? { replaces } : {}) });
export const UPGRADES = [
  card('shelf1', 'Bookshelf', 1, null), card('frames1', 'Wall frames', 1, 30, 2),
  card('lamp1', 'Lamp post', 1, 50), card('planter1', 'Stone planter', 1, 60), card('tables1', 'Round table', 1, 45, 2),
  card('decor1', 'Garden set', 1, 80), card('bar1', 'Window bar', 1, 95), card('nook1', 'Reading nook', 1, 105), card('counter1', 'Coffee counter', 1, 130),
  card('window2', 'Window seat', 2, 110), card('lamp2', 'Lamp post II', 2, 70, 1, 'lamp1'), card('planter2', 'Flower planter', 2, 80, 1, 'planter1'),
  card('frames2', 'Wall frames II', 2, 45, 2, 'frames1'), card('decor2', 'Garden set II', 2, 110, 1, 'decor1'), card('shelf2', 'Bookshelf II', 2, 120, 1, 'shelf1'),
  card('bar2', 'Window bar II', 2, 130, 1, 'bar1'), card('nook2', 'Reading nook II', 2, 140, 1, 'nook1'), card('tables2', 'Round table II', 2, 60, 2, 'tables1'), card('counter2', 'Café counter', 2, 170, 1, 'counter1'),
];
export const cost = (u, f) => u.cost ?? f.firstCost;
export const copiesOf = (u) => u.copies;
// Reminder for the shop: the priciest upgrade you can afford right now, or (if none) the cheapest one to save up for.
export const shopTip = (owned, coins, reach, flags) => {
  const tier = tierOf(owned, reach);
  const open = UPGRADES.filter((u) => u.tier <= tier && u.copies.some((c) => !owned.includes(c)));
  if (!open.length) return null;
  const by = [...open].sort((a, b) => cost(a, flags) - cost(b, flags));
  const afford = by.filter((u) => cost(u, flags) <= coins);
  if (afford.length) { const u = afford[afford.length - 1]; return { afford: true, name: u.name, price: cost(u, flags), coins }; }
  const u = by[0]; return { afford: false, name: u.name, price: cost(u, flags), coins, need: cost(u, flags) - coins };
};
export const COPIES = UPGRADES.flatMap((u) => u.copies);
export const tierCopies = (t) => UPGRADES.filter((u) => u.tier === t).flatMap((u) => u.copies);
// Which Level 1 copy each Level 2 copy replaces (it takes that piece's place in the café).
export const REPLACES = Object.fromEntries(UPGRADES.filter((u) => u.replaces).flatMap((u) => { const old = UPGRADES.find((x) => x.id === u.replaces); return u.copies.map((c, i) => [c, old.copies[i]]); }));
export const hidden = (owned) => owned.map((id) => REPLACES[id]).filter(Boolean);

// Pieces drawn in the café. copy = the owned id that makes it appear; sprite = public/assets/elements/<sprite>.webp;
// el = where it sits in the 1920x1080 scene art. A card can draw several sprites (Garden set = fence + patio).
const T3 = { w: 200, h: 148 };
const at = (ax, ay, w = T3.w, h = T3.h) => ({ x: ax - w / 2, y: ay - h, w, h }); // ax, ay = bottom-centre of the piece
export const PIECES = [
  // Level 1
  { copy: 'shelf1', sprite: 'shelf1', el: { x: 670, y: 31, w: 209, h: 314 } },
  { copy: 'frames1', sprite: 'frame1', el: { x: 448, y: 209, w: 85, h: 92 } }, { copy: 'frames1x2', sprite: 'frames1', el: { x: 1345, y: 189, w: 152, h: 179 } },
  { copy: 'lamp1', sprite: 'lamp1', el: { x: 825, y: 743, w: 122, h: 207 } },
  { copy: 'planter1', sprite: 'planter1', el: { x: 919, y: 684, w: 242, h: 364 } },
  { copy: 'tables1', sprite: 'table1', el: at(1190, 765, 290, 178) }, { copy: 'tables1x2', sprite: 'table1', el: at(930, 595, 290, 178) },
  { copy: 'decor1', sprite: 'fence1', el: { x: 175, y: 414, w: 462, h: 429 } }, { copy: 'decor1', sprite: 'patio1', el: { x: 1164, y: 566, w: 542, h: 470 } },
  { copy: 'bar1', sprite: 'bar1', el: { x: 1367, y: 355, w: 319, h: 226 } },
  { copy: 'nook1', sprite: 'nook1', el: { x: 242, y: 171, w: 463, h: 427 } },
  { copy: 'counter1', sprite: 'counter1', el: { x: 871, y: 40, w: 577, h: 443 } },
  // Level 2
  { copy: 'window2', sprite: 'window2', el: { x: 465, y: 267, w: 221, h: 169 } },
  { copy: 'lamp2', sprite: 'lamp', el: { x: 825, y: 743, w: 126, h: 213 } },
  { copy: 'planter2', sprite: 'planter2', el: { x: 907, y: 691, w: 272, h: 343 } },
  { copy: 'frames2', sprite: 'frames2', el: { x: 434, y: 206, w: 113, h: 97 } }, { copy: 'frames2x2', sprite: 'frames2', el: { x: 1365, y: 230, w: 113, h: 97 } },
  { copy: 'decor2', sprite: 'entrance2', el: { x: 129, y: 439, w: 818, h: 540 } }, { copy: 'decor2', sprite: 'patio2', el: { x: 1105, y: 481, w: 668, h: 580 } },
  { copy: 'shelf2', sprite: 'shelf2', el: { x: 611, y: 52, w: 236, h: 315 } },
  { copy: 'bar2', sprite: 'bar2', el: { x: 1332, y: 375, w: 333, h: 192 } },
  { copy: 'nook2', sprite: 'nook2', el: { x: 233, y: 225, w: 430, h: 306 } },
  { copy: 'tables2', sprite: 'table1b', el: at(1190, 765, 280, 207) }, { copy: 'tables2x2', sprite: 'table1b', el: at(930, 595, 280, 207) },
  { copy: 'counter2', sprite: 'counter2', el: { x: 853, y: 68, w: 554, h: 401 } },
].map((p, i) => ({ ...p, id: `${p.copy}:${i}` }));
export const ownedCount = (owned) => owned.filter((id) => COPIES.includes(id)).length;
export const TOTAL_COPIES = COPIES.length;

// Which café wall you see: earned by buying every piece of the tier before, but no earlier than its level window (WALL_LEVELS).
export const earnedTier = (owned) => (!tierCopies(1).every((c) => owned.includes(c)) ? 1 : !tierCopies(2).every((c) => owned.includes(c)) ? 2 : 3);
export const tierOf = (owned, reach) => Math.min(earnedTier(owned), capOf(reach));
// Furthest level the player can play = the level after the last one they earned a star on.
export const reachOf = (stars, owned) => {
  let r = Math.min(HOME_LEVELS, 1 + Math.max(0, ...Object.keys(stars || {}).filter((d) => stars[d] >= 1).map(Number)));
  // Gate: you cannot enter wall 2 / wall 3 levels until every piece of the wall before is collected.
  if (owned) WALL_LEVELS.slice(0, -1).forEach((last, i) => { if (r > last && !tierCopies(i + 1).every((c) => owned.includes(c))) r = Math.min(r, last); });
  return r;
};
// true when the player has finished the last level of a wall but still lacks pieces of that wall
export const gatedAfter = (day, owned) => { const i = WALL_LEVELS.slice(0, -1).indexOf(day); return i >= 0 && !tierCopies(i + 1).every((c) => owned.includes(c)); };
export const HOME_LEVELS = 16;
export const goalOf = (d) => 5 + d * 2;
// Lantern glow spots in scene coordinates (switched on by the Fairy lamp).
export const LAMP_GLOWS = [{ x: 637, y: 650 }, { x: 886, y: 732 }, { x: 1549, y: 655 }, { x: 986, y: 185 }, { x: 1210, y: 260 }].map((p) => ({ x: (p.x - 960) / 0.8 + 960, y: (p.y - 105) / 0.8 })); // measured in stage px at the old 0.8 scale -> scene px

// Optional boosts picked on the stage popup before a level (cost coins, apply to that level only).
export const BOOST_TIME = 10, BOOST_PATIENCE = 8, BOOST_COIN = 1.5;
export const BOOSTS = [
  { id: 'time', name: 'Extra time', tag: '+10s', cost: 60, icon: 'icons/clock' },
  { id: 'patience', name: 'Calm guests', tag: '+8s', cost: 50, icon: 'icons/heart' },
  { id: 'coin', name: 'Coin boost', tag: '×1.5', cost: 80, icon: 'ui/coin' },
];

// ---------------------------------------------------------------------------------------------
// Shop (Home page) - downloadable PNGs you buy with coins, separate from the café Upgrades.
// file = <SHOP_DIR>/<file> (full PNG), preview = <SHOP_DIR>/<id>.webp. Change the prices here.
// Folder (inside public/) holding the preview .webp files and the full PNG downloads
export const SHOP_DIR = '/assets/shopdownload';
export const STORE_TABS = [['wallpapers', 'Wallpapers'], ['stickers', 'Stickers']];
export const STORE = [
  { id: 'w-street', tab: 'wallpapers', name: 'Café Street', note: 'Desktop · 1920×1080', price: 350, file: 'bbb-wallpaper-cafe-street.png' },
  { id: 'w-garden', tab: 'wallpapers', name: 'Café Garden', note: 'Desktop · 1920×1080', price: 350, file: 'bbb-wallpaper-cafe-garden.png' },
  { id: 'w-phone', tab: 'wallpapers', name: 'Café Phone', note: 'Phone · 941×1672', price: 300, file: 'bbb-wallpaper-phone.png' },
  ...[1, 2, 3, 4, 5, 6].map((n) => ({ id: `s-sheet${n}`, tab: 'stickers', name: `Sticker Sheet ${n}`, note: 'Sheet · 1429×2000', price: 250, file: `bbb-sticker-sheet-${n}.png` })),
  { id: 's-label1', tab: 'stickers', name: 'Cozy Label 1', note: 'Add your name · PNG', price: 200, file: 'bbb-sticker-label-1.png', crop: [144, 66, 1840, 1023], text: { x: 1015, y: 690, w: 650, h: 240 } },
  { id: 's-label2', tab: 'stickers', name: 'Cozy Label 2', note: 'Add your name · PNG', price: 200, file: 'bbb-sticker-label-2.png', crop: [145, 20, 1782, 1030], text: { x: 975, y: 645, w: 830, h: 250 } },
];
