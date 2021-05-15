<template>
  <v-container>
    <router-link :to="{ path: '/member/patient' }"
      >Back to Patients list</router-link
    >
    
    <h2>Edit</h2>
     <v-form > 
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
        color="deep-purple"
        label="Details: "
      ></v-textarea>
      
      
      <v-btn
      depressed
      color="success"
      class="mr-4"
      @click="UpdateMedicine"
    >Update</v-btn>
    </v-form>
  </v-container>
</template>

<script>
import axios from "axios";

import router from "../../router";
export default {
  data: function () {
    return {
      isAvailable: null,
      required: [
        (v) => v.length > 0 || "Value is required"
      ],
      inputRules: [        
        v => (parseInt(v) >= 0 && parseInt(v) < 100) || 'Age should be less than 100 and greater than 0'
      ],
      numberRules: [
        v => Number.isInteger(parseInt(v)) || 'Enter integer values',
        v => parseInt(v) > 0 || 'Enter value greaater than 0'
      ],
      phoneRules: [
        v => (v.length == 10) || 'Enter valid 10 digit phone number'
      ],
      patient: {
        id: 42,
        name: "",
        address: "",
        age: "",
        is_first_visit: "Y",
        gender: null,
        contact_number: null,
        potency: 30,
        details: ""
      },
    };
  },
  methods: {
    UpdateMedicine: function () {
      var self = this;
      axios.post("/patient/edit", self.patient, {
          headers: {
            Authorization: `Bearer ${window.localStorage.getItem("token")}`,
          },
      }).then(function (response) {
              // handle success
              //console.log(response);
              router.push({name: 'pt-list'});
            })
            .catch(function (error) {
              // handle error
              if (error.response && error.response.status === 401) {
                router.push({ name: "login" });
              }
              console.log(error);
            })
            .then(function () {
              // always executed
            });
    },
    getStatus: function(item){
      console.log(item);
      return item == 'Y' ? true : false;
    },
  
    findinvoice: function (med_id) {
      var self = this;
      axios
        .get("/patient/edit/" + med_id, {
          headers: {
            Authorization: `Bearer ${window.localStorage.getItem("token")}`,
          },
      })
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
    
    setStatus: function(e) {
      console.log(e);
      this.medicine.is_available = e ? 'Y' : 'N';
    }
  },
  computed: {
    status: function(){
        console.log(this.medicine.is_available);
        return this.medicine.is_available == 'Y' ? true : false;
      }
  },
  mounted() {
    this.findinvoice(this.$route.params.pid);
  },
};
</script>

<style>
</style>