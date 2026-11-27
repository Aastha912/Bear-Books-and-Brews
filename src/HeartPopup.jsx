import { img } from './data.js';
import { sfx } from './sfx.js';

const MAX = 3;
const fmt = (ms) => { const t = Math.ceil(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };

// Shows how many hearts the player has, and a Play button that opens the heart mini game.
export default function HeartPopup({ hearts, wait, onPlay, onClose }) {
  const full = hearts >= MAX;
  return (
    <>
      <div className="pop-away" onClick={onClose} />
      <section className="hrt" onClick={(e) => e.stopPropagation()}>
        <h2 className="display">Your hearts</h2>
        <div className="hrt-row">{[0, 1, 2].map((i) => <img key={i} className={i < hearts ? 'on' : ''} src={img(i < hearts ? 'ui/heart_full' : 'ui/heart_empty')} alt="" />)}</div>
        <p className="hrt-note">{full ? 'Your hearts are full!' : <>Next heart in <b className="display">{fmt(wait)}</b></>}</p>
        <p className="hrt-rule">A failed level, or leaving one before it ends, costs 1 heart.</p>
        <button className="imgbtn display hrt-play" disabled={full} style={{ backgroundImage: `url(${img(full ? 'ui/btn_disabled' : 'ui/btn_primary')})` }} onClick={() => { if (!full) { sfx.click(); onPlay(); } }}>{full ? 'Hearts full' : 'Win a heart'}</button>
      </section>
    </>
  );
}
