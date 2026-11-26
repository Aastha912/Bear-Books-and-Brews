# Bear Books & Brews
npm install && npm run dev
Copy .env.example to .env and set VITE_FLAGSMITH_ENV_ID. Without it the game uses default flag values.
Flags: first_upgrade_cost (number, default 100), customer_patience (seconds, default 45).
Layout tweaks: DECOR / SLOTS / CUST_Y in src/data.js, overlay positions in src/styles.css.
Polish pass: coin pop-ups, combo counter (cosmetic only - economy unchanged), synthesized sound effects (src/sfx.js, mute button in HUD), animated landing/summary screens.
Add ?debug to the URL to show the Flagsmith values overlay.
Landing page: built from the custom layout (public/assets/landing_page/*), see src/Landing.jsx. Scrolls; the game runs in the fixed 1920x1080 stage.
Game scene: isometric café art in public/assets/iso/level1-3.webp (run-down -> restored). Level = 1 + upgrades/2, so buying upgrades swaps the scene. Customer positions: SLOTS / DOOR in src/data.js (stage px).
Upgrades: every piece in public/assets/elements/*.webp is its own purchase (UPGRADES in src/data.js, el = scene position). Patio + Reading nook add seats; Fairy lamp adds lantern glow. Shop pages 5 at a time.
Dev: add ?debug&coins=5000 to the URL to start with coins and show Flagsmith values.
Home screen (src/Home.jsx): café preview, stage + pieces bought + stars, shop, and level select (8 levels, each unlocks after earning a star on the one before). Progress (coins, pieces, stars) is saved in localStorage (src/save.js). Shop cards use the display icon pack in public/assets/display/.
Pieces: all 26 elements from the level1 (14, worn) and level2 (12, restored) sets are purchasable (UPGRADES in src/data.js). A Level 2 piece with `replaces` upgrades the matching Level 1 piece and takes its place in the café. Shop has Level 1 / Level 2 tabs.
Update: scene drawn bigger (ISO in src/data.js, plus .iso / .home-iso in styles.css). Customers stand on the floor: SLOTS come from SEAT_SPOTS (scene px, tuned on the floor grid via floorAt) and a seat opens when its piece is owned. Corner table can be bought up to 3 times (copies: in UPGRADES, EXTRA_TABLES in data.js); each copy adds a table and a seat. Home: pick a level, then press Start Game. Customers who run out of patience leave without the broken-heart pop-up.
Update 2: café scale ISO.s = 1.08 (fills the stage); seats re-picked on open floor (SEAT_SPOTS, kept off walls, tables and the counter); calmer UI (smaller HUD, tray and order bubbles, no heart icon in bubbles - the patience bar shows it); landing page has a site footer (.sitefoot in Landing.jsx).

Stage popup (src/StagePopup.jsx): Start Game on Home opens it (also Next Level after a level). Shows the mission (time, guests to serve, 2-star target, patience), optional boosts (BOOSTS in src/data.js: +10s time, +8s patience, x1.5 coins; they cost coins and last one level) and START.
Pause popup (src/PauseDialog.jsx): Pause button or Esc. Continue, Restart (undoes this level's earnings), Home, sound toggle.
Icons: your icon sheet is cut into public/assets/icons/*.webp (house, arrow_left, retry, lock, close, heart, star, check, cart, podium...).

16-level update (6+5+5 walls): walls are public/assets/iso/level1-3.webp (WALLS in src/data.js). Levels 1-6 use wall 1, 7-11 wall 2, 12-16 wall 3 (WALL_LEVELS). Wall 2 shows once every Level 1 piece is bought AND level 7 is reached; wall 3 once every Level 2 piece is bought AND level 12 is reached. Levels are never blocked - if you skip buying, the wall just stays. Shop = 10 Level 1 cards + 10 Level 2 cards (UPGRADES in data.js, `copies` = quantity from the display image names); the Level 2 tab opens only after all Level 1 pieces are owned, and a Level 2 piece replaces its Level 1 twin. Board map = public/assets/home/map.webp, level pad positions = SPOTS in src/Home.jsx. Café level cards = public/assets/cards/cafe_level_1-3.webp (src/LevelUp.jsx). Save key is now bbb-save-v2 (coins + stars carried over from v1).
