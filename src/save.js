import { COPIES, UPGRADES, cost, copiesOf, tierOf } from './data.js';
import { track } from './flags.js';

const KEY = 'bbb-save-v2'; // v2: new 16-level shop. Old (v1) saves are ignored - they were from the 8-level game
const blank = () => ({ coins: 0, owned: [], bought: false, stars: {} });

export function loadSave() {
  let s = blank();
  try {
    if (new URLSearchParams(location.search).has('reset')) localStorage.removeItem(KEY); // dev helper: open the game with ?reset to start from scratch
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && typeof raw === 'object') s = { ...s, ...raw };
    s.owned = (s.owned || []).filter((id) => COPIES.includes(id));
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
