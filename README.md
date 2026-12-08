# Motif Markets for Claude

Market research and a weekly-window morning market update from Motif's own data, written by your Claude.

- **Motif Data** (connector): US SEC filers, ASX, NZX and SIX listings, funds, macro series (FRED, EIA, RBA, ABS, Stats NZ, BFS), prices and the economic and earnings calendars. Every value carries its source.
- **Motif News** (connector): the week's market stories grouped by subject, with Motif's summaries, claims and dated events for each article. Full text and quotes only from sources we license for redistribution (AWP, X); other publishers appear as publisher, date and link.
- **market-update** (skill) invoked as `/motif-markets:market-update [au|nz|ch]`: the research steps and editorial rules behind Motif's market update.

No Motif model runs on your behalf: the connectors return data, and all reasoning and writing happen in your own Claude session.

## Status: not yet released

The Motif News connector is Motif's hosted endpoint, which returns only what Motif may pass on and never calls a model. It goes live with the next Motif News release; until then this plugin is not installable outside Motif.

## Setup

Set `MOTIF_DATA_API_KEY` and `MOTIF_NEWS_MCP_KEY` (a Motif News key starting `mnp_`, which opens only this connector) in the environment Claude Code starts from, then load the plugin with `claude --plugin-dir <this folder>`.

## License

Apache-2.0. See [LICENSE](LICENSE). The license covers the files in this repository, not Motif's data or APIs, which are governed by the terms of your Motif API key.
