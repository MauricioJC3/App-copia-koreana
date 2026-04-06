import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/dashboard' },
    {
      path: '/auth',
      name: 'auth',
      component: () => import('@/views/AuthView.vue'),
      meta: { requiresGuest: true },
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('@/views/DashboardView.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: '',        redirect: '/dashboard/chats' },
        { path: 'chats',   name: 'chats',    component: () => import('@/views/ChatView.vue') },
        { path: 'friends', name: 'friends',  component: () => import('@/views/FriendsView.vue') },
        { path: 'settings',name: 'settings', component: () => import('@/views/SettingsView.vue') },
      ],
    },
  ],
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()
  await authStore.loadFromStorage()

  if (to.meta.requiresAuth  && !authStore.isAuthenticated) return '/auth'
  if (to.meta.requiresGuest &&  authStore.isAuthenticated) return '/dashboard'
})

export default router