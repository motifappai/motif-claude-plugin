import { z } from 'zod'

const LICENSED_SOURCE_NAMES = new Set(['AWP'])
const LICENSED_SOURCE_DOMAINS = new Set(['awp.ch'])
const LICENSED_HOSTS = new Set(['x.com', 'twitter.com'])
const INTERNAL_URL_SOURCE_NAMES = new Set(['AWP'])
const LICENSED_TEXT_CHARS = 3000
const CLAIMS_PER_ARTICLE = 20
const EVENTS_PER_ARTICLE = 10
const COPIED_RUN_WORDS = 8
const THIRD_PARTY_COPYRIGHT = /copyright\s+(?!awp\b)[^\n]{2,60}all rights reserved/iu

const briefingArticle = z.object({
  id: z.number().int(),
  headline: z.string(),
  source: z.string(),
  url: z.string(),
  publishedAt: z.string().nullable().default(null),
  lead: z.string().nullable().optional(),
  alsoReportedBy: z.array(z.string()).optional(),
})

const briefingThread = z.object({
  subject: z.string(),
  section: z.string(),
  regions: z.array(z.string()).default([]),
  tickers: z.array(z.string()).default([]),
  weight: z.number(),
  articles: z.number().int(),
  publications: z.number().int(),
  lead: briefingArticle,
  more: z.array(briefingArticle).default([]),
})

const briefingRelease = z.object({
  country: z.string(),
  date: z.string(),
  importance: z.string(),
  timeUtc: z.string().nullable().default(null),
  title: z.string(),
})

const briefingEarning = z.object({
  ticker: z.string(),
  name: z.string().nullable().default(null),
  date: z.string(),
  session: z.string().nullable().default(null),
})

export const briefingResponse = z.object({
  briefing: z.object({
    windowStart: z.string(),
    windowEnd: z.string(),
    articles: z.number().int(),
    publications: z.number().int(),
    headlines: z.array(briefingThread),
    sections: z.record(z.string(), z.array(briefingThread)),
    regions: z.record(z.string(), z.array(briefingThread)),
    calendar: z
      .object({
        economic: z.object({ upcoming: z.array(briefingRelease).default([]) }),
        earnings: z.object({ upcoming: z.array(briefingEarning).default([]) }),
      })
      .nullable()
      .default(null),
  }),
})

const evidenceItem = z.object({
  articleId: z.number().int(),
  storyId: z.number().int(),
  title: z.string(),
  source: z.string(),
  sourceDomain: z.string().nullable().optional(),
  url: z.string(),
  publishedAt: z.string().nullable(),
  about: z.string(),
  tickers: z.array(z.object({ motifSymbol: z.string() })).default([]),
  events: z
    .array(
      z.object({
        type: z.string(),
        description: z.string(),
        status: z.string(),
        eventDate: z.string().nullable(),
      })
    )
    .default([]),
  claims: z
    .array(
      z.object({
        text: z.string(),
        status: z.string(),
        attributedTo: z.string().nullable(),
        validAsOf: z.string().nullable(),
        evidence: z.array(z.object({ paragraph: z.string(), text: z.string() })),
      })
    )
    .default([]),
})

export const evidenceResponse = z.object({ items: z.array(evidenceItem) })

const searchArticle = z.object({
  articleId: z.string(),
  title: z.string(),
  content: z.string().nullable().default(null),
  url: z.string(),
  pubDate: z.string().nullable().default(null),
  source: z.object({ domain: z.string().nullable().default(null) }),
  topics: z.array(z.object({ name: z.string() })).default([]),
  companies: z
    .array(z.object({ name: z.string(), symbols: z.array(z.string()).default([]) }))
    .default([]),
})

export const searchResponse = z.object({
  numResults: z.number().int(),
  articles: z.array(searchArticle),
})

export function isLicensedSource(source: {
  name?: string | null
  domain?: string | null
  url?: string | null
}) {
  if (source.name && LICENSED_SOURCE_NAMES.has(source.name)) {
    return true
  }
  if (source.domain && LICENSED_SOURCE_DOMAINS.has(source.domain.toLowerCase())) {
    return true
  }
  if (source.domain && LICENSED_HOSTS.has(source.domain.toLowerCase())) {
    return true
  }
  if (!source.url) {
    return false
  }
  try {
    const host = new URL(source.url).hostname.toLowerCase().replace(/^www\./u, '')
    return LICENSED_HOSTS.has(host)
  } catch {
    return false
  }
}

function normalizedWords(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/u)
    .filter(Boolean)
}

function wordRuns(words: string[], size: number) {
  const runs = new Set<string>()
  for (let start = 0; start + size <= words.length; start++) {
    runs.add(words.slice(start, start + size).join(' '))
  }
  return runs
}

