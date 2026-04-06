import { apiService } from './api.service'
import type { Friend, FriendRequest } from '@/types'

export const friendsService = {
  getFriends(): Promise<Friend[]> {
    return apiService.get<Friend[]>('/friends')
  },

  getPendingRequests(): Promise<FriendRequest[]> {
    return apiService.get<FriendRequest[]>('/friends/requests/pending')
  },

  sendRequest(unique_id: string): Promise<FriendRequest> {
    return apiService.post<FriendRequest>('/friends/request', { unique_id })
  },

  respondToRequest(friendship_id: string, action: 'accept' | 'reject'): Promise<FriendRequest> {
    return apiService.post<FriendRequest>('/friends/request/respond', { friendship_id, action })
  },
}