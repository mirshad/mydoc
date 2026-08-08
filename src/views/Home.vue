<template>
  <div class="login-layout">
    <section class="login-panel surface-panel" aria-labelledby="login-title">
      <div class="login-brand">
        <div class="login-brand__mark" aria-hidden="true">Md</div>
        <h1 id="login-title" class="page-title">My Doc</h1>
        <p class="page-subtitle">Sign in to manage medicines and patient visits.</p>
      </div>

      <v-form class="form-stack" @submit.prevent="loginUser">
        <v-text-field
          v-model="login.name"
          label="Email"
          autocomplete="username"
          prepend-inner-icon="mdi-email-outline"
          hide-details="auto"
        />
        <v-text-field
          v-model="login.password"
          label="Password"
          type="password"
          autocomplete="current-password"
          prepend-inner-icon="mdi-lock-outline"
          hide-details="auto"
        />

        <div class="action-row">
          <v-btn
            type="submit"
            color="primary"
            size="large"
            variant="flat"
            block
            :loading="progressBar"
          >
            Sign in
          </v-btn>
        </div>
      </v-form>
    </section>
  </div>
</template>

<script>
import api from '@/services/api'
import { setSession } from '@/services/auth'

export default {
  name: 'Home',
  data() {
    return {
      login: {
        name: '',
        password: '',
      },
      progressBar: false,
    }
  },
  methods: {
    async loginUser() {
      this.progressBar = true
      try {
        const loginResponse = await api.post('/login', {
          UserName: this.login.name,
          Password: this.login.password,
        })

        if (!loginResponse.data) {
          throw new Error('Login failed')
        }

        const tokenResponse = await api.post('/token', {
          ClientId: loginResponse.data.clientId,
          ClientSecret: loginResponse.data.clientSecret,
        })

        if (!tokenResponse.data) {
          throw new Error('Token request failed')
        }

        setSession({
          clientId: tokenResponse.data.client_id,
          token: tokenResponse.data.access_token,
        })

        const redirect = this.$route.query.redirect || { name: 'member' }
        await this.$router.replace(redirect)
      } catch (error) {
        const message =
          error.response?.data ||
          error.message ||
          'Unable to login. Please try again.'
        window.alert(typeof message === 'string' ? message : 'Unable to login.')
        console.error(error)
      } finally {
        this.progressBar = false
      }
    },
  },
}
</script>
