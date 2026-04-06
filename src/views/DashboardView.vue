<template>
  <div class="dashboard">
    <TitleBar />
    <div class="body">
      <aside class="sidebar">
        <div class="sidebar-top">
          <Avatar :name="authStore.username ?? 'U'" :size="30" />
          <div class="user-info">
            <span class="uname">{{ authStore.username }}</span>
            <span class="uid">{{ authStore.uniqueId }}</span>
          </div>
          <span class="ws-dot" :class="{ on: wsStore.connected }" />
        </div>
        <nav class="nav">
          <router-link to="/dashboard/chats"    class="nav-item">💬 <span>Chats</span></router-link>
          <router-link to="/dashboard/friends"  class="nav-item">
            👥 <span>Amigos</span>
            <em v-if="friendsStore.pendingRequests.length" class="badge">
              {{ friendsStore.pendingRequests.length }}
            </em>
          </router-link>
          <router-link to="/dashboard/settings" class="nav-item">⚙️ <span>Ajustes</span></router-link>
        </nav>
        <button class="logout" @click="handleLogout">Cerrar sesión</button>
      </aside>
      <main class="main">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import TitleBar        from '@/components/common/TitleBar.vue'
import Avatar          from '@/components/common/Avatar.vue'
import { useAuthStore }      from '@/stores/auth.store'
import { useWebSocketStore } from '@/stores/websocket.store'
import { useFriendsStore }   from '@/stores/friends.store'
import { useChatStore }      from '@/stores/chat.store'

const router       = useRouter()
const authStore    = useAuthStore()
const wsStore      = useWebSocketStore()
const friendsStore = useFriendsStore()
const chatStore    = useChatStore()

onMounted(async () => {
  if (!wsStore.connected && authStore.accessToken) {
    wsStore.init(authStore.accessToken)
  }
  await friendsStore.loadPendingRequests()
  await chatStore.loadConversations()
})

async function handleLogout() {
  wsStore.disconnect()
  await authStore.logout()
  router.push('/auth')
}
</script>

<style scoped>
.dashboard { display: flex; flex-direction: column; height: 100vh; }
.body { flex: 1; display: flex; overflow: hidden; }
.sidebar {
  width: 190px; flex-shrink: 0;
  background: var(--bg-secondary);
  border-right: 1px solid var(--border);
  display: flex; flex-direction: column; padding: 10px 0;
}
.sidebar-top {
  display: flex; align-items: center; gap: 8px;
  padding: 0 12px 10px;
  border-bottom: 1px solid var(--border); margin-bottom: 6px;
}
.user-info { flex: 1; min-width: 0; }
.uname { display: block; font-size: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.uid   { display: block; font-size: 10px; color: var(--text-muted); }
.ws-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--text-muted); flex-shrink: 0; transition: background 0.3s; }
.ws-dot.on { background: var(--success); }
.nav { flex: 1; display: flex; flex-direction: column; gap: 2px; padding: 0 6px; }
.nav-item {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 10px; border-radius: var(--radius-md);
  font-size: 13px; color: var(--text-secondary);
  text-decoration: none; transition: background 0.12s, color 0.12s;
  position: relative;
}
.nav-item:hover              { background: var(--bg-hover); color: var(--text-primary); }
.nav-item.router-link-active { background: var(--accent-light); color: var(--accent); }
.badge {
  margin-left: auto; background: var(--danger); color: #fff;
  font-size: 10px; font-weight: 700; font-style: normal;
  border-radius: 10px; padding: 1px 5px; min-width: 16px; text-align: center;
}
.logout {
  margin: 6px 8px; padding: 8px;
  border-radius: var(--radius-md);
  font-size: 12px; color: var(--danger); transition: background 0.15s;
}
.logout:hover { background: rgba(239,68,68,0.1); }
.main { flex: 1; overflow: hidden; display: flex; flex-direction: column; }
</style>