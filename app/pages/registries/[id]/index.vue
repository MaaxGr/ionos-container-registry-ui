<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { Registry, Repository } from '~/types'

const route = useRoute()
const registryId = computed(() => route.params.id as string)

const { data: registry, status: registryStatus, error: registryError } = await useFetch<Registry>(
  () => `/api/registries/${registryId.value}`,
  { lazy: true }
)

const { data: repositories, status: repositoriesStatus, error: repositoriesError } = await useFetch<Repository[]>(
  () => `/api/registries/${registryId.value}/repositories`,
  { lazy: true }
)

const isTableLoading = computed(() =>
  isFetchLoading(repositoriesStatus.value) || isFetchLoading(registryStatus.value)
)

function repositoryArtifactsPath(name: string) {
  return `/registries/${registryId.value}/repositories/${encodeURIComponent(name)}/artifacts`
}

const repositoryColumns: TableColumn<Repository>[] = [
  {
    id: 'name',
    header: 'Name',
    meta: {
      class: {
        th: 'w-[28%]',
        td: 'max-w-0'
      }
    }
  },
  {
    accessorKey: 'artifactCount',
    header: 'Artifacts',
    cell: ({ row }) => row.original.artifactCount ?? '—'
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
    cell: ({ row }) => row.original.lastPushedAt
      ? new Date(row.original.lastPushedAt).toLocaleString()
      : '—'
  },
  {
    id: 'actions',
    header: '',
    meta: {
      class: {
        th: 'w-[12%]',
        td: 'whitespace-nowrap'
      }
    }
  }
]
</script>

<template>
  <UDashboardPanel :id="`registry-${registryId}`">
    <template #header>
      <UDashboardNavbar :title="registry ? `${registry.name} — Repositories` : 'Repositories'">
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
        v-if="repositoriesError"
        color="error"
        variant="subtle"
        title="Failed to load repositories"
        :description="repositoriesError.message"
        icon="i-lucide-circle-alert"
      />

      <UTable
        v-else
        :data="repositories"
        :columns="repositoryColumns"
        :loading="isTableLoading"
        class="shrink-0"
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
            :to="repositoryArtifactsPath(row.original.name)"
            class="block truncate font-medium text-primary hover:underline"
          >
            {{ row.original.name }}
          </NuxtLink>
        </template>

        <template #actions-cell="{ row }">
          <div class="flex justify-end">
            <UButton
              label="View artifacts"
              color="neutral"
              variant="ghost"
              size="xs"
              icon="i-lucide-layers"
              :to="repositoryArtifactsPath(row.original.name)"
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
            <UIcon name="i-lucide-package" class="size-8" />
            <p>No repositories in this registry.</p>
          </div>
        </template>
      </UTable>
    </template>
  </UDashboardPanel>
</template>
