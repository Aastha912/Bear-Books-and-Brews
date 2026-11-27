import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { img, sprite, ITEMS, PIECES, SLOTS, DOOR, DAY_LEN, goalOf, toStage, tierOf, shopTip, gatedAfter, BOOST_TIME, BOOST_PATIENCE, BOOST_COIN, HOME_LEVELS } from './data.js';
import PauseDialog from './PauseDialog.jsx';
import { purchase } from './save.js';
import Cafe from './Cafe.jsx';
import ShopGrid from './ShopGrid.jsx';
import { track } from './flags.js';
import { sfx, setSound, getSound, getReminders } from './sfx.js';

// The café owner beside the item tray: a face (public/assets/owner/owner_<face>.webp) and a little line for the dialogue cloud.
const IDLE = [
  ['hello', 'Pick an item, then tap the guest who ordered it!'], ['understanding', 'Quick service earns bigger tips!'],
  ['question', 'Check the order bubble above each guest.'], ['simple', 'Keep them smiling. Their patience runs out!'], ['excited', 'Serve fast to build a combo!'],
];
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];

const DEBUG = typeof location !== 'undefined' && new URLSearchParams(location.search).has('debug');

// Seats that are open right now: the first three, plus one for each seat piece bought (patio, nook, every Corner table).
const openSeats = (owned) => SLOTS.map((sl, i) => (!sl.need || owned.includes(sl.need) ? i : -1)).filter((i) => i >= 0);
const init = (st) => ({ day: st.day, t: DAY_LEN + (st.boost && st.boost.time ? BOOST_TIME : 0), len: DAY_LEN + (st.boost && st.boost.time ? BOOST_TIME : 0), boost: st.boost || {}, coins: st.coins, customers: [], spawnIn: 1, served: 0, lost: 0, earned: 0, owned: st.owned, phase: 'play', sel: null, paused: false, shop: false, nid: 1, bought: st.bought, stars: 0, fx: [], fid: 1, combo: 0, fresh: [] });

