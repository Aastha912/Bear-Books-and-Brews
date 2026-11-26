import { useEffect } from 'react';
import { img, goalOf, DAY_LEN, sprite } from './data.js';
import BoostPicker, { boostTotal } from './BoostPicker.jsx';
import { sfx } from './sfx.js';

const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// Pre-level popup: mission, optional boosts, START.
export default function StagePopup({ level, coins, stars = 0, flags, picked, setPicked, onStart, onClose, onHome }) {
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  const goal = goalOf(level);
  const total = boostTotal(picked);
  const start = () => { sfx.day(); onStart(level, picked); };
  return (
    <div className="overlay stage-overlay" onClick={onClose}>
      <div className="sg2" onClick={(e) => e.stopPropagation()}>
        <div className="sg2-bar">
          <div className="sg2-title display"><i />Level {level}<img src={img('ui/paw_1')} alt="" /></div>
          <div className="sg2-pills">
            <span className="sg2-pill"><img src={img('ui/coin')} alt="" /><b className="display">{coins - total}</b></span>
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
            <img className="sg2-bear" src={img('owner/owner_hello')} alt="" />
          </div>

          <div className="sg2-right">
            <BoostPicker coins={coins} picked={picked} setPicked={setPicked} />
            <div className="sg2-actions">
              {onHome && <button className="imgbtn sec display sg2-home" style={{ backgroundImage: `url(${img('ui/btn_secondary')})` }} onClick={() => { sfx.click(); onHome(); }}><img className="hico" src={img('icons/house')} alt="" />Home</button>}
              <button className="sg2-start imgbtn display" style={{ backgroundImage: `url(${img('ui/btn_primary')})` }} onClick={start}>START</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
