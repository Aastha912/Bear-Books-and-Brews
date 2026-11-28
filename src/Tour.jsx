import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { img } from './data.js';
import { STICKER_LEVEL } from './save.js';
import { sfx } from './sfx.js';

// First-time guided tour of the Home map. Each step spotlights one element ([data-tour="..."] in Home.jsx) and explains it.
// target = null -> centred card. The tour lives inside the 1920x1080 stage, so positions are converted to stage pixels.
export const TOUR_KEY = 'bbb-tour-v1';
export const tourDone = () => { try { return localStorage.getItem(TOUR_KEY) === '1' || new URLSearchParams(location.search).has('notour'); } catch { return false; } };
export const markTourDone = () => { try { localStorage.setItem(TOUR_KEY, '1'); } catch { /* ignore */ } };

const STEPS = [
  { target: null, hero: true, pic: 'owner_hello', title: 'Welcome to Bear Books & Brews!',
   text: (level) => `Buy sticker sheets, wallpapers and name labels with your coins, then download them. It opens after you complete Level ${level}.`,
    sub: 'Here is what we will look at together:',
    chips: [['coin', 'Coins'], ['heart_full', 'Hearts'], ['star_full', 'Stars'], ['paw_1', 'Levels'], ['plant', 'Upgrades']],
    note: 'It takes about a minute. Use Next or the arrow keys, and press Esc to skip any time.' },
  { target: 'coins', title: 'Your coins', text: 'Every guest you serve earns coins. Spend them on café upgrades and stickers.' },
  { target: 'hearts', title: 'Hearts', text: 'You get 3 hearts. A failed level costs one, and one comes back every 30 minutes. Tap it to win a heart back in a mini game.' },
  { target: 'stars', title: 'Stars', text: 'Serve fast to earn up to 3 stars on each level. This is your total. One star unlocks the next level.' },
  { target: 'levels', title: 'The level map', text: 'Each pad is a level. The bear marks where you are. Tap a pad to choose a level. Locked pads open when you earn a star on the one before.' },
  { target: 'start', title: 'Start Game', text: 'Press this to open the level briefing, pick optional boosts, and begin serving customers.' },
  { target: 'upgrades', title: 'Upgrades', text: 'Spend coins to add furniture to your café, one piece at a time. As it fills up, the café changes from run-down to cozy.' },
  { target: 'shop', title: 'Sticker Shop', text: 'Buy sticker sheets, wallpapers and name labels with your coins, then download them. It opens after you complete Level 12.' },
  { target: 'gift', title: 'Earn extra coins', text: 'Short on coins? Play the coin mini game here for a quick top-up.' },
  { target: 'help', title: 'How to play', text: 'Forgot the rules? This button explains how to serve your customers.' },
  { target: 'cards', title: 'Café cards', text: 'You collect a card each time your café grows to a new stage. Locked cards show what to do next.' },
  { target: 'owner', title: 'Meet the shopkeeper', text: 'Tap me any time to read about the bear who runs the café.' },
  { target: 'settings', title: 'Settings', text: 'Turn sound and shop reminders on or off here. You can also replay this tour from this menu.' },
  { target: null, pic: 'owner_excited', title: 'You are all set!', text: 'Pick a level and press Start Game. Have fun, and serve those guests fast!' },
];

const W = 1920, H = 1080, TW = 540, HW = 900;

export default function Tour({ onClose }) {
  const [i, setI] = useState(0);
  const [box, setBox] = useState(null); // spotlight rect in stage px
  const root = useRef(null);
  const step = STEPS[i];
const stepText =
  typeof step.text === 'function'
    ? step.text(STICKER_LEVEL)
    : step.text;
  const measure = useCallback(() => {
    if (!step.target) { setBox(null); return; }
    const el = document.querySelector(`[data-tour="${step.target}"]`), r0 = root.current;
    if (!el || !r0) { setBox(null); return; }
    const a = el.getBoundingClientRect(), b = r0.getBoundingClientRect(), k = b.width / W || 1;
    setBox({ x: (a.left - b.left) / k, y: (a.top - b.top) / k, w: a.width / k, h: a.height / k });
  }, [step]);

  useLayoutEffect(() => { measure(); const t = setTimeout(measure, 350); return () => clearTimeout(t); }, [measure]);
  useEffect(() => { window.addEventListener('resize', measure); return () => window.removeEventListener('resize', measure); }, [measure]);

  const finish = useCallback(() => { markTourDone(); onClose(); }, [onClose]);
  const next = useCallback(() => { sfx.click(); if (i >= STEPS.length - 1) finish(); else setI(i + 1); }, [i, finish]);
  const back = () => { sfx.click(); setI(Math.max(0, i - 1)); };
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') finish(); else if (e.key === 'ArrowRight' || e.key === 'Enter') next(); else if (e.key === 'ArrowLeft') back(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  });

  // tooltip position: beside the spotlight (below if it is in the top half, above otherwise), clamped to the stage
  const CW = step.hero ? HW : TW;
  let tx = (W - CW) / 2, ty = step.hero ? 300 : 400, by = null, arrow = null;
  if (box) {
    const pad = 14, cx = box.x + box.w / 2;
    tx = Math.max(24, Math.min(W - TW - 24, cx - TW / 2));
    if (box.y + box.h / 2 < H / 2) { ty = box.y + box.h + pad + 18; arrow = 'up'; } else { by = H - (box.y - pad - 18); arrow = 'down'; } // above: anchor the card's bottom edge so any text length fits
  }
  const last = i === STEPS.length - 1;
  return (
    <div className="tour" ref={root} role="dialog" aria-label="Home tour">
      <div className="tour-block" onClick={(e) => e.stopPropagation()} />
      {box ? <div className="tour-hole" style={{ left: box.x - 10, top: box.y - 10, width: box.w + 20, height: box.h + 20 }} /> : <div className="tour-dim" />}
      <div className={'tour-card' + (box ? '' : ' center') + (step.hero ? ' hero' : '')} style={by != null ? { left: tx, bottom: by, width: CW } : { left: tx, top: ty, width: CW }} key={i}>
        {arrow && <i className={'tour-arrow ' + arrow} style={{ left: Math.max(28, Math.min(TW - 28, (box.x + box.w / 2) - tx)) }} />}
        {step.hero && <b className="display tour-title tour-hero-title">{step.title}</b>}
        {step.hero && <p className="tour-intro">{stepText}</p>}
        <div className="tour-row">
        <img className="tour-pic" src={img('owner/' + (step.pic || 'owner_cafe'))} alt="" />
        <div className="tour-body">
          {!step.hero && <b className="display tour-title">{step.title}</b>}
          {!step.hero && <p>{stepText}</p>}
          {step.chips && <>
            <p className="tour-sub">{step.sub}</p>
            <div className="tour-chips">{step.chips.map(([ic, label]) => <span key={label}><img src={img('ui/' + ic)} alt="" />{label}</span>)}</div>
          </>}
          {step.note && <p className="tour-note">{step.note}</p>}
          <div className="tour-foot">
            <span className="tour-dots">{[0, 1, 2].map((o) => { const n = Math.max(0, Math.min(STEPS.length - 3, i - 1)) + o; return <i key={n} className={n === i ? 'on' : n < i ? 'seen' : ''} />; })}</span>
            <span className="tour-btns">
              {!last && <button className="tbtn ghost display" onClick={finish}>Skip</button>}
              {i > 0 && <button className="tbtn ghost display" onClick={back}>Back</button>}
              <button className="tbtn display" onClick={next}>{last ? 'Let’s go!' : i === 0 ? 'Start' : 'Next'}</button>
            </span>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
