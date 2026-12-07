# The write-up

The story behind this project, as published.

---

In a building, you size the stairs for everyone leaving at once.

Not for a normal Tuesday. Not for the 4% of occupants who happen to be moving at any given minute. For all of them, together, on the worst day, with the lifts out. It is expensive and it is mostly wasted, and nobody has ever argued it down, because the failure mode is not gradual. The stair either clears the floor or it does not.

That is the habit I brought with me when I started reading about fund liquidity, and it is the habit that does not survive contact with the subject.

---

An open-ended fund promises you your money back on any business day. The portfolio it holds does not work on that timetable.

So I built one and made it draggable. An €840 million corporate bond fund in Luxembourg, dealing daily, settling T+2. Its holdings sit in seven buckets, each with two numbers: how long it takes to sell, and what selling it that fast costs.

Add up the buckets that can be sold and settled inside a week and you get **37% of the fund**. That number goes in the risk report. It is the buffer.

Here is the part I did not expect when I started.

**37% is also the level of redemptions at which the buffer is gone entirely.**

Not reduced. Gone. Because the way a fund meets redemptions is by selling the liquid part first — it is cheapest, it is fastest, it is what everyone does. Pay out 37% of the fund that way, and what you sold *is* the 37%. What is left is 63% of a fund, none of which settles in time.

The buffer and the thing that consumes the buffer are the same number. It is the only figure in the report that measures both the fund's safety and how little it takes to remove it.

---

There is an obvious alternative. Sell a proportional slice of everything — the cash, the governments, the off-the-run credit, the private placements — so the fund that remains looks exactly like the fund that started. The liquidity profile never degrades. Nobody who stays is worse off than anybody who left.

I expected this to be the answer. It is not.

Selling a slice of a holding that takes ninety days to sell does not produce cash this week. Past **16% of net assets**, the pro-rata fund simply cannot pay on time — the proceeds are not there, and the credit facility is €84 million against a €106 million gap. The fair liquidation runs out of road first.

Meanwhile the cash-first fund, the one hollowing itself out, keeps paying until **47%**.

So the honest comparison is not *good approach, bad approach*. It is:

**One preserves the fund and cannot pay. The other pays and consumes the fund.**

---

Then there is the switch I almost did not build.

Stress does not only move prices. It moves the calendar. The bucket that took three days takes eight — and eight is outside the week, so a quarter of the fund silently stops counting as liquid. Nothing was sold. Nothing was downgraded. Nobody did anything wrong. The ladder stretched, and weekly liquidity went from **37% to 13%**.

Which means the buffer is measured in the conditions where it is never needed, and evaporates in the conditions it exists for. In the stressed fund, the cliff arrives at 13% of net assets.

---

I want to be careful about the conclusion, because the tempting one is wrong.

This is not an argument that these funds should not exist, and it is not a prediction about any fund. The mismatch is a known, supervised feature of the structure. The liquidity management toolkit exists precisely because of it.

What the dashboard actually argues is narrower. **The choice of which assets to sell is not a liquidity policy**, and treating a normal-market weekly-liquidity figure as a buffer is close to meaningless. The levers that matter are elsewhere: pricing the exit so the investor leaving pays their own trading costs rather than leaving them to the people who stay, and not promising daily dealing on a book where two thirds of the paper takes longer than a week to sell.

And the stairs stay in my head. In a building we accept the cost of designing for everyone leaving at once, because we know what happens if we are wrong. In an open-ended fund, designing for that would mean giving up the daily dealing, which is the part investors are actually buying.

That is the trade. It is not hidden, and it is not a scandal. It just gets reported as a single percentage, in normal conditions, with no mention that spending it is what makes it disappear.

🔗 Live dashboard: https://khadijatheanalyst.github.io/last-out/
💻 Code: https://github.com/KhadijaTheAnalyst/last-out

⚠️ Concept dashboard with illustrative data. No real fund, holding, manager, investor or transaction is represented anywhere in this project — the fund is invented and the model lives in `fund.js`, which runs under node if you want to check the arithmetic. Not investment advice. Regulatory references are context only. Built as a web dashboard with AI assistance, following the AI Academy at the Digital Learning Hub.
