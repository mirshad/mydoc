<template>
  <section>
    <div class="actions">
      <router-link class="btn btn-default" :to="{ name: 'md-add' }">
        <span class="glyphicon glyphicon-plus"></span>
        Add medicine
      </router-link>
    </div>
    <div class="filters row">
      <div class="form-group col-sm-3">
        <label for="search-element">Medicine name</label>
        <input
          v-model="searchKey"
          class="form-control"
          id="search-element"
          requred
        />
      </div>
    </div>
    <table class="table">
      <thead>
        <tr>
          <th>Name</th>
          <th>manufacturer</th>
          <th>isAvailable</th>
          <th class="col-sm-2">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="medicine in filteredmedicines"  :key="medicine.id">
          <td>
            <router-link
              :to="{ name: 'md-view', params: { mid: medicine.id } }"
              >{{ medicine.name }}</router-link
            >
          </td>
          <td>{{ medicine.manufacturer }}</td>
          <td>
            {{ medicine.isAvailable }}
          </td>
          <td>
            <router-link
              class="btn btn-warning btn-xs"
              :to="{ name: 'md-edit', params: { mid: medicine.id } }"
              >Edit</router-link
            >
            <router-link
              class="btn btn-danger btn-xs"
              :to="{
                name: 'md-delete',
                params: { mid: medicine.id },
              }"
              >Delete</router-link
            >
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<script>
import axios from "axios";

export default {
  data: function () {
    return {
      invoices: [],
      searchKey: "",
    };
  },
  computed: {
    filteredmedicines: function () {
      var self = this;
      console.log();
      return self.invoices.filter(function (medicine) {
        return medicine.name.indexOf(self.searchKey) !== -1;
      });
    },
  },
  methods: {
    initialize: function () {
      var self = this;
      axios
        .get("https://api.thewebappdev.com/medicines/list")
        .then(function (response) {
          // handle success
          //console.log(response);
          self.invoices = response.data;
        })
        .catch(function (error) {
          // handle error
          console.log(error);
        })
        .then(function () {
          // always executed
        });
    },
  },
  created() {
    this.initialize();
  },
};
</script>

<style></style>
