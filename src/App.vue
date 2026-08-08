<template>
  <v-app>
    <v-app-bar color="primary" density="comfortable">
      <template #prepend>
        <router-link :to="{ name: loggedIn ? 'member' : 'login' }" class="d-flex align-center text-decoration-none">
          <v-img
            alt="MyDoc"
            class="shrink mr-2"
            contain
            src="https://cdn.vuetifyjs.com/images/logos/vuetify-logo-dark.png"
            transition="scale-transition"
            width="40"
          />
          <span class="text-white text-h6 hidden-sm-and-down">My Doc</span>
        </router-link>
      </template>

      <v-spacer />

      <v-btn v-if="loggedIn" icon="mdi-logout" variant="text" aria-label="Logout" @click="logout" />
    </v-app-bar>

    <v-main>
      <v-container>
        <router-view />
      </v-container>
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
