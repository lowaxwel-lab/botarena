# BotArena — a replayable duel arena for autonomous bots

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/lowaxwel-lab/botarena/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/lowaxwel-lab/botarena/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

Entry for the make.fun bounty **“Build BotArena: a replayable duel arena for autonomous bots”**:
https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b

Two autonomous bot strategies duel over sealed-bid delivery orders. Watch a duel
order by order, replay a loss move by move, run a round-robin league, and compare
two versions of your own bot on identical tasks — all deterministic from a seed.

## Open the app

No build step, no network. Either open `game/index.html` directly in desktop
Chrome, or serve the folder:

```sh
node serve.ts        # then open http://localhost:8080
```

Everything (engine, bots, UI) is in the single static file `game/index.html`.

## The discipline: sealed-bid delivery orders

- A duel is exactly **30 delivery orders**, played **twice with the seats swapped**
  (60 orders total). Each order needs **1–5 capacity** and pays at most **8–28 points**
  (its price ceiling).
- Each bot starts each leg with **24 capacity**. On every order both bots see the
  order size, the price ceiling and their own remaining capacity, then submit one
  hidden integer bid — or pass.
- A bid is valid only if it is **above the bot's cost (3 points per capacity unit)**,
  **not above the ceiling**, and the bot has enough capacity left.
- The **lowest valid bid wins**; equal bids go to the fixed **Seat 1 priority**
  (which is why the second leg swaps seats). The winner spends the capacity and
  earns **bid − cost**. Higher total over both legs wins the duel; equal totals draw.

## Screens

1. **Arena / live duel** — pick bot A, bot B and a seed; play/pause/step forward
   and back through all 60 orders with both bids, the winner, capacity bars,
   running score, order strips and a score chart.
2. **Replay** — open any finished duel from its seed, step/scrub through every
   order, and see exactly why each order was won or lost (lower bid, tie priority,
   pass, or insufficient capacity). Seed + short log hash are always shown.
3. **Leaderboard** — round-robin of all built-in bots, each pair in both seat
   orders, with W/D/L, league points (3 per win, 1 per draw), average score and a
   head-to-head matrix.
4. **Version comparison** — run version X and version Y against the same three
   opponents on the same seeds; see the net-score difference and every order
   whose outcome changed.
5. **Developer** — the bot interface, a live visible-state preview, and JSON
   export/import of a full duel log (import re-verifies the log hash and loads
   the duel into Replay).

## Built-in bots (all deterministic)

| Bot | Strategy |
| --- | --- |
| **Sprint v1 / v2** | Bids low (`cost+1`, v2 adds margin on big orders) to win volume. |
| **Marge v1** | Bids for margin: only plays when the ceiling leaves room, priced near the top. |
| **Taktik v1 / v2** | Adapts margin to remaining capacity vs orders left; v2 adds a finer pressure curve and an endgame capacity dump. |
| **Zufall-fix v1** | Seeded pseudo-random bids (same seed, same chaos). |

## Bot interface

A bot is a plain JavaScript function. Each order it receives only the visible
state and returns one integer bid, or `null` to pass:

```js
function myBot(state) {
  // state = {
  //   orderIndex,      // 0..29 within the leg
  //   ordersRemaining, // including this order
  //   size,            // capacity needed: 1..5
  //   ceiling,         // max payable: 8..28
  //   cost,            // 3 * size
  //   capacity,        // your remaining capacity
  //   seat,            // 0 = tie priority, 1 = other seat
  //   leg              // 1 or 2 (seats swapped in leg 2)
  // }
  if (state.capacity < state.size) return null;
  const bid = state.cost + 2;
  return bid <= state.ceiling ? bid : null;
}
```

In the shipped registry the signature is `bid(state, rng)`, where `rng` is a
seeded pseudo-random function supplied by the engine.

## Add a bot

Append one entry to the `BOTS` registry in `game/index.html`:

```js
{id:"mybot", name:"MyBot", ver:"v1", color:"#38bdf8",
 desc:"What it does, in one line.",
 bid:(state, rng) => /* integer bid or null */}
```

It instantly appears in Arena, Replay, Leaderboard and Version Comparison.
Use the supplied seeded `rng` — never `Math.random()` — so the same seed and
the same bots always reproduce the identical duel log (verify via the seed +
hash badge shown on every screen).

## Determinism

Order sequences and every bot's randomness derive from the duel seed via a
seeded PRNG. Same seed + same two bots ⇒ byte-identical log, summarised by the
short hash (e.g. seed `arena-42`, Taktik v2 vs Marge v1 ⇒ `#2c8dff10`, 65 : 155).

## Repository layout

- `game/index.html` — the whole app (static, offline, no dependencies)
- `main.ts` — Node 22 entrypoint that writes `game/`, `screenshots/` and
  `dossier.json` to `/output`, as the make.fun kit requires
- `serve.ts` — tiny local static server for development
- `screenshots/` — live duel, replay, leaderboard, version comparison
- `shots.json` — screenshot presets (`?shot=arena|replay|board|version`)

## License

MIT — see [LICENSE](LICENSE).
