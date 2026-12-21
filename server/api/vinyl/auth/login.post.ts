import { getVinylAuthConfig } from '../../../utils/vinyl-auth'

export default defineEventHandler(async (event) => {
  const { vinylAdminUsername, vinylAdminPasswordHash } = getVinylAuthConfig(event)
  const body = await readBody(event)
  if (body?.username !== vinylAdminUsername || typeof body.password !== 'string'
    || !await verifyPassword(vinylAdminPasswordHash, body.password)) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }

  await replaceUserSession(event, { user: { role: 'vinyl-admin' } })
  return { loggedIn: true }
})
