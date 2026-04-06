import { apiService } from './api.service'
import type { Conversation, Message } from '@/types'

interface PaginatedMessages {
  messages: Message[]
  total: number
  page: number
  per_page: number
  has_more: boolean
}

export const chatService = {
  getConversations(): Promise<Conversation[]> {
    return apiService.get<Conversation[]>('/conversations')
  },

  createDirect(friend_user_id: string): Promise<Conversation> {
    return apiService.post<Conversation>('/conversations/direct', { friend_user_id })
  },

  createGroup(group_name: string, member_ids: string[]): Promise<Conversation> {
    return apiService.post<Conversation>('/conversations/group', { group_name, member_ids })
  },

  respondToGroupInvite(conversation_id: string, action: 'accept' | 'reject'): Promise<void> {
    return apiService.post('/conversations/group/invite/respond', { conversation_id, action })
  },

  sendMessage(conversation_id: string, content: string): Promise<Message> {
    return apiService.post<Message>('/conversations/message', {
      conversation_id,
      content,
      type: 'text',
    })
  },

  getMessages(conversation_id: string, page = 1): Promise<PaginatedMessages> {
    return apiService.get<PaginatedMessages>(
      `/conversations/${conversation_id}/messages?page=${page}`
    )
  },
}