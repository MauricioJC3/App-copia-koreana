<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useAuthStore }      from '@/stores/auth.store'
import { useWebSocketStore } from '@/stores/websocket.store'

const authStore = useAuthStore()
const wsStore   = useWebSocketStore()

onMounted(async () => {
  await authStore.loadFromStorage()
  if (authStore.isAuthenticated && authStore.accessToken) {
    wsStore.init(authStore.accessToken)
  }
})
</script>