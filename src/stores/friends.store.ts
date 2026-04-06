import { defineStore } from 'pinia'
import { ref } from 'vue'
import { friendsService } from '@/services/friends.service'
import type { Friend, FriendRequest } from '@/types'

export const useFriendsStore = defineStore('friends', () => {
  const friends          = ref<Friend[]>([])
  const pendingRequests  = ref<FriendRequest[]>([])
  const loading          = ref(false)
  const error            = ref<string | null>(null)

  async function loadFriends() {
    loading.value = true
    error.value   = null
    try {
      friends.value = await friendsService.getFriends()
    } catch (e: any) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  async function loadPendingRequests() {
    try {
      pendingRequests.value = await friendsService.getPendingRequests()
    } catch (e: any) {
      error.value = e.message
    }
  }

  async function sendRequest(unique_id: string) {
    await friendsService.sendRequest(unique_id)
  }

  async function respondToRequest(friendship_id: string, action: 'accept' | 'reject') {
    await friendsService.respondToRequest(friendship_id, action)
    pendingRequests.value = pendingRequests.value.filter(r => r.id !== friendship_id)
    if (action === 'accept') await loadFriends()
  }

  function setFriendOnline(userId: string, isOnline: boolean) {
    const f = friends.value.find(x => x.id === userId)
    if (f) f.is_online = isOnline
  }

  return {
    friends, pendingRequests, loading, error,
    loadFriends, loadPendingRequests, sendRequest, respondToRequest, setFriendOnline,
  }
})