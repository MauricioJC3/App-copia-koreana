import { defineStore } from 'pinia'
import { ref } from 'vue'
import { wsService } from '@/services/websocket.service'
import { useChatStore } from './chat.store'
import { useAuthStore } from './auth.store'

async function sendNativeNotification(title: string, body: string) {
  try {
    const { isPermissionGranted, requestPermission, sendNotification } =
      await import('@tauri-apps/plugin-notification')
    let granted = await isPermissionGranted()
    if (!granted) {
      const perm = await requestPermission()
      granted = perm === 'granted'
    }
    if (granted) sendNotification({ title, body })
  } catch { /* ignorar si no está disponible */ }
}

export const useWebSocketStore = defineStore('websocket', () => {
  const connected = ref(false)

  function init(token: string) {
    const authStore = useAuthStore()
    const userRoom  = `user:${authStore.userId}`

    wsService.connect(token, userRoom)

    wsService.on('ws.connected',    () => { connected.value = true })
    wsService.on('ws.disconnected', () => { connected.value = false })

    wsService.on('room.message', async (payload) => {
      const chatStore = useChatStore()
      chatStore.receiveWsMessage(payload)
      await sendNativeNotification(
        String(payload.sender_username ?? payload.from ?? 'Mensaje nuevo'),
        String(payload.message ?? ''),
      )
    })

    wsService.on('presence.online',  (p) => {
      const chatStore = useChatStore()
      chatStore.setUserOnline(String(p.user_id), true)
    })

    wsService.on('presence.offline', (p) => {
      const chatStore = useChatStore()
      chatStore.setUserOnline(String(p.user_id), false)
    })
  }

  function joinRoom(token: string, conversationId: string) {
    wsService.changeRoom(token, `conversation:${conversationId}`)
  }

  function disconnect() {
    wsService.disconnect()
    connected.value = false
  }

  return { connected, init, joinRoom, disconnect }
})