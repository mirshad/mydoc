<template>
  <section>
        <form v-on:submit.prevent="loginUser">
            <div class="form-group">
              <label for="login-name">User Name: </label>
              <input class="form-control" id="login-name" v-model="login.name" required/>
            </div>
            <div class="form-group">
              <label for="login-password">Password: </label>
              <input type="password" class="form-control" id="login-password" v-model="login.password" />
            </div>
            <button type="submit" class="btn btn-primary">Login</button>
          </form>
    </section>
</template>

<script>
// @ is an alias to /src
import axios from 'axios';
import router from '../router';

export default {
  name: 'Home',
  data() {
    return { 
      login: { 
        name: "", 
        password: "" 
      } 
    }
  },
  methods: {
    loginUser: function () {
      var login = this.login;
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
                window.localStorage.setItem("clientId", response.data.client_id);
                window.localStorage.setItem("token", response.data.access_token);
                router.push("/member");
              }
            })
            .catch(function (error) {
            console.log(error);
            });
            
          }
        })
        .catch(function (error) {
          console.log(error);
        });
    }
  }
}
</script>