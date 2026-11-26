import { img, BOOSTS } from './data.js';
import { sfx } from './sfx.js';

// "PICK BOOSTS" section, shared by the level popup and the gift popup on the Home map.
// picked = ids of the boosts chosen so far; they are only paid for when a level starts.
export const boostTotal = (picked) => BOOSTS.filter((b) => picked.includes(b.id)).reduce((a, b) => a + b.cost, 0);

export default function BoostPicker({ coins, picked, setPicked }) {
  const total = boostTotal(picked);
  const toggle = (b) => {
    if (picked.includes(b.id)) { sfx.click(); setPicked(picked.filter((x) => x !== b.id)); return; }
    if (total + b.cost > coins) { sfx.wrong(); return; }
    sfx.pick(); setPicked([...picked, b.id]);
  };
  return (
    <>
      <div className="sg2-head display">PICK BOOSTS</div>
      <div className="sg2-boosts">
        {BOOSTS.map((b) => {
          const on = picked.includes(b.id), off = !on && total + b.cost > coins;
          return (
            <div key={b.id} className={'bst sg2-bst' + (on ? ' on' : '') + (off ? ' off' : '')} onClick={() => toggle(b)}>
              {on && <img className="ck" src={img('icons/check')} alt="" />}
              <span className="tag display">{b.tag}</span>
              <img className="ic" src={img(b.icon)} alt="" />
              <span className="nm display">{b.name}</span>
              <span className="pr display"><img src={img('ui/coin')} alt="" />{b.cost}</span>
            </div>
          );
        })}
      </div>
      <p className="sg2-note display">Boosts are optional and only last this level.</p>
    </>
  );
}
