# bellfoundry-lanes
[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/dekakz/bellfoundry-lanes/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/dekakz/bellfoundry-lanes/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**BELLFOUNDRY LANES** — every card you play rings its lane: ring all three bells before your rival silences them.

A three-lane card battler with **72 illustrated cards, 6 suits, 4 rivals and 18 relics**. Play cards into the FOUNDRY, CHAPEL and MARKET lanes; each lane's power totals clash, the difference wounds the loser, and the winner rings that lane's bell — three rings wins the bell for bonus damage. Cards combine two ways: suit triangles (▲FLAME > ♣LEAF > ●WAVE > ▲, ☾MOON > ✦STAR > ⚙GEAR > ☾, +2) and RESONANCE (the same suit in neighbouring lanes, +2 each). Your rival's hand is face-up, so every turn is a readable decision: counter their suit, chase resonance, or race a bell. Beat a rival, draft 1 of 3 relics, and climb from Bram the Smith to The Silencer.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Plain static files, no build step, no network. Click a card then a lane, or keys 1–6 + Q/W/E; Space ends the turn. Deterministic screenshot states: `?shot=cover|title|win|loss&seed=1`.

Entered on make.fun: https://make.fun/bounty/best-card-game-20261218-0000
