import type { H3Event } from 'h3'

export function getVinylAuthConfig(event: H3Event) {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const { vinylAdminUsername, vinylAdminPasswordHash, session } = useRuntimeConfig(event)
  if (!vinylAdminUsername || !vinylAdminPasswordHash || !session.password || session.password.length < 32) {
    throw createError({ statusCode: 503, statusMessage: 'Vinyl admin is not configured' })
  }
  if (event.method !== 'GET') {
    const origin = getHeader(event, 'origin')
    if (origin && origin !== getRequestURL(event).origin) {
      throw createError({ statusCode: 403, statusMessage: 'Invalid origin' })
    }
  }
  return { vinylAdminUsername, vinylAdminPasswordHash }
}

export async function requireVinylAdmin(event: H3Event) {
  getVinylAuthConfig(event)
  const { user } = await requireUserSession(event)
  if (user.role !== 'vinyl-admin') {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }
}
