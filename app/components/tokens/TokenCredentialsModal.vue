<script setup lang="ts">
import type { TokenCredentials } from '~/types'

defineProps<{
  open: boolean
  credentials: TokenCredentials | null
  tokenName?: string
}>()

const emit = defineEmits<{
  close: []
}>()

const toast = useToast()

async function copyToClipboard(value: string, label: string) {
  await navigator.clipboard.writeText(value)
  toast.add({
    title: `${label} copied`,
    color: 'success'
  })
}
</script>

<template>
  <UModal
    :open="open"
    title="Token credentials"
    :ui="{ content: 'sm:max-w-lg' }"
    @update:open="(value) => { if (!value) emit('close') }"
  >
    <template #body>
      <div class="space-y-4">
        <UAlert
          color="warning"
          variant="subtle"
          title="Save these credentials now"
          description="The password is only shown once and cannot be retrieved later."
          icon="i-lucide-triangle-alert"
        />

        <div v-if="credentials" class="space-y-3">
          <UFormField label="Token name">
            <p class="text-sm text-highlighted">
              {{ tokenName }}
            </p>
          </UFormField>

          <UFormField label="Username">
            <div class="flex items-center gap-2">
              <UInput
                :model-value="credentials.username"
                readonly
                class="w-full"
              />
              <UButton
                icon="i-lucide-copy"
                color="neutral"
                variant="outline"
                @click="copyToClipboard(credentials.username, 'Username')"
              />
            </div>
          </UFormField>

          <UFormField label="Password">
            <div class="flex items-center gap-2">
              <UInput
                :model-value="credentials.password"
                readonly
                class="w-full"
              />
              <UButton
                icon="i-lucide-copy"
                color="neutral"
                variant="outline"
                @click="copyToClipboard(credentials.password, 'Password')"
              />
            </div>
          </UFormField>
        </div>
      </div>
    </template>

    <template #footer>
      <div class="flex justify-end">
        <UButton
          label="Done"
          @click="emit('close')"
        />
      </div>
    </template>
  </UModal>
</template>
