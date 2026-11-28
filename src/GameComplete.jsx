import { useEffect } from 'react';
import { img } from './data.js';
import { sfx } from './sfx.js';

// Shown once, after the player finishes the last level.
export default function GameComplete({ onHome, onShop, onRestart }) {
  useEffect(() => { sfx.star(2); }, []);
  const go = (fn) => () => { sfx.click(); fn(); };
  return (
    <div className="overlay complete-overlay">
      <div className="gc">
        <div className="gc-card">
        <img className="gc-art" src={img('ui/complete')} alt="" />
        <img className="lu-burst" src={img('ui/coin_shower')} alt="" />

        <div className="gc-text">
          <div className="gc-stars">
            {[0, 1, 2].map((i) => (
              <span key={i} className={'gcs s' + (i + 1)}>
                <img src={img('ui/star_full')} alt="" style={{ animationDelay: `${0.5 + i * 0.25}s` }} />
              </span>
            ))}
          </div>
          <svg className="gc-arc" viewBox="0 0 640 100" aria-label="Congratulations!">
            <path id="gcArc" d="M 20 88 Q 320 28 620 88" fill="none" />
            <text className="display">
              <textPath href="#gcArc" startOffset="50%" textAnchor="middle">Congratulations!</textPath>
            </text>
          </svg>
          <div className="gc-msg display">You completed all the levels!</div>
        </div>

        <div className="gc-shop">
          <button className="imgbtn display gc-shopbtn" style={{ backgroundImage: `url(${img('ui/btn_primary')})` }} onClick={go(onShop)}>Shop</button>
          <div className="gc-shoptxt display">You can buy things from our shop if you haven't visited it yet.</div>
        </div>
        </div>

        <div className="gc-actions">
          <button className="imgbtn sec display lu-btn" style={{ backgroundImage: `url(${img('ui/btn_secondary')})` }} onClick={go(onHome)}>Go Home</button>
          <button className="imgbtn display lu-btn" style={{ backgroundImage: `url(${img('ui/btn_primary')})` }} onClick={go(onRestart)}>Restart Game</button>
        </div>
      </div>
    </div>
  );
}
