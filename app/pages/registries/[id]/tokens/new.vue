<script setup lang="ts">
import type { CreateTokenInput, CreatedTokenResult, Registry, Repository, TokenCredentials, UpdateTokenInput } from '~/types'
import type TokenGrantForm from '~/components/tokens/TokenGrantForm.vue'

const route = useRoute()
const registryId = computed(() => route.params.id as string)

const formRef = ref<InstanceType<typeof TokenGrantForm> | null>(null)
const creating = ref(false)
const credentialsOpen = ref(false)
const createdCredentials = ref<TokenCredentials | null>(null)
const createdTokenName = ref('')

const { data: registry, status: registryStatus, error: registryError } = await useFetch<Registry>(
  () => `/api/registries/${registryId.value}`,
  { lazy: true }
)

const { data: repositories } = await useFetch<Repository[]>(
  () => `/api/registries/${registryId.value}/repositories`,
  { lazy: true }
)

const repositoryNames = computed(() => (repositories.value ?? []).map(repo => repo.name))
const tokensPath = computed(() => `/registries/${registryId.value}/tokens`)

async function handleSubmit(payload: CreateTokenInput | UpdateTokenInput) {
  creating.value = true

  try {
    const result = await $fetch<CreatedTokenResult>(`/api/registries/${registryId.value}/tokens`, {
      method: 'POST',
      body: payload as CreateTokenInput
    })

    createdCredentials.value = result.credentials
    createdTokenName.value = result.token.name
    credentialsOpen.value = true
  } finally {
    creating.value = false
  }
}

function handleCreate() {
  formRef.value?.submit()
}

function handleCredentialsClose() {
  credentialsOpen.value = false
  navigateTo(tokensPath.value)
}
</script>

<template>
  <UDashboardPanel id="token-create">
    <template #header>
      <UDashboardNavbar :title="registry ? `${registry.name} — Create access token` : 'Create access token'">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <UAlert
        v-if="registryError"
        color="error"
        variant="subtle"
        title="Failed to load registry"
        :description="registryError.message"
        icon="i-lucide-circle-alert"
        class="mb-4"
      />

      <div
        v-else-if="registryStatus === 'pending'"
        class="space-y-3"
      >
        <USkeleton class="h-10 w-full" />
        <USkeleton class="h-10 w-full" />
        <USkeleton class="h-32 w-full" />
      </div>

      <template v-else>
        <TokenGrantForm
          ref="formRef"
          mode="create"
          :repositories="repositoryNames"
          @submit="handleSubmit"
        />

        <div class="mt-6 flex justify-end gap-2 border-t border-default pt-6">
          <UButton
            label="Cancel"
            color="neutral"
            variant="ghost"
            :to="tokensPath"
          />
          <UButton
            label="Create token"
            :loading="creating"
            @click="handleCreate"
          />
        </div>
      </template>

      <TokenCredentialsModal
        :open="credentialsOpen"
        :credentials="createdCredentials"
        :token-name="createdTokenName"
        @close="handleCredentialsClose"
      />
    </template>
  </UDashboardPanel>
</template>
