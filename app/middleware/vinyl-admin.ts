export default defineNuxtRouteMiddleware(async (to) => {
  const { fetch, user } = useUserSession()
  await fetch()
  const login = to.name === 'vinyl-admin-login'
  if (user.value?.role === 'vinyl-admin') {
    if (login) return navigateTo('/vinyl-admin', { replace: true })
  } else if (!login) {
    return navigateTo('/vinyl-admin/login', { replace: true })
  }
})
