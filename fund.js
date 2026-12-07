/* ------------------------------------------------------------------
   Last Out — the fund, the ladder, and the two ways to pay a redemption
   ------------------------------------------------------------------

   An €840 million daily-dealing corporate bond fund domiciled in
   Luxembourg. Invented. No real fund, holding, manager or investor is
   represented anywhere in this project.

   The portfolio sits in seven liquidity buckets. Each bucket carries
   how long it takes to sell in an orderly way, and what selling it
   inside that window costs in price impact. Those two columns are the
   whole model; everything the page reports is arithmetic on them.

   The fund deals daily and settles T+2. It has a committed credit
   facility worth 10% of net assets, which is what a UCITS of this kind
   typically runs, to bridge the gap between paying a redemption and
   the sale proceeds arriving.

   Two ways to raise the money:

     cash-first   sell the most liquid bucket, then the next, and so on
                  down the ladder. Cheap today. It is also what almost
                  everyone does.

     slice        sell the same proportion of every bucket. Costs more
                  today and leaves the fund's liquidity profile exactly
                  as it was.

   Run it under node to print the headline figures:

       node fund.js

   ------------------------------------------------------------------ */

(function (root) {
  'use strict';

  var FUND = {
    name: 'A Luxembourg corporate bond fund',
    nav: 840000000,
    dealing: 'daily',
    settlement: 2,              // T+2
    facilityPct: 10,            // committed facility, % of net assets
    settleWindow: 7             // days within which a sale must settle to fund the week
  };

  /* ---- the liquidity ladder ---------------------------------------

     `days` is time to liquidate in an orderly way. `bps` is the price
     impact of selling inside that window, in basis points of the
     amount sold. The stressed column is the same book in a market that
     has stopped bidding: roughly 2.4× the days and 3× the impact,
     which is the order of magnitude supervisors use in liquidity
     stress testing. Both columns are illustrative.
  -------------------------------------------------------------------*/

  var LADDER = [
    { id: 'L0', name: 'Cash and deposits',          pct:  4, positions:   6,
      days: 0,  bps:    0, sDays: 0,   sBps:    0,
      note: 'Overnight deposits and money-market funds.' },
    { id: 'L1', name: 'Government bonds',           pct:  9, positions:  14,
      days: 1,  bps:    3, sDays: 2,   sBps:    8,
      note: 'Core euro sovereigns and bills. The part that still trades when nothing else does.' },
    { id: 'L2', name: 'Investment grade, benchmark size', pct: 24, positions:  61,
      days: 3,  bps:   12, sDays: 8,   sBps:   38,
      note: 'Large, recently issued, index-eligible. Two-way prices on screen.' },
    { id: 'L3', name: 'Investment grade, off-the-run',    pct: 27, positions: 118,
      days: 8,  bps:   35, sDays: 19,  sBps:  110,
      note: 'Same credits, older and smaller issues. Priced on request.' },
    { id: 'L4', name: 'High yield, liquid',         pct: 19, positions:  74,
      days: 15, bps:   90, sDays: 36,  sBps:  280,
      note: 'Benchmark-size sub-investment-grade names.' },
    { id: 'L5', name: 'High yield, small issues',   pct: 12, positions:  53,
      days: 30, bps:  240, sDays: 72,  sBps:  700,
      note: 'Small issues and unrated borrowers. One or two dealers each.' },
    { id: 'L6', name: 'Private placements',         pct:  5, positions:  11,
      days: 90, bps:  600, sDays: 180, sBps: 1500,
      note: 'Bilateral loans and restricted notes. Sold by negotiation, if at all.' }
  ];

  var STRATEGIES = [
    { id: 'cashfirst', name: 'Cash first',
      short: 'Sell the most liquid bucket, then the next, down the ladder.' },
    { id: 'slice', name: 'Pro-rata slice',
      short: 'Sell the same proportion of every bucket, liquid and illiquid alike.' }
  ];

  /* ---- the ladder as it stands in a given market ------------------- */

  function ladder(stressed) {
    return LADDER.map(function (b) {
      return {
        id: b.id, name: b.name, pct: b.pct, positions: b.positions, note: b.note,
        days: stressed ? b.sDays : b.days,
        bps:  stressed ? b.sBps  : b.bps
      };
    });
  }

  /* Share of the fund that can be sold and settled inside the week. */
  function weekLiquidity(stressed) {
    return ladder(stressed).reduce(function (t, b) {
      return t + (b.days <= FUND.settleWindow ? b.pct : 0);
    }, 0);
  }

  /* Weighted average days to liquidate a set of bucket weights. */
  function avgDays(weights, L) {
    var tot = weights.reduce(function (a, w) { return a + w; }, 0);
    if (!tot) return 0;
    return weights.reduce(function (a, w, i) { return a + w * L[i].days; }, 0) / tot;
  }

  /* ---- meeting a redemption ---------------------------------------

     `pct` is cumulative redemptions as a share of the fund's original
     net assets. The liquidation is modelled as one sale at that level
     rather than a sequence of weekly sales, which understates the
     damage of the cash-first path rather than overstating it.
  -------------------------------------------------------------------*/

  function meet(pct, strategyId, stressed) {
    var L = ladder(stressed);
    var need = pct;                       // in points of original net assets
    var sold = L.map(function () { return 0; });

    if (strategyId === 'slice') {
      var share = Math.min(1, pct / 100);
      sold = L.map(function (b) { return b.pct * share; });
    } else {
      var left = need;
      for (var i = 0; i < L.length && left > 1e-9; i++) {
        var take = Math.min(L[i].pct, left);
        sold[i] = take;
        left -= take;
      }
    }

    var remaining = L.map(function (b, i) { return b.pct - sold[i]; });
    var remainingPct = remaining.reduce(function (a, w) { return a + w; }, 0);

    /* price impact, in basis points of the fund's original net assets */
    var costBps = L.reduce(function (a, b, i) { return a + (sold[i] / 100) * b.bps; }, 0);

    /* proceeds that actually arrive inside the week */
    var timely = L.reduce(function (a, b, i) {
      return a + (b.days <= FUND.settleWindow ? sold[i] : 0);
    }, 0);
    var bridge = Math.max(0, pct - timely);          // points of net assets to borrow
    var canSettle = bridge <= FUND.facilityPct + 1e-9;

    /* what is left, and how liquid it is */
    var weekLeft = L.reduce(function (a, b, i) {
      return a + (b.days <= FUND.settleWindow ? remaining[i] : 0);
    }, 0);

    return {
      pct: pct,
      strategy: strategyId,
      sold: sold,
      remaining: remaining,
      remainingPct: remainingPct,
      paidOut: (pct / 100) * FUND.nav,
      costBps: costBps,
      costEur: (costBps / 10000) * FUND.nav,
      bridgePct: bridge,
      bridgeEur: (bridge / 100) * FUND.nav,
      canSettle: canSettle,
      /* the headline: week-liquidity of what remains, as a share of what remains */
      weekLeftPct: remainingPct > 1e-9 ? (weekLeft / remainingPct) * 100 : 0,
      avgDaysLeft: avgDays(remaining, L)
    };
  }

  /* The cost of the next one per cent out, at the current level. */
  function marginalBps(pct, strategyId, stressed) {
    var a = meet(Math.min(100, pct), strategyId, stressed);
    var b = meet(Math.min(100, pct + 1), strategyId, stressed);
    return b.costBps - a.costBps;
  }

  /* The redemption level at which the cash-first path leaves nothing
     sellable inside the week — which is exactly the fund's reported
     week-liquidity. Stated as a function so the page cannot drift
     from it. */
  function cliff(stressed) { return weekLiquidity(stressed); }

  /* The redemption level past which a strategy can no longer settle
     inside the week, even drawing the facility in full. */
  function breakPoint(strategyId, stressed) {
    for (var p = 0; p <= 100; p += 0.25) {
      if (!meet(p, strategyId, stressed).canSettle) return p;
    }
    return null;
  }

  var api = {
    FUND: FUND, LADDER: LADDER, STRATEGIES: STRATEGIES,
    ladder: ladder, weekLiquidity: weekLiquidity, meet: meet,
    marginalBps: marginalBps, cliff: cliff, breakPoint: breakPoint
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Fund = api;

  /* ---- printed summary, for the write-up -------------------------- */

  if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
    var eur = function (x) {
      if (Math.abs(x) >= 1e9) return '€' + (x / 1e9).toFixed(2) + 'bn';
      if (Math.abs(x) >= 1e6) return '€' + (x / 1e6).toFixed(2) + 'm';
      if (Math.abs(x) >= 1e3) return '€' + Math.round(x / 1e3) + 'k';
      return '€' + Math.round(x);
    };
    var pc = function (x) { return x.toFixed(1) + '%'; };

    [false, true].forEach(function (stressed) {
      var tag = stressed ? 'STRESSED MARKET' : 'NORMAL MARKET';
      console.log('\n=== ' + tag + ' ===');
      console.log('  net assets                ' + eur(FUND.nav));
      console.log('  sellable within 7 days    ' + pc(weekLiquidity(stressed)) + ' of the fund');
      console.log('  average days to liquidate ' + avgDays(LADDER.map(function (b) { return b.pct; }),
                                                           ladder(stressed)).toFixed(1));
      console.log('  the cliff                 ' + pc(cliff(stressed)) +
                  '  (cash-first leaves 0% sellable in a week)');
      console.log('  cannot settle beyond      cash-first ' + pc(breakPoint('cashfirst', stressed)) +
                  ' · slice ' + pc(breakPoint('slice', stressed)));

      [10, 20, 30, cliff(stressed), 45].forEach(function (p) {
        console.log('\n  --- redemptions of ' + pc(p) + ' of net assets (' + eur(p / 100 * FUND.nav) + ') ---');
        STRATEGIES.forEach(function (s) {
          var r = meet(p, s.id, stressed);
          console.log('    ' + s.name.padEnd(15) +
            ' cost ' + r.costBps.toFixed(1).padStart(6) + ' bps = ' + eur(r.costEur).padStart(9) +
            ' | 7-day liquidity left ' + pc(r.weekLeftPct).padStart(6) +
            ' | avg days left ' + r.avgDaysLeft.toFixed(1).padStart(5) +
            ' | bridge ' + eur(r.bridgeEur).padStart(9) +
            (r.canSettle ? '' : '  ** CANNOT SETTLE **'));
        });
      });
    });

    console.log('\n  cost of the next 1% out, cash-first, normal market:');
    [0, 5, 15, 25, 36, 40].forEach(function (p) {
      console.log('    at ' + pc(p).padStart(6) + ' redeemed: ' +
                  marginalBps(p, 'cashfirst', false).toFixed(2) + ' bps');
    });
    console.log('');
  }

})(typeof globalThis !== 'undefined' ? globalThis : this);
