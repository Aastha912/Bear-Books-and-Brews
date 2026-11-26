import { useState } from 'react';
import { img, UPGRADES, WALL_LEVELS, cost, copiesOf, tierCopies, tierOf } from './data.js';
import { sfx } from './sfx.js';

// Paged grid of upgrade cards (Level 1 / Level 2 tabs), shared by the Home screen and the in-game shop.
// Level 2 opens once every Level 1 piece is bought (and you have reached level 7); `reach` = furthest level the player can play.
export default function ShopGrid({ coins, owned, flags, reach = 1, onBuy, perPage = 5, compact = false }) {
  const [tab, setTab] = useState(1);
  const [page, setPage] = useState(0);
  const items = UPGRADES.filter((u) => u.tier === tab);
  const pages = Math.ceil(items.length / perPage);
  const go = (p) => { sfx.click(); setPage(Math.max(0, Math.min(pages - 1, p))); };
  const count = (t) => `${tierCopies(t).filter((c) => owned.includes(c)).length}/${tierCopies(t).length}`;
  const tier = tierOf(owned, reach);
  const lockedTab = tab === 2 && tier < 2; // Level 2 not open yet
  const why = tierCopies(1).every((c) => owned.includes(c)) ? `Reach level ${WALL_LEVELS[0] + 1} to upgrade` : 'Buy every Level 1 piece first';
  return (
    <div className={'shopgrid' + (compact ? ' compact' : '')}>
      <div className="tabs">
        {[1, 2].map((t) => <button key={t} className={'tab display' + (tab === t ? ' on' : '')} onClick={() => { sfx.click(); setTab(t); setPage(0); }}>{t === 2 && tier < 2 && <img className="lockic" src={img('icons/lock')} alt="" />}Level {t} <small>{count(t)}</small></button>)}
      </div>
      {lockedTab && <div className="tierlock display"><img className="lockic" src={img('icons/lock')} alt="" />{why}</div>}
      <div className="shoprow">
        <button className="round nav" disabled={page === 0} onClick={() => go(page - 1)} aria-label="Previous">‹</button>
        <div className="cards">
          {items.slice(page * perPage, page * perPage + perPage).map((u) => {
            const c = cost(u, flags), copies = copiesOf(u), qty = copies.filter((id) => owned.includes(id)).length, own = qty === copies.length; // some pieces can be bought more than once
            const can = !lockedTab && coins >= c;
            return (
              <div key={u.id} className={'card ' + (own ? 'owned' : can ? 'can' : 'cant')} style={{ backgroundImage: `url(${img('ui/' + (own ? 'card_owned' : can ? 'card_available' : 'card_locked'))})` }} onClick={() => onBuy(u, own, can)}>
                <div className={'cn display' + (lockedTab && !own ? ' need' : '')}>{own ? (copies.length > 1 ? '✓ All ' + qty : '✓ Owned') : lockedTab ? <><img className="lockic" src={img('icons/lock')} alt="" /> Locked</> : <><img src={img('ui/coin')} alt="" />{c}</>}</div>
                <img className="ci" src={img('display/' + u.icon)} alt="" />
                {copies.length > 1 && <div className={'qty display' + (qty ? ' has' : '')}>{qty}/{copies.length}</div>}
                <div className={'cp display' + (u.name.length > 12 ? ' long' : '')}>{u.name}</div>
              </div>
            );
          })}
        </div>
        <button className="round nav" disabled={page >= pages - 1} onClick={() => go(page + 1)} aria-label="Next">›</button>
      </div>
      <div className="dots">{Array.from({ length: pages }, (_, i) => <i key={i} className={i === page ? 'on' : ''} onClick={() => go(i)} />)}</div>
    </div>
  );
}
