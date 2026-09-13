import type { Scope, TokenResponse } from '@ionos-cloud/sdk-nodejs-container-registry'
import {
  ArtifactsApi,
  Configuration,
  PatchTokenInputStatusEnum,
  PostTokenPropertiesStatusEnum,
  RegistriesApi,
  RepositoriesApi,
  TokensApi
} from '@ionos-cloud/sdk-nodejs-container-registry'
import type {
  CreateTokenInput,
  RegistryToken,
  TokenAction,
  TokenScope,
  TokenScopeType,
  TokenStatus,
  UpdateTokenInput
} from '~/types'

function createConfiguration() {
  const config = useRuntimeConfig()

  const configuration = config.ionosToken || (config.ionosUsername && config.ionosPassword)
    ? new Configuration({
        apiKey: config.ionosToken || undefined,
        username: config.ionosUsername || undefined,
        password: config.ionosPassword || undefined,
        basePath: config.ionosApiUrl || undefined
      })
    : Configuration.fromEnv()

  if (!configuration.apiKey && (!configuration.username || !configuration.password)) {
    throw createError({
      statusCode: 500,
      statusMessage: 'IONOS credentials are not configured'
    })
  }

  return configuration
}

function mapScope(scope: Scope): TokenScope {
  return {
    type: scope.type as TokenScopeType,
    name: scope.name,
    actions: (scope.actions ?? []) as TokenAction[]
  }
}

function mapToken(token: TokenResponse): RegistryToken {
  return {
    id: token.id ?? '',
    name: token.properties?.name ?? '',
    status: (token.properties?.status ?? 'enabled') as TokenStatus,
    expiryDate: token.properties?.expiryDate,
    scopes: (token.properties?.scopes ?? []).map(mapScope),
    createdDate: token.metadata?.createdDate
  }
}

function mapStatusToSdk(status: TokenStatus) {
  return status === 'enabled'
    ? PostTokenPropertiesStatusEnum.Enabled
    : PostTokenPropertiesStatusEnum.Disabled
}

function mapPatchStatusToSdk(status: TokenStatus) {
  return status === 'enabled'
    ? PatchTokenInputStatusEnum.Enabled
    : PatchTokenInputStatusEnum.Disabled
}

function mapScopesToSdk(scopes: TokenScope[]): Scope[] {
  return scopes.map(scope => ({
    type: scope.type,
    name: scope.name,
    actions: scope.actions
  }))
}

export async function listRegistries() {
  const api = new RegistriesApi(createConfiguration())
  const response = await api.registriesGet()

  return (response.data.items ?? []).map(registry => ({
    id: registry.id ?? '',
    name: registry.properties?.name ?? '',
    location: registry.properties?.location ?? '',
    hostname: registry.properties?.hostname
  }))
}

export async function getRegistry(registryId: string) {
  const api = new RegistriesApi(createConfiguration())
  const response = await api.registriesFindById({ registryId })
  const registry = response.data

  return {
    id: registry.id ?? '',
    name: registry.properties?.name ?? '',
    location: registry.properties?.location ?? '',
    hostname: registry.properties?.hostname
  }
}

export async function listArtifacts(registryId: string, repositoryName: string) {
  const api = new ArtifactsApi(createConfiguration())
  const response = await api.registriesRepositoriesArtifactsGet({ registryId, repositoryName })

  return (response.data.items ?? []).map(artifact => ({
    digest: artifact.properties.digest,
    repositoryName: artifact.properties.repositoryName,
    tags: artifact.properties.tags,
    mediaType: artifact.properties.mediaType,
    pullCount: artifact.metadata?.pullCount,
    pushCount: artifact.metadata?.pushCount,
    lastPushedAt: artifact.metadata?.lastPushedAt,
    lastPulledAt: artifact.metadata?.lastPulledAt
  }))
}

export async function listRepositories(registryId: string) {
  const api = new RepositoriesApi(createConfiguration())
  const response = await api.registriesRepositoriesGet({ registryId })

  return (response.data.items ?? []).map(repository => ({
    id: repository.id,
    name: repository.properties.name,
    artifactCount: repository.metadata?.artifactCount,
    pullCount: repository.metadata?.pullCount,
    pushCount: repository.metadata?.pushCount,
    lastPushedAt: repository.metadata?.lastPushedAt
  }))
}

export async function listTokens(registryId: string) {
  const api = new TokensApi(createConfiguration())
  const response = await api.registriesTokensGet({ registryId })

  return (response.data.items ?? []).map(mapToken)
}

export async function getToken(registryId: string, tokenId: string) {
  const api = new TokensApi(createConfiguration())
  const response = await api.registriesTokensFindById({ registryId, tokenId })

  return mapToken(response.data)
}

export async function createToken(registryId: string, input: CreateTokenInput) {
  const api = new TokensApi(createConfiguration())
  const response = await api.registriesTokensPost({
    registryId,
    postTokenInput: {
      properties: {
        name: input.name,
        status: mapStatusToSdk(input.status ?? 'enabled'),
        expiryDate: input.expiryDate,
        scopes: mapScopesToSdk(input.scopes)
      }
    }
  })

  const token = mapToken(response.data)
  const credentials = response.data.properties?.credentials

  if (!credentials?.username || !credentials?.password) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Token created but credentials were not returned'
    })
  }

  return {
    token,
    credentials: {
      username: credentials.username,
      password: credentials.password
    }
  }
}

export async function updateToken(registryId: string, tokenId: string, input: UpdateTokenInput) {
  const api = new TokensApi(createConfiguration())
  const response = await api.registriesTokensPatch({
    registryId,
    tokenId,
    patchTokenInput: {
      status: input.status ? mapPatchStatusToSdk(input.status) : undefined,
      expiryDate: input.expiryDate,
      scopes: input.scopes ? mapScopesToSdk(input.scopes) : undefined
    }
  })

  return mapToken(response.data)
}

export async function deleteToken(registryId: string, tokenId: string) {
  const api = new TokensApi(createConfiguration())
  await api.registriesTokensDelete({ registryId, tokenId })
}
