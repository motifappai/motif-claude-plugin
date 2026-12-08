import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  isLicensedSource,
  publicBriefingArticle,
  publicEvidence,
  publicSearchArticle,
} from './licence.ts'

const unlicensedClaim = {
  text: 'Our paraphrase of the reported fact.',
  status: 'reported_fact',
  attributedTo: null,
  validAsOf: null,
  evidence: [{ paragraph: 'p1', text: 'Publisher sentence copied verbatim.' }],
}

function evidenceFor(source: string, sourceDomain: string, url: string) {
  return {
    articleId: 1,
    storyId: 2,
    title: 'Publisher headline',
    source,
    sourceDomain,
    url,
    publishedAt: '2026-12-08T00:00:00Z',
    about: 'Motif summary.',
    tickers: [{ motifSymbol: 'NVDA' }],
    events: [],
    claims: [unlicensedClaim],
  }
}

test('only AWP and X are licensed', () => {
  assert.equal(isLicensedSource({ name: 'AWP' }), true)
  assert.equal(isLicensedSource({ domain: 'awp.ch' }), true)
  assert.equal(isLicensedSource({ url: 'https://x.com/abcnews/status/1' }), true)
  assert.equal(isLicensedSource({ url: 'https://www.twitter.com/a/status/1' }), true)
  assert.equal(isLicensedSource({ name: 'Reuters', url: 'https://www.reuters.com/a' }), false)
  assert.equal(isLicensedSource({ name: 'The Wall Street Journal', domain: 'wsj.com' }), false)
  assert.equal(isLicensedSource({ url: 'https://x.com.evil.example/a' }), false)
  assert.equal(isLicensedSource({ url: 'not a url' }), false)
})

test('unlicensed briefing articles drop headline and opening text', () => {
  const article = publicBriefingArticle({
    id: 7,
    headline: 'Publisher headline',
    source: 'Reuters',
    url: 'https://www.reuters.com/a',
    publishedAt: '2026-12-08T00:00:00Z',
    lead: 'Publisher opening paragraph.',
  })
  const serialized = JSON.stringify(article)
  assert.equal(article.licensed, false)
  assert.ok(!serialized.includes('Publisher headline'))
  assert.ok(!serialized.includes('Publisher opening paragraph.'))
  assert.equal(article.url, 'https://www.reuters.com/a')
})

test('licensed briefing articles keep text and hide the internal AWP link', () => {
  const article = publicBriefingArticle({
    id: 8,
    headline: 'AWP headline',
    source: 'AWP',
    url: 'https://newsdesk.example/reader/8',
    publishedAt: null,
    lead: 'AWP opening.',
  })
  assert.equal(article.headline, 'AWP headline')
  assert.equal(article.text, 'AWP opening.')
  assert.equal(article.url, null)
})

test('unlicensed evidence keeps Motif claims and drops quotes and title', () => {
  const item = publicEvidence(
    evidenceFor('The Wall Street Journal', 'wsj.com', 'https://www.wsj.com/a')
  )
  const serialized = JSON.stringify(item)
  assert.ok(!serialized.includes('Publisher sentence copied verbatim.'))
  assert.ok(!serialized.includes('Publisher headline'))
  assert.equal(item.claims[0]?.text, 'Our paraphrase of the reported fact.')
  assert.equal(item.summary, 'Motif summary.')
})

test('unlicensed claims that copy eight words of the source are dropped', () => {
  const item = publicEvidence({
    ...evidenceFor('Reuters', 'reuters.com', 'https://www.reuters.com/a'),
    claims: [
      {
        ...unlicensedClaim,
        text: 'The central bank said it would keep rates on hold for now.',
        evidence: [
          {
            paragraph: 'p2',
            text: 'Officials said it would keep rates on hold for now, citing inflation.',
          },
        ],
      },
      unlicensedClaim,
    ],
  })
  assert.deepEqual(
    item.claims.map(claim => claim.text),
    ['Our paraphrase of the reported fact.']
  )
})

test('unlicensed events that copy eight words of the source are dropped', () => {
  const event = {
    type: 'policy',
    status: 'reported_fact',
    eventDate: null,
  }
  const item = publicEvidence({
    ...evidenceFor('Reuters', 'reuters.com', 'https://www.reuters.com/a'),
    events: [
      { ...event, description: 'Publisher sentence copied verbatim from the paragraph here.' },
      { ...event, description: 'A rate decision in our words.' },
    ],
    claims: [
      {
        ...unlicensedClaim,
        evidence: [
          { paragraph: 'p1', text: 'Publisher sentence copied verbatim from the paragraph here, it said.' },
        ],
      },
    ],
  })
  assert.deepEqual(
    item.events.map(entry => entry.description),
    ['A rate decision in our words.']
  )
})

test('AWP search results carrying another agency copyright lose their text', () => {
  const article = publicSearchArticle({
    articleId: '10',
    title: 'Wire headline',
    content: 'Wire body. Copyright RTT News/dpa-AFX. All Rights Reserved',
    url: 'https://newsdesk.example/reader/10',
    pubDate: null,
    source: { domain: 'awp.ch' },
    topics: [],
    companies: [],
  })
  assert.equal(article.licensed, false)
  assert.ok(!JSON.stringify(article).includes('Wire body.'))
})

test('licensed evidence keeps quotes', () => {
  const item = publicEvidence(evidenceFor('ABC News on X', 'x.com', 'https://x.com/abcnews/status/1'))
  assert.deepEqual(item.claims[0]?.quotes, ['Publisher sentence copied verbatim.'])
})

test('unlicensed search results drop title and content', () => {
  const article = publicSearchArticle({
    articleId: '9',
    title: 'Publisher headline',
    content: 'Full publisher text.',
    url: 'https://www.wsj.com/a',
    pubDate: null,
    source: { domain: 'wsj.com' },
    topics: [{ name: 'Markets' }],
    companies: [],
  })
  const serialized = JSON.stringify(article)
  assert.ok(!serialized.includes('Publisher headline'))
  assert.ok(!serialized.includes('Full publisher text.'))
})
