# MarketGuard

A small experiment with [Rattle](https://github.com/anthropics/rattle) for Dubai marketplace listings.

Five warning signs give 32 possible combinations. The [Rattle program](src/main.rt) checks the score and the review thresholds. It exports a small table so the browser can look up a result without sending listing text to a server.

[Check the proof build](https://github.com/Alex-ardashev/marketguard/actions/workflows/verify.yml). The contracts apply to the scoring rules. They cannot establish whether a listing is fraudulent.
