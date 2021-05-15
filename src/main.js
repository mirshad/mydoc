import Vue from 'vue'
import App from './App.vue'
import router from './router'
import axios from 'axios'
import vuetify from './plugins/vuetify';
import './registerServiceWorker'

Vue.config.productionTip = true

//axios.defaults.baseURL = "https://localhost:44390";
axios.defaults.baseURL = "https://api.thewebappdev.com";


//axios.defaults.headers.common['Authorization'] = `Bearer ${window.localStorage.getItem("token")}`;
new Vue({
  router,
  axios,
  vuetify,
  render: h => h(App)
}).$mount('#app')

axios.interceptors.response.use((response) => {
  console.log('the response status is:', response.status);
  return response;
}, (error) => {
  if (error.response.status === 401) {
    console.log('the error response status is:', error.response.status);
    window.localStorage.removeItem("clientId");
    window.localStorage.removeItem("token");
    alert("Session Expired! Please login again.")
    window.location.href = "/";
  }
});