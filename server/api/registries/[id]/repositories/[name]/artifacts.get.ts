import { listArtifacts } from '../../../../../services/ionosContainerRegistry'

export default defineEventHandler(async (event) => {
  const registryId = getRouterParam(event, 'id')
  const name = getRouterParam(event, 'name')

  if (!registryId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Registry ID is required'
    })
  }

  if (!name) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Repository name is required'
    })
  }

  const repositoryName = decodeURIComponent(name)

  try {
    return await listArtifacts(registryId, repositoryName)
  } catch (error) {
    if (isError(error)) {
      throw error
    }

    throw createError({
      statusCode: 500,
      statusMessage: error instanceof Error ? error.message : 'Failed to list artifacts'
    })
  }
})
