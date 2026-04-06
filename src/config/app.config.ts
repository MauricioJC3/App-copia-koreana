const config = {
  api: {
    baseUrl: import.meta.env.APP_API_URL ?? 'http://localhost:8000/api/v1',
    wsUrl:   import.meta.env.APP_WS_URL  ?? 'ws://localhost:8000/api/v1',
    token:   import.meta.env.APP_API_TOKEN ?? '',
  },
  ws: {
    pingIntervalMs: 25000,
    reconnectDelayMs: 3000,
  },
  auth: {
    storeFile: 'auth.json',
  },
} as const

export default config