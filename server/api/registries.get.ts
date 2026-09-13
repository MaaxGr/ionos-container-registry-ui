import { listRegistries } from '../services/ionosContainerRegistry'

export default defineEventHandler(async () => {
  try {
    return await listRegistries()
  } catch (error) {
    if (isError(error)) {
      throw error
    }

    throw createError({
      statusCode: 500,
      statusMessage: error instanceof Error ? error.message : 'Failed to list registries'
    })
  }
})
