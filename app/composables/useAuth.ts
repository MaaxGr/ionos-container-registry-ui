interface AuthSession {
  authenticated: boolean
  user?: {
    username: string
  }
}

export function useAuth() {
  const { data, status, refresh } = useFetch<AuthSession>('/api/auth/session', {
    key: 'auth-session'
  })

  const authenticated = computed(() => data.value?.authenticated ?? false)
  const user = computed(() => data.value?.user)

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await refresh()
  }

  return {
    authenticated,
    user,
    status,
    refresh,
    logout
  }
}
