<template>
  <div class="titlebar" data-tauri-drag-region>
    <span class="app-name" data-tauri-drag-region>MicroChat</span>
    <div class="actions">
      <button @click="minimize">–</button>
      <button class="close-btn" @click="hide">✕</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getCurrentWindow } from '@tauri-apps/api/window'
const win = getCurrentWindow()
const minimize = () => win.minimize()
const hide     = () => win.hide()
</script>

<style scoped>
.titlebar {
  height: 36px;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 10px 0 16px;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}
.app-name { font-size: 13px; font-weight: 600; }
.actions  { display: flex; gap: 4px; }
.actions button {
  width: 28px; height: 24px;
  border-radius: var(--radius-sm);
  font-size: 13px; color: var(--text-secondary);
  display: flex; align-items: center; justify-content: center;
  transition: background 0.15s, color 0.15s;
}
.actions button:hover       { background: var(--bg-hover); color: var(--text-primary); }
.actions .close-btn:hover   { background: var(--danger); color: #fff; }
</style>