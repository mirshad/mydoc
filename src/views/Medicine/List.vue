<template>
  <v-container>
    
    <h2>Medicine List</h2>
    <div class="filters row">
      <div class="form-group col-sm-12">
        <input
          v-model="searchKey"
          class="form-control"
          id="search-element"
          placeholder="Search by Medicine Name"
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
                  class="text--primary"
                  v-text="item.manufacturer"
                ></v-list-item-subtitle>

                <v-list-item-subtitle
                  v-text="'Bottle Code: ' + item.bottle_code"
                ></v-list-item-subtitle>
                <v-list-item-subtitle
                  v-text="'Potency: ' + item.potency"
                ></v-list-item-subtitle>
              </v-list-item-content>

              <v-list-item-action>
                <v-chip :class="`${item.is_available == 'Y' ? 'green' : 'red' } white--text`">
                <v-icon
                  
                  white
                  icon>
                  {{
                    item.is_available == "Y"
                      ? "mdi-checkbox-marked-circle"
                      : "mdi-cancel"
                  }}
                </v-icon>
                </v-chip>
                <v-btn
                  background-color="white"
                  white
                  icon
                  :to="{ name: 'md-edit', params: { mid: item.id } }"
                  ><v-icon> mdi-file-edit-outline </v-icon>
                </v-btn>
                <v-btn
                  background-color="white"
                  white
                  icon
                  @click="deleteItem(item.id)"
                  ><v-icon color="red" medium>mdi-minus</v-icon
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
       router.push({ name: "md-add"});
    },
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
    toggle: function (id) {
      router.push({ name: "md-view", params: { mid: id } });
    },
    deleteItem: function(id){
      var self = this;
      if(confirm('Do you want to delete?')){
      axios
        .get("https://api.thewebappdev.com/medicines/delete/" + id, {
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
