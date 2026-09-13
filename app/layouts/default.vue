<script setup lang="ts">
const open = ref(false)

const {
  navigationItems,
  openSections,
  searchGroups,
  registriesStatus,
  registriesError
} = useRegistryNavigation(open)
</script>

<template>
  <UDashboardGroup unit="rem">
    <UDashboardSidebar
      id="default"
      v-model:open="open"
      collapsible
      resizable
      class="bg-elevated/25"
      :ui="{ footer: 'lg:border-t lg:border-default' }"
    >
      <template #header="{ collapsed }">
        <div class="flex items-center gap-2 px-2 py-1.5">
          <img
            src="/favicon.svg"
            alt=""
            class="size-5 shrink-0 rounded-sm"
          />
          <span v-if="!collapsed" class="truncate font-semibold text-sm">
            IONOS Container Registry
          </span>
        </div>
      </template>

      <template #default="{ collapsed }">
        <UDashboardSearchButton :collapsed="collapsed" class="bg-transparent ring-default" />

        <UAlert
          v-if="registriesError"
          color="error"
          variant="subtle"
          title="Failed to load registries"
          :description="registriesError.message"
          icon="i-lucide-circle-alert"
          class="mx-2 mb-2"
        />

        <div
          v-else-if="registriesStatus === 'pending'"
          class="space-y-2 px-2"
        >
          <USkeleton class="h-8 w-full" />
          <USkeleton class="h-8 w-full" />
          <USkeleton class="h-8 w-3/4" />
        </div>

        <UNavigationMenu
          v-else
          v-model="openSections"
          :collapsed="collapsed"
          :items="navigationItems"
          type="multiple"
          orientation="vertical"
          tooltip
          popover
        />
      </template>

      <template #footer="{ collapsed }">
        <UserMenu :collapsed="collapsed" />
      </template>
    </UDashboardSidebar>

    <UDashboardSearch :groups="searchGroups" />

    <slot />
  </UDashboardGroup>
</template>
