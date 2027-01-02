import type { RuntimeConfig } from 'nuxt/schema'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@vueuse/nuxt',
    'nuxt-auth-utils'
  ],

  ssr: false,

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  components: [
    {
      path: '~/components',
      pathPrefix: false
    }
  ],

  runtimeConfig: {
    authUsername: '',
    authPassword: '',
    ionosToken: '',
    ionosUsername: '',
    ionosPassword: '',
    ionosApiUrl: '',
    session: {
      maxAge: 60 * 60 * 24 * 7,
      cookie: {
        secure: !import.meta.dev
      }
    } as RuntimeConfig['session']
  },

  routeRules: {
    '/api/**': {
      cors: true
    }
  },

  devServer: {
    port: 5184
  },

  compatibilityDate: '2026-06-30',

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
