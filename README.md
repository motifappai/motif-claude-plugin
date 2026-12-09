# Motif Markets for Claude

Market research and a weekly-window morning market update from Motif's own data, written by your Claude.

- **Motif Data** (one connector): US SEC filers, ASX, NZX and SIX listings, funds, macro series (FRED, EIA, RBA, ABS, Stats NZ, BFS), prices and the economic and earnings calendars, each value with its source; and Motif News: the week's market stories grouped by subject, with Motif's summaries, claims and dated events for each article. Full text and quotes only from sources we license for redistribution (AWP, X); other publishers appear as publisher, date and link.
- **market-update** (skill) invoked as `/motif-markets:market-update [au|nz|ch]`: the research steps and editorial rules behind Motif's market update.

No Motif model runs on your behalf: the connectors return data, and all reasoning and writing happen in your own Claude session.

## Setup

Set `MOTIF_DATA_API_KEY` to your Motif Data key in the environment Claude Code starts from, then install the plugin:

```
/plugin install motif-markets --marketplace motifappai/motif-claude-plugin
```

To work on the plugin itself, load this folder with `claude --plugin-dir <this folder>`.

## Privacy

The connector sends your requests and your Motif Data key to Motif. See Motif's [privacy policy](https://motifwealth.ai/privacy-policy/).

## License

Apache-2.0. See [LICENSE](LICENSE). The license covers the files in this repository, not Motif's data or APIs, which are governed by the terms of your Motif API key.
