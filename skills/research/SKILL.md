---
name: research
description: Research an investment question with Motif's global knowledge graph, Motif Data and Motif News. Use to explain what drove a move, how a theme affects an asset, how a story evolved, or what earlier episodes suggest.
---

# Motif research

Answer the question for an interested investor without assuming professional market knowledge. Use the Motif Markets connector for evidence and figures. Choose the reads that can change the answer and run independent reads in parallel.

1. **Anchor the question.** Identify the asset or theme, exchange and time period. Use `kg_seed` with an exact ticker or a short theme or company name. Use `kg_assets` to check the anchored entity's listing and sector. Keep similarly named businesses and cross-listed securities distinct. Use the returned entity IDs for subsequent graph reads.
2. **Map what matters.** Use `kg_relations` for standing relationships such as suppliers, customers, ownership or competitors. Use `kg_exposure` for dependencies on sectors, places or other factors. Use `kg_expand`, `kg_crawl` or `kg_path` for a focused follow-up when you need to connect subjects. Treat an exposure score as an indication of a connection, never as a revenue share or a portfolio weight.
3. **Explain the mechanism.** Use `kg_causal_chain` upstream to trace drivers and downstream to see how a change might spread. Check the direction, timing and mechanism at each step. Distinguish a driver from something that passes the effect along. Shared timing and a path through the graph do not establish cause. Use `kg_analogues` for historical comparisons only when the conditions are comparable, and explain what differs.
4. **Read the story at its own timescale.** Use `kg_timeline` for dated events and `kg_trajectory` for changes in standing relationships. Use `kg_developments` to find significant recent changes and `kg_stories` to trace continuing narratives. Read back to what set the story in motion, even when it predates the latest move. Keep event dates, reporting dates and the periods measured distinct. Check whether newer evidence corrects an earlier claim.
5. **Verify the claims.** Send the evidence IDs for the important links to `kg_evidence`. Cross-check with Motif News claims and dated events. A story summary or repeated coverage alone does not establish a fact. Attribute forecasts, allegations, proposals and opinions to whoever made them. If sources disagree, explain the difference only when it matters, with attribution on both sides.
6. **Check the numbers.** Use Motif Data for financial statements, prices and macro figures. Check the reporting period, observation date, currency, units and source. Keep a scheduled release or consensus forecast separate from an actual observation. Put numbers in context with a prior period, comparable level, or stated baseline. Use actual closes to calculate returns and keep percentages distinct from percentage points.

Lead with the answer, then explain what happened, why it matters and what to watch. Use short sentences and explain unfamiliar mechanisms in plain language. Separate measured moves from interpretation and possible outcomes. Omit unsupported claims and research gaps. Avoid personalized recommendations.

Cite the publisher, publication date and link next to each material claim. Quote only a licensed passage supplied by AWP or X. Give AWP newswire and its date when no public link is supplied. For every other publisher, use your own words from Motif's claims and cite the source. Never reproduce its headline, article text or a quote. Cite the source and period for figures.
