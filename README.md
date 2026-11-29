<div align="center">

# Bear Books & Brews
### Do stickers and wallpapers keep players playing?

**A cozy 16-level café game, with a Flagsmith A/B experiment on its reward shop.**

<br/>

![Hackathon](https://img.shields.io/badge/Flagsmith-Experimentation_Hackathon-8a5cc8?style=for-the-badge)
![React](https://img.shields.io/badge/React-Vite-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Flagsmith](https://img.shields.io/badge/Flagsmith-Feature_Flags-0AADFF?style=for-the-badge)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

<br/>

[Play the game](#play-it) · [Sneak peek](#sneak-peek) · [The experiment](#the-experiment) · [Results](#results) · [Run it](#run-it-locally) · [Team](#team)

</div>

---

## Play it

**Live game: [bear-books-and-brews.vercel.app](https://bear-books-and-brews.vercel.app/)**

Open it in a normal browser window (not several private windows, which count as new visitors) and try to get as far as you can. It works on phone and desktop.

---

## Sneak peek

<img width="1920" height="910" alt="Screenshot 2026-11-28 194756" src="https://github.com/user-attachments/assets/ca387fd5-b115-4e56-b44f-e0ccde5b3bc3" />
<img width="1777" height="897" alt="Screenshot 2026-11-28 160941" src="https://github.com/user-attachments/assets/aef260c4-85cd-421c-ba74-6c0093789e9c" />
<img width="1920" height="909" alt="Screenshot 2026-11-28 202840" src="https://github.com/user-attachments/assets/26ab108a-9a7f-4fa9-a3c8-a94cae30efeb" />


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
| Inconclusive | Not enough data. We say so honestly and use what we can see to explain where players leave. |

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
| `day_completed` | Any level summary (level, customers served, stars) |
| `level_6_completed` | Level 6 finished with at least one star (**primary metric**) |
| `shop_unlocked` | The first time the shop becomes open |
| `shop_opened` | The player opens the Sticker Shop |
| `store_bought` | A sticker, wallpaper or label is bought |
| `sticker_downloaded` | A download happens |

---

## Results

These numbers come from the Flagsmith results page on **29 Nov 2026, 11:08 UTC**, about a day after the experiment started. The experiment was still running and collecting data when we took this snapshot.

<img width="1240" height="1080" alt="results" src="https://github.com/user-attachments/assets/6bdffaa5-df5d-4b1d-808b-acdf9126e1d5" />


### Experiment (A/B)

| | control | early_shop |
|---|---|---|
| Users enrolled (exposures) | 18 | 27 |
| Completed Level 6 | 4 (22.2%) | 9 (33.3%) |
| Difference vs control | baseline | +11.1 percentage points |
| Win probability | not reported by Flagsmith yet | not reported by Flagsmith yet |

In total **45 users** were enrolled. Flagsmith showed the status **"Collecting data"**: it had not yet reported a credible interval or a win probability, because the test had not gathered enough traffic for statistically meaningful results.

**Decision:** No winner is declared. Our rule was to ship a version only at about 95% win probability, and neither version has reached it, so we report the result as **inconclusive so far**.

**What we can say:** `early_shop` is ahead on Level 6 completion (9 of 27 against 4 of 18), which points the way our hypothesis predicted. But with samples this small, a gap of this size could easily be chance, so we treat it as an early sign, not a finding.

### Where players leave

The only step we can measure from the dashboard is Level 6. Across both versions, 13 of the 45 enrolled users (about 29%) completed it, so roughly 7 in 10 left before the end of section 1. That is the biggest drop-off we can see, and it suggests the early levels are where we lose most players, whichever version they got.

Completing Level 6 is required to reach Level 12, so no more than 13 users could have got that far. In `control` the shop only opens after Level 12, so for almost every player it was out of reach. That is the gap this experiment was built to test.

### Do the rewards work?

It is too early to say. Early shop access looks promising: 33.3% of `early_shop` users completed Level 6, against 22.2% in `control`. But we only claim the rewards work if the data reaches our 95% win probability rule, and it has not yet. Our honest answer today is "a promising sign, not a result".

### About the data

- The numbers are users enrolled in Flagsmith. We have not separated real visitors from test or simulated visits, so treat them as indicative.
- Flagsmith's warehouse had received 5,310 events across 17 event types, which is a lot for 45 enrolled users. Some may come from testing or repeated events.
- Enrollment was about 40% `control` and 60% `early_shop`, not an even 50/50.

---

## What went wrong

- **Too little data.** The experiment ran for about a day when we took the snapshot, with only 45 enrolled users. That is not enough for a win probability.
- **Uneven split.** Enrollment drifted to about 40/60 instead of 50/50. With small numbers this may be chance, but we would check how visitors are assigned.
- **Measurement gaps.** We could not read the funnel beyond Level 6 from the dashboard, so we can't say how many players reached Level 12 or the shop.
- **Event counts.** The number of events is high compared with the number of users, so some of it is probably testing or repeated events. We would filter test traffic out from the start.
- **Short timeline.** The experiment, tracking changes and write-up all happened within a few days of the hackathon.

## How we would improve it

- Run the test for longer, with more real traffic, before reading a result.
- Label test and simulated visits from day one, and exclude them from results.
- Show a **sticker preview** on the landing page and map before the shop unlocks.
- Add a **first-session goal** ("earn your first sticker sheet").
- Add **milestone rewards** at Level 6 and Level 12.
- Track **returning players**, not just first sessions, and compare phone and desktop.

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
├── docs/images/     results and preview images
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
