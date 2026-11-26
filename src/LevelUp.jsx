import { useEffect } from 'react';
import { img, STAGES, WALL_LEVELS } from './data.js';
import { sfx } from './sfx.js';

// Shown when the café moves up a wall: your new café level card.
export default function LevelUp({ tier, onClose }) {
  useEffect(() => { sfx.star(2); const k = (e) => { if (e.key === 'Escape' || e.key === 'Enter') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  const first = tier === 1 ? 1 : WALL_LEVELS[tier - 2] + 1;
  return (
    <div className="overlay levelup-overlay" onClick={onClose}>
      <div className="levelup" onClick={(e) => e.stopPropagation()}>
        <img className="lu-burst" src={img('ui/coin_shower')} alt="" />
        <div className="lu-cong display">Congratulations!</div>
        <div className="lu-title display">Café level {tier}!</div>
        <img className="lu-card" src={img(`cards/cafe_level_${tier}`)} alt="" />
        <div className="lu-sub display">You earned a new card! Your café is now {STAGES[tier - 1]}{tier > 1 ? ` · levels ${first}-${WALL_LEVELS[tier - 1]}` : ''}</div>
        <button className="imgbtn display lu-btn" style={{ backgroundImage: `url(${img('ui/btn_primary')})` }} onClick={() => { sfx.click(); onClose(); }}>Awesome!</button>
      </div>
    </div>
  );
}
