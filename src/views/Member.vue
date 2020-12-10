<template>
  <section>
        <h3>Welcome <button v-on:click="logout">Logout</button></h3>
        
        <router-link class="btn btn-warning btn-xs" :to="{path: '/member/medicines/'}">Medicines</router-link>
    </section>
</template>

<script>
export default {
  name: 'Member',
  methods: {
    logout: function() {
       window.localStorage.removeItem("clientId");
        window.localStorage.removeItem("token");
        this.$router.push('/');
    }
  }
}
</script>

<style>

</style>