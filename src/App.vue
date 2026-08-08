<template>
  <v-app class="mydoc-app">
    <v-app-bar flat class="app-bar" height="64">
      <template #prepend>
        <router-link
          :to="{ name: loggedIn ? 'member' : 'login' }"
          class="app-brand"
        >
          <span class="app-brand__mark" aria-hidden="true">Md</span>
          <span class="app-brand__name">My Doc</span>
        </router-link>
      </template>

      <v-spacer />

      <v-btn
        v-if="loggedIn"
        icon="mdi-logout"
        variant="text"
        aria-label="Logout"
        @click="logout"
      />
    </v-app-bar>

    <v-main class="app-main">
      <router-view v-slot="{ Component, route }">
        <transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </transition>
      </router-view>
    </v-main>
  </v-app>
</template>

<script>
import { useAuth } from '@/services/auth'
import { useRouter } from 'vue-router'

export default {
  name: 'App',
  setup() {
    const auth = useAuth()
    const router = useRouter()

    function logout() {
      auth.clearSession()
      router.push({ name: 'login' })
    }

    return {
      loggedIn: auth.isAuthenticated,
      logout,
    }
  },
}
</script>

<style scoped>
.app-bar {
  background: color-mix(in oklab, #0f766e 92%, #163027) !important;
  color: #f4faf7 !important;
  border-bottom: 1px solid color-mix(in oklab, white 14%, transparent);
  backdrop-filter: blur(12px);
}

.app-main {
  min-height: calc(100dvh - 64px);
}
</style>
