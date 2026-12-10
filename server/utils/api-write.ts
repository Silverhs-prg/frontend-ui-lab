import { timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'

export function requireApiWriteKey(event: H3Event) {
  const expected = useRuntimeConfig().apiWriteKey
  if (!expected) {
    throw createError({ statusCode: 503, statusMessage: 'API writes are not configured' })
  }
  const provided = getHeader(event, 'x-api-write-key') ?? ''
  const encoder = new TextEncoder()
  const expectedBytes = encoder.encode(expected)
  const providedBytes = encoder.encode(provided)
  if (providedBytes.length !== expectedBytes.length || !timingSafeEqual(providedBytes, expectedBytes)) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid API write key' })
  }
}

export function verifyApiWriteKeyIfProvided(event: H3Event) {
  if (getHeader(event, 'x-api-write-key') !== undefined) {
    requireApiWriteKey(event)
  }
}
