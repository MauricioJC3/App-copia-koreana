<template>
  <div class="avatar" :style="{ width: size + 'px', height: size + 'px' }">
    <img v-if="src" :src="src" :alt="name" />
    <span v-else class="initials" :style="{ fontSize: size * 0.38 + 'px' }">
      {{ initials }}
    </span>
    <span v-if="showStatus" class="dot" :class="{ online: isOnline }" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
const props = withDefaults(defineProps<{
  src?: string | null; name: string; size?: number
  isOnline?: boolean; showStatus?: boolean
}>(), { size: 36, isOnline: false, showStatus: false })

const initials = computed(() =>
  props.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
)
</script>

<style scoped>
.avatar { border-radius: 50%; overflow: visible; flex-shrink: 0; position: relative; }
.avatar img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
.initials {
  width: 100%; height: 100%; border-radius: 50%;
  background: var(--accent-light); color: var(--accent);
  display: flex; align-items: center; justify-content: center; font-weight: 600;
}
.dot {
  position: absolute; bottom: 0; right: 0;
  width: 10px; height: 10px; border-radius: 50%;
  background: var(--text-muted); border: 2px solid var(--bg-secondary);
}
.dot.online { background: var(--success); }
</style>