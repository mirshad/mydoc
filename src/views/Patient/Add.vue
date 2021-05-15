<template>
  <v-container>
    <router-link :to="{ path: '/member/patient' }"
      >Back to Patients list</router-link
    >

    <h2>Add</h2>
    <v-form ref="form">
      <v-text-field
        v-model="patient.name"
        filled
        :rules="required"
        color="deep-purple"
        label="Name: "
      ></v-text-field>
      <v-text-field
        v-model="patient.address"
        filled
        color="deep-purple"
        label="Address: "
      ></v-text-field>
      <v-text-field
        v-model="patient.age"
        filled
        :rules="inputRules"
        color="deep-purple"
        label="Age: "
      ></v-text-field>
      <v-text-field
        v-model="patient.gender"
        filled
        color="deep-purple"
        label="Gender: "
      ></v-text-field>
      <v-text-field
        v-model="patient.contact_number"
        filled
        :rules="phoneRules"
        color="deep-purple"
        label="Contact Number: "
      ></v-text-field>
      <v-textarea
        v-model="patient.details"
        filled
        :rules="required"
        color="deep-purple"
        label="Details: "
      ></v-textarea>

      <v-btn color="success" depressed class="mr-4" @click="AddPatient"
        >Add</v-btn
      >
    </v-form>
  </v-container>
</template>

<script>
import axios from "axios";

import router from "../../router";

export default {
  data: function() {
    return {
      isAvailable: false,
      required: [
        (v) => v.length > 0 || "Value is required"
      ],
      inputRules: [
        (v) =>
          (parseInt(v) >= 0 && parseInt(v) < 100) ||
          "Age should be less than 100 and greater than 0",
      ],
      numberRules: [
        (v) => Number.isInteger(parseInt(v)) || "Enter integer values",
        (v) => parseInt(v) > 0 || "Enter value greaater than 0",
      ],
      phoneRules: [
        (v) => v.length == 10 || "Enter valid 10 digit phone number",
      ],
      patient: {
        id: 42,
        name: "",
        address: "",
        age: "",
        is_first_visit: "Y",
        gender: null,
        contact_number: null,
        details: "",
      },
    };
  },
  methods: {
    AddPatient: function() {
      if (this.$refs.form.validate()) {
        var self = this;
        axios
          .post("/patient/add", self.patient, {
          headers: {
            Authorization: `Bearer ${window.localStorage.getItem("token")}`,
          },
      })
          .then(function(response) {
            // handle success
            //console.log(response);
            self.$router.push({ name: "pt-list" });
          })
          .catch(function(error) {
            // handle error
            if (error.response && error.response.status === 401) {
              window.localStorage.removeItem("clientId");
              window.localStorage.removeItem("token");
              self.$router.replace({ name: "login" });
            } else {
              alert(error.response.data);
              console.log(error);
            }
            //return Promise.reject(error);
          })
          .then(function() {
            // always executed
          });
      }
    },
    setStatus: function(e) {
      console.log(e);
      this.medicine.is_available = e ? "Y" : "N";
    },
  },
  computed: {
    getStatus: function() {
      return this.medicine.isAvailable == "Y" ? true : false;
    },
  },
};
</script>

<style></style>
