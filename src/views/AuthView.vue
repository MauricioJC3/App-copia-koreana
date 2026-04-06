<template>
  <div class="auth-layout">
    <TitleBar />
    <div class="auth-body">
      <div class="auth-logo">
        <div class="logo-circle">M</div>
        <h1>MicroChat</h1>
        <p>Mensajería en tiempo real</p>
      </div>

      <div class="auth-tabs">
        <button :class="{ active: tab === 'login' }"    @click="tab = 'login'">Iniciar sesión</button>
        <button :class="{ active: tab === 'register' }" @click="tab = 'register'">Crear cuenta</button>
      </div>

      <form v-if="tab === 'login'" class="auth-form" @submit.prevent="handleLogin">
        <div class="field">
          <label>Correo electrónico</label>
          <input v-model="form.email" type="email" placeholder="tu@email.com" required />
        </div>
        <div class="field">
          <label>Contraseña</label>
          <input v-model="form.password" type="password" placeholder="••••••••" required />
        </div>
        <p v-if="error" class="error-msg">{{ error }}</p>
        <button class="btn-primary" type="submit" :disabled="loading">
          {{ loading ? 'Iniciando...' : 'Iniciar sesión' }}
        </button>
      </form>

      <form v-else class="auth-form" @submit.prevent="handleRegister">
        <div class="field">
          <label>Nombre de usuario</label>
          <input v-model="form.username" type="text" placeholder="tu_nombre" required />
        </div>
        <div class="field">
          <label>Correo electrónico</label>
          <input v-model="form.email" type="email" placeholder="tu@email.com" required />
        </div>
        <div class="field">
          <label>Contraseña</label>
          <input v-model="form.password" type="password" placeholder="Mínimo 8 caracteres" required />
        </div>
        <p v-if="error" class="error-msg">{{ error }}</p>
        <button class="btn-primary" type="submit" :disabled="loading">
          {{ loading ? 'Creando cuenta...' : 'Crear cuenta' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import TitleBar          from '@/components/common/TitleBar.vue'
import { useAuthStore }      from '@/stores/auth.store'
import { useWebSocketStore } from '@/stores/websocket.store'

const router    = useRouter()
const authStore = useAuthStore()
const wsStore   = useWebSocketStore()

const tab     = ref<'login' | 'register'>('login')
const loading = ref(false)
const error   = ref('')
const form    = ref({ email: '', password: '', username: '' })

async function handleLogin() {
  loading.value = true
  error.value   = ''
  try {
    await authStore.login(form.value.email, form.value.password)
    wsStore.init(authStore.accessToken!)
    router.push('/dashboard')
  } catch (e: any) {
    error.value = e.message ?? 'Error al iniciar sesión'
  } finally {
    loading.value = false
  }
}

async function handleRegister() {
  loading.value = true
  error.value   = ''
  try {
    await authStore.register(form.value.username, form.value.email, form.value.password)
    wsStore.init(authStore.accessToken!)
    router.push('/dashboard')
  } catch (e: any) {
    error.value = e.message ?? 'Error al crear cuenta'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-layout { display: flex; flex-direction: column; height: 100vh; }
.auth-body {
  flex: 1; display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  padding: 24px 28px; gap: 20px; overflow-y: auto;
}
.auth-logo { text-align: center; }
.logo-circle {
  width: 56px; height: 56px; border-radius: 50%;
  background: var(--accent); color: #fff;
  font-size: 24px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 12px;
}
.auth-logo h1 { font-size: 20px; font-weight: 700; }
.auth-logo p  { font-size: 12px; color: var(--text-secondary); margin-top: 4px; }
.auth-tabs {
  display: flex; background: var(--bg-secondary);
  border-radius: var(--radius-md); padding: 3px; width: 100%;
}
.auth-tabs button {
  flex: 1; padding: 7px;
  border-radius: calc(var(--radius-md) - 2px);
  font-size: 12px; font-weight: 500;
  color: var(--text-secondary); transition: all 0.15s;
}
.auth-tabs button.active { background: var(--bg-active); color: var(--text-primary); }
.auth-form { display: flex; flex-direction: column; gap: 14px; width: 100%; }
.field { display: flex; flex-direction: column; gap: 6px; }
.field label {
  font-size: 11px; font-weight: 600; color: var(--text-secondary);
  text-transform: uppercase; letter-spacing: 0.5px;
}
.field input {
  background: var(--bg-secondary); border: 1px solid var(--border-strong);
  border-radius: var(--radius-md); padding: 10px 12px;
  font-size: 13px; transition: border 0.15s;
}
.field input:focus { border-color: var(--accent); }
.btn-primary {
  background: var(--accent); color: #fff;
  border-radius: var(--radius-md); padding: 11px;
  font-size: 13px; font-weight: 600;
  transition: background 0.15s, opacity 0.15s; margin-top: 4px;
}
.btn-primary:hover    { background: var(--accent-hover); }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
.error-msg {
  font-size: 12px; color: var(--danger); text-align: center;
  padding: 8px; background: rgba(239,68,68,0.1);
  border-radius: var(--radius-sm);
}
</style>