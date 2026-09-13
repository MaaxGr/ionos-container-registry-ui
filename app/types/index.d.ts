export interface Registry {
  id: string
  name: string
  location: string
  hostname?: string
}

export interface Repository {
  id: string
  name: string
  artifactCount?: number
  pullCount?: number
  pushCount?: number
  lastPushedAt?: string
}

export interface Artifact {
  digest: string
  repositoryName: string
  tags?: string[]
  mediaType: string
  pullCount?: number
  pushCount?: number
  lastPushedAt?: string
  lastPulledAt?: string
}

export interface AuthorizedToken {
  token: RegistryToken
  actions: TokenAction[]
}

export type TokenAction = 'pull' | 'push' | 'delete'
export type TokenScopeType = 'repository' | 'registry'
export type TokenStatus = 'enabled' | 'disabled'

export interface TokenScope {
  type: TokenScopeType
  name: string
  actions: TokenAction[]
}

export interface RegistryToken {
  id: string
  name: string
  status: TokenStatus
  expiryDate?: string | null
  scopes: TokenScope[]
  createdDate?: string
}

export interface CreateTokenInput {
  name: string
  status?: TokenStatus
  expiryDate?: string | null
  scopes: TokenScope[]
}

export interface UpdateTokenInput {
  status?: TokenStatus
  expiryDate?: string | null
  scopes?: TokenScope[]
}

export interface TokenCredentials {
  username: string
  password: string
}

export interface CreatedTokenResult {
  token: RegistryToken
  credentials: TokenCredentials
}