function reducer(s, a) {
  switch (a.type) {
    case 'tick': {
      if (s.paused || s.phase !== 'play') return s;
      const dt = 0.1; let lost = s.lost, nid = s.nid, spawnIn = s.spawnIn - dt, combo = s.combo, fid = s.fid;
      let fx = s.fx.map((f) => ({ ...f, life: f.life - dt })).filter((f) => f.life > 0);
      let customers = s.customers.map((c) => (c.leaveIn != null ? { ...c, leaveIn: c.leaveIn - dt } : { ...c, patience: c.patience - dt, shake: Math.max(0, (c.shake || 0) - dt) }))
        .filter((c) => {
          if (c.leaveIn != null) return c.leaveIn > 0;
          if (c.patience <= 0) { lost++; combo = 0; track('customer_lost', { cid: c.cid }); return false; } // leaves quietly: no broken-heart pop-up
          return true;
        });
      if (spawnIn <= 0) {
        const free = openSeats(s.owned).filter((i) => !customers.some((c) => c.slot === i));
        if (free.length) {
          const pool = ITEMS.filter((i) => !i.unlock || s.owned.includes(i.unlock));
          customers.push({ id: nid++, cid: 1 + Math.floor(Math.random() * 8), slot: free[Math.floor(Math.random() * free.length)], order: pool[Math.floor(Math.random() * pool.length)].k, patience: a.flags.patience + (s.boost.patience ? BOOST_PATIENCE : 0), max: a.flags.patience + (s.boost.patience ? BOOST_PATIENCE : 0) });
        }
        spawnIn = Math.max(1.5, 4 - s.day * 0.3) + Math.random() * 2;
      }
      const t = s.t - dt;
      if (t <= 0) {
        const g = goalOf(s.day); const stars = s.served >= g ? 3 : s.served >= g * 0.7 ? 2 : s.served >= g * 0.4 ? 1 : 0;
        track('day_completed', { day: s.day, served: s.served, stars });
        return { ...s, t: 0, customers: [], lost, phase: 'summary', stars, fx: [], combo: 0 };
      }
      return { ...s, t, customers, lost, spawnIn, nid, fx, fid, combo };
    }
    case 'pick': return { ...s, sel: s.sel === a.k ? null : a.k };
    case 'serve': {
      if (!s.sel || s.phase !== 'play' || s.paused) return s;
      const c = s.customers.find((x) => x.id === a.id); if (!c || c.leaveIn != null) return s;
      if (c.order === s.sel) {
        const gain = Math.round((ITEMS.find((i) => i.k === c.order).price + (c.patience > c.max * 0.66 ? 3 : 0)) * (s.boost.coin ? BOOST_COIN : 1));
        track('customer_served', { item: c.order, gain });
        const combo = s.combo + 1; let fid = s.fid;
        const fx = [...s.fx, { id: fid++, x: SLOTS[c.slot].x, y: SLOTS[c.slot].y - 205, text: `+${gain}`, kind: 'coin', life: 1.4 }, { id: fid++, x: SLOTS[c.slot].x, y: SLOTS[c.slot].y - 80, kind: 'burst', life: 0.9 }];
        if (combo >= 3) fx.push({ id: fid++, x: SLOTS[c.slot].x, y: SLOTS[c.slot].y - 255, text: `Combo x${combo}!`, kind: 'combo', life: 1.3 });
        return { ...s, sel: null, coins: s.coins + gain, earned: s.earned + gain, served: s.served + 1, combo, fx, fid, customers: s.customers.map((x) => (x.id === c.id ? { ...x, leaveIn: 0.9, happy: true } : x)) };
      }
      return { ...s, sel: null, combo: 0, fx: [...s.fx, { id: s.fid, x: SLOTS[c.slot].x, y: SLOTS[c.slot].y - 205, text: 'Oops!', kind: 'wrong', life: 1 }], fid: s.fid + 1, customers: s.customers.map((x) => (x.id === c.id ? { ...x, patience: x.patience - 4, shake: 0.5 } : x)) };
    }
    case 'buy': {
      const r = purchase(s, a.id, a.flags, a.reach); if (!r) return s;
      return { ...s, ...r, fresh: [...s.fresh, r.owned[r.owned.length - 1]] }; // the id of the piece (or table copy) just added
    }
    case 'next': track('next_day_clicked', { day: s.day }); track('day_started', { day: s.day + 1 });
      return { ...s, day: s.day + 1, t: DAY_LEN, len: DAY_LEN, boost: {}, customers: [], served: 0, lost: 0, earned: 0, spawnIn: 1, phase: 'play', sel: null, fx: [], combo: 0 };
    case 'shop': {
      if (a.v || !s.fresh.length) return { ...s, shop: a.v, paused: a.v };
      let fid = s.fid; const fx = [...s.fx];
      s.fresh.forEach((id) => {
        const u = PIECES.find((x) => x.copy === id); if (!u) return; // the first sprite of the piece marks where the sparkle goes
        const c = toStage(u.el.x + u.el.w / 2, u.el.y + u.el.h / 2);
        fx.push({ id: fid++, x: c.x, y: c.y + 40, kind: 'burst', life: 0.9 });
      });
      return { ...s, shop: false, paused: false, fresh: [], fx, fid };
    }
    case 'restart': track('level_restarted', { day: s.day }); return init({ day: s.day, coins: s.coins - s.earned, owned: s.owned, bought: s.bought, boost: {} });
    case 'pause': return { ...s, paused: !s.paused };
    default: return s;
  }
}

