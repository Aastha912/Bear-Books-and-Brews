
import { useEffect, useRef, useState } from 'react';
import Game from './Game.jsx';
import Landing from './Landing.jsx';
import Home from './Home.jsx';
import StagePopup from './StagePopup.jsx';
import LevelUp from './LevelUp.jsx';
import GameComplete from './GameComplete.jsx';
import {
loadSave, persist, purchase, purchaseStore, loseHeart,
gainHeart, regen, MAX_HEARTS, setStickerLevel, STICKER_LEVEL
} from './save.js';
import { initFlags, variant, track, shopUnlock, flush } from './flags.js';
import { BOOSTS, HOME_LEVELS, reachOf, tierOf } from './data.js';

function Stage({ children, back = '/assets/landing.webp', map = false }) {
  const [s, setS] = useState(1);

  useEffect(() => {
    const f = () => setS(Math.min(window.innerWidth / 1920, window.innerHeight / 1080));
    f();
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);

  return (
    <div className="viewport">
      <div className={'vback' + (map ? ' map' : '')}>
        <img src={back} alt="" />
      </div>
      <div className="vrays" />
      <div
        className="stage"
        style={{ transform: `translate(-50%,-50%) scale(${s})` }}
      >
        {children}
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState('landing');
  const [flags, setFlags] = useState(variant());
  const [shopVariant, setShopVariant] = useState('control');
  const [save, setSave] = useState(loadSave);

const level6Tracked = useRef(
  Boolean(save.level6CompletedTracked || (save.stars?.[6] || 0) >= 1)
);
  const shopUnlockedTracked = useRef(Boolean(save.shopUnlockedTracked));
  const allDoneShown = useRef(Boolean(save.allDone));
  const [day, setDay] = useState(1);
  const [run, setRun] = useState(0);
  const [stage, setStage] = useState(null);
  const [boost, setBoost] = useState({});
  const [boostPick, setBoostPick] = useState([]);
  const [levelUp, setLevelUp] = useState(null);
  const [celebrate, setCelebrate] = useState(false);
  const [shopOnHome, setShopOnHome] = useState(false);
  const [now, setNow] = useState(Date.now());

  // Prevent multiple experiment evaluations from rapid Play clicks.
  const playStarted = useRef(false);

  useEffect(() => {
    if (save.hearts >= MAX_HEARTS) return;

    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [save.hearts]);

  useEffect(() => {
    if (save.hearts < MAX_HEARTS && (!save.refillAt || now >= save.refillAt)) {
      update({ tickHearts: true });
    }
  }, [now, save.hearts, save.refillAt]);

  const heartWait = save.hearts >= MAX_HEARTS
    ? 0
    : Math.max(0, (save.refillAt || now) - now);

  const reach = reachOf(save.stars, save.owned);
  const tier = tierOf(save.owned, reach);
  const prevTier = useRef(tier);

  useEffect(() => {
    if (tier > prevTier.current) setLevelUp(tier);
    prevTier.current = tier;
  }, [tier]);

  // Drop picks the player can no longer afford.
  useEffect(() => {
    setBoostPick((p) => {
      let t = 0;
      const keep = p.filter((id) => {
        const c = BOOSTS.find((b) => b.id === id).cost;
        if (t + c > save.coins) return false;
        t += c;
        return true;
      });
      return keep.length === p.length ? p : keep;
    });
  }, [save.coins]);

  useEffect(() => {
    initFlags(() => setFlags(variant()));
  }, []);

  useEffect(() => {
    const f = () => flush();
    window.addEventListener('pagehide', f);
    return () => window.removeEventListener('pagehide', f);
  }, []);
// Merge progress from the game / home and save it on this device.
const update = (patch) => {
  let updatedPatch = { ...patch };

  // Track Level 6 completion only once per visitor.
  if (
    updatedPatch.star?.day === 6 &&
    updatedPatch.star.n >= 1 &&
    !level6Tracked.current
  ) {
    level6Tracked.current = true;
    track('level_6_completed', { stars: updatedPatch.star.n });
    updatedPatch.level6CompletedTracked = true;
  }

  // Track the first time the Sticker Shop becomes unlocked.
  if (
    updatedPatch.star?.day === STICKER_LEVEL &&
    updatedPatch.star.n >= 1 &&
    !shopUnlockedTracked.current
  ) {
    shopUnlockedTracked.current = true;
    track('shop_unlocked', { level: STICKER_LEVEL });
    updatedPatch.shopUnlockedTracked = true;
  }

  // Celebrate once when the last level is finished.
  if (
    updatedPatch.star?.day === HOME_LEVELS &&
    updatedPatch.star.n >= 1 &&
    !allDoneShown.current
  ) {
    allDoneShown.current = true;
    updatedPatch.allDone = true;
    track('all_levels_completed');
    setTimeout(() => setCelebrate(true), 2400);
  }

  setSave((p) => {
    const { star, lostHeart, gotHeart, tickHearts, ...rest } = updatedPatch;

    const n = {
      ...p,
      ...rest,
      ...(lostHeart ? loseHeart(p) : {}),
      ...(gotHeart ? gainHeart(p) : {}),
      ...(tickHearts ? regen(p, Date.now()) : {})
    };

    if (star) {
      n.stars = {
        ...p.stars,
        [star.day]: Math.max(p.stars[star.day] || 0, star.n)
      };
    }

    persist(n);
    return n;
  });
};
  const buy = (id) => {
    const r = purchase(save, id, flags, reach);
    if (r) update(r);
  };

  const buyStore = (id) => {
    const r = purchaseStore(save, id);
    if (r) update(r);
  };

  // Start a level after paying for selected boosts.
  const startLevel = (level, picked) => {
    const cost = BOOSTS
      .filter((b) => picked.includes(b.id))
      .reduce((n, b) => n + b.cost, 0);

    if (cost > save.coins || save.hearts <= 0) return;

    if (cost) update({ coins: save.coins - cost });

    if (picked.length) {
      track('boosts_used', { level, boosts: picked.join(',') });
    }

    track('level_started', { level });

    setBoost(Object.fromEntries(picked.map((id) => [id, true])));
    setBoostPick([]);
    setDay(level);
    setRun((n) => n + 1);
    setStage(null);
    setScreen('game');
  };

  // Evaluate the shop experiment when the player clicks Play.
  const handlePlay = async () => {
  if (playStarted.current) return;
  playStarted.current = true;

  track('play_clicked');

  try {
    const selected = await shopUnlock();
   const unlockLevel = selected === 'early_shop' ? 3 : 12;

setStickerLevel(unlockLevel);
setShopVariant(selected);

// If the player's existing progress already unlocked the shop:
if (
  (save.stars?.[unlockLevel] || 0) >= 1 &&
  !shopUnlockedTracked.current
) {
  shopUnlockedTracked.current = true;
  track('shop_unlocked', { level: unlockLevel });
  update({ shopUnlockedTracked: true });
}

    console.log('[Game] Assigned shop experiment:', selected);
  } catch (error) {
    console.error('Could not evaluate shop experiment:', error);
    setStickerLevel(12);
    setShopVariant('control');
  }

  setScreen('home');
};

  if (screen === 'landing') {
    return <Landing onPlay={handlePlay} />;
  }

  return (
    <Stage
      back={screen === 'home' ? '/assets/home/map.webp' : undefined}
      map={screen === 'home'}
    >
      {screen === 'home'
        ? (
          <Home
            save={save}
            onBuyStore={buyStore}
            onCoins={(n) => update({ coins: save.coins + n })}
            heartWait={heartWait}
            onHeart={() => update({ gotHeart: true })}
            flags={flags}
            boostPick={boostPick}
            setBoostPick={setBoostPick}
            onBuy={buy}
            onStage={(d) => setStage(d)}
            onBack={() => setScreen('landing')}
            shopFirst={shopOnHome}
            onShopOpened={() => setShopOnHome(false)}
          />
        )
        : (
          <Game
            key={run}
            hearts={save.hearts}
            flags={flags}
            reach={reach}
            start={{
              day,
              coins: save.coins,
              owned: save.owned,
              bought: save.bought,
              boost
            }}
            onSave={update}
            onHome={() => setScreen('home')}
            onNext={(d) => setStage(d)}
          />
        )}

      {levelUp != null && (
        <LevelUp tier={levelUp} onClose={() => setLevelUp(null)} />
      )}

      {celebrate && (
        <GameComplete
          onHome={() => {
            setCelebrate(false);
            setScreen('home');
          }}
          onShop={() => {
            setCelebrate(false);
            setShopOnHome(true);
            setScreen('home');
          }}
          onRestart={() => {
            setCelebrate(false);
            setScreen('home');
            setStage(1);
          }}
        />
      )}

      {stage != null && (
        <StagePopup
          hearts={save.hearts}
          heartWait={heartWait}
          level={stage}
          coins={save.coins}
          stars={save.stars[stage] || 0}
          flags={flags}
          picked={boostPick}
          setPicked={setBoostPick}
          onStart={startLevel}
          onClose={() => setStage(null)}
          onHome={screen === 'game'
            ? () => {
                setStage(null);
                setScreen('home');
              }
            : undefined}
        />
      )}
    </Stage>
  );
}
