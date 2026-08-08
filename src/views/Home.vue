<template>
  <v-container>
    <v-form @submit.prevent="loginUser">
      <v-text-field
        v-model="login.name"
        variant="filled"
        color="deep-purple"
        label="Email Id"
        autocomplete="username"
      />
      <v-text-field
        v-model="login.password"
        variant="filled"
        color="deep-purple"
        label="Password"
        type="password"
        autocomplete="current-password"
      />

      <v-btn type="submit" color="success" variant="flat" class="mr-4" :loading="progressBar">
        Login
      </v-btn>
    </v-form>
  </v-container>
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
