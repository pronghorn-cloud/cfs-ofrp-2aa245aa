<template>
  <div id="app" :class="{ 'logged-in': isAuthenticated }">
    <Navigation v-if="isAuthenticated" />
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import Navigation from '@/components/Navigation.vue'

const authStore = useAuthStore()
const isAuthenticated = computed(() => authStore.isAuthenticated)

// Check authentication on app load
authStore.checkAuth()
</script>

<style scoped>
#app {
  min-height: 100vh;
  background: #f5f7fa;
}

.logged-in {
  display: flex;
}

.main-content {
  flex: 1;
  padding: 2rem;
  margin-left: 0;
}

.logged-in .main-content {
  margin-left: 260px;
}

@media (max-width: 768px) {
  .logged-in .main-content {
    margin-left: 0;
    padding: 1rem;
  }
}
</style>
