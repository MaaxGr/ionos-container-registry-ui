import type { AsyncDataRequestStatus } from '#app'

export function isFetchLoading(status: AsyncDataRequestStatus): boolean {
  return status === 'pending' || status === 'idle'
}
