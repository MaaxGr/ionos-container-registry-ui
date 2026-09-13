import type { UpdateTokenInput } from '~/types'
import { updateToken } from '../../../../services/ionosContainerRegistry'

export default defineEventHandler(async (event) => {
  const registryId = getRouterParam(event, 'id')
  const tokenId = getRouterParam(event, 'tokenId')

  if (!registryId || !tokenId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Registry ID and token ID are required'
    })
  }

  const body = await readBody<UpdateTokenInput>(event)

  try {
    return await updateToken(registryId, tokenId, body)
  } catch (error) {
    if (isError(error)) {
      throw error
    }

    throw createError({
      statusCode: 500,
      statusMessage: error instanceof Error ? error.message : 'Failed to update token'
    })
  }
})
