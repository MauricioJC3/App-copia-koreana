/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly APP_API_URL: string
  readonly APP_WS_URL: string
  readonly APP_API_TOKEN: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}