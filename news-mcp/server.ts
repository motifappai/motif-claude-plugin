import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import {
  briefingResponse,
  evidenceResponse,
  publicBriefing,
  publicEvidence,
  publicSearchArticle,
  searchResponse,
} from './licence.ts'

const DAY_MS = 86_400_000
const REQUEST_TIMEOUT_MS = 30_000
const BRIEFING_THREAD_LIMIT = 20

const apiKey = process.env.MOTIF_NEWS_API_KEY?.trim()
if (!apiKey) {
  throw new Error('MOTIF_NEWS_API_KEY is not set')
}
const configuredUrl = process.env.MOTIF_NEWS_API_URL?.trim()
if (!configuredUrl) {
  throw new Error('MOTIF_NEWS_API_URL is not set')
}
const baseUrl = configuredUrl.replace(/\/+$/u, '')

async function readNews(path: string, params: Record<string, string | undefined>) {
  const url = new URL(`${baseUrl}${path}`)
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined) {
      url.searchParams.set(name, value)
    }
  }
  const response = await fetch(url, {
    headers: { 'x-api-key': apiKey ?? '', accept: 'application/json' },
    redirect: 'error',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
  if (!response.ok) {
    throw new Error(`Motif News ${path} answered HTTP ${response.status}`)
  }
  return response.json()
}

function jsonContent(payload: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(payload) }] }
}

const server = new McpServer({ name: 'motif-news', version: '0.1.0' })

server.registerTool(
  'news_briefing',
  {
    title: 'News briefing',
    description:
      'The most important market stories of a recent window, grouped into threads by subject, with the economic and earnings calendar for the days ahead. Each thread lists its articles; articles from licensed sources (AWP, X) carry their headline and opening text, others carry only publisher, date and link. Read a thread\'s substance with news_claims.',
    inputSchema: {
      days: z.number().int().min(1).max(14).default(7),
      focus: z
        .string()
        .optional()
        .describe('Optional region focus such as au, nz, ch, us'),
    },
  },
  async ({ days, focus }) => {
    const to = new Date()
    const from = new Date(to.getTime() - days * DAY_MS)
    const payload = briefingResponse.parse(
      await readNews('/briefing', {
        from: from.toISOString(),
        to: to.toISOString(),
        limit: String(BRIEFING_THREAD_LIMIT),
        focus,
      })
    )
    return jsonContent(publicBriefing(payload))
  }
)

server.registerTool(
  'news_claims',
  {
    title: 'News claims',
    description:
      'Motif\'s summary, claims and dated events for up to 100 articles by id. Each claim states whether it is a reported fact, forecast, opinion, allegation or proposal and who holds it. Licensed sources (AWP, X) also return the quoted passages behind each claim.',
    inputSchema: {
      ids: z.array(z.number().int().positive()).min(1).max(100),
    },
  },
  async ({ ids }) => {
    const payload = evidenceResponse.parse(
      await readNews('/v1/evidence', { ids: ids.join(','), limit: '100' })
    )
    return jsonContent(payload.items.map(publicEvidence))
  }
)

server.registerTool(
  'news_search',
  {
    title: 'News search',
    description:
      'Search kept news articles of the last 30 days by words, company ticker (NVDA, BHP.AX) or topic (Earnings, Central Banks, Commodities & Mining). Licensed sources (AWP, X) return headline and text; others return publisher, date, link, topics and companies, and their substance comes from news_claims.',
    inputSchema: {
      q: z.string().optional(),
      companySymbol: z.string().optional(),
      topic: z.string().optional(),
      from: z.string().optional().describe('ISO date, at most 30 days back'),
      to: z.string().optional(),
      size: z.number().int().min(1).max(50).default(20),
    },
  },
  async ({ q, companySymbol, topic, from, to, size }) => {
    const payload = searchResponse.parse(
      await readNews('/v1/all', {
        q,
        companySymbol,
        topic,
        from,
        to,
        size: String(size),
      })
    )
    return jsonContent({
      total: payload.numResults,
      articles: payload.articles.map(publicSearchArticle),
    })
  }
)

await server.connect(new StdioServerTransport())
