<script setup lang="ts">
import type { CreateTokenInput, Registry, RegistryToken, Repository, UpdateTokenInput } from '~/types'
import type TokenGrantForm from '~/components/tokens/TokenGrantForm.vue'

const route = useRoute()
const registryId = computed(() => route.params.id as string)
const tokenId = computed(() => route.params.tokenId as string)

const formRef = ref<InstanceType<typeof TokenGrantForm> | null>(null)
const saving = ref(false)

const { data: registry, status: registryStatus, error: registryError } = await useFetch<Registry>(
  () => `/api/registries/${registryId.value}`,
  { lazy: true }
)

const { data: token, status: tokenStatus, error: tokenError } = await useFetch<RegistryToken>(
  () => `/api/registries/${registryId.value}/tokens/${tokenId.value}`,
  { lazy: true }
)

const { data: repositories } = await useFetch<Repository[]>(
  () => `/api/registries/${registryId.value}/repositories`,
  { lazy: true }
)

const repositoryNames = computed(() => (repositories.value ?? []).map(repo => repo.name))
const tokensPath = computed(() => `/registries/${registryId.value}/tokens`)

async function handleSubmit(payload: CreateTokenInput | UpdateTokenInput) {
  saving.value = true

  try {
    await $fetch(`/api/registries/${registryId.value}/tokens/${tokenId.value}`, {
      method: 'PATCH',
      body: payload
    })
    await navigateTo(tokensPath.value)
  } finally {
    saving.value = false
  }
}

function handleSave() {
  formRef.value?.submit()
}
</script>

<template>
  <UDashboardPanel :id="`token-${tokenId}`">
    <template #header>
      <UDashboardNavbar :title="registry && token ? `${registry.name} — Edit grants: ${token.name}` : 'Edit grants'">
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

      <UAlert
        v-if="tokenError"
        color="error"
        variant="subtle"
        title="Failed to load token"
        :description="tokenError.message"
        icon="i-lucide-circle-alert"
      />

      <div
        v-else-if="tokenStatus === 'pending' || registryStatus === 'pending'"
        class="space-y-3"
      >
        <USkeleton class="h-10 w-full" />
        <USkeleton class="h-10 w-full" />
        <USkeleton class="h-32 w-full" />
      </div>

      <template v-else-if="token">
        <TokenGrantForm
          ref="formRef"
          mode="edit"
          :token="token"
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
            label="Save changes"
            :loading="saving"
            @click="handleSave"
          />
        </div>
      </template>
    </template>
  </UDashboardPanel>
</template>
