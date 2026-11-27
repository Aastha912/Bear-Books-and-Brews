import { img } from './data.js';
import { sfx } from './sfx.js';
import { TARGET, TIME, REWARD } from './CoinGame.jsx';

// Dropdown under the gift button: shows the coin balance and what one game can win, with a Play button.
export default function CoinPopup({ coins, onPlay, onClose }) {
  return (
    <>
      <div className="pop-away coin-away" onClick={onClose} />
      <section className="drop coinpop" onClick={(e) => e.stopPropagation()}>
        <h3 className="display">Earn more coins</h3>
        <div className="cp-have"><small className="display">Your coins</small><div className="display"><img src={img('ui/coin')} alt="" />{coins}</div></div>
        <div className="cp-win"><small className="display">Win each game</small><div className="display"><img src={img('ui/coin')} alt="" />+{REWARD}</div></div>
        <p className="cp-rule">Match items and reach {TARGET} points in {TIME} seconds.</p>
        <button className="imgbtn display cp-play" style={{ backgroundImage: `url(${img('ui/btn_primary')})` }} onClick={() => { sfx.click(); onPlay(); }}>Play</button>
      </section>
    </>
  );
}
