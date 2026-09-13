<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { TokenAction, TokenScope, TokenScopeType } from '~/types'

type PermissionPreset = 'pull' | 'push' | 'full'

const props = defineProps<{
  repositories: string[]
}>()

const scopes = defineModel<TokenScope[]>({ required: true })

const scopeTypes: { label: string, value: TokenScopeType }[] = [
  { label: 'Repository', value: 'repository' },
  { label: 'Registry', value: 'registry' }
]

const permissionPresets = [
  { label: 'Pull only', value: 'pull' as PermissionPreset },
  { label: 'Push', value: 'push' as PermissionPreset },
  { label: 'Full access', value: 'full' as PermissionPreset }
]

const scopeColumns: TableColumn<TokenScope>[] = [
  {
    id: 'type',
    header: 'Type',
    meta: {
      class: {
        th: 'w-0 whitespace-nowrap',
        td: 'w-0 whitespace-nowrap align-middle'
      }
    }
  },
  {
    id: 'path',
    header: 'Repository path',
    meta: {
      class: {
        th: '',
        td: 'min-w-0 align-middle'
      }
    }
  },
  {
    id: 'permissions',
    header: 'Permissions',
    meta: {
      class: {
        th: 'w-0 whitespace-nowrap',
        td: 'w-0 whitespace-nowrap align-middle'
      }
    }
  },
  {
    id: 'actions',
    header: '',
    meta: {
      class: {
        th: 'w-0',
        td: 'w-0 align-middle text-right'
      }
    }
  }
]

const repositoryOptions = computed(() => {
  const options = [{ label: 'All repositories (*)', value: '*' }]
  const knownValues = new Set<string>(['*'])

  for (const repo of props.repositories) {
    options.push({ label: repo, value: repo })
    knownValues.add(repo)
  }

  for (const scope of scopes.value) {
    if (scope.type === 'repository' && scope.name && !knownValues.has(scope.name)) {
      options.push({ label: scope.name, value: scope.name })
      knownValues.add(scope.name)
    }
  }

  return options
})

function presetFromActions(actions: TokenAction[]): PermissionPreset {
  if (actions.includes('delete')) {
    return 'full'
  }

  if (actions.includes('push')) {
    return 'push'
  }

  return 'pull'
}

function actionsFromPreset(preset: PermissionPreset): TokenAction[] {
  switch (preset) {
    case 'pull':
      return ['pull']
    case 'push':
      return ['pull', 'push']
    case 'full':
      return ['pull', 'push', 'delete']
  }
}

function createScope(): TokenScope {
  return {
    type: 'repository',
    name: '*',
    actions: ['pull']
  }
}

function addScope() {
  scopes.value = [...scopes.value, createScope()]
}

function removeScope(index: number) {
  scopes.value = scopes.value.filter((_, i) => i !== index)
}

function updateScopeType(index: number, type: TokenScopeType) {
  const current = scopes.value[index]
  if (!current) {
    return
  }

  const updated = [...scopes.value]
  updated[index] = { ...current, type }
  scopes.value = updated
}

function updateScopeName(index: number, name: string) {
  const current = scopes.value[index]
  if (!current) {
    return
  }

  const updated = [...scopes.value]
  updated[index] = { ...current, name }
  scopes.value = updated
}

function onCreateRepositoryPath(index: number, item: string) {
  updateScopeName(index, item)
}

function setPermissionPreset(index: number, preset: PermissionPreset) {
  const current = scopes.value[index]
  if (!current) {
    return
  }

  const updated = [...scopes.value]
  updated[index] = { ...current, actions: actionsFromPreset(preset) }
  scopes.value = updated
}

onMounted(() => {
  if (!scopes.value.length) {
    scopes.value = [createScope()]
  }
})
</script>

<template>
  <div class="space-y-3">
    <div class="min-w-0 overflow-x-auto">
      <UTable
        :data="scopes"
        :columns="scopeColumns"
        class="w-full min-w-0"
        :ui="{
          base: 'table-fixed border-separate border-spacing-0',
          thead: '[&>tr]:bg-elevated/50 [&>tr]:after:content-none',
          tbody: '[&>tr]:last:[&>td]:border-b-0',
          th: 'py-2 first:rounded-l-lg last:rounded-r-lg border-y border-default first:border-l last:border-r',
          td: 'border-b border-default py-2',
          separator: 'h-0'
        }"
      >
        <template #type-cell="{ row }">
          <USelect
            :model-value="row.original.type"
            :items="scopeTypes"
            value-key="value"
            label-key="label"
            size="sm"
            class="min-w-28"
            @update:model-value="updateScopeType(row.index, $event as TokenScopeType)"
          />
        </template>

        <template #path-cell="{ row }">
          <UInput
            v-if="row.original.type === 'registry'"
            :model-value="row.original.name"
            placeholder="*"
            size="sm"
            class="w-full min-w-0"
            @update:model-value="updateScopeName(row.index, $event)"
          />
          <USelectMenu
            v-else
            :model-value="row.original.name"
            :items="repositoryOptions"
            value-key="value"
            label-key="label"
            create-item
            size="sm"
            placeholder="Search repository or enter path (e.g. myapp/*)"
            class="w-full min-w-0"
            @update:model-value="updateScopeName(row.index, $event as string)"
            @create="onCreateRepositoryPath(row.index, $event)"
          />
        </template>

        <template #permissions-cell="{ row }">
          <USelect
            :model-value="presetFromActions(row.original.actions)"
            :items="permissionPresets"
            value-key="value"
            label-key="label"
            size="sm"
            class="min-w-32"
            @update:model-value="setPermissionPreset(row.index, $event as PermissionPreset)"
          />
        </template>

        <template #actions-cell="{ row }">
          <UButton
            v-if="scopes.length > 1"
            icon="i-lucide-trash-2"
            color="error"
            variant="ghost"
            size="xs"
            @click="removeScope(row.index)"
          />
        </template>
      </UTable>
    </div>

    <UButton
      label="Add scope"
      icon="i-lucide-plus"
      color="neutral"
      variant="outline"
      size="sm"
      @click="addScope"
    />
  </div>
</template>
