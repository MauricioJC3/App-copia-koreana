<template>
  <div class="friends-view">
    <section class="section">
      <h3>Agregar amigo</h3>
      <div class="search-row">
        <input v-model="searchId" placeholder="ID único (ej: #A3F9K2)" @keydown.enter="sendReq" />
        <button class="btn-accent" @click="sendReq" :disabled="!searchId.trim() || loading">Agregar</button>
      </div>
      <p v-if="msg" class="feedback" :class="{ error: isError }">{{ msg }}</p>
    </section>

    <section class="section" v-if="friendsStore.pendingRequests.length">
      <h3>Solicitudes pendientes</h3>
      <div class="req-item" v-for="req in friendsStore.pendingRequests" :key="req.id">
        <Avatar :name="req.requester_username ?? '?'" :size="30" />
        <span class="req-name">{{ req.requester_username }}</span>
        <div class="req-btns">
          <button class="btn-ok" @click="respond(req.id, 'accept')">✓</button>
          <button class="btn-no" @click="respond(req.id, 'reject')">✕</button>
        </div>
      </div>
    </section>

    <section class="section">
      <h3>Amigos ({{ friendsStore.friends.length }})</h3>
      <div class="friend-item" v-for="f in friendsStore.friends" :key="f.id">
        <Avatar :name="f.username" :size="32" :is-online="f.is_online" :show-status="true" />
        <div class="f-info">
          <span class="f-name">{{ f.username }}</span>
          <span class="f-uid">{{ f.unique_id }}</span>
        </div>
        <button class="btn-chat" @click="startChat(f.id)">Chat</button>
      </div>
      <div v-if="!friendsStore.friends.length" class="empty">Sin amigos aún</div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Avatar            from '@/components/common/Avatar.vue'
import { useFriendsStore } from '@/stores/friends.store'
import { useChatStore }    from '@/stores/chat.store'

const router       = useRouter()
const friendsStore = useFriendsStore()
const chatStore    = useChatStore()

const searchId = ref(''); const msg = ref(''); const isError = ref(false); const loading = ref(false)

onMounted(async () => {
  await friendsStore.loadFriends()
  await friendsStore.loadPendingRequests()
})

async function sendReq() {
  loading.value = true; msg.value = ''; isError.value = false
  try {
    await friendsStore.sendRequest(searchId.value.trim())
    msg.value = 'Solicitud enviada.'; searchId.value = ''
  } catch (e: any) { msg.value = e.message; isError.value = true }
  finally { loading.value = false }
}

async function respond(id: string, action: 'accept' | 'reject') {
  await friendsStore.respondToRequest(id, action)
}

async function startChat(friendId: string) {
  const conv = await chatStore.createDirect(friendId)
  await chatStore.openConversation(conv)
  router.push('/dashboard/chats')
}
</script>

<style scoped>
.friends-view { padding: 14px; display: flex; flex-direction: column; gap: 18px; overflow-y: auto; height: 100%; }
.section h3 { font-size: 11px; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
.search-row { display: flex; gap: 8px; }
.search-row input { flex: 1; background: var(--bg-secondary); border: 1px solid var(--border-strong); border-radius: var(--radius-md); padding: 8px 10px; font-size: 13px; }
.btn-accent { background: var(--accent); color: #fff; border-radius: var(--radius-md); padding: 8px 12px; font-size: 12px; font-weight: 600; }
.btn-accent:disabled { opacity: 0.5; cursor: not-allowed; }
.feedback { font-size: 11px; margin-top: 5px; color: var(--success); }
.feedback.error { color: var(--danger); }
.req-item, .friend-item { display: flex; align-items: center; gap: 8px; padding: 7px 0; border-bottom: 1px solid var(--border); }
.req-name, .f-name { flex: 1; font-size: 13px; font-weight: 500; }
.req-btns { display: flex; gap: 5px; }
.btn-ok { width: 26px; height: 26px; border-radius: 50%; background: rgba(34,197,94,0.15); color: var(--success); font-size: 12px; }
.btn-no { width: 26px; height: 26px; border-radius: 50%; background: rgba(239,68,68,0.15); color: var(--danger); font-size: 12px; }
.f-info { flex: 1; }
.f-uid { display: block; font-size: 10px; color: var(--text-muted); }
.btn-chat { background: var(--accent-light); color: var(--accent); border-radius: var(--radius-sm); padding: 4px 10px; font-size: 11px; font-weight: 600; }
.empty { font-size: 12px; color: var(--text-muted); text-align: center; padding: 14px 0; }
</style>