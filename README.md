# Last Out

> *"Every redemption was met in full. The fund that remained was not the same fund."*

An interactive dashboard for an €840 million daily-dealing bond fund in Luxembourg, and the two ways it can raise the cash to pay you back.

### ▶ [Open the live dashboard](https://khadijatheanalyst.github.io/last-out/)

Drag the redemptions, switch the market to stressed, or press **Run the full take**.

[![The two liquidations side by side](docs/preview.jpg)](https://khadijatheanalyst.github.io/last-out/)

---

## Project Overview

| Attribute | Detail |
|-----------|--------|
| **Subject** | Liquidity mismatch in an open-ended fund |
| **Setting** | A mid-sized corporate bond fund, Luxembourg, daily dealing, T+2 |
| **Type** | Concept dashboard, illustrative data |
| **Built with** | HTML, CSS, vanilla JavaScript, hand-drawn SVG |
| **Dependencies** | None |
| **Data** | Invented fund, documented model in `fund.js` |
| **Live page** | [khadijatheanalyst.github.io/last-out](https://khadijatheanalyst.github.io/last-out/) |

---

## The Number This Is About

The fund's risk report says **37% of the portfolio can be sold inside a week**.

That figure is published as a buffer. It is also, exactly, the level of redemptions at which the fund has no buffer left at all — because the way a fund meets redemptions is by selling the liquid part first.

Pay out 37% of net assets the normal way, and the 37% that could be sold in a week is precisely what you sold. What remains is 63% of the fund, none of which settles in time.

The buffer and the thing that destroys the buffer are the same number.

---

## Key Numbers

At **20% of net assets redeemed** (€168 million), in a normal market:

| | Cash first | Pro-rata slice |
|---|---:|---:|
| Price impact today | 1.1 bps | 17.7 bps |
| In euro | €93,000 | €1,490,000 |
| Bridge needed | — | €106m |
| **Can it be paid on time?** | **yes** | **no** — the facility is €84m |
| Days to liquidate what remains | 17.0 | 13.9 |
| **Weekly liquidity left** | **21.3%** | **37.0%** |

Cash first is sixteen times cheaper today. That is not a saving, and it is why almost everyone does it: the bill is not cancelled, it is posted to whoever is still in the fund next quarter.

**Neither approach is a liquidity policy.** One preserves the fund and cannot pay. The other pays and consumes the fund.

| Normal market | Cash first | Pro-rata slice |
|---|---:|---:|
| Weekly liquidity hits zero at | 37.0% | never |
| Cannot be paid on time past | 47.3% | 16.0% |

| Stressed market | Cash first | Pro-rata slice |
|---|---:|---:|
| Weekly liquidity hits zero at | 13.0% | never |
| Cannot be paid on time past | 23.3% | 11.5% |

---

## How It Works

**One scrubber:** redemptions paid this quarter, as a share of net assets. **One switch:** normal or stressed market.

**What gets sold.** The portfolio stands as seven liquidity buckets, most liquid at the top. The same redemption is raised two ways, side by side. Sold holdings go hollow, so you watch the cash-first column eat its own top while the pro-rata column shrinks evenly. A dashed line marks the week: above it settles in time, below it does not.

**What is left to sell next time.** Weekly liquidity of the fund that remains, against redemptions already paid. One line falls to zero at the cliff; the other does not move. Circles mark where each approach can no longer pay on time at all.

**The stressed switch** is the one worth watching. Stress does not only move prices, it moves the calendar: the bucket that took three days takes eight, which puts it outside the week, and a quarter of the fund silently stops counting as liquid. Nothing was sold and nothing was downgraded. The dashed line simply jumps up, and the fund's weekly liquidity goes from 37% to 13%.

---

## The Ladder

| | Bucket | Share | Days · normal | Impact · normal | Days · stressed | Impact · stressed |
|:--:|---|---:|---:|---:|---:|---:|
| `L0` | Cash and deposits | 4% | same day | 0 bps | same day | 0 bps |
| `L1` | Government bonds | 9% | 1 | 3 bps | 2 | 8 bps |
| `L2` | Investment grade, benchmark size | 24% | 3 | 12 bps | 8 | 38 bps |
| `L3` | Investment grade, off-the-run | 27% | 8 | 35 bps | 19 | 110 bps |
| `L4` | High yield, liquid | 19% | 15 | 90 bps | 36 | 280 bps |
| `L5` | High yield, small issues | 12% | 30 | 240 bps | 72 | 700 bps |
| `L6` | Private placements | 5% | 90 | 600 bps | 180 | 1,500 bps |
| | **The whole fund** | **100%** | **13.9 avg** | **88.5 bps** | **31.7 avg** | **251.7 bps** |

Two columns per bucket — time to sell, and what selling inside that time costs. Everything the dashboard reports is arithmetic on those two columns.

---

## Assumptions

| | |
|---|---|
| Net assets | €840,000,000 |
| Dealing | Daily |
| Settlement | T+2 |
| Settlement window modelled | 7 days — a sale funds the week only if it settles inside it |
| Committed facility | 10% of net assets (€84m) |
| Stress multipliers | ≈ 2.4× on days, ≈ 3× on price impact |

Redemptions are modelled as a **single liquidation at the cumulative level**, not a sequence of weekly sales. A sequence would be worse for the cash-first path, not better, because each sale leaves a thinner book for the next. The simplification understates the damage.

Price impact is charged to the fund as a drag in basis points rather than grossed up into a larger sale, which keeps the arithmetic legible.

Run it yourself:

```bash
node fund.js
```

---

## What This Is Not

**No real fund, holding, manager, investor or transaction is represented anywhere in this project.** The fund is invented and the ladder is illustrative — chosen to be plausible rather than sourced.

It is not investment advice and not a view on any actual fund or strategy. It is also not an argument that open-ended bond funds should not exist: the mismatch shown here is a known, supervised feature of the structure, and the liquidity management toolkit exists precisely because of it. The real tools sit outside this page — pricing the exit so the investor leaving pays their own trading costs instead of leaving them to the ones who stay, and not offering daily dealing on a book like this one in the first place.

Regulatory references are context, not advice. In Luxembourg the fund supervisor is the CSSF, and liquidity stress testing of this kind follows ESMA's guidelines for UCITS and AIFs.

---

## Running It Locally

No build step and no dependencies. Serve the folder:

```bash
python -m http.server 4174
```

Then open `http://localhost:4174`. `index.html` loads `fund.js` as a plain script, so it needs to be served over HTTP rather than opened straight off disk.

---

## Licence

MIT. See [LICENSE](LICENSE).