export function copiesSourceText(text: string, sourceTexts: string[]) {
  const sourceRuns = wordRuns(normalizedWords(sourceTexts.join(' ')), COPIED_RUN_WORDS)
  for (const run of wordRuns(normalizedWords(text), COPIED_RUN_WORDS)) {
    if (sourceRuns.has(run)) {
      return true
    }
  }
  return false
}

function publicUrl(sourceName: string, url: string) {
  return INTERNAL_URL_SOURCE_NAMES.has(sourceName) ? null : url
}

function licensedText(text: string | null | undefined) {
  const trimmed = text?.trim()
  return trimmed ? trimmed.slice(0, LICENSED_TEXT_CHARS) : null
}

type BriefingArticle = z.infer<typeof briefingArticle>
type BriefingThread = z.infer<typeof briefingThread>

export function publicBriefingArticle(article: BriefingArticle) {
  const licensed = isLicensedSource({ name: article.source, url: article.url })
  return {
    id: article.id,
    source: article.source,
    publishedAt: article.publishedAt,
    url: publicUrl(article.source, article.url),
    licensed,
    ...(licensed
      ? { headline: article.headline, text: licensedText(article.lead) }
      : {}),
    ...(article.alsoReportedBy?.length
      ? { alsoReportedBy: article.alsoReportedBy }
      : {}),
  }
}

export function publicThread(thread: BriefingThread) {
  return {
    subject: thread.subject,
    section: thread.section,
    regions: thread.regions,
    tickers: thread.tickers,
    weight: thread.weight,
    articleCount: thread.articles,
    publicationCount: thread.publications,
    articles: [thread.lead, ...thread.more].map(publicBriefingArticle),
  }
}

export function publicBriefing(response: z.infer<typeof briefingResponse>) {
  const { briefing } = response
  const threads = (groups: Record<string, BriefingThread[]>) =>
    Object.fromEntries(
      Object.entries(groups).map(([key, group]) => [key, group.map(publicThread)])
    )
  return {
    windowStart: briefing.windowStart,
    windowEnd: briefing.windowEnd,
    articleCount: briefing.articles,
    publicationCount: briefing.publications,
    headlines: briefing.headlines.map(publicThread),
    sections: threads(briefing.sections),
    regions: threads(briefing.regions),
    calendar: briefing.calendar
      ? {
          economic: briefing.calendar.economic.upcoming,
          earnings: briefing.calendar.earnings.upcoming,
        }
      : null,
  }
}

export function publicEvidence(item: z.infer<typeof evidenceItem>) {
  const licensed = isLicensedSource({
    name: item.source,
    domain: item.sourceDomain,
    url: item.url,
  })
  const quotedParagraphs = item.claims.flatMap(claim =>
    claim.evidence.map(quote => quote.text)
  )
  const isOwnWording = (text: string) =>
    licensed || !copiesSourceText(text, quotedParagraphs)
  return {
    id: item.articleId,
    storyId: item.storyId,
    source: item.source,
    publishedAt: item.publishedAt,
    url: publicUrl(item.source, item.url),
    licensed,
    ...(licensed ? { headline: item.title } : {}),
    summary: isOwnWording(item.about) ? item.about : null,
    tickers: [...new Set(item.tickers.map(ticker => ticker.motifSymbol))],
    events: item.events
      .filter(event => isOwnWording(event.description))
      .slice(0, EVENTS_PER_ARTICLE)
      .map(event => ({
        type: event.type,
        description: event.description,
        status: event.status,
        eventDate: event.eventDate,
      })),
    claims: item.claims
      .filter(claim => isOwnWording(claim.text))
      .slice(0, CLAIMS_PER_ARTICLE)
      .map(claim => ({
      text: claim.text,
      status: claim.status,
      attributedTo: claim.attributedTo,
      validAsOf: claim.validAsOf,
      ...(licensed
        ? { quotes: claim.evidence.map(quote => quote.text.trim()) }
        : {}),
    })),
  }
}

export function publicSearchArticle(article: z.infer<typeof searchArticle>) {
  const licensed =
    isLicensedSource({ domain: article.source.domain, url: article.url }) &&
    !THIRD_PARTY_COPYRIGHT.test(article.content ?? '')
  const source = article.source.domain ?? 'unknown'
  return {
    id: Number(article.articleId),
    source,
    publishedAt: article.pubDate,
    url: licensed && source === 'awp.ch' ? null : article.url,
    licensed,
    ...(licensed
      ? { headline: article.title, text: licensedText(article.content) }
      : {}),
    topics: article.topics.map(topic => topic.name),
    companies: article.companies,
  }
}
