# MarketGuard

[Try the listing checker](https://alex-ardashev.github.io/marketguard/) · [Rattle verification](https://github.com/Alex-ardashev/marketguard/actions/workflows/verify.yml) · [Browser logic tests](https://github.com/Alex-ardashev/marketguard/actions/workflows/test.yml)

What makes a marketplace listing worth a closer look? MarketGuard shows which phrases and prices affect a review score. Try the phone listing. Remove the advance payment request and the score drops from **85 to 55**.

[![Phone example with four warning signs and a score of 85](preview.png)](https://alex-ardashev.github.io/marketguard/)

## How it works

1. A small [text model](docs/model.js) compares English phrases with synthetic examples. It represents words as sets of three-character sequences and averages their cosine similarity. A match needs at least 0.81 similarity and matching initials. A short check for negation filters phrases such as “no deposit required”.
2. You can enter an asking price and a typical price in AED. The checker compares them in integer fils. It skips this check if either price is missing or invalid.
3. You can correct any of the five signs. Each sign counts once, even if a phrase repeats.

| Sign | Points |
| --- | ---: |
| Request for advance payment | 30 |
| Price at least 40% below the reference | 30 |
| Time pressure | 15 |
| Off-platform contact | 10 |
| No in-person check | 15 |

The sample listings, prices and weights are illustrative. I have not measured accuracy on real fraud reports. The score is a review aid. A high score cannot prove fraud, and a low score cannot rule it out. The page processes text locally and does not store submissions.

## What Rattle checks

The [scoring functions](src/main.rt) have contracts for the exact weighted sum, the 100-point limit and all three score bands. The bands are 0–29, 30–59 and 60–100. Five binary inputs give only 32 possible outcomes.

[GitHub Actions](.github/workflows/verify.yml) runs the proof build on x86-64 Linux. It executes the program and compares every row with the [table the browser uses](docs/outcomes.js). The browser needs no Rattle runtime. The text model, price comparison and interface are outside the proof. [Node tests](check.test.js) check the table independently, including every change from an absent sign to a present sign.

[Anthropic Rattle](https://github.com/anthropics/rattle) is a research preview. The workflow uses a pinned [community compiler installer](https://github.com/CS21B043/setup-rattle) that checks the binary against a fixed SHA-256 digest.

## Run locally

Use Node.js 22 or later for tests. The page has no package dependencies.

```sh
node --test
python3 -m http.server 8000 --directory docs
```

Open [localhost:8000](http://localhost:8000). To check the contracts, use the verification workflow or build with Bazelisk and a local [Rattle workspace](https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle).

```sh
bazel build --override_module=rattle="$RATTLE_WORKSPACE" //:marketguard
program=$(bazel cquery --override_module=rattle="$RATTLE_WORKSPACE" --output=files //:marketguard)
"./$program" | diff -u docs/outcomes.js -
```

The interface uses [Inter](docs/inter-LICENSE.txt).
