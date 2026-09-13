export default defineEventHandler(async (event) => {
  const path = event.path

  if (!path.startsWith('/api/') || path.startsWith('/api/auth/')) {
    return
  }

  await requireAuth(event)
})
