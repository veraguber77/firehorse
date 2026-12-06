import Anthropic from '@anthropic-ai/sdk'
import { checkBotId } from 'botid/server'
import {
  ERROR_REPLY,
  MAX_LENGTH,
  MAX_TURNS,
  RATE_LIMIT_REPLY,
  TURN_LIMIT_REPLY,
} from '../src/lib/chatConfig.js'
import { systemPrompt } from './_lib/prompt.js'
import { allowMessage, visitorKey } from './_lib/rateLimit.js'

/**
 * POST /api/chat — Ask Firehorse.
 * Body: { message: string, history: [{ role: 'user' | 'assistant', text: string }] }, oldest first.
 * Always answers { reply } with text the page can show, never a raw error.
 *
 * Order: same-origin check, bot check, input checks, turn limit, rate limit, then Claude.
 * The API key (ANTHROPIC_API_KEY) is read by the SDK from the environment and never logged.
 */

const MODEL = 'claude-haiku-5-5'
const MAX_TOKENS = 300
const MAX_BODY_BYTES = 64 * 1024
// Past answers are short; anything longer in the history didn't come from this server.
const MAX_HISTORY_TEXT = 2000

const reply = (text, status = 200) =>
  Response.json({ reply: text }, { status, headers: { 'Cache-Control': 'no-store' } })

/** Only the Firehorse site itself, in a browser, may call this. */
function isSameOrigin(request) {
  const origin = request.headers.get('origin')
  if (!origin) return false
  const site = request.headers.get('sec-fetch-site')
  if (site && site !== 'same-origin') return false
  try {
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host
    return new URL(origin).host === host
  } catch {
    return false
  }
}

async function isBot(request) {
  try {
    const verification = await checkBotId({
      advancedOptions: { headers: Object.fromEntries(request.headers) },
    })
    return verification.isBot
  } catch {
    console.error('[chat] bot check failed')
    return true
  }
}

/** The visitor's conversation so far, as API messages: alternating, starting with a question. */
function toMessages(history) {
  const messages = []
  for (const entry of Array.isArray(history) ? history.slice(-2 * MAX_TURNS) : []) {
    if (!entry || (entry.role !== 'user' && entry.role !== 'assistant')) continue
    if (typeof entry.text !== 'string' || !entry.text.trim()) continue
    if (!messages.length && entry.role !== 'user') continue
    const text = entry.text.slice(0, entry.role === 'user' ? MAX_LENGTH : MAX_HISTORY_TEXT)
    const last = messages.at(-1)
    if (last?.role === entry.role) last.content += `\n\n${text}`
    else messages.push({ role: entry.role, content: text })
  }
  return messages
}

/** Cuts a reply that hit the length cap back to its last full sentence. */
function trimToSentence(text) {
  const end = Math.max(text.lastIndexOf('. '), text.lastIndexOf('! '), text.lastIndexOf('? '))
  return end > 0 ? text.slice(0, end + 1) : text
}

async function askClaude(messages) {
  const client = new Anthropic({ timeout: 12_000, maxRetries: 1 })
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    // Short factual answers: no thinking, so all of max_tokens goes to the reply.
    thinking: { type: 'disabled' },
    output_config: { effort: 'low' },
    system: systemPrompt(),
    messages,
  })
  if (response.stop_reason === 'refusal') return ERROR_REPLY
  const text = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')
    .trim()
  if (!text) return ERROR_REPLY
  return response.stop_reason === 'max_tokens' ? trimToSentence(text) : text
}

export async function POST(request) {
  try {
    if (!isSameOrigin(request)) return reply(ERROR_REPLY, 403)
    if (await isBot(request)) return reply(ERROR_REPLY, 403)

    const raw = await request.text()
    if (raw.length > MAX_BODY_BYTES) return reply(ERROR_REPLY, 413)
    let body
    try {
      body = JSON.parse(raw)
    } catch {
      return reply(ERROR_REPLY, 400)
    }

    const message = typeof body?.message === 'string' ? body.message.trim() : ''
    if (!message || message.length > MAX_LENGTH) return reply(ERROR_REPLY, 400)

    const messages = toMessages(body.history)
    const asked = messages.filter((entry) => entry.role === 'user').length
    if (asked >= MAX_TURNS) return reply(TURN_LIMIT_REPLY)

    if (!(await allowMessage(visitorKey(request)))) return reply(RATE_LIMIT_REPLY, 429)

    if (messages.at(-1)?.role === 'user') messages.at(-1).content += `\n\n${message}`
    else messages.push({ role: 'user', content: message })

    return reply(await askClaude(messages))
  } catch (error) {
    // Status and type only: never the request, the reply or anything from the environment.
    console.error('[chat] failed:', error instanceof Anthropic.APIError ? `${error.constructor.name} ${error.status}` : error?.name)
    return reply(ERROR_REPLY, 502)
  }
}

export function GET() {
  return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } })
}
