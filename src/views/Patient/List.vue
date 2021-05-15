<template>
  <v-container>
    <h2>Patient List</h2>
    <div class="filters row">
      <div class="form-group col-sm-12">
        
        <input
          v-model="searchKey"
          class="form-control"
          id="search-element"
          placeholder="Search by Patient Name"
          requred
        />
      </div>
    </div>

    <v-list two-line>
      <v-list-item-group active-class="pink--text" multiple>
        <template v-for="(item, index) in filteredmedicines">
          <v-list-item :key="item.id + 'Edit'">
            <template>
              <v-list-item-content @click="toggle(item.id)">
                <v-list-item-title v-text="`${item.name}`"></v-list-item-title>

               
                <v-list-item-subtitle
                  v-text="'Address: ' + item.address"
                ></v-list-item-subtitle>
                <v-list-item-subtitle
                  v-text="'Gender: ' + item.gender"
                ></v-list-item-subtitle>
                <v-list-item-subtitle
                  v-text="'Age: ' + item.age"
                ></v-list-item-subtitle>
                <v-list-item-subtitle
                  v-text="'Contact Number: ' + item.contact_number"
                ></v-list-item-subtitle>
              </v-list-item-content>

              <v-list-item-action>
                
                <v-btn
                  background-color="white"
                  white
                  icon
                  :to="{ name: 'pt-edit', params: { pid: item.id } }"
                  ><v-icon> mdi-file-edit-outline </v-icon>
                </v-btn>
                <v-btn
                  background-color="white"
                  white
                  icon
                  @click="deleteItem(item.id)"
                  ><v-icon color="red" medium>mdi-delete</v-icon
                ></v-btn>
              </v-list-item-action>
            </template>
          </v-list-item>

          <v-divider
            v-if="index < filteredmedicines.length - 1"
            :key="index"
          ></v-divider>
        </template>
      </v-list-item-group>
    </v-list>
    <v-card-text
      style="height: 100px; position: fixed; bottom: -30px; left: 5px"
    >
      <v-fab-transition>
        <v-btn
          v-show="!hidden"
          color="red"
          absolute
          top
          right
          elevation="2"
          fab
          @click="add"
        >
          <v-icon>mdi-plus</v-icon>
        </v-btn>
      </v-fab-transition>
    </v-card-text>
  </v-container>
</template>

<script>
import axios from "axios";
import router from "../../router";

export default {
  data: function () {
    return {
      invoices: [],
      searchKey: "",
      hidden: false
    };
  },
  computed: {
    filteredmedicines: function () {
      var self = this;
      //console.log();
      return self.invoices.filter(function (medicine) {
        return medicine.name.indexOf(self.searchKey) !== -1;
      });
    },
  },
  methods: {
    add: function() {
       router.push({ name: "pt-add"});
    },
    initialize: function () {
      var self = this;
      axios
        .get("/patient/list", {
          headers: {
            Authorization: `Bearer ${window.localStorage.getItem("token")}`,
          },
      })
        .then(function (response) {
          // handle success
          //console.log(response);
          self.invoices = response.data;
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
    toggle: function (id) {
      router.push({ name: "pt-view", params: { pid: id } });
    },
    deleteItem: function(id){
      var self = this;
      if(confirm('Do you want to delete?')){
      axios
        .get("/patient/delete/" + id, {
        headers: {
          Authorization: `Bearer ${window.localStorage.getItem("token")}`,
        }})
        .then(function (response) {
          // handle success
          //console.log(response);
          self.initialize();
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
      }
    }
    
  },
  created() {
    this.initialize();
  },
};
</script>

<style></style>
