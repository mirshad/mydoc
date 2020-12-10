<template>
  <section>
  <h2>{{ medicine.name }}</h2>
  
  <div><b>Manufacturer: </b>{{ medicine.manufacturer }}</div>
  
  <div><b>Is Available:</b>{{ medicine.isAvailable }}</div>
  
  <div><b>Potency:</b>{{ medicine.potency  }}</div>
  
  <div><b>usedFor:</b>{{ medicine.usedFor  }}</div>
  <br/>
  <span class="glyphicon glyphicon-arrow-left" aria-hidden="true"></span>
  <router-link :to="{path: '/member/medicines'}">Back to medicine list</router-link>
</section>
</template>

<script>
import axios from 'axios';
export default {
    data: function () {
        return { medicine: [] };
    },
    methods: {
        findinvoice: function(med_id) {
            var self = this;
            axios
        .get("https://api.thewebappdev.com/medicines/view/" + med_id)
        .then(function (response) {
          // handle success
          console.log(response);
          self.medicine = response.data;
        })
        .catch(function (error) {
          // handle error
          console.log(error);
          return null;
        })
        .then(function () {
            
          // always executed
        });
        }
    },
    mounted() {
        this.findinvoice(this.$route.params.mid);
    }
}
</script>

<style>

</style>