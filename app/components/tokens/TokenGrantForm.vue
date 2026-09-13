<script setup lang="ts">
import type { CreateTokenInput, RegistryToken, TokenScope, TokenStatus, UpdateTokenInput } from '~/types'

const props = defineProps<{
  mode: 'create' | 'edit'
  token?: RegistryToken | null
  repositories: string[]
}>()

const emit = defineEmits<{
  submit: [payload: CreateTokenInput | UpdateTokenInput]
}>()

const name = ref('')
const status = ref<TokenStatus>('enabled')
const expiryDate = ref<string | null>(null)
const scopes = ref<TokenScope[]>([])
const error = ref<string | null>(null)

function defaultScopes(): TokenScope[] {
  return [{ type: 'repository', name: '*', actions: ['pull'] }]
}

function initializeForm() {
  error.value = null

  if (props.mode === 'edit' && props.token) {
    name.value = props.token.name
    status.value = props.token.status
    expiryDate.value = props.token.expiryDate ?? null
    scopes.value = props.token.scopes.length
      ? props.token.scopes.map(scope => ({ ...scope, actions: [...scope.actions] }))
      : defaultScopes()
    return
  }

  name.value = ''
  status.value = 'enabled'
  expiryDate.value = null
  scopes.value = defaultScopes()
}

watch(() => props.token, initializeForm, { immediate: true })

function validateName(value: string) {
  if (props.mode !== 'create') {
    return null
  }

  if (!value.trim()) {
    return 'Token name is required'
  }

  if (value.length < 3 || value.length > 63) {
    return 'Token name must be between 3 and 63 characters'
  }

  if (!/^[a-z][a-z0-9-]*$/.test(value)) {
    return 'Token name must start with a lowercase letter and contain only lowercase letters, numbers, and dashes'
  }

  return null
}

function validateScopes(value: TokenScope[]) {
  if (!value.length) {
    return 'At least one scope is required'
  }

  for (const scope of value) {
    if (!scope.name.trim()) {
      return 'Each scope must have a repository path'
    }

    if (!scope.actions.length) {
      return 'Each scope must have at least one action'
    }
  }

  return null
}

function submit() {
  const nameError = validateName(name.value)
  if (nameError) {
    error.value = nameError
    return
  }

  const scopesError = validateScopes(scopes.value)
  if (scopesError) {
    error.value = scopesError
    return
  }

  error.value = null

  if (props.mode === 'create') {
    emit('submit', {
      name: name.value.trim(),
      status: status.value,
      expiryDate: expiryDate.value || null,
      scopes: scopes.value
    })
    return
  }

  emit('submit', {
    status: status.value,
    expiryDate: expiryDate.value || null,
    scopes: scopes.value
  })
}

defineExpose({ submit })
</script>

<template>
  <div class="space-y-4">
    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      :title="error"
      icon="i-lucide-circle-alert"
    />

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <UFormField v-if="mode === 'create'" label="Name" required>
        <UInput
          v-model="name"
          placeholder="ci-push"
          class="w-full"
        />
        <template #help>
          Lowercase letters, numbers, and dashes only. Cannot be changed after creation.
        </template>
      </UFormField>

      <UFormField v-else label="Name">
        <p class="text-sm text-highlighted truncate">
          {{ token?.name }}
        </p>
      </UFormField>

      <UFormField label="Status">
        <div class="flex items-center gap-3">
          <USwitch
            :model-value="status === 'enabled'"
            @update:model-value="status = $event ? 'enabled' : 'disabled'"
          />
          <span class="text-sm text-muted">
            {{ status === 'enabled' ? 'Enabled' : 'Disabled' }}
          </span>
        </div>
      </UFormField>

      <UFormField label="Expiry date" class="sm:col-span-2 lg:col-span-1">
        <UInput
          :model-value="expiryDate ?? ''"
          type="datetime-local"
          class="w-full"
          @update:model-value="expiryDate = $event || null"
        />
        <template #help>
          Leave empty for no expiry.
        </template>
      </UFormField>
    </div>

    <div class="space-y-2">
      <p class="text-sm font-medium text-highlighted">
        Repository grants
      </p>
      <TokenScopeBuilder
        v-model="scopes"
        :repositories="repositories"
      />
    </div>
  </div>
</template>
