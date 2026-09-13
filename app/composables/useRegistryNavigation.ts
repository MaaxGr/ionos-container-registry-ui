import type { NavigationMenuItem } from '@nuxt/ui'
import type { Registry } from '~/types'

export function useRegistryNavigation(sidebarOpen: Ref<boolean>) {
  const route = useRoute()

  const { data: registries, status: registriesStatus, error: registriesError } = useFetch<Registry[]>('/api/registries', {
    lazy: true
  })

  function closeSidebar() {
    sidebarOpen.value = false
  }

  const navigationItems = computed<NavigationMenuItem[]>(() => {
    const items: NavigationMenuItem[] = [{
      label: 'Overview',
      icon: 'i-lucide-layout-dashboard',
      to: '/',
      onSelect: closeSidebar
    }]

    for (const registry of registries.value ?? []) {
      items.push({
        label: registry.name,
        icon: 'i-lucide-container',
        value: `registry-${registry.id}`,
        defaultOpen: route.params.id === registry.id,
        children: [
          {
            label: 'Repositories',
            icon: 'i-lucide-package',
            to: `/registries/${registry.id}`,
            onSelect: closeSidebar
          },
          {
            label: 'Access tokens',
            icon: 'i-lucide-key-round',
            to: `/registries/${registry.id}/tokens`,
            onSelect: closeSidebar
          }
        ]
      })
    }

    return items
  })

  const openSections = ref<string[]>([])

  watch(
    () => route.params.id,
    (id) => {
      if (!id || typeof id !== 'string') {
        return
      }

      const value = `registry-${id}`
      if (!openSections.value.includes(value)) {
        openSections.value = [...openSections.value, value]
      }
    },
    { immediate: true }
  )

  const searchGroups = computed(() => {
    const groups = [{
      id: 'overview',
      label: 'Overview',
      items: [{
        label: 'Overview',
        icon: 'i-lucide-layout-dashboard',
        to: '/'
      }]
    }]

    for (const registry of registries.value ?? []) {
      groups.push({
        id: registry.id,
        label: registry.name,
        items: [
          {
            label: 'Repositories',
            icon: 'i-lucide-package',
            to: `/registries/${registry.id}`
          },
          {
            label: 'Access tokens',
            icon: 'i-lucide-key-round',
            to: `/registries/${registry.id}/tokens`
          }
        ]
      })
    }

    return groups
  })

  return {
    navigationItems,
    openSections,
    searchGroups,
    registriesStatus,
    registriesError
  }
}
