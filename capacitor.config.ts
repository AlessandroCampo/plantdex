// capacitor.config.ts
import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.yourco.plantdex',
  appName: 'Plantdex',
  webDir: 'dist',
  server: {
    url: 'https://your-nuxt-app.example.com',
    cleartext: false
  }
}
export default config
