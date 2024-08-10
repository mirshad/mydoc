<template>
  <v-container>
    <h1>Welcome</h1>
    <v-list>
      <v-list-item-group color="green">
        <v-list-item
          :to="{ path: '/member/medicines/' }"
          style="text-decoration: none; color: inherit;"
        >
          <v-list-item-icon>
            <v-icon color="red darken-2">mdi-medical-bag</v-icon>
          </v-list-item-icon>
          <v-list-item-content>
            <v-list-item-title>Medicine Information </v-list-item-title>
          </v-list-item-content>
        </v-list-item>
        <v-list-item
          :to="{ path: '/member/patient/' }"
          style="text-decoration: none; color: inherit;"
        >
          <v-list-item-icon>
            <v-icon color="blue darken-2">mdi-account-supervisor</v-icon>
          </v-list-item-icon>
          <v-list-item-content>
            <v-list-item-title>Patient Info</v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </v-list-item-group>
    </v-list>
  </v-container>
</template>

<script>
export default {
  name: "Member",
  methods: {
    logout: function() {
      window.localStorage.removeItem("clientId");
      window.localStorage.removeItem("token");
      this.$router.push("/");
    },
  },
};
</script>

<style></style>
