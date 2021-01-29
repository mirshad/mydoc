<template>
  <v-container>
    <v-form >
           
      <v-text-field
        v-model="login.name"
        filled
        color="deep-purple"
        label="Email Id"
      ></v-text-field>
      <v-text-field
        v-model="login.password"
        filled
        color="deep-purple"
        counter="6"
        label="Password"
        style="min-height: 96px"
        type="password"
      ></v-text-field>

      <v-btn
      depressed
      color="success"
      class="mr-4"
      @click="loginUser"
    >Login</v-btn>
    </v-form>
    <v-progress-circular
     v-show="progressBar"
      indeterminate
      color="red"
      top
      center
    ></v-progress-circular>
  </v-container>
</template>

<script>
// @ is an alias to /src
import axios from "axios";
import router from "../router";

export default {
  name: "Home",
  data() {
    return {
      login: {
        name: "",
        password: "",
      },
      progressBar: false
    };
  },
  mounted() {
    if(window.localStorage.getItem("clientId") != null)
      this.$router.replace({ name: "member" });
  },
  methods: {
    loginUser: function () {
      this.progressBar = true;
      var login = this.login;
      var self = this;
      axios
        .post("https://api.thewebappdev.com/Login", {
          UserName: login.name,
          Password: login.password,
        })
        .then(function (response) {
          if (response.data) {
            axios
              .post("https://api.thewebappdev.com/token", {
                ClientId: response.data.clientId,
                ClientSecret: response.data.clientSecret,
              })
              .then(function (response) {
                if (response.data) {
                  window.localStorage.setItem(
                    "clientId",
                    response.data.client_id
                  );
                  window.localStorage.setItem(
                    "token",
                    response.data.access_token
                  );
                  //this.progressBar = false;
                  self.$emit("loggedIn", true);
                  self.$router.replace({ name: "member" });
                }
              })
              .catch(function (error) {
                alert(error.message);
                console.log(error);
              });
          }
        })
        .catch(function (error, ) {
          
          self.progressBar = false;
          alert(error.response.data); 
          console.log(error);
        });
    },
  },
};
</script>