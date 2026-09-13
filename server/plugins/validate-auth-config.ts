export default defineNitroPlugin(() => {
  const config = useRuntimeConfig()
  const username = config.authUsername || process.env.AUTH_USERNAME
  const password = config.authPassword || process.env.AUTH_PASSWORD
  const sessionPassword = config.session.password || process.env.NUXT_SESSION_PASSWORD

  const missing: string[] = []

  if (!username) {
    missing.push('AUTH_USERNAME')
  }

  if (!password) {
    missing.push('AUTH_PASSWORD')
  }

  if (!sessionPassword) {
    missing.push('NUXT_SESSION_PASSWORD')
  } else if (sessionPassword.length < 32) {
    throw new Error('NUXT_SESSION_PASSWORD must be at least 32 characters')
  }

  if (missing.length > 0) {
    throw new Error(`Missing required auth environment variables: ${missing.join(', ')}`)
  }
})
