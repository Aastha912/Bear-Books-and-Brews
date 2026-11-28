
import flagsmith from '@flagsmith/flagsmith';

const DEF = {
  first_upgrade_cost: 100,
  customer_patience: 45,
};

const get = (k) => {
  try {
    const n = Number(flagsmith.getValue(k));
    return n > 0 ? n : DEF[k];
  } catch {
    return DEF[k];
  }
};

export const variant = () => ({
  patience: get('customer_patience'),
  firstCost: get('first_upgrade_cost'),
});

// Keep the same anonymous visitor ID across sessions.
const visitorId = () => {
  try {
    let id = localStorage.getItem('bbb-visitor-id');

    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('bbb-visitor-id', id);
    }

    return id;
  } catch {
    return 'anon-' + Math.random().toString(36).slice(2);
  }
};

let flagsReady = false;
let initPromise = null;
let assignedShopVariant = 'control';

export function initFlags(onChange = () => {}) {
  const environmentID = import.meta.env.VITE_FLAGSMITH_ENV_ID;

  if (!environmentID) {
    console.warn('Flagsmith environment key is missing.');
    return Promise.resolve(false);
  }

  if (initPromise) return initPromise;

  initPromise = flagsmith.init({
    environmentID,
    identity: visitorId(),
    enableEvents: true,
    onChange: () => {
      flagsReady = true;
      onChange();
    },
  }).then(() => {
    flagsReady = true;
    onChange();
    return true;
  }).catch((error) => {
    console.error('Flagsmith initialization failed:', error);
    return false;
  });

  return initPromise;
}

// Call this once when the player clicks Play.
// getExperimentFlag records the experiment exposure.

export async function shopUnlock() {
  try {
    if (initPromise) {
      const ready = await Promise.race([
        initPromise,
        new Promise((resolve) => setTimeout(() => resolve(false), 1500))
      ]);

      if (!ready || !flagsReady) {
        assignedShopVariant = 'control';
        return 'control';
      }
    }

    if (!flagsReady) return 'control';

    const flag = flagsmith.getExperimentFlag('shop_unlock');

    if (!flag || !flag.enabled) return 'control';

    let value = flag.value;

    if (typeof value === 'string') {
      try {
        value = JSON.parse(value);
      } catch {
        // Keep the original string if it is not JSON.
      }
    }

    const label = String(flag.variant || '').toLowerCase();

    assignedShopVariant =
      value?.name === 'early_shop' || label === 'early_shop'
        ? 'early_shop'
        : 'control';

    console.log('[Flagsmith] Shop variation:', assignedShopVariant);

    return assignedShopVariant;
  } catch (error) {
    console.error('Shop experiment evaluation failed:', error);
    assignedShopVariant = 'control';
    return 'control';
  }
}

export const unlockLevel = () =>
  assignedShopVariant === 'early_shop' ? 3 : 12;

export function track(name, data = {}) {
  console.debug('[event]', name, data);

  try {
    flagsmith.trackEvent(name, data);
  } catch (error) {
    console.error('Event tracking failed:', error);
  }
}

export const flush = () => {
  try {
    return flagsmith.flushEvents();
  } catch (error) {
    console.error('Event flush failed:', error);
  }
};
