export interface AuthTokens {
  access_token: string
  refresh_token: string
  token_type: string
  user_id: string
  username: string
  unique_id: string
}

export interface User {
  id: string
  username: string
  unique_id: string
  avatar_url: string | null
  bio: string | null
  is_online: boolean
  last_seen: string | null
}

export interface Friend {
  id: string
  username: string
  unique_id: string
  avatar_url: string | null
  is_online: boolean
  last_seen: string | null
}

export interface FriendRequest {
  id: string
  requester_id: string
  addressee_id: string
  status: 'pending' | 'accepted' | 'rejected' | 'blocked'
  created_at: string
  requester_username: string | null
  addressee_username: string | null
}

export interface Conversation {
  id: string
  type: 'direct' | 'group'
  group_name: string | null
  group_avatar: string | null
  created_by: string | null
  created_at: string
  member_count: number
  last_message: string | null
  last_message_at: string | null
  unread_count: number
  display_name?: string
  display_online?: boolean
}

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  sender_username: string
  content: string
  type: 'text' | 'image' | 'file'
  is_read: boolean
  created_at: string
}

export interface WsEvent {
  event: string
  payload: Record<string, unknown>
  timestamp?: string
}