# Benchmark Ladder for SpreadSherpa

The following ladder positions SpreadSherpa against existing products at varying levels of specificity.  Each rung lists representative benchmarks within a **similar niche**, **subfield**, **broader category** and **adjacent domains**.  Only official docs or release pages are referenced; all links were accessed on **31 May 2026** (Singapore time).

## Same‑niche: relative‑value & pair‑trading tools

| Benchmark | Notes | Source |
|---|---|---|
| **PairTrade Finder** | A commercial application for pairs trading that identifies cointegrated stock pairs, computes Z‑scores and generates trade signals.  It targets retail traders and does not include deep memo narratives or discretionary override mechanisms. | [PairTrade Finder product page](https://www.pairtradefinder.com/) |
| **SpreadHunter (community scripts)** | A collection of Python and Pine scripts used by quants to compute pair spreads and cointegration statistics.  Lacks a unified UI and typically serves as examples rather than a polished product. | [Example: Cointegration & pairs trading tutorial](https://www.quantconnect.com/academy/lesson/cointegration-and-pairs-trading) |

## Same‑subfield: statistical arbitrage & multi‑asset backtesting engines

| Benchmark | Notes | Source |
|---|---|---|
| **NautilusTrader** | Provides a production‑grade Rust‑native engine for multi‑asset, multi‑venue trading with deterministic event‑driven backtesting and live execution.  Supports nanosecond‑resolution tick data and research‑to‑live parity. | [NautilusTrader GitHub README](https://github.com/nautechsystems/nautilus_trader) |
| **KX / kdb Insights** | Emphasises high‑velocity backtesting over trillions of ticks with unified historical, real‑time and synthetic data.  Provides consistent research and production environments and python‑native workflows. | [KX article on high‑velocity backtesting](https://kx.com/blog/outrunning-signal-decay-high-velocity-backtesting/) |
| **QuantDinger** | Self‑hosted quant platform combining AI‑assisted analysis, deterministic backtesting and live trading.  Offers built‑in trading bots and LLM ensemble evaluation. | [QuantDinger product page](https://www.quantdinger.com/) |

## Category‑defining: research & backtesting platforms

| Benchmark | Notes | Source |
|---|---|---|
| **QuantConnect** | Cloud platform offering institutional‑grade datasets, an open‑source backtesting engine (LEAN) and integrated research‑to‑execution workflow.  Supports multiple asset classes and broker integrations. | [QuantConnect backtesting docs](https://www.quantconnect.com/docs/v2/cloud-platform/backtesting) |
| **QuantRocket** | Python‑based platform providing multiple backtesters (Zipline, Pipeline, Moonshot, Alphalens), global data coverage and machine‑learning integration.  Emphasises flexibility for different strategy styles. | [QuantRocket product page](https://www.quantrocket.com/) |
| **OneTick Strategy Backtesting** | Enterprise platform for large‑scale backtesting on global tick data; supports parameter optimisation, PnL analysis and a matching engine simulator. | [OneTick strategy backtesting page](https://www.onetick.com/onetick-strategy-backtesting-platform) |

## Cross‑domain gold standards: research workspaces & AI intelligence platforms

| Benchmark | Notes | Source |
|---|---|---|
| **AlphaSense** | AI‑powered market‑intelligence platform aggregating 500 M+ financial and business documents and using generative search to deliver summarised insights and automated research workflows.  Demonstrates the use of multi‑agent reasoning and unified data sources. | [AlphaSense platform page](https://www.alpha-sense.com/) |
| **Koyfin** | Financial analysis workspace offering advanced graphing, model portfolios, client‑portfolio management and equity screeners.  Shows how user‑friendly charting and portfolio tools can empower discretionary investors. | [Koyfin features page](https://www.koyfin.com/features/) |
| **Bloomberg Terminal / Eikon** | Full‑service professional terminals providing streaming data, analytics, news and charting; widely regarded as industry standards for discretionary traders.  Due to licensing restrictions, these products are not referenced directly; however, they remain important benchmarks for UI and breadth of data. | n/a |

## Commentary

The ladder above shows that SpreadSherpa occupies a **new space**: it combines statistical‑arbitrage‑grade backtesting and multi‑venue engines with AI‑native interpretation and discretionary memos.  Existing tools either focus on automated execution (NautilusTrader, KX, QuantRocket) or on broader market intelligence (AlphaSense, Koyfin).  Pair‑trading scripts exist but lack a polished deal desk.  SpreadSherpa will therefore benchmark against both the fast‑backtesting engines and research workspaces while delivering a dedicated relative‑value workflow.