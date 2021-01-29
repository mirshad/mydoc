<template>
  <v-container>
    
  <router-link :to="{path: '/member/patient'}">Back to Patients list</router-link>
  <v-card>
    <v-card-title>{{ patient.name }}</v-card-title>
    <v-card-text><strong> Address: </strong>{{ patient.address }}</v-card-text>
    <v-card-text><strong>Contact Number: </strong>{{ patient.contact_number  }}</v-card-text>
    <v-card-text><strong>Age: </strong>{{ patient.age  }}</v-card-text>
    <v-card-text><strong>Gender: </strong>{{ patient.gender  }}</v-card-text>
  </v-card>
  <v-card>
    <v-card-title>Patient History</v-card-title>
    
  </v-card>
</v-container>
</template>

<script>
import axios from "axios";
import router from "../../router";
export default {
  data: function () {
    return { patient: [] };
  },
  methods: {
    findinvoice: function (med_id) {
      var self = this;
      axios
        .get("https://api.thewebappdev.com/patient/view/" + med_id)
        .then(function (response) {
          // handle success
          console.log(response);
          self.patient = response.data;
        })
        .catch(function (error) {
          // handle error
          if (error.response && error.response.status === 401) {
            router.push({ name: "login" });
          }
          console.log(error);
          return null;
        })
        .then(function () {
          // always executed
        });
    },
  },
  mounted() {
    this.findinvoice(this.$route.params.pid);
  },
};
</script>

<style>
</style>