export default function Game({ hearts = 3, flags, start, reach, onSave, onHome, onNext }) {
  const [s, d] = useReducer(reducer, start, init);
  const [muted, setMuted] = useState(!getSound());
  // leaving a level before it ends (Home / Restart) costs a heart too, so players cannot dodge the penalty
  const quit = () => { if (s.phase === 'play' && !heartSpent.current) { heartSpent.current = true; onSave({ lostHeart: true }); } };
  const heartSpent = useRef(false); // a failed level costs exactly one heart
  useEffect(() => { setSound(!muted); }, [muted]);
  useEffect(() => { track('day_started', { day: start.day }); if (start.day === 1) track('level_started', { day: 1 }); }, []);  useEffect(() => { onSave({ coins: s.coins, owned: s.owned, bought: s.bought }); }, [s.coins, s.owned, s.bought]);
  useEffect(() => { if (s.phase === 'summary') { onSave({ star: { day: s.day, n: s.stars } }); if (s.stars === 0 && !heartSpent.current) { heartSpent.current = true; onSave({ lostHeart: true }); } if (s.day === 1 && s.stars >= 1) track('level_completed', { day: 1 }); } }, [s.phase]);  useEffect(() => { const id = setInterval(() => d({ type: 'tick', flags }), 100); return () => clearInterval(id); }, [flags]);
  useEffect(() => { const k = (e) => { if (e.key === 'Escape' && !e.repeat) d({ type: 'pause' }); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  useEffect(() => {
    if (s.phase !== 'summary') return;
    const ts = s.stars ? [...Array(s.stars)].map((_, i) => setTimeout(() => sfx.star(i), 500 + i * 350)) : [setTimeout(sfx.lost, 500)];
    return () => ts.forEach(clearTimeout);
  }, [s.phase]);

  const [buddy, setBuddy] = useState({ face: 'hello', text: `Level ${start.day}! Let's serve some happy guests!`, n: 0 });
  const talkUntil = useRef(Date.now() + 4200), idleAt = useRef(0), talkT = useRef(null), seen = useRef({ served: 0, lost: 0 }), sRef = useRef(s);
  sRef.current = s;
  const say = useCallback((face, text, ms = 2600) => {
    talkUntil.current = Date.now() + ms; clearTimeout(talkT.current);
    setBuddy((b) => ({ face, text, n: b.n + 1 }));
    talkT.current = setTimeout(() => { const [f, t] = IDLE[idleAt.current]; setBuddy((b) => ({ face: f, text: t, n: b.n + 1 })); }, ms);
  }, []);
  useEffect(() => { const id = setInterval(() => { // every few seconds, if nothing else is being said, give a new tip
    const c = sRef.current; if (Date.now() < talkUntil.current || c.phase !== 'play' || c.paused || c.shop) return;
    idleAt.current = (idleAt.current + 1) % IDLE.length; const [f, t] = IDLE[idleAt.current]; setBuddy((b) => ({ face: f, text: t, n: b.n + 1 }));
  }, 7000); return () => { clearInterval(id); clearTimeout(talkT.current); }; }, []);
  useEffect(() => { if (s.served > seen.current.served) say(s.combo >= 3 ? 'excited' : 'lovely', s.combo >= 3 ? `Combo x${s.combo}! You're on fire!` : pickOne(['Yum! Thank you!', 'Perfect order!', 'They loved it!', 'Fresh and fast!']), 2300); seen.current.served = s.served; }, [s.served]);
  useEffect(() => { if (s.lost > seen.current.lost) say('cry', pickOne(['Oh no, a guest left...', 'Too slow! They walked out.']), 2600); seen.current.lost = s.lost; }, [s.lost]);
  const hurry = s.t < 10 && s.phase === 'play';
  useEffect(() => { if (hurry) say('shock', 'Hurry! Time is almost up!', 3200); }, [hurry]);

  // shop reminder toast (like the Home page): shows now and then while playing
  const tip = shopTip(s.owned, s.coins, reach, flags);
  const [tipOn, setTipOn] = useState(false);
  useEffect(() => { let off; const show = () => { setTipOn(true); off = setTimeout(() => setTipOn(false), 7000); }; const first = setTimeout(show, 12000); const id = setInterval(() => { clearTimeout(off); show(); }, 30000); return () => { clearTimeout(first); clearInterval(id); clearTimeout(off); }; }, []);
  const goal = goalOf(s.day), tier = tierOf(s.owned, reach);
  const lockNext = s.phase === 'summary' && s.stars > 0 && gatedAfter(s.day, s.owned);
  const items = ITEMS.filter((i) => !i.unlock || s.owned.includes(i.unlock));
  const btn = (n) => ({ backgroundImage: `url(${img('ui/' + n)})` });
  const pick = (k) => { sfx.pick(); if (s.day <= 2 && s.sel !== k) say('understanding', 'Now tap the guest who ordered it!', 1800); d({ type: 'pick', k }); };
  const serve = (c) => {
    if (!s.sel || c.happy || s.paused || s.phase !== 'play') return;
    if (s.sel === c.order) sfx.coin(); else { sfx.wrong(); say('shock', 'Oops! That’s not their order.', 2300); }
    d({ type: 'serve', id: c.id });
  };
  const buy = (u, own, can) => {
    if (own) return;
    if (!can) { sfx.wrong(); return; }
    sfx.buy(); d({ type: 'buy', id: u.id, flags, reach });
  };
  const lowTime = s.t < 10 && s.phase === 'play';

  return (
    <div className="screen game">
      <div className="iso"><Cafe owned={s.owned} tier={tier} /></div>
      {s.customers.map((c) => {
        const f = c.patience / c.max, it = ITEMS.find((i) => i.k === c.order), sl = SLOTS[c.slot];
        return (
          <div key={c.id} className={'cust' + (s.sel && !c.happy ? ' armed' : '')} style={{ left: sl.x, top: sl.y, zIndex: sl.y, '--dx': `${DOOR.x - sl.x}px`, '--dy': `${DOOR.y - sl.y}px` }} onClick={() => serve(c)}>
            <div className={'inner' + (c.shake > 0 ? ' shake' : '') + (c.happy ? ' leaving' : '')}>
              {!c.happy && (
                <div className="bubble" style={{ backgroundImage: `url(${img('items/order_bubble')})` }}>
                  <img src={img(it.p)} alt="" />
                </div>
              )}
              <div className="walker"><img className="spr" style={{ animationDelay: `${-(c.id % 5) * 0.45}s` }} src={sprite(c.cid, c.happy ? 'happy' : f < 0.34 ? 'angry' : 'normal')} alt="" /></div>
              {!c.happy && <div className="pat"><i style={{ width: `${Math.max(0, f) * 100}%` }} className={f > 0.66 ? 'g' : f > 0.33 ? 'y' : 'r'} /></div>}
            </div>
          </div>
        );
      })}
      {s.fx.map((f) => f.kind === 'burst'
        ? <img key={f.id} className="fx burst" src={img('ui/coin_shower')} style={{ left: f.x, top: f.y }} alt="" />
        : <div key={f.id} className={'fx ' + f.kind} style={{ left: f.x, top: f.y }}>{f.kind === 'coin' && <img src={img('ui/coin')} alt="" />}{f.text}</div>)}
      <div className="buddy" style={{ backgroundImage: `url(${img('ui/dialogue_cloud')})` }}>
        <div className="buddy-text display" key={buddy.n}>{buddy.text}</div>
        <div className="buddy-face"><img key={'b' + buddy.n} src={img(`owner/owner_${buddy.face}`)} alt="" /></div>
      </div>
      {tip && tipOn && getReminders() && s.phase === 'play' && !s.paused && !s.shop && (
        <button className="shoptip ingame display" onClick={() => { sfx.click(); d({ type: 'shop', v: true }); }} key={tip.name + tip.coins}>
          <img src={img('owner/owner_excited')} alt="" />
          <span>{tip.afford ? `You have ${tip.coins} coins! Grab the ${tip.name} (${tip.price}) from Upgrades!` : `Only ${tip.need} more coins for the ${tip.name}!`}</span>
        </button>
      )}
      <div className="tray">
        {items.map((i) => (
          <div key={i.k} className={'slot' + (s.sel === i.k ? ' on' : '')} onClick={() => pick(i.k)}>
            <img src={img(i.p)} alt="" />
            <span className="price"><img src={img('ui/coin')} alt="" />{i.price}</span>
          </div>
        ))}
      </div>
      {s.day === 1 && s.t > s.len - 12 && <div className="tip"><div className="tooltip" style={{ backgroundImage: `url(${img('ui/tooltip')})` }}>Pick an item, then tap the customer who ordered it!</div><img src={img('ui/hand_pointer')} alt="" /></div>}
      <div className="hud">
        <div className="pill"><img src={img('ui/coin')} alt="" /><b className="display" key={s.coins}>{s.coins}</b></div>
        {s.combo >= 2 && <div className="combo display" key={s.combo}><img className="crown" src={img('icons/crown')} alt="" />x{s.combo}</div>}
        <div className={'timer display' + (lowTime ? ' low' : '')} style={{ backgroundImage: `url(${img('ui/timer_bar')})` }}>
          <div className="tm-text"><span className="tm-name">Level {s.day}</span><small className="tm-served">Served {s.served}/{goal}</small></div>
          <div className="tm-track">
            <i style={{ width: `${Math.min(100, (s.t / s.len) * 100)}%` }} />
            <span className="tm-time">{Math.max(0, Math.ceil(s.t))}s</span>
          </div>
          <div className="tm-clock" style={{ backgroundImage: `url(${img('ui/timer_bar')})` }} />
        </div>
        <button className="imgbtn" style={btn('btn_primary')} onClick={() => { sfx.click(); d({ type: 'shop', v: true }); }}>Upgrades</button>
        <button className="imgbtn sec" style={btn('btn_secondary')} onClick={() => { sfx.click(); d({ type: 'pause' }); }}>{s.paused ? 'Resume' : 'Pause'}</button>
        <button className="round" onClick={() => setMuted(!muted)} aria-label="Toggle sound"><img src={img(muted ? 'ui/icon_sound_off' : 'ui/icon_sound_on')} alt="" /></button>
        <button className="round" onClick={() => { sfx.click(); quit(); onHome(); }} aria-label="Home"><img src={img('icons/house')} alt="" /></button>
      </div>
      {DEBUG && <div className="debug">patience {flags.patience}s · first upgrade {flags.firstCost} coins</div>}
      {s.paused && !s.shop && s.phase === 'play' && <PauseDialog muted={muted} onSound={() => setMuted(!muted)} onContinue={() => { sfx.click(); d({ type: 'pause' }); }} onRestart={() => { sfx.click(); if (s.phase === 'play') { onSave({ lostHeart: true }); if (hearts <= 1) { onHome(); return; } } d({ type: 'restart' }); }} onHome={() => { sfx.click(); quit(); onHome(); }} />}
      {s.shop && (
        <div className="overlay">
          <div className="shop">
            <img className="x" src={img('icons/close')} onClick={() => { sfx.click(); d({ type: 'shop', v: false }); }} alt="" />
            <h2 className="display">Upgrades</h2>
            <div className="pill wallet"><img src={img('ui/coin')} alt="" /><b className="display">{s.coins}</b></div>
            <ShopGrid coins={s.coins} owned={s.owned} flags={flags} reach={reach} onBuy={buy} />
          </div>
        </div>
      )}
      {s.phase === 'summary' && (
        <div className="overlay">
          {s.stars === 3 && <img className="shower" src={img('ui/coin_shower')} alt="" />}
          <div className="stagebox sumbox">
            <div className="sg-top" /><div className="sg-mid" /><div className="sg-bot" />
            <div className="sg-in">
              <div className="st display">Level {s.day} done!</div>
              <div className="stars">{[0, 1, 2].map((i) => <img key={i} className={i < s.stars ? 'got' : ''} style={{ animationDelay: `${0.45 + i * 0.35}s` }} src={img(i < s.stars ? 'ui/star_full' : 'ui/star_empty')} alt="" />)}</div>
              <img className="sb-bear" src={img(s.stars >= 2 ? 'owner/owner_excited' : 'owner/owner_cry')} alt="" />
              <div className="sb-desc display">{['So close!', 'Nice work!', 'Great job!', 'Perfect service!'][s.stars]}</div>
              {lockNext && <div className="sb-lock display">Collect all Level {s.day <= 6 ? 1 : 2} items in the shop to unlock Level {s.day + 1}!</div>}
              <div className={'sb-mission' + (s.stars === 0 ? ' four' : '')}>
                <div className="sb-tag display" style={{ backgroundImage: `url(${img('ui/btn_primary')})` }}>RESULTS</div>
                <div className="chip"><img className="guest" src={sprite(3, 'happy')} alt="" /><b className="display">{s.served}/{goal}</b><small>Served</small></div>
                <div className="chip coinchip"><img src={img('ui/coin')} alt="" /><b className="display">+{s.earned}</b><small>Coins</small></div>
                <div className="chip"><img src={img('icons/star')} alt="" /><b className="display">{s.stars}/3</b><small>Stars</small></div>
                {s.stars === 0 && <div className="chip heartchip"><img src={img('ui/heart_empty')} alt="" /><b className="display">-1</b><small>Heart</small></div>}
              </div>
              <div className="sb-actions">
                <button className="imgbtn sec sb-home" style={btn('btn_secondary')} onClick={() => { sfx.click(); onHome(); }} aria-label="Home"><img className="hico" src={img('icons/house')} alt="" /></button>
                <button className="imgbtn sec sb-home" style={btn('btn_secondary')} onClick={() => { sfx.click(); onNext(s.day); }} aria-label="Retry"><img className="hico" src={img('icons/retry')} alt="" /></button>
                {lockNext
                  ? <button className="imgbtn display sb-next" style={btn('btn_primary')} onClick={() => { sfx.click(); onHome(); }}>Go to Shop</button>
                  : <button className="imgbtn display sb-next" style={btn('btn_primary')} onClick={() => { sfx.day(); onNext(s.stars === 0 ? s.day : Math.min(HOME_LEVELS, s.day + 1)); }}>{s.stars === 0 ? 'Try Again' : s.day >= HOME_LEVELS ? 'Play Again' : 'Next Level'}</button>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
