export default defineNuxtRouteMiddleware(async (to) => {
  const session = await $fetch('/api/auth/session')

  if (to.path === '/login') {
    if (session.authenticated) {
      const redirect = typeof to.query.redirect === 'string' ? to.query.redirect : '/'
      return navigateTo(redirect)
    }

    return
  }

  if (!session.authenticated) {
    return navigateTo(`/login?redirect=${encodeURIComponent(to.fullPath)}`)
  }
})
