<script setup lang="ts">
definePageMeta({
  layout: false
})

const route = useRoute()
const { refresh: refreshAuth } = useAuth()

const username = ref('')
const password = ref('')
const error = ref<string | null>(null)
const isSubmitting = ref(false)

const redirectTarget = computed(() => {
  const redirect = route.query.redirect

  return typeof redirect === 'string' && redirect.startsWith('/') ? redirect : '/'
})

async function onSubmit() {
  error.value = null
  isSubmitting.value = true

  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: {
        username: username.value,
        password: password.value
      }
    })

    await refreshAuth()
    await navigateTo(redirectTarget.value)
  } catch (submitError) {
    if (submitError && typeof submitError === 'object' && 'statusMessage' in submitError) {
      error.value = String(submitError.statusMessage)
    } else {
      error.value = 'Invalid username or password'
    }
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-default px-4">
    <UCard class="w-full max-w-sm">
      <template #header>
        <div class="flex flex-col items-center gap-3 text-center">
          <img
            src="/favicon.svg"
            alt=""
            class="size-10 rounded-sm"
          >
          <div>
            <h1 class="text-lg font-semibold">
              Sign in
            </h1>
            <p class="text-sm text-muted">
              IONOS Container Registry
            </p>
          </div>
        </div>
      </template>

      <UAlert
        v-if="error"
        color="error"
        variant="subtle"
        :title="error"
        icon="i-lucide-circle-alert"
        class="mb-4"
      />

      <form class="space-y-4" @submit.prevent="onSubmit">
        <UFormField label="Username" required>
          <UInput
            v-model="username"
            type="text"
            autocomplete="username"
            placeholder="Enter your username"
            required
          />
        </UFormField>

        <UFormField label="Password" required>
          <UInput
            v-model="password"
            type="password"
            autocomplete="current-password"
            placeholder="Enter your password"
            required
          />
        </UFormField>

        <UButton
          type="submit"
          label="Sign in"
          block
          :loading="isSubmitting"
        />
      </form>
    </UCard>
  </div>
</template>
