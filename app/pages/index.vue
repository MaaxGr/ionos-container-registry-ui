<script setup lang="ts">
import type { TableColumn, TableRow } from '@nuxt/ui'
import type { Registry } from '~/types'

const { data: registries, status: registriesStatus, error: registriesError } = await useFetch<Registry[]>('/api/registries', {
  lazy: true
})

const isTableLoading = computed(() => isFetchLoading(registriesStatus.value))

function selectRegistry(_event: Event, row: TableRow<Registry>) {
  navigateTo(`/registries/${row.original.id}`)
}

const registryColumns: TableColumn<Registry>[] = [
  {
    accessorKey: 'name',
    header: 'Name'
  },
  {
    accessorKey: 'location',
    header: 'Location'
  },
  {
    accessorKey: 'hostname',
    header: 'Hostname',
    cell: ({ row }) => row.original.hostname || '—'
  }
]
</script>

<template>
  <UDashboardPanel id="home">
    <template #header>
      <UDashboardNavbar title="Container Registries">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <UAlert
        v-if="registriesError"
        color="error"
        variant="subtle"
        title="Failed to load registries"
        :description="registriesError.message"
        icon="i-lucide-circle-alert"
      />

      <UTable
        v-else
        :data="registries"
        :columns="registryColumns"
        :loading="isTableLoading"
        :on-select="selectRegistry"
        class="shrink-0"
        :ui="{
          base: 'table-fixed border-separate border-spacing-0',
          thead: '[&>tr]:bg-elevated/50 [&>tr]:after:content-none',
          tbody: '[&>tr]:last:[&>td]:border-b-0 [&>tr]:cursor-pointer',
          th: 'py-2 first:rounded-l-lg last:rounded-r-lg border-y border-default first:border-l last:border-r',
          td: 'border-b border-default',
          separator: 'h-0'
        }"
      >
        <template #loading>
          <div class="space-y-2 py-4">
            <USkeleton class="h-10 w-full" />
            <USkeleton class="h-10 w-full" />
            <USkeleton class="h-10 w-3/4" />
          </div>
        </template>

        <template #empty>
          <div class="flex flex-col items-center justify-center gap-2 py-8 text-muted">
            <UIcon name="i-lucide-container" class="size-8" />
            <p>No registries found.</p>
          </div>
        </template>
      </UTable>
    </template>
  </UDashboardPanel>
</template>
