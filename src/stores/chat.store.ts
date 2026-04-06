import { defineStore } from 'pinia'
import { ref } from 'vue'
import { chatService } from '@/services/chat.service'
import type { Conversation, Message } from '@/types'

export const useChatStore = defineStore('chat', () => {
  const conversations      = ref<Conversation[]>([])
  const activeConversation = ref<Conversation | null>(null)
  const messages           = ref<Message[]>([])
  const loading            = ref(false)
  const error              = ref<string | null>(null)

  async function loadConversations() {
    loading.value = true
    error.value   = null
    try {
      conversations.value = await chatService.getConversations()
    } catch (e: any) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  async function openConversation(conv: Conversation) {
    activeConversation.value = conv
    messages.value = []
    const result = await chatService.getMessages(conv.id)
    messages.value = result.messages
  }

  async function sendMessage(content: string) {
    if (!activeConversation.value) return
    const msg = await chatService.sendMessage(activeConversation.value.id, content)
    messages.value.push(msg)
    _updateLastMessage(activeConversation.value.id, msg.content, msg.created_at)
  }

  async function createDirect(friend_user_id: string): Promise<Conversation> {
    const conv = await chatService.createDirect(friend_user_id)
    conversations.value.unshift(conv)
    return conv
  }

  async function createGroup(name: string, member_ids: string[]): Promise<Conversation> {
    const conv = await chatService.createGroup(name, member_ids)
    conversations.value.unshift(conv)
    return conv
  }

  function receiveWsMessage(payload: Record<string, unknown>) {
    const convId  = String(payload.conversation_id ?? '')
    const content = String(payload.message ?? '')
    const from    = String(payload.from ?? payload.sender_id ?? '')
    const senderUsername = String(payload.sender_username ?? from)
    const timestamp = String(payload.timestamp ?? new Date().toISOString())

    if (activeConversation.value?.id === convId) {
      messages.value.push({
        id: crypto.randomUUID(),
        conversation_id: convId,
        sender_id: from,
        sender_username: senderUsername,
        content,
        type: 'text',
        is_read: false,
        created_at: timestamp,
      })
    }

    _updateLastMessage(convId, content, timestamp)

    const conv = conversations.value.find(c => c.id === convId)
    if (conv && conv.id !== activeConversation.value?.id) {
      conv.unread_count = (conv.unread_count ?? 0) + 1
    }
  }

  function setUserOnline(userId: string, isOnline: boolean) {
    conversations.value.forEach(conv => {
      if (conv.type === 'direct' && conv.display_online !== undefined) {
        // Se actualizará cuando tengamos el userId del otro participante mapeado
      }
    })
  }

  function _updateLastMessage(convId: string, content: string, at: string) {
    const conv = conversations.value.find(c => c.id === convId)
    if (conv) {
      conv.last_message    = content
      conv.last_message_at = at
    }
  }

  return {
    conversations, activeConversation, messages, loading, error,
    loadConversations, openConversation, sendMessage,
    createDirect, createGroup, receiveWsMessage, setUserOnline,
  }
})