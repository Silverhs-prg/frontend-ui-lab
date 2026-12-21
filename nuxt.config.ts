// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['vuetify-nuxt-module', 'nuxt-auth-utils'],
  auth: { loadStrategy: 'none' },
  routeRules: {
    '/vinyl-admin': { headers: { 'Cache-Control': 'private, no-store' } },
    '/vinyl-admin/**': { headers: { 'Cache-Control': 'private, no-store' } },
    '/api/vinyl/records': { headers: { 'Cache-Control': 'private, no-store' } },
    '/api/vinyl/auth/**': { headers: { 'Cache-Control': 'private, no-store' } },
    '/api/_auth/session': { headers: { 'Cache-Control': 'private, no-store' } },
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true } ,

  runtimeConfig: {
    supabaseUrl: '',
    supabaseSecretKey: '',
    apiWriteKey: '',
    vinylAdminUsername: '',
    vinylAdminPasswordHash: '',
    session: {
      name: 'vinyl-session',
      password: '',
      maxAge: 7 * 24 * 60 * 60,
      sessionHeader: false,
      cookie: { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' },
    },
  },

  vuetify: {
    moduleOptions: {
      prefixComposables: ['useLayout'],
    },
  },
})
