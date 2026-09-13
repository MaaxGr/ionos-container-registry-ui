import { listRepositories } from '../../../services/ionosContainerRegistry'

export default defineEventHandler(async (event) => {
  const registryId = getRouterParam(event, 'id')

  if (!registryId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Registry ID is required'
    })
  }

  try {
    return await listRepositories(registryId)
  } catch (error) {
    if (isError(error)) {
      throw error
    }

    throw createError({
      statusCode: 500,
      statusMessage: error instanceof Error ? error.message : 'Failed to list repositories'
    })
  }
})
