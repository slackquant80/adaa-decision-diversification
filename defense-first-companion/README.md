# Defense First aggregate research supplement

This supplement is prepared for the Defense First comparison in the 15 December 2026 revision of *Diversify the Decisions, Not Just the Assets* (SSRN 7251518). It is additive to the earlier five- and seven-strategy research and the 10 December daily performance companion.

## Files and verification
- `DF_AGGREGATE_EVIDENCE.json`: Table 4D's four allocation sensitivities, fixed sleeve capital budgets, two cited stress windows, Table C2's annual and partial-year returns and compounded terminal wealth.
- `verify_df_aggregates.cjs`: Run with Node.js 22 or later to reconcile 64 displayed numeric table entries, capital sums and donor scaling, annual compounding and stated marginal/stress comparisons.

## Conventions
USD research portfolios; initial wealth mark 1 May 2017, first return 2 May, end 30 November 2026. DF weights 0, 10, 15, 20%; LAA 25% and MVAR 10% remain fixed. Other five sleeve budgets scale proportionally. Commodity targets map to PDBC before consolidation. The headline fee is 10 bp per dollar bought or sold; 25 and 50 bp are sensitivity and severe stress. CAGR uses elapsed calendar days / 365.25; volatility and zero-rate Sharpe use daily returns and 252-session annualization, drawdown uses daily net wealth. Annual returns and sleeve weights are decimals in the JSON. Table C2 compares the integrated DF15 and DF20 portfolios, SPY/AGG 60/40 and BIL; it does not contain DF0 or DF10 annual returns.

## Scope
Source-reported aggregate results, not a reconstruction of daily trading or raw-market inputs. The verifier checks arithmetic and printed exhibit parity only; it cannot recalculate MDD, volatility or Sharpe from annual returns. No prices, daily NAV/returns, asset targets, operational code, private receipts or third-party materials are redistributed. The annual comparator construction is limited to the study description; its daily implementation and fee ledger are not independently recoverable from this aggregate supplement. Retrospective evidence does not establish prospective performance.

Paper: https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7251518
Research: https://research.slackquant.com/research/adaa/

Release/version/DOI and exact final manuscript binding must be assigned from the actual published archive record, not inferred from this draft.
