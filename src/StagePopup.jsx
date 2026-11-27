import { useEffect, useState } from 'react';
import { img, goalOf, DAY_LEN, sprite } from './data.js';
import BoostPicker, { boostTotal } from './BoostPicker.jsx';
import { sfx, setSound, getSound } from './sfx.js';

const fmtW = (ms) => { const t = Math.ceil(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// Pre-level popup: mission, optional boosts, START.
export default function StagePopup({ hearts = 3, heartWait = 0, level, coins, stars = 0, flags, picked, setPicked, onStart, onClose, onHome }) {
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  const [muted, setMuted] = useState(!getSound());
  const toggleSound = () => { setSound(muted); setMuted(!muted); if (muted) sfx.click(); };
  const goal = goalOf(level);
  const total = boostTotal(picked);
  const noHearts = hearts <= 0;
  const start = () => { if (noHearts) return; sfx.day(); onStart(level, picked); };
  return (
    <div className="overlay stage-overlay" onClick={onClose}>
      <div className="sg2" onClick={(e) => e.stopPropagation()}>
        <div className="sg2-bar">
          <div className="sg2-title display"><i />Level {level}<img src={img('ui/paw_1')} alt="" /></div>
          <button className="round sg2-snd" onClick={toggleSound} aria-label="Toggle sound"><img src={img(muted ? 'ui/icon_sound_off' : 'ui/icon_sound_on')} alt="" /></button>
          <div className="sg2-stats">
            <span className="sg2-pill"><img src={img('ui/heart_full')} alt="" /><b className="display">{hearts}</b></span>
            <span className="sg2-pill"><img src={img('ui/coin')} alt="" /><b className="display">{coins - total}</b></span>
          </div>
          <div className="sg2-pills">
            <img className="sg2-x" src={img('icons/close')} onClick={() => { sfx.click(); onClose(); }} alt="Close" />
          </div>
        </div>

        <div className="sg2-body">
          <div className="sg2-left">
            <div className="sg2-bubble">
              <div className="sg2-tag display">MISSION</div>
              <div className="sg2-goal display">Serve {goal} happy guests!</div>
              <p>Pick the right item, then tap the guest who ordered it. Quick service earns tips.</p>
              <div className="sg2-chips">
                <div><img src={img('icons/clock')} alt="" /><b className="display">{fmt(DAY_LEN)}</b><small>Time</small></div>
                <div><img src={sprite(3, 'happy')} alt="" /><b className="display">×{goal}</b><small>Serve</small></div>
                <div><img src={img('icons/star')} alt="" /><b className="display">{Math.ceil(goal * 0.7)}</b><small>2 stars</small></div>
                <div><img src={img('icons/heart')} alt="" /><b className="display">{flags.patience}s</b><small>Patience</small></div>
              </div>
            </div>
            <img className="sg2-bear" src={img('owner/owner_cafe')} alt="" />
          </div>

          <div className="sg2-right">
            <BoostPicker coins={coins} picked={picked} setPicked={setPicked} />
            <div className="sg2-actions">
              {onHome && <button className="imgbtn sec display sg2-home" style={{ backgroundImage: `url(${img('ui/btn_secondary')})` }} onClick={() => { sfx.click(); onHome(); }}><img className="hico" src={img('icons/house')} alt="" />Home</button>}
              <button className="sg2-start imgbtn display" onClick={start} disabled={noHearts} style={{ backgroundImage: `url(${img(noHearts ? 'ui/btn_disabled' : 'ui/btn_primary')})` }}>START</button>
              {noHearts && <div className="nohearts display"><img src={img('ui/heart_empty')} alt="" />No hearts! Next heart in {fmtW(heartWait)} - or win one on the map</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
