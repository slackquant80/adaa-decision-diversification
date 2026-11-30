# ADAA: Broader strategy-set evidence

This companion supplements the 29-page November 2026 revision of *Diversify the Decisions, Not Just the Assets: A Practical Architecture for Dynamic Asset Allocation When Strategy Choice Is Uncertain* ([SSRN 7251518](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7251518)). The original five-strategy research, code and exhibits remain in the immutable [v1.1.4 archive](https://github.com/slackquant80/adaa-decision-diversification/releases/tag/v1.1.4) ([Zenodo DOI](https://doi.org/10.5281/zenodo.22006841)). That archive does not reproduce the seven-strategy extension.

## Contents and verification

The extension covers 110 monthly holding periods, May 2017–June 2026. Returns are retrospective and net of an additive charge of 25 basis points per dollar bought or sold. Illustrative research portfolios are not the ongoing investment allocations.

- `broader_strategy_evidence.json`: derived exhibit data for Tables 3A–3C, the matched standalone comparison and risk-matched comparisons, including 1,210 monthly return and turnover records across eleven research portfolios.
- `verify_broader_strategy_evidence.cjs`: independent monthly-data metric reconciliation using only the Node.js standard library.
- `MANIFEST_SHA256.csv`: file-level SHA-256 and byte counts for the three payload files (the manifest does not hash itself).

Run `node verify_broader_strategy_evidence.cjs` from this directory. It reconciles 38 monthly-data metrics: compound annualized returns, zero-risk-free-rate monthly Sharpe ratios and, for the omission portfolios, annualized one-way turnover and the lowest annualized return across 51 overlapping five-year windows.

Daily maximum drawdowns, target distances, correlations, exposures and risk-matched differences are reported derived results, not reproducible from the monthly series alone. The companion does not supply daily input prices, asset-level targets, forecast models or executable investment rules. It supports checking the reported extension rather than full strategy replication or independent prospective performance.

## Research record

SSRN abstract ID: 7251518. Revision date: 30 November 2026. The original v1.1.4 release and its DOI apply to the original study only. Consult the working paper for the extension's methodology, empirical trade-offs and limitations.
