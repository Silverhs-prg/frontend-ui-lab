import type { VinylAdminRecord } from '../../shared/types/vinyl'

export function useVinylUnauthorized() {
  const router = useRouter()
  const nuxtApp = useNuxtApp()
  return async (error: unknown) => {
    const status = (error as { statusCode?: number })?.statusCode
    if (status !== 401) return false
    nuxtApp.runWithContext(() => clearNuxtData('vinyl-admin-records'))
    await router.replace('/vinyl-admin/login?expired=1')
    return true
  }
}

export function useVinylRecords() {
  const unauthorized = useVinylUnauthorized()
  const records = useFetch<VinylAdminRecord[]>('/api/vinyl/records', {
    key: 'vinyl-admin-records',
    default: () => [],
  })
  if (import.meta.client) {
    watch(records.error, error => unauthorized(error), { immediate: true })
  }
  return records
}
