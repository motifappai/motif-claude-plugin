# Motif Markets for Claude

Market research and a weekly-window morning market update from Motif's own data, written by your Claude.

- **Motif Data** (connector): US SEC filers, ASX, NZX and SIX listings, funds, macro series (FRED, EIA, RBA, ABS, Stats NZ, BFS), prices and the economic and earnings calendars. Every value carries its source.
- **Motif News** (connector): the week's market stories grouped by subject, with Motif's summaries, claims and dated events for each article. Full text and quotes only from sources we license for redistribution (AWP, X); other publishers appear as publisher, date and link.
- **market-update** (skill) invoked as `/motif-markets:market-update [au|nz|ch]`: the research steps and editorial rules behind Motif's market update.

No Motif model runs on your behalf: the connectors return data, and all reasoning and writing happen in your own Claude session.

## Status: internal prototype

The Motif News connector in `news-mcp/` runs locally and calls the Motif News API with Motif's own key, which returns full text for every publisher. It is a test harness for Motif staff only: never give its key to anyone outside Motif. Before release, the same filtering moves into a hosted Motif News MCP endpoint with per-user keys that reach only the filtered routes, and `.mcp.json` points at that endpoint.

## Setup (Motif staff)

Set `MOTIF_DATA_API_KEY`, `MOTIF_NEWS_API_KEY` and `MOTIF_NEWS_API_URL` in the environment Claude Code starts from, then load the plugin with `claude --plugin-dir <this folder>`. Node.js 24.18 or newer runs the Motif News connector.

## Development

`npm test` in `news-mcp/` checks that unlicensed publishers never return their headline, text or quoted passages, that Motif's summaries, claims and events copying eight or more consecutive words of the article are withheld, and that AWP articles carrying another agency's copyright are treated as unlicensed.

## License

Apache-2.0. See [LICENSE](LICENSE). The license covers the files in this repository, not Motif's data or APIs, which are governed by the terms of your Motif API key.
