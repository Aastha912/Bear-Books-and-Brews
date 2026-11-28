import { useEffect } from 'react';
import { img } from './data.js';
import { sfx } from './sfx.js';

// Shown once, after the player finishes the last level.
export default function GameComplete({ onHome, onStart }) {
  useEffect(() => { sfx.star(2); }, []);
  return (
    <div className="overlay complete-overlay">
      <div className="gc">
        <img className="gc-art" src={img('ui/complete')} alt="" />
        <img className="lu-burst" src={img('ui/coin_shower')} alt="" />
        <div className="gc-text">
          <div className="gc-cong display">Congratulations!</div>
          <div className="gc-msg display">You completed all the levels! You can buy things from our shop if you haven't visited it yet.</div>
        </div>
        <div className="gc-actions">
          <button className="imgbtn sec display lu-btn" style={{ backgroundImage: `url(${img('ui/btn_secondary')})` }} onClick={() => { sfx.click(); onHome(); }}>Go Home</button>
          <button className="imgbtn display lu-btn" style={{ backgroundImage: `url(${img('ui/btn_primary')})` }} onClick={() => { sfx.click(); onStart(); }}>Start Game</button>
        </div>
      </div>
    </div>
  );
}
