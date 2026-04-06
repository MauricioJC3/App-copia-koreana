<template>
  <div class="chat-view">
    <div class="conv-list">
      <div class="conv-header">
        <span>Mensajes</span>
      </div>
      <div class="conv-items">
        <div
          v-for="conv in chatStore.conversations"
          :key="conv.id"
          class="conv-item"
          :class="{ active: chatStore.activeConversation?.id === conv.id }"
          @click="openConv(conv)"
        >
          <Avatar :name="conv.group_name ?? conv.display_name ?? '?'" :size="36" />
          <div class="conv-info">
            <span class="conv-name">{{ conv.group_name ?? conv.display_name ?? 'Chat' }}</span>
            <span class="conv-last">{{ conv.last_message ?? 'Sin mensajes' }}</span>
          </div>
          <span v-if="conv.unread_count" class="unread">{{ conv.unread_count }}</span>
        </div>
        <div v-if="!chatStore.conversations.length" class="empty">Agrega amigos para chatear</div>
      </div>
    </div>

    <div class="msg-area" v-if="chatStore.activeConversation">
      <div class="msg-header">
        <Avatar :name="chatStore.activeConversation.group_name ?? chatStore.activeConversation.display_name ?? '?'" :size="28" />
        <div>
          <span class="hname">{{ chatStore.activeConversation.group_name ?? chatStore.activeConversation.display_name }}</span>
          <span class="hsub">
            {{ chatStore.activeConversation.type === 'group'
              ? chatStore.activeConversation.member_count + ' miembros'
              : (chatStore.activeConversation.display_online ? 'En línea' : 'Desconectado') }}
          </span>
        </div>
      </div>

      <div class="messages" ref="msgBox">
        <div
          v-for="msg in chatStore.messages"
          :key="msg.id"
          class="msg-row"
          :class="{ own: msg.sender_id === authStore.userId }"
        >
          <Avatar v-if="msg.sender_id !== authStore.userId" :name="msg.sender_username" :size="24" />
          <div class="bubble" :class="{ own: msg.sender_id === authStore.userId }">
            <span v-if="chatStore.activeConversation?.type === 'group' && msg.sender_id !== authStore.userId" class="b-sender">
              {{ msg.sender_username }}
            </span>
            <span class="b-text">{{ msg.content }}</span>
            <span class="b-time">{{ fmtTime(msg.created_at) }}</span>
          </div>
        </div>
      </div>

      <div class="input-row">
        <input v-model="newMsg" type="text" placeholder="Escribe un mensaje..." @keydown.enter="send" />
        <button class="send-btn" @click="send">➤</button>
      </div>
    </div>

    <div class="no-conv" v-else>
      <span>Selecciona una conversación</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch } from 'vue'
import Avatar        from '@/components/common/Avatar.vue'
import { useChatStore }      from '@/stores/chat.store'
import { useAuthStore }      from '@/stores/auth.store'
import { useWebSocketStore } from '@/stores/websocket.store'
import type { Conversation } from '@/types'

const chatStore = useChatStore()
const authStore = useAuthStore()
const wsStore   = useWebSocketStore()
const newMsg    = ref('')
const msgBox    = ref<HTMLElement | null>(null)

async function openConv(conv: Conversation) {
  await chatStore.openConversation(conv)
  if (authStore.accessToken) {
    wsStore.joinRoom(authStore.accessToken, conv.id)
  }
  await nextTick()
  scrollDown()
}

async function send() {
  const text = newMsg.value.trim()
  if (!text) return
  newMsg.value = ''
  await chatStore.sendMessage(text)
  await nextTick()
  scrollDown()
}

function scrollDown() {
  if (msgBox.value) msgBox.value.scrollTop = msgBox.value.scrollHeight
}

function fmtTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

watch(() => chatStore.messages.length, () => nextTick(scrollDown))
</script>

<style scoped>
.chat-view { display: flex; height: 100%; overflow: hidden; }
.conv-list { width: 170px; flex-shrink: 0; border-right: 1px solid var(--border); display: flex; flex-direction: column; }
.conv-header { padding: 10px 12px 6px; font-size: 11px; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; }
.conv-items { flex: 1; overflow-y: auto; }
.conv-item { display: flex; align-items: center; gap: 8px; padding: 7px 10px; cursor: pointer; transition: background 0.12s; }
.conv-item:hover  { background: var(--bg-hover); }
.conv-item.active { background: var(--accent-light); }
.conv-info { flex: 1; min-width: 0; }
.conv-name { display: block; font-size: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.conv-last { display: block; font-size: 11px; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.unread { background: var(--accent); color: #fff; font-size: 10px; font-weight: 700; border-radius: 10px; padding: 1px 5px; flex-shrink: 0; }
.empty { padding: 20px 10px; font-size: 11px; color: var(--text-muted); text-align: center; }
.msg-area { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
.msg-header { padding: 8px 12px; border-bottom: 1px solid var(--border); background: var(--bg-secondary); display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.hname { display: block; font-size: 13px; font-weight: 600; }
.hsub  { display: block; font-size: 11px; color: var(--text-muted); }
.messages { flex: 1; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 4px; }
.msg-row { display: flex; align-items: flex-end; gap: 6px; }
.msg-row.own { flex-direction: row-reverse; }
.bubble { max-width: 75%; padding: 7px 10px; border-radius: 13px; border-bottom-left-radius: 3px; background: var(--bg-tertiary); display: flex; flex-direction: column; gap: 2px; }
.bubble.own { background: var(--accent); border-bottom-left-radius: 13px; border-bottom-right-radius: 3px; }
.b-sender { font-size: 10px; font-weight: 700; color: var(--accent); }
.bubble.own .b-sender { color: rgba(255,255,255,0.7); }
.b-text { font-size: 13px; line-height: 1.5; word-break: break-word; }
.b-time { font-size: 10px; color: var(--text-muted); align-self: flex-end; }
.bubble.own .b-time { color: rgba(255,255,255,0.5); }
.input-row { padding: 8px 10px; border-top: 1px solid var(--border); background: var(--bg-secondary); display: flex; gap: 6px; flex-shrink: 0; }
.input-row input { flex: 1; background: var(--bg-tertiary); border: 1px solid var(--border-strong); border-radius: 20px; padding: 7px 12px; font-size: 13px; }
.input-row input:focus { border-color: var(--accent); }
.send-btn { width: 32px; height: 32px; border-radius: 50%; background: var(--accent); color: #fff; font-size: 13px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.send-btn:hover { background: var(--accent-hover); }
.no-conv { flex: 1; display: flex; align-items: center; justify-content: center; font-size: 13px; color: var(--text-muted); }
</style>