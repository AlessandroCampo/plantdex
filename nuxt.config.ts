export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint', '@nuxt/ui', 'nuxt-auth-utils'],
  ssr: true,
  runtimeConfig: {
    oauth: {
      google: {
        clientId: '',
        clientSecret: '',
      }
    },
    trefle: {
      apiToken: '',
      baseURL: 'https://trefle.io/api/v1'
    },
    plantnet: {
      apiKey: '',
      baseURL: 'https://my-api.plantnet.org/v2'
    }
  }
})