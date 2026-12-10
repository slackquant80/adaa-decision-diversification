# ADAA research companion — December 2026

This evidence supplement accompanies the 30-page revision dated 10 December 2026 of *Diversify the Decisions, Not Just the Assets: A Practical Architecture for Dynamic Asset Allocation When Strategy Choice Is Uncertain*, by Sungkyu Lee (SSRN 7251518). The original five-strategy research package and November 2026 seven-strategy companion remain available at their original releases.

## Evidence and verification

- `daily_portfolio_evidence.json.gz`: 104 derived portfolio NAV paths (378,700 dated marks, including overlapping samples and cost variants) for the original five-strategy research, optimizer comparisons, seven-strategy omissions and matched forecast/momentum comparisons.
- `DAILY_METRIC_INDEX.json`: all 148 original daily metric records, identifying whether the corresponding path is included. The principal daily CAGR, volatility, zero-rate Sharpe, drawdown and other metrics can be recalculated from included paths.
- `ADAA_ANNUAL_RETURN_EVIDENCE.json`: 95 annual and partial-period returns in Appendix C. Four portfolio columns are checked against daily paths (76 values); SPY's 19 annual values are reported as summary statistics and checked by compounding to the reported terminal wealth.
- `monthly_strategy_evidence.json`: prior monthly strategy returns, turnover, decision diagnostics and currency-study summary statistics.

With Node.js 22 or later, extract the ZIP and run:

```
node verify_daily_portfolio_evidence.cjs
node verify_monthly_strategy_evidence.cjs
```

The daily verifier checks 1,109 arithmetic results, including 33 terminal-wealth reconciliations, and separately checks the annual table. The monthly verifier checks 165 strategy-return statistics over 1,210 portfolio-month observations. Historical monthly risk statistics are not substitutes for the revised daily statistics.

## Scope and data availability

The supplement provides derived research results, not full replication of trading decisions, point-in-time market inputs, forecasts or operating models. The 44 single-ETF and currency-study daily paths and paired monthly currency paths are not distributed because they could substitute for upstream market data. Their original summary statistics remain in the index or monthly evidence. BIL-excess Sharpe is source-reported for portfolios using that reference; its independent recomputation requires the underlying risk-free return series. No underlying adjusted-price or exchange-rate series, trading positions, operational code, third-party articles, or private materials are included. The full internal arithmetic validation is preserved separately; this public subset does not change the paper's numerical results.

CAGR uses elapsed days / 365.25; daily volatility and Sharpe use sample standard deviations and 252-day annualization. Reference ETF trading costs are 10 bp per dollar bought or sold; 25 bp is a conservative sensitivity and 50 bp a deliberately severe stress case. The historical currency study uses a separate 5 bp monthly hedge-notional renewal assumption and is not a replication of the current PDS currency process.

## Paper and earlier materials

- Paper: https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7251518
- Research: https://research.slackquant.com/research/adaa/
- Original five-strategy replication: https://github.com/slackquant80/adaa-decision-diversification/releases/tag/v1.1.4
- November seven-strategy companion: https://github.com/slackquant80/adaa-decision-diversification/releases/tag/v1.2.0

Manuscript SHA-256: `5763b548f69562ff1f7a123ac15250a9ee15812a869c17f6ad6aa98814e8fb77` (canonical research PDF, 30 pages). The manuscript is distributed separately. Archive version and DOI should be taken from the actual repository/Zenodo record, not inferred from this file.
