<template>
  <v-container>
    <router-link :to="{ path: '/member/medicines' }"
      >Back to medicine list</router-link
    >
    <v-card>
      <v-card-title>{{ medicine.name }}</v-card-title>
      <v-card-text>
        <strong>Manufacturer:</strong>
        {{ medicine.manufacturer }}
      </v-card-text>
      <v-card-text>
        <strong>Potency:</strong>
        {{ medicine.potency }}
      </v-card-text>
      <v-card-text>
        <strong>Stock size:</strong>
        {{ medicine.stock_size }}
      </v-card-text>
      <v-card-text>
        <strong>In Stock:</strong>
        <v-icon :color="medicine.is_in_stock ? 'green' : 'red'" white icon>
          {{
            medicine.is_in_stock ? "mdi-checkbox-marked-circle" : "mdi-cancel"
          }}
        </v-icon>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import axios from "axios";
export default {
  data: function () {
    return { medicine: [] };
  },
  methods: {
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
        })
        .catch(function (error) {
          // handle error
          console.log(error);
          return null;
        })
        .then(function () {
          // always executed
        });
    },
  },
  mounted() {
    this.findinvoice(this.$route.params.mid);
  },
};
</script>

<style></style>
