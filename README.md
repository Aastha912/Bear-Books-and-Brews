<div align="center">

# 🐻 Bear Books & Brews
### Do stickers and wallpapers keep players playing?

**A cozy 16-level café game, with a Flagsmith A/B experiment on its reward shop.**

<br/>

![Hackathon](https://img.shields.io/badge/Flagsmith-Experimentation_Hackathon-8a5cc8?style=for-the-badge)
![React](https://img.shields.io/badge/React-Vite-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Flagsmith](https://img.shields.io/badge/Flagsmith-Feature_Flags-0AADFF?style=for-the-badge)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

<br/>

[Play the game](#play-it) · [Demo video](#demo) · [The experiment](#the-experiment) · [Results](#results) · [Run it](#run-it-locally) · [Team](#team)

</div>

---

## Play it

**Live game: [bear-books-and-brews.vercel.app](https://bear-books-and-brews.vercel.app/)**

Open it in a normal browser window (not several private windows, which count as new visitors) and try to get as far as you can. It works on phone and desktop.

---

## The problem

Bear Books & Brews is a 16-level café game with a clear journey: **Landing → Map → Level → Result**. We built a reward shop into it, where players can buy **wallpapers, sticker sheets and labels**.

We didn't know three things:

1. How many people find a game like this interesting enough to start?
2. Of those, how many finish each section, and where do the rest leave?
3. **Do the sticker and wallpaper rewards actually keep players engaged, or do players come only for the game?**

In the original game the shop unlocks after **Level 12**. In a short test almost nobody will get that far, so we couldn't judge the rewards from the funnel alone. We needed to test them directly.

---

## The game

| | |
|---|---|
| **16 levels in 3 sections** | Section 1: Levels 1-6 · Section 2: Levels 7-12 · Section 3: Levels 13-16 |
| **Café gameplay** | Serve customers before their patience runs out and earn stars. One star unlocks the next level. |
| **Guided start** | A 14-step first-time tour on the map, a *How to play* button, a helper bear during levels and a hand-pointer on Level 1. |
| **Sticker Shop** | Buy wallpapers, sticker sheets and labels, and download them to use on your own devices. |

---

## The experiment

**Question:** Do the sticker and wallpaper rewards keep players playing?

**Hypothesis:** If players can reach the Sticker Shop sooner, more of them will keep playing, so a higher share of visitors will complete Level 6 (the end of section 1).

| Item | Value |
|---|---|
| **Flag** | `shop_unlock` (multivariate) |
| **control** | Shop unlocks after Level 12 (the original game) |
| **early_shop** | Shop unlocks after Level 3 |
| **Traffic** | 100% of visitors, split 50/50 |
| **Identity** | Random anonymous visitor ID saved in the browser, so each visitor always sees the same version |
| **Primary metric** | `level_6_completed` (higher is better) |
| **Supporting metrics** | `level_started`, `shop_opened`, `store_bought` |
| **Decision rule** | Agreed **before** launch: ship a version at about **95% win probability**, otherwise report the result as inconclusive |

### What each outcome would mean

| Result | What it tells us |
|---|---|
| `early_shop` wins | Rewards work as a motivator. Bring them forward. |
| No difference | Players come for the game, not the stickers. |
| Inconclusive | Not enough data. We say so honestly and use the funnel to show where players leave. |

---

## How we used Flagsmith

```
Visitor opens game → gets anonymous ID → clicks Play
        → Flagsmith decides: control or early_shop
        → exposure recorded → shop unlock level set from the flag
        → game events sent with the same visitor ID → results in Flagsmith
```

- **The flag decides, not hard-coded logic.** One value, the shop unlock level, is read from `shop_unlock`: 12 for `control`, 3 for `early_shop`.
- **Exposure is recorded once, at the Play click**, because every visitor passes through it. The result is kept in state so every later screen uses the same version.
- **Events are tied to the version** by the same anonymous visitor ID.
- **Safe fallback.** If Flagsmith is slow or fails to load, the game falls back to `control`, so it never breaks.
- **Rollout.** When the experiment ends, the winner is served to everyone using the same flag.

### Events tracked

| Event | When it fires |
|---|---|
| `play_clicked` | Play clicked on the landing page |
| `level_started` | A level begins (with the level number) |
| `day_completed` | Any level summary (level, customers served, stars). Used for the funnel. |
| `level_6_completed` | Level 6 finished with at least one star (**primary metric**, sent once per visitor) |
| `shop_unlocked` | The first time the shop becomes open |
| `shop_opened` | The player opens the Sticker Shop |
| `store_bought` | A sticker, wallpaper or label is bought |
| `sticker_downloaded` | A download happens |

---

## Results

> Fill in the bracketed values from the Flagsmith results page and Vercel Analytics once the experiment has ended.

### Experiment (A/B)

![Flagsmith results](docs/images/results.png)

| | control | early_shop |
|---|---|---|
| Real visitors | [n] | [n] |
| Completed Level 6 | [n] ([x]%) | [n] ([x]%) |
| Lift | n/a | [x]% |
| Win probability | [x]% | [x]% |

**Decision:** [Winner: ___ / Inconclusive]. Rule applied: ship at about 95% win probability.

**Possible explanation (a guess, not proven):** [one sentence]

### Player funnel

| Step | Players | % of visitors |
|---|---|---|
| Opened the game | [n] | 100% |
| Clicked Play | [n] | [x]% |
| Finished Level 1 | [n] | [x]% |
| Finished Level 6 (end of section 1) | [n] | [x]% |
| Finished Level 12 (end of section 2) | [n] | [x]% |
| Finished Level 16 (end of section 3) | [n] | [x]% |
| Opened the shop | [n] | [x]% |
| Bought a sticker / wallpaper | [n] | [x]% |

**What the funnel shows:** [where the biggest drop-off is, and what it suggests. For example, if most players leave before Level 12, the shop is too far away to matter in the control version.]

**Do the rewards work?** [your honest answer from the data]

### Real vs simulated traffic

- **Real visitors:** [n], shared through [classmates, friends, family, WhatsApp/Discord, LinkedIn, ...]
- **Simulated visits:** [n or "none"]. They use identities starting with `sim-` and are **excluded from every number above**, or reported separately where noted.

---

## What went wrong

[Be honest. For example: low traffic, only a few days of data, very few players reaching later sections, tracking bugs we fixed along the way, anything about simulated traffic.]

## How we would improve it

- Run the test longer, with more real traffic.
- Show a **sticker preview** on the landing page and map before the shop unlocks.
- Add a **first-session goal** ("earn your first sticker sheet").
- Add **milestone rewards** at Level 6 and Level 12.
- Track **returning players**, not just first sessions.
- Compare phone and desktop players.

---

## Demo

**[ADD DEMO VIDEO LINK HERE]**

**The story in the video**

1. The question: *Do stickers and wallpapers keep players playing?*
2. The game and the two versions: locked shop (control) vs early-unlocked shop (`early_shop`)
3. How we used Flagsmith: the flag, the experiment setup, the metric and the events
4. The results, the funnel, and the decision rule applied out loud
5. Rolling out the winner with the same flag

---

## Built with

| Layer | Technology |
|---|---|
| **Game** | React, Vite |
| **Experimentation and flags** | Flagsmith (`@flagsmith/flagsmith`, experiments and analytics) |
| **Hosting and analytics** | Vercel, Vercel Analytics |

---

## Run it locally

<details>
<summary><b>Prerequisites</b></summary>

- Node.js 18+ and npm
- A Flagsmith account with a client-side environment key

</details>

**1. Clone**

```bash
git clone https://github.com/Aastha912/Bear-Books-and-Brews.git
cd Bear-Books-and-Brews
```

**2. Install**

```bash
npm install
```

**3. Add your Flagsmith key**

```bash
cp .env.example .env
```

Then set the value in `.env`:

```
VITE_FLAGSMITH_ENV_ID=<your client-side environment key>
```

Use the **client-side** key only (Environment settings → SDK keys), never an admin or server key. Without a key the game still runs and falls back to `control`.

**4. Start the game**

```bash
npm run dev
```

To check a production build, run `npm run build`.

### Set up the Flagsmith experiment yourself

1. Create a project and enable the managed data warehouse on its environment (experiments need it).
2. Create the multivariate flag `shop_unlock` with two **named** versions: `control` and `early_shop`. Make `control` the default.
3. Create the metrics `level_6_completed`, `level_started`, `shop_opened` and `store_bought`. Names must match the game's event names exactly.
4. Create the experiment on `shop_unlock`: 100% of identities, 50/50, primary metric `level_6_completed`.
5. Start it, and check the Exposures panel shows roughly 50/50.

---

## Project structure

Main files:

```
Bear-Books-and-Brews/
├── public/          images and assets
├── src/
│   ├── flags.js     Flagsmith setup, visitor ID, shop_unlock, track()
│   ├── save.js      saved game, shop unlock level
│   ├── App.jsx      landing, Play click, exposure
│   ├── Game.jsx     levels, summary, events
│   ├── Home.jsx     map, shop button
│   └── Tour.jsx     first-time tour
├── .env.example
└── package.json
```

---

## Team

| Name | What they did |
|---|---|
| **Aastha** | Game design and build, UI, Vercel deployment and analytics, social post and submission |
| **Durre Shehwar** | Flagsmith flag, metrics, experiment and event tracking, results and rollout |
| **Rakshitha** | README, demo video |

---

<div align="center">

**Made with lots of coffee, a few bugs of our own, and a lot of bears.** 🐾

*Decide the rule first. Then let the data speak.*

</div>
