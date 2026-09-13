import type { CreateTokenInput } from '~/types'
import { createToken } from '../../../services/ionosContainerRegistry'

export default defineEventHandler(async (event) => {
  const registryId = getRouterParam(event, 'id')

  if (!registryId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Registry ID is required'
    })
  }

  const body = await readBody<CreateTokenInput>(event)

  if (!body?.name?.trim()) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Token name is required'
    })
  }

  if (!body.scopes?.length) {
    throw createError({
      statusCode: 400,
      statusMessage: 'At least one scope is required'
    })
  }

  try {
    return await createToken(registryId, body)
  } catch (error) {
    if (isError(error)) {
      throw error
    }

    throw createError({
      statusCode: 500,
      statusMessage: error instanceof Error ? error.message : 'Failed to create token'
    })
  }
})
