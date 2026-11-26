import flagsmith from 'flagsmith';
const DEF = { first_upgrade_cost: 100, customer_patience: 45 };
const get = (k) => { try { const n = Number(flagsmith.getValue(k)); return n > 0 ? n : DEF[k]; } catch { return DEF[k]; } };
export const variant = () => ({ patience: get('customer_patience'), firstCost: get('first_upgrade_cost') });
export function initFlags(onChange) {
  const environmentID = import.meta.env.VITE_FLAGSMITH_ENV_ID;
  if (!environmentID) return;
  let identity = 'anon';
  try { identity = localStorage.getItem('uid') || crypto.randomUUID(); localStorage.setItem('uid', identity); } catch {}
  Promise.resolve(flagsmith.init({ environmentID, identity, onChange: () => onChange() })).then(onChange).catch(() => {});
}
// Send game events here. TODO: replace console with Flagsmith's experimentation event call (see their docs).
export function track(name, data = {}) { console.debug('[event]', name, data); }
