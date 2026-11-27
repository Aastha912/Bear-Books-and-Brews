import flagsmith from '@flagsmith/flagsmith';

const DEF = { first_upgrade_cost: 100, customer_patience: 45 };
const get = (k) => { try { const n = Number(flagsmith.getValue(k)); return n > 0 ? n : DEF[k]; } catch { return DEF[k]; } };
export const variant = () => ({ patience: get('customer_patience'), firstCost: get('first_upgrade_cost') });

const visitorId = () => {
  try {
    let id = localStorage.getItem('bbb-visitor-id');
    if (!id) { id = crypto.randomUUID(); localStorage.setItem('bbb-visitor-id', id); }
    return id;
  } catch { return 'anon-' + Math.random().toString(36).slice(2); }
};

export function initFlags(onChange) {
  const environmentID = import.meta.env.VITE_FLAGSMITH_ENV_ID;
  if (!environmentID) return;
  Promise.resolve(flagsmith.init({ environmentID, identity: visitorId(), enableEvents: true, onChange: () => onChange() }))
    .then(onChange).catch(() => {});
}

// which version this visitor gets (falls back to control)
export function firstSessionFlow() {
  try {
    const f = flagsmith.getExperimentFlag('first_session_flow');
    return f && f.enabled ? f.variant : 'control';
  } catch { return 'control'; }
}

export function track(name, data = {}) {
  console.debug('[event]', name, data);
  try { flagsmith.trackEvent(name, data); } catch {}
}
export const flush = () => { try { return flagsmith.flushEvents(); } catch {} };