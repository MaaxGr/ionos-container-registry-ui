export default defineNuxtPlugin(() => {
  const router = useRouter()

  globalThis.$fetch = $fetch.create({
    onResponseError({ response, request }) {
      const url = request.toString()

      if (
        response.status === 401
        && url.includes('/api/')
        && !url.includes('/api/auth/')
      ) {
        const redirect = encodeURIComponent(router.currentRoute.value.fullPath)
        navigateTo(`/login?redirect=${redirect}`)
      }
    }
  })
})
