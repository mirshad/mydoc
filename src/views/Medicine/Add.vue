<template>
  <v-container>
    <router-link :to="{ path: '/member/medicines' }"
      >Back to Medicines list</router-link
    >
    
    <h2>Add</h2>
    <v-form ref="form">
      <v-text-field
        v-model="medicine.name"
        filled
        :rules="inputRules"
        color="deep-purple"
        label="Name: "
      ></v-text-field>
      <v-text-field
        v-model="medicine.bottle_code"
        filled
        :rules="numberRules"
        color="deep-purple"
        label="Bottle Code: "
      ></v-text-field>
      <v-text-field
        v-model="medicine.manufacturer"
        filled
        :rules="inputRules"
        color="deep-purple"
        label="Manufacturer: "
      ></v-text-field>
      <v-text-field
        v-model="medicine.potency"
        filled
        color="deep-purple"
        label="Potency: "
      ></v-text-field>
      <v-text-field
        v-model="medicine.used_for"
        filled
        color="deep-purple"
        label="Used for: "
      ></v-text-field>
      <v-switch
        :v-model="medicine.is_in_stock"
        inset
        :label="`In Stock`"
      ></v-switch>


      <v-btn color="success"
      depressed class="mr-4" @click="AddMedicine">Add</v-btn>
    </v-form>
  </v-container>
</template>

<script>
import axios from "axios";

import router from "../../router";

export default {
  data: function () {
    return {
      isAvailable: false,
      inputRules: [
        
        v => v.length >= 3 || 'Minimum Length is 3 characters'
      ],
      numberRules: [
        v => Number.isInteger(parseInt(v)) || 'Enter integer values',
        v => parseInt(v) > 0 || 'Enter value greaater than 0'
      ],
      medicine: {
        id: 42,
        name: "",
        bottle_code: "",
        manufacturer: "",
        is_available: true,
        is_in_stock: true,
        used_for: null,
        otherInfo: null,
        potency: 0,
      },
    };
  },
  methods: {
    AddMedicine: function () {
      if(this.$refs.form.validate()){
      var self = this;
      axios
        .post("https://api.thewebappdev.com/medicines/add", self.medicine, {
          headers: {
            Authorization: `Bearer ${window.localStorage.getItem("token")}`,
          },
        })
        .then(function (response) {
          // handle success
          //console.log(response);
          router.push({ name: "md-list" });
        })
        .catch(function (error) {
          // handle error
          if (error.response && error.response.status === 401) {
            router.push({ name: "login" });
          }
          alert(error.response.data);
          console.log(error);
        })
        .then(function () {
          // always executed
        });
      }
    },
    setStatus: function(e) {
      console.log(e);
      this.medicine.is_available = e ? 'Y' : 'N';
    }
  },
  computed: {
    getStatus: function() {
      return this.medicine.isAvailable == 'Y' ? true : false;
    },
  }
};
</script>

<style>
</style>