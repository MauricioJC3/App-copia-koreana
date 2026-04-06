<template>
  <div class="settings-view">
    <section class="section">
      <h3>Mi perfil</h3>
      <div class="profile-row">
        <Avatar :name="authStore.username ?? 'U'" :size="48" />
        <div>
          <p class="p-name">{{ authStore.username }}</p>
          <p class="p-uid">{{ authStore.uniqueId }}</p>
        </div>
      </div>
    </section>

    <section class="section">
      <h3>Información</h3>
      <div class="info-row"><span>Versión</span><span>0.1.0</span></div>
      <div class="info-row"><span>Servidor</span><span>{{ apiUrl }}</span></div>
    </section>
  </div>
</template>

<script setup lang="ts">
import Avatar        from '@/components/common/Avatar.vue'
import { useAuthStore } from '@/stores/auth.store'
import config           from '@/config/app.config'

const authStore = useAuthStore()
const apiUrl    = config.api.baseUrl
</script>

<style scoped>
.settings-view { padding: 14px; display: flex; flex-direction: column; gap: 18px; overflow-y: auto; height: 100%; }
.section h3 { font-size: 11px; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px; }
.profile-row { display: flex; align-items: center; gap: 12px; }
.p-name { font-size: 14px; font-weight: 600; }
.p-uid  { font-size: 11px; color: var(--text-muted); margin-top: 2px; }
.info-row { display: flex; justify-content: space-between; font-size: 12px; padding: 7px 0; border-bottom: 1px solid var(--border); color: var(--text-secondary); }
</style>