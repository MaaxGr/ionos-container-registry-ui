import { deleteToken } from '../../../../services/ionosContainerRegistry'

export default defineEventHandler(async (event) => {
  const registryId = getRouterParam(event, 'id')
  const tokenId = getRouterParam(event, 'tokenId')

  if (!registryId || !tokenId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Registry ID and token ID are required'
    })
  }

  try {
    await deleteToken(registryId, tokenId)
    return { success: true }
  } catch (error) {
    if (isError(error)) {
      throw error
    }

    throw createError({
      statusCode: 500,
      statusMessage: error instanceof Error ? error.message : 'Failed to delete token'
    })
  }
})
