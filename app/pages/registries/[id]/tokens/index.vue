<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type {
  Registry,
  RegistryToken
} from '~/types'

const route = useRoute()
const registryId = computed(() => route.params.id as string)

const deleteLoadingId = ref<string | null>(null)
const createTokenPath = computed(() => `/registries/${registryId.value}/tokens/new`)

const { data: registry, status: registryStatus, error: registryError } = await useFetch<Registry>(
  () => `/api/registries/${registryId.value}`,
  { lazy: true }
)

const { data: tokens, status: tokensStatus, error: tokensError, refresh: refreshTokens } = await useFetch<RegistryToken[]>(
  () => `/api/registries/${registryId.value}/tokens`,
  { lazy: true }
)

const isTableLoading = computed(() =>
  isFetchLoading(tokensStatus.value) || isFetchLoading(registryStatus.value)
)

function formatScopesSummary(scopes: RegistryToken['scopes']) {
  if (!scopes.length) {
    return '—'
  }

  return scopes
    .map(scope => `${scope.name}: ${scope.actions.join(', ')}`)
    .join('; ')
}

function formatExpiry(expiryDate?: string | null) {
  if (!expiryDate) {
    return 'Never'
  }

  return new Date(expiryDate).toLocaleString()
}

async function handleDelete(token: RegistryToken) {
  if (!confirm(`Delete token "${token.name}"? This cannot be undone.`)) {
    return
  }

  deleteLoadingId.value = token.id

  try {
    await $fetch(`/api/registries/${registryId.value}/tokens/${token.id}`, {
      method: 'DELETE'
    })
    await refreshTokens()
  } finally {
    deleteLoadingId.value = null
  }
}

const tokenColumns: TableColumn<RegistryToken>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    meta: {
      class: {
        th: 'w-[18%]',
        td: 'max-w-0'
      }
    }
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => row.original.status,
    meta: {
      class: {
        th: 'w-[10%]',
        td: 'whitespace-nowrap'
      }
    }
  },
  {
    id: 'scopes',
    header: 'Grants',
    meta: {
      class: {
        th: 'w-[36%]',
        td: 'max-w-0'
      }
    }
  },
  {
    id: 'expiry',
    header: 'Expiry',
    cell: ({ row }) => formatExpiry(row.original.expiryDate),
    meta: {
      class: {
        th: 'w-[18%]',
        td: 'whitespace-nowrap'
      }
    }
  },
  {
    id: 'actions',
    header: '',
    meta: {
      class: {
        th: 'w-[18%]',
        td: 'whitespace-nowrap'
      }
    }
  }
]
</script>

<template>
  <UDashboardPanel id="tokens">
    <template #header>
      <UDashboardNavbar :title="registry ? `${registry.name} — Access Tokens` : 'Access Tokens'">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>

        <template #right>
          <UButton
            label="Create token"
            icon="i-lucide-plus"
            :disabled="!!registryError || isFetchLoading(registryStatus)"
            :to="createTokenPath"
          />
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
        v-if="tokensError"
        color="error"
        variant="subtle"
        title="Failed to load tokens"
        :description="tokensError.message"
        icon="i-lucide-circle-alert"
      />

      <div
        v-else
        class="min-w-0 overflow-x-auto"
      >
        <UTable
          :data="tokens"
          :columns="tokenColumns"
          :loading="isTableLoading"
          class="w-full min-w-0"
          :ui="{
            base: 'table-fixed border-separate border-spacing-0',
            thead: '[&>tr]:bg-elevated/50 [&>tr]:after:content-none',
            tbody: '[&>tr]:last:[&>td]:border-b-0',
            th: 'py-2 first:rounded-l-lg last:rounded-r-lg border-y border-default first:border-l last:border-r',
            td: 'border-b border-default',
            separator: 'h-0'
          }"
        >
          <template #scopes-cell="{ row }">
            <UTooltip
              v-if="row.original.scopes.length"
              :ui="{ content: 'max-w-sm' }"
            >
              <span class="block truncate text-sm">
                {{ formatScopesSummary(row.original.scopes) }}
              </span>

              <template #content>
                <ul class="space-y-1 text-sm">
                  <li
                    v-for="(scope, index) in row.original.scopes"
                    :key="index"
                  >
                    <span class="font-medium">{{ scope.name }}</span>: {{ scope.actions.join(', ') }}
                  </li>
                </ul>
              </template>
            </UTooltip>

            <span
              v-else
              class="text-muted"
            >—</span>
          </template>

          <template #actions-cell="{ row }">
            <div class="flex justify-end gap-1">
              <UButton
                label="Edit grants"
                color="neutral"
                variant="ghost"
                size="xs"
                :to="`/registries/${registryId}/tokens/${row.original.id}`"
              />
              <UButton
                label="Delete"
                color="error"
                variant="ghost"
                size="xs"
                :loading="deleteLoadingId === row.original.id"
                @click="handleDelete(row.original)"
              />
            </div>
          </template>

          <template #loading>
            <div class="space-y-2 py-4">
              <USkeleton class="h-10 w-full" />
              <USkeleton class="h-10 w-full" />
              <USkeleton class="h-10 w-3/4" />
            </div>
          </template>

          <template #empty>
            <div class="flex flex-col items-center justify-center gap-2 py-8 text-muted">
              <UIcon name="i-lucide-key-round" class="size-8" />
              <p>No access tokens for this registry.</p>
              <UButton
                label="Create token"
                icon="i-lucide-plus"
                size="sm"
                :to="createTokenPath"
              />
            </div>
          </template>
        </UTable>
      </div>

    </template>
  </UDashboardPanel>
</template>
