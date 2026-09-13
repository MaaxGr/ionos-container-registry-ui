<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { Artifact, AuthorizedToken, Registry, RegistryToken } from '~/types'

const route = useRoute()
const registryId = computed(() => route.params.id as string)
const repositoryName = computed(() => decodeURIComponent(route.params.name as string))

const artifactsApiPath = computed(() =>
  `/api/registries/${registryId.value}/repositories/${encodeURIComponent(repositoryName.value)}/artifacts`
)

const repositoriesPath = computed(() => `/registries/${registryId.value}`)

const { data: registry, status: registryStatus, error: registryError } = await useFetch<Registry>(
  () => `/api/registries/${registryId.value}`,
  { lazy: true }
)

const { data: artifacts, status: artifactsStatus, error: artifactsError } = await useFetch<Artifact[]>(
  () => artifactsApiPath.value,
  { lazy: true }
)

const { data: tokens, status: tokensStatus, error: tokensError } = await useFetch<RegistryToken[]>(
  () => `/api/registries/${registryId.value}/tokens`,
  { lazy: true }
)

const authorizedTokens = computed<AuthorizedToken[]>(() =>
  getTokensForRepository(tokens.value ?? [], repositoryName.value)
)

const isPageLoading = computed(() =>
  isFetchLoading(registryStatus.value)
  || isFetchLoading(artifactsStatus.value)
  || isFetchLoading(tokensStatus.value)
)

function formatArtifactLabel(artifact: Artifact) {
  if (artifact.tags?.length) {
    return artifact.tags.join(', ')
  }

  return artifact.digest.length > 19
    ? `${artifact.digest.slice(0, 19)}…`
    : artifact.digest
}

function formatDate(value?: string) {
  return value ? new Date(value).toLocaleString() : '—'
}

const authorizedTokenColumns: TableColumn<AuthorizedToken>[] = [
  {
    id: 'name',
    header: 'Name'
  },
  {
    id: 'status',
    header: 'Status'
  },
  {
    id: 'actions',
    header: 'Permissions'
  }
]

const artifactColumns: TableColumn<Artifact>[] = [
  {
    id: 'label',
    header: 'Tags / Digest'
  },
  {
    accessorKey: 'pullCount',
    header: 'Pulls',
    cell: ({ row }) => row.original.pullCount ?? '—'
  },
  {
    accessorKey: 'pushCount',
    header: 'Pushes',
    cell: ({ row }) => row.original.pushCount ?? '—'
  },
  {
    id: 'lastPushedAt',
    header: 'Last push',
    cell: ({ row }) => formatDate(row.original.lastPushedAt)
  }
]
</script>

<template>
  <UDashboardPanel :id="`artifacts-${registryId}-${repositoryName}`">
    <template #header>
      <UDashboardNavbar :title="registry ? `${registry.name} — ${repositoryName}` : repositoryName">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <nav class="mb-4 flex flex-wrap items-center gap-1 text-sm text-muted">
        <NuxtLink
          :to="repositoriesPath"
          class="hover:text-highlighted"
        >
          {{ registry?.name ?? 'Registry' }}
        </NuxtLink>
        <UIcon name="i-lucide-chevron-right" class="size-4 shrink-0" />
        <NuxtLink
          :to="repositoriesPath"
          class="hover:text-highlighted"
        >
          {{ repositoryName }}
        </NuxtLink>
        <UIcon name="i-lucide-chevron-right" class="size-4 shrink-0" />
        <span class="text-highlighted">Artifacts</span>
      </nav>

      <UAlert
        color="info"
        variant="subtle"
        title="Repository-scoped access"
        description="Token access is determined by repository scopes. All artifacts in this repository share the same authorized tokens."
        icon="i-lucide-info"
        class="mb-4"
      />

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
        title="Failed to load access tokens"
        :description="tokensError.message"
        icon="i-lucide-circle-alert"
        class="mb-4"
      />

      <section class="mb-8">
        <h2 class="mb-3 text-sm font-semibold">
          Authorized access tokens
        </h2>

        <div class="min-w-0 overflow-x-auto">
          <UTable
            :data="authorizedTokens"
            :columns="authorizedTokenColumns"
            :loading="isPageLoading"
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
            <template #name-cell="{ row }">
              <NuxtLink
                :to="`/registries/${registryId}/tokens/${row.original.token.id}`"
                class="font-medium text-primary hover:underline"
              >
                {{ row.original.token.name }}
              </NuxtLink>
            </template>

            <template #status-cell="{ row }">
              <UBadge
                :color="row.original.token.status === 'enabled' ? 'success' : 'neutral'"
                variant="subtle"
              >
                {{ row.original.token.status }}
              </UBadge>
            </template>

            <template #actions-cell="{ row }">
              <span class="text-sm">
                {{ row.original.actions.length ? row.original.actions.join(', ') : '—' }}
              </span>
            </template>

            <template #loading>
              <div class="space-y-2 py-4">
                <USkeleton class="h-10 w-full" />
                <USkeleton class="h-10 w-3/4" />
              </div>
            </template>

            <template #empty>
              <div class="flex flex-col items-center justify-center gap-2 py-6 text-muted">
                <UIcon name="i-lucide-key-round" class="size-8" />
                <p>No access tokens are authorized for this repository.</p>
              </div>
            </template>
          </UTable>
        </div>
      </section>

      <section>
        <h2 class="mb-3 text-sm font-semibold">
          Artifacts
        </h2>

        <UAlert
          v-if="artifactsError"
          color="error"
          variant="subtle"
          title="Failed to load artifacts"
          :description="artifactsError.message"
          icon="i-lucide-circle-alert"
        />

        <div
          v-else
          class="min-w-0 overflow-x-auto"
        >
          <UTable
            :data="artifacts"
            :columns="artifactColumns"
            :loading="isPageLoading"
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
            <template #label-cell="{ row }">
              <div class="min-w-0">
                <p class="truncate font-medium">
                  {{ formatArtifactLabel(row.original) }}
                </p>
                <p
                  v-if="row.original.tags?.length"
                  class="truncate font-mono text-xs text-muted"
                >
                  {{ row.original.digest }}
                </p>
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
                <UIcon name="i-lucide-layers" class="size-8" />
                <p>No artifacts in this repository.</p>
              </div>
            </template>
          </UTable>
        </div>
      </section>
    </template>
  </UDashboardPanel>
</template>
