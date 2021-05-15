<template>
  <v-container>
    <router-link :to="{ path: '/member/medicines' }"
      >Back to Medicines list</router-link >
   
    <h2>Edit</h2>
     <v-form > 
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
        :rules="inputRules"
        color="deep-purple"
        label="Potency: "
      ></v-text-field>
      <v-text-field
        v-model="medicine.used_for"
        filled
        :rules="inputRules"
        color="deep-purple"
        label="Used For: "
      ></v-text-field>
      
      <v-switch
        v-model="medicine.is_in_stock"
        inset
        :label="`In Stock`"
      ></v-switch>
      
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
        bottleCode: "",
        manufacturer: "",
        is_available: "",
        is_in_stock: true,
        used_for: null,
        otherInfo: null,
        potency: 30,
      },
    };
  },
  methods: {
    UpdateMedicine: function () {
      var self = this;
      axios.post("/medicines/edit", self.medicine, {
          headers: {
            Authorization: `Bearer ${window.localStorage.getItem("token")}`,
          },
      }
          ).then(function (response) {
              // handle success
              //console.log(response);
              router.push({name: 'md-list'});
            })
            .catch(function (error) {
              // handle error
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
        .get("/medicines/view/" + med_id, {
          headers: {
            Authorization: `Bearer ${window.localStorage.getItem("token")}`,
          },
      })
        .then(function (response) {
          // handle success
          console.log(response);
          self.medicine = response.data;
          self.isAvailable = self.medicine.is_available == 'Y' ? true : false;
          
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
    this.findinvoice(this.$route.params.mid);
  },
};
</script>

<style>
</style>