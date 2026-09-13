import type { AuthorizedToken, RegistryToken, TokenAction, TokenScope } from '~/types'

function globToRegExp(pattern: string): RegExp {
  const escaped = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')

  return new RegExp(`^${escaped}$`)
}

export function scopeMatchesRepository(scope: TokenScope, repositoryName: string): boolean {
  if (scope.type === 'registry') {
    return true
  }

  if (scope.type !== 'repository') {
    return false
  }

  if (!scope.name || scope.name === '*') {
    return true
  }

  return globToRegExp(scope.name).test(repositoryName)
}

export function getMatchingScopes(token: RegistryToken, repositoryName: string): TokenScope[] {
  return token.scopes.filter(scope => scopeMatchesRepository(scope, repositoryName))
}

export function getTokensForRepository(tokens: RegistryToken[], repositoryName: string): AuthorizedToken[] {
  const authorized: AuthorizedToken[] = []

  for (const token of tokens) {
    const matchingScopes = getMatchingScopes(token, repositoryName)

    if (!matchingScopes.length) {
      continue
    }

    const actions = [...new Set(matchingScopes.flatMap(scope => scope.actions))] as TokenAction[]

    authorized.push({ token, actions })
  }

  return authorized
}
