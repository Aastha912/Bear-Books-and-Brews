import { img, PIECES, WALLS, LAMP_GLOWS, hidden } from './data.js';

// The isometric café: the wall for the current tier + every piece bought so far. Drawn in 1920x1080 scene coordinates.
export default function Cafe({ owned, tier = 1 }) {
  const w = WALLS[tier - 1], gone = hidden(owned);
  return (
    <>
      <img key={w.src} className="base" src={img(w.src)} style={{ left: w.x, top: w.y, width: 1920 * w.s, height: 1080 * w.s }} alt="" />
      {PIECES.filter((u) => owned.includes(u.copy) && !gone.includes(u.copy)).map((u) => (
        <img key={u.id} className="el" src={img('elements/' + u.sprite)} style={{ left: u.el.x, top: u.el.y, width: u.el.w, height: u.el.h, zIndex: u.el.y + u.el.h }} alt="" />
      ))}
      {owned.includes('lamp1') && LAMP_GLOWS.map((l, i) => <div key={i} className="glow" style={{ left: l.x, top: l.y, animationDelay: `${-i * 0.7}s` }} />)}
    </>
  );
}
