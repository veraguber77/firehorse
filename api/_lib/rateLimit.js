import { createHash } from 'node:crypto'
import { Redis } from '@upstash/redis'
import { RATE_LIMIT } from '../../src/lib/chatConfig.js'

/**
 * Per-visitor message counts: RATE_LIMIT.perMinute and RATE_LIMIT.perDay (the day runs on Pacific
 * time). Counts live in Upstash Redis (KV_REST_API_URL / KV_REST_API_TOKEN, added by the Vercel
 * integration) so every server copy shares them. Without those variables (local dev), or if Redis
 * doesn't answer in time, each server copy counts on its own in memory: a safety net, not a wall.
 *
 * Visitors are told apart by IP address, stored only as a hash.
 */

const REDIS_TIMEOUT_MS = 1500
const DAY_SECONDS = 24 * 60 * 60

const redis =
  process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN
    ? new Redis({
        url: process.env.KV_REST_API_URL,
        token: process.env.KV_REST_API_TOKEN,
        retry: { retries: 1, backoff: () => 100 },
      })
    : null

const pacificDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' })

/** A stable, anonymous key for the visitor behind `request`. */
export function visitorKey(request) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const ip = request.headers.get('x-real-ip') || forwarded || 'unknown'
  return createHash('sha256').update(`firehorse-chat:${ip}`).digest('hex').slice(0, 32)
}

function keysFor(visitor, now) {
  return {
    minute: `fh:chat:m:${visitor}:${Math.floor(now / 60000)}`,
    day: `fh:chat:d:${visitor}:${pacificDay.format(now)}`,
  }
}

async function countInRedis({ minute, day }) {
  const pipeline = redis.pipeline()
  pipeline.incr(minute)
  pipeline.expire(minute, 90)
  pipeline.incr(day)
  pipeline.expire(day, 2 * DAY_SECONDS)
  let timer
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Redis timeout')), REDIS_TIMEOUT_MS)
  })
  try {
    const [perMinute, , perDay] = await Promise.race([pipeline.exec(), timeout])
    return { perMinute, perDay }
  } finally {
    clearTimeout(timer)
  }
}

// Fallback counts for this server copy only.
const memory = new Map()

function countInMemory({ minute, day }, now) {
  for (const [key, entry] of memory) if (entry.expires < now) memory.delete(key)
  const bump = (key, ttl) => {
    const entry = memory.get(key) ?? { count: 0, expires: now + ttl }
    entry.count += 1
    memory.set(key, entry)
    return entry.count
  }
  return { perMinute: bump(minute, 90_000), perDay: bump(day, 2 * DAY_SECONDS * 1000) }
}

/** Counts this message and says whether the visitor is still within the limits. */
export async function allowMessage(visitor, now = Date.now()) {
  const keys = keysFor(visitor, now)
  let counts
  if (redis) {
    try {
      counts = await countInRedis(keys)
    } catch {
      console.error('[chat] rate limit store unavailable, counting in memory')
    }
  }
  counts ??= countInMemory(keys, now)
  return counts.perMinute <= RATE_LIMIT.perMinute && counts.perDay <= RATE_LIMIT.perDay
}
