import { useEffect, useRef, useState } from 'react';
import Game from './Game.jsx';
import Landing from './Landing.jsx';
import Home from './Home.jsx';
import StagePopup from './StagePopup.jsx';
import LevelUp from './LevelUp.jsx';
import { loadSave, persist, purchase, purchaseStore, loseHeart, gainHeart, regen, MAX_HEARTS } from './save.js';
import { initFlags, variant, track, firstSessionFlow, flush } from './flags.js';
import { BOOSTS, reachOf, tierOf } from './data.js';

function Stage({ children, back = '/assets/landing.webp', map = false }) {
  const [s, setS] = useState(1);
  useEffect(() => {
    const f = () => setS(Math.min(window.innerWidth / 1920, window.innerHeight / 1080));
    f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f);
  }, []);
  return <div className="viewport"><div className={'vback' + (map ? ' map' : '')}><img src={back} alt="" /></div><div className="vrays" /><div className="stage" style={{ transform: `translate(-50%,-50%) scale(${s})` }}>{children}</div></div>;
}

export default function App() {
  const [screen, setScreen] = useState('landing');
  const [flags, setFlags] = useState(variant());
  const [save, setSave] = useState(loadSave);
  const [day, setDay] = useState(1);
  const [run, setRun] = useState(0); // bumps on every level start so the game always begins fresh
  const [stage, setStage] = useState(null); // level whose stage popup is open
  const [boost, setBoost] = useState({});
  const [boostPick, setBoostPick] = useState([]); // boosts picked (gift popup or level popup), paid for when the level starts
  const [levelUp, setLevelUp] = useState(null); // café wall just reached (2 or 3)
  // hearts: 3 lives, a failed level costs one, one comes back every 30 min (or win one in the mini game)
  const [now, setNow] = useState(Date.now());
  useEffect(() => { if (save.hearts >= MAX_HEARTS) return; const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, [save.hearts]);
  useEffect(() => { if (save.hearts < MAX_HEARTS && (!save.refillAt || now >= save.refillAt)) update({ tickHearts: true }); }, [now, save.hearts, save.refillAt]);
  const heartWait = save.hearts >= MAX_HEARTS ? 0 : Math.max(0, (save.refillAt || now) - now);
  const reach = reachOf(save.stars, save.owned), tier = tierOf(save.owned, reach);
  const prevTier = useRef(tier);
  useEffect(() => { if (tier > prevTier.current) setLevelUp(tier); prevTier.current = tier; }, [tier]);
  // drop picks the player can no longer afford (e.g. after buying an upgrade)
  useEffect(() => { setBoostPick((p) => { let t = 0; const keep = p.filter((id) => { const c = BOOSTS.find((b) => b.id === id).cost; if (t + c > save.coins) return false; t += c; return true; }); return keep.length === p.length ? p : keep; }); }, [save.coins]);
  useEffect(() => { initFlags(() => setFlags(variant())); }, []);
  useEffect(() => { const f = () => flush(); window.addEventListener('pagehide', f); return () => window.removeEventListener('pagehide', f); }, []);
  // merge progress coming from the game / home (coins, owned pieces, level stars) and keep it on this device
  const update = (patch) => setSave((p) => {
    const { star, lostHeart, gotHeart, tickHearts, ...rest } = patch;
    const n = { ...p, ...rest, ...(lostHeart ? loseHeart(p) : {}), ...(gotHeart ? gainHeart(p) : {}), ...(tickHearts ? regen(p, Date.now()) : {}) };
    if (star) n.stars = { ...p.stars, [star.day]: Math.max(p.stars[star.day] || 0, star.n) };
    persist(n); return n;
  });
  const buy = (id) => { const r = purchase(save, id, flags, reach); if (r) update(r); };
  const buyStore = (id) => { const r = purchaseStore(save, id); if (r) update(r); };
  // START on the stage popup: pay for the picked boosts, then begin the level
  const startLevel = (level, picked) => {
    const cost = BOOSTS.filter((b) => picked.includes(b.id)).reduce((n, b) => n + b.cost, 0);
    if (cost > save.coins || save.hearts <= 0) return;
    if (cost) update({ coins: save.coins - cost });
    if (picked.length) track('boosts_used', { level, boosts: picked.join(',') });
    setBoost(Object.fromEntries(picked.map((id) => [id, true]))); setBoostPick([]);
    setDay(level); setRun((n) => n + 1); setStage(null); setScreen('game');
  };

if (screen === 'landing') return <Landing onPlay={() => {
  track('play_clicked');
  if (firstSessionFlow() === 'quickstart') startLevel(1, []);
  else setScreen('home');
}} />;  return (
    <Stage back={screen === 'home' ? '/assets/home/map.webp' : undefined} map={screen === 'home'}>
      {screen === 'home'
        ? <Home save={save} onBuyStore={buyStore} onCoins={(n) => update({ coins: save.coins + n })} heartWait={heartWait} onHeart={() => update({ gotHeart: true })} flags={flags} boostPick={boostPick} setBoostPick={setBoostPick} onBuy={buy} onStage={(d) => setStage(d)} onBack={() => setScreen('landing')} />
        : <Game key={run} hearts={save.hearts} flags={flags} reach={reach} start={{ day, coins: save.coins, owned: save.owned, bought: save.bought, boost }} onSave={update} onHome={() => setScreen('home')} onNext={(d) => setStage(d)} />}
      {levelUp != null && <LevelUp tier={levelUp} onClose={() => setLevelUp(null)} />}
      {stage != null && <StagePopup hearts={save.hearts} heartWait={heartWait} level={stage} coins={save.coins} stars={save.stars[stage] || 0} flags={flags} picked={boostPick} setPicked={setBoostPick} onStart={startLevel} onClose={() => setStage(null)} onHome={screen === 'game' ? () => { setStage(null); setScreen('home'); } : undefined} />}
    </Stage>
  );
}
