import { COPIES, UPGRADES, STORE, cost, copiesOf, tierOf } from './data.js';
import { track, unlockLevel } from './flags.js';

const KEY = 'bbb-save-v2'; // v2: new 16-level shop. Old (v1) saves are ignored - they were from the 8-level game
export const MAX_HEARTS = 3;               // lives the player can hold
export const HEART_WAIT = 30 * 60 * 1000;  // every 30 min one heart comes back (until you hold 3)
const blank = () => ({
  coins: 0,
  owned: [],
  bought: false,
  stars: {},
  hearts: MAX_HEARTS,
  refillAt: null,
  store: [],
  level6CompletedTracked: false,
  shopUnlockedTracked: false
});
export function loadSave() {
  let s = blank();
  try {
    if (new URLSearchParams(location.search).has('reset')) localStorage.removeItem(KEY); // dev helper: open the game with ?reset to start from scratch
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && typeof raw === 'object') s = { ...s, ...raw };
    s.owned = (s.owned || []).filter((id) => COPIES.includes(id));
    s.store = (s.store || []).filter((id) => STORE.some((x) => x.id === id));
    s.hearts = Math.max(0, Math.min(MAX_HEARTS, Number.isFinite(s.hearts) ? s.hearts : MAX_HEARTS));
    s = { ...s, ...regen(s, Date.now()) }; // hearts that came back while the game was closed
  } catch { /* no saved game */ }
  // dev helper: ?debug&coins=5000
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('debug') && q.get('coins')) s.coins = Number(q.get('coins')) || 0;
  } catch { /* ignore */ }
  return s;
}
export function persist(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable */ } }
export function resetSave() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } return blank(); }

// Shared purchase rule (used by the Home shop and the in-game shop). Returns the changed fields or null.
export function purchase(state, id, flags, reach = 1) {
  const u = UPGRADES.find((x) => x.id === id); if (!u) return null;
  const c = cost(u, flags);
  const next = copiesOf(u).find((id) => !state.owned.includes(id)); // pieces you can buy more than once give the next copy
  if (!next || state.coins < c) return null;
  if (u.tier === 2 && tierOf(state.owned, reach) < 2) return null; // Level 2 pieces open once every Level 1 piece is bought (and the café has reached wall 2)
  track(state.bought ? 'upgrade_bought' : 'first_upgrade_bought', { id: u.id, cost: c });
  return { coins: state.coins - c, owned: [...state.owned, next], bought: true };
}

// The Sticker Shop opens once Level 12 is completed (at least one star on it). ?debug opens it for testing.
export let STICKER_LEVEL = 12;

export const setStickerLevel = (level) => {
  STICKER_LEVEL = level === 3 ? 3 : 12;
};
export const stickersOpen = (stars = {}) => (stars[STICKER_LEVEL] || 0) >= 1 || (() => { try { return new URLSearchParams(location.search).has('debug'); } catch { return false; } })();

// Buying a downloadable from the Home shop. Returns the changed fields or null.
export function purchaseStore(state, id) {
  const it = STORE.find((x) => x.id === id); if (!it) return null;
  if (!stickersOpen(state.stars)) return null; // locked until Level 12 is completed
  if ((state.store || []).includes(id) || state.coins < it.price) return null;
  track('store_bought', { id, price: it.price });
  return { coins: state.coins - it.price, store: [...(state.store || []), id] };
}

// Hearts that have come back by `now` (one per HEART_WAIT while below the maximum).
export function regen(s, now) {
  if (s.hearts >= MAX_HEARTS) return s.refillAt ? { refillAt: null } : {};
  const next = s.refillAt || now + HEART_WAIT;
  if (now < next) return s.refillAt ? {} : { refillAt: next };
  const gained = 1 + Math.floor((now - next) / HEART_WAIT);
  const hearts = Math.min(MAX_HEARTS, s.hearts + gained);
  return { hearts, refillAt: hearts >= MAX_HEARTS ? null : next + gained * HEART_WAIT };
}
// Lose one heart. The countdown for the next one starts now (if it is not already running).
export function loseHeart(s) {
  if (s.hearts <= 0) return {};
  return { hearts: s.hearts - 1, refillAt: s.refillAt || Date.now() + HEART_WAIT };
}
// Win one heart back (mini game).
export function gainHeart(s) {
  const hearts = Math.min(MAX_HEARTS, s.hearts + 1);
  return { hearts, refillAt: hearts >= MAX_HEARTS ? null : s.refillAt };
}
