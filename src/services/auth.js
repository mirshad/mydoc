import { computed, reactive } from 'vue'

const CLIENT_ID_KEY = 'clientId'
const TOKEN_KEY = 'token'

const state = reactive({
  clientId: window.localStorage.getItem(CLIENT_ID_KEY),
  token: window.localStorage.getItem(TOKEN_KEY),
})

export function getToken() {
  return state.token
}

export function getClientId() {
  return state.clientId
}

export function isAuthenticated() {
  return Boolean(state.token && state.clientId)
}

export function setSession({ clientId, token }) {
  state.clientId = clientId
  state.token = token
  window.localStorage.setItem(CLIENT_ID_KEY, clientId)
  window.localStorage.setItem(TOKEN_KEY, token)
}

export function clearSession() {
  state.clientId = null
  state.token = null
  window.localStorage.removeItem(CLIENT_ID_KEY)
  window.localStorage.removeItem(TOKEN_KEY)
}

export function useAuth() {
  return {
    isAuthenticated: computed(() => isAuthenticated()),
    clientId: computed(() => state.clientId),
    setSession,
    clearSession,
    getToken,
  }
}
