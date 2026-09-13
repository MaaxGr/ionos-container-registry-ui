import { timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'

function getAuthCredentials() {
  const config = useRuntimeConfig()

  return {
    username: config.authUsername || process.env.AUTH_USERNAME || '',
    password: config.authPassword || process.env.AUTH_PASSWORD || ''
  }
}

function safeEqual(a: string, b: string) {
  const bufferA = Buffer.from(a)
  const bufferB = Buffer.from(b)

  if (bufferA.length !== bufferB.length) {
    return false
  }

  return timingSafeEqual(bufferA, bufferB)
}

export function verifyCredentials(username: string, password: string) {
  const credentials = getAuthCredentials()

  return safeEqual(username, credentials.username) && safeEqual(password, credentials.password)
}

export async function requireAuth(event: H3Event) {
  const session = await getUserSession(event)

  if (!session.user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized'
    })
  }

  return session
}
