<template>
  <v-app>
    <v-app-bar
      app
      color="primary"
      dark
    >
      <div class="d-flex align-center">
        <router-link  :to="{name: 'member'}">
        <v-img
          alt="Vuetify Logo"
          class="shrink mr-2"
          contain
          src="https://cdn.vuetifyjs.com/images/logos/vuetify-logo-dark.png"
          transition="scale-transition"
          width="40"
        />
        </router-link>
        <span
          alt="MyDoc"
          class="shrink mt-1 hidden-sm-and-down"
          
          width="100"
        >My Doc</span>
      </div>

      <v-spacer></v-spacer>
      <v-btn v-if="loggedIn"
      @click="logout"
      icon
      >
        <v-icon
        
        white
        icon>

                mdi-export
        </v-icon>
      </v-btn>
     
    </v-app-bar>

    <v-main>
      <v-container>
      <router-view @loggedIn=setAuthenticated />
    </v-container>
      
    </v-main>
  </v-app>
</template>

<script>

export default {
  name: 'App',
  computed: {
    isloggedIn: function() {
      return window.localStorage.getItem("clientId") != null;
      
    }
  },
  methods: {
    logout: function() {
       window.localStorage.removeItem("clientId");
        window.localStorage.removeItem("token");
        this.loggedIn = false;
        this.$router.push('/');
    },
    setAuthenticated(status) {
      this.loggedIn = status;
    }
  },
  mounted() {
    this.loggedIn = window.localStorage.getItem("clientId") != null ? true : false;
    if(!this.loggedIn) {
      this.$router.replace({ name: "login" });
    }
  },
  data: () => ({
    loggedIn: false
  }),
};
</script>
