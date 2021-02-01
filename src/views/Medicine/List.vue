<template>
  <v-data-table
    :headers="headers"
    :items="medicines"
    :search="search"
    sort-by="id"
    class="elevation-1 row-pointer"
  >
    <template v-slot:top>
      <v-toolbar flat>
        <v-toolbar-title>Medicines</v-toolbar-title>
        <v-divider class="mx-4" inset vertical></v-divider>
        <v-text-field
          v-model="search"
          append-icon="mdi-magnify"
          label="Search"
          single-line
          hide-details
        ></v-text-field>
        <v-spacer></v-spacer>

        <v-dialog v-model="dialog" max-width="600px">
          <template v-slot:activator="{ on, attrs }">
            <v-btn color="primary" dark class="mb-2" v-bind="attrs" v-on="on">
              New Item
            </v-btn>
          </template>
          <v-card>
            <v-card-title>
              <span class="headline">{{ formTitle }}</span>
            </v-card-title>

            <v-card-text>
              <v-container>
                <v-form ref="form">
                  <v-text-field
                    v-model="editedItem.name"
                    filled
                    :rules="inputRules"
                    color="deep-purple"
                    label="Name: "
                  ></v-text-field>
                  <v-text-field
                    v-model="editedItem.bottle_code"
                    filled
                    :rules="numberRules"
                    color="deep-purple"
                    label="Bottle Code: "
                  ></v-text-field>
                  <v-text-field
                    v-model="editedItem.manufacturer"
                    filled
                    :rules="inputRules"
                    color="deep-purple"
                    label="Manufacturer: "
                  ></v-text-field>
                  <v-text-field
                    v-model="editedItem.potency"
                    filled
                    color="deep-purple"
                    label="Potency: "
                  ></v-text-field>
                  <v-text-field
                    v-model="editedItem.stock_size"
                    filled
                    color="deep-purple"
                    label="Stock Size: "
                  ></v-text-field>
                  <v-switch
                    v-model="editedItem.is_in_stock"
                    inset
                    :label="`In Stock`"
                  ></v-switch>
                </v-form>
              </v-container>
            </v-card-text>
            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn color="blue darken-1" text @click="close">
                Cancel
              </v-btn>
              <v-btn color="blue darken-1" text @click="save">
                Save
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
        <v-dialog v-model="dialogDelete" max-width="500px">
          <v-card>
            <v-card-title class="headline"
              >Are you sure you want to delete this item?</v-card-title
            >
            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn color="blue darken-1" text @click="closeDelete"
                >Cancel</v-btn
              >
              <v-btn color="blue darken-1" text @click="deleteItem">OK</v-btn>
              <v-spacer></v-spacer>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </v-toolbar>
    </template>
    <template v-slot:item.name="{ item }">
      <v-btn @click="handleClick(item.id)"> {{item.name}}</v-btn>
    </template>
    <template v-slot:item.is_in_stock="{ item }">
      <v-chip :class="`${item.is_in_stock ? 'green' : 'red'} white--text`">
        <v-icon white icon>
          {{ item.is_in_stock ? "mdi-checkbox-marked-circle" : "mdi-cancel" }}
        </v-icon>
      </v-chip>
    </template>
    <template v-slot:item.actions="{ item }">
      <v-icon small class="mr-2" @click="editItem(item)">
        mdi-pencil
      </v-icon>
      <v-icon small @click="deleteItem(item)">
        mdi-delete
      </v-icon>
    </template>
    <template v-slot:no-data>
      <v-btn color="primary" @click="initialize">
        Reset
      </v-btn>
    </template>
  </v-data-table>
</template>

<script>
import axios from "axios";
import router from "../../router";

export default {
  data: function() {
    return {
      search: "",
      medicines: [],
      searchKey: "",
      dialog: false,
      dialogDelete: false,
      inputRules: [
        (value) => !!value || 'Required.',
        (v) => v.length >= 3 || "Minimum Length is 3 characters",
      ],
      numberRules: [
        (v) => Number.isInteger(parseInt(v)) || "Enter integer values",
        (v) => parseInt(v) > 0 || "Enter value greaater than 0",
      ],
      headers: [
        {
          text: "Name",
          align: "start",
          sortable: true,
          value: "name",
        },
        
        { text: "Bottle Code", value: "bottle_code" },
        { text: "Manufacturer", value: "manufacturer" },
        { text: "Is in Stock", value: "is_in_stock" },
        { text: "Stock size", value: "stock_size"},
        { text: "Potency", value: "potency" },
        { text: "Actions", value: "actions", sortable: false },
      ],
      editedIndex: -1,
      editedItem: {
        name: "",
        bottle_code: "",
        manufacturer: "",
        is_in_stock: false,
        stock_size: 0,
        potency: 0,
        id: 0,
      },
      defaultItem: {
        name: "",
        bottle_code: 0,
        manufacturer: "",
        is_in_stock: false,
        stock_size: 0, 
        potency: 0
      },
    };
  },
  computed: {
    filteredmedicines: function() {
      var self = this;
      //console.log();
      return self.medicines.filter(function(medicine) {
        return medicine.name.indexOf(self.searchKey) !== -1;
      });
    },
    formTitle() {
      return this.editedIndex === -1 ? "New Item" : "Edit Item";
    },
  },
  methods: {
    add: function() {
      router.push({ name: "md-add" });
    },

    handleClick: function(id) {
      router.push({ name: "md-view", params: { mid: id } });
    },
    initialize: function() {
      var self = this;
      axios
        .get("https://api.thewebappdev.com/medicines/list")
        .then(function(response) {
          // handle success
          //console.log(response);
          self.medicines = response.data;
        })
        .catch(function(error) {
          // handle error
          console.log(error);
        })
        .then(function() {
          // always executed
        });
    },
    toggle: function(id) {
      router.push({ name: "md-view", params: { mid: id } });
    },

    editItem(item) {
      this.editedIndex = this.medicines.indexOf(item);
      this.editedItem = Object.assign({}, item);
      this.dialog = true;
    },

    deleteItemConfirm() {
      this.desserts.splice(this.editedIndex, 1);
      this.closeDelete();
    },

    close() {
      this.dialog = false;
      this.$nextTick(() => {
        this.editedItem = Object.assign({}, this.defaultItem);
        this.editedIndex = -1;
      });
    },

    closeDelete() {
      this.dialogDelete = false;
      this.$nextTick(() => {
        this.editedItem = Object.assign({}, this.defaultItem);
        this.editedIndex = -1;
      });
    },

    save() {
      if (this.editedIndex > -1) {
        Object.assign(this.medicines[this.editedIndex], this.editedItem);
        this.UpdateMedicine();
      } else {
        //this.medicines.push(this.editedItem);
        this.AddMedicine();
      }
      //this.close();
    },

    UpdateMedicine: function() {
      var self = this;
      axios
        .post("https://api.thewebappdev.com/medicines/edit", self.editedItem, {
          headers: {
            Authorization: `Bearer ${window.localStorage.getItem("token")}`,
          },
        })
        .then(function(response) {
          // handle success
          //console.log(response);
          self.dialog = false;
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
        })
        .then(function() {
          // always executed
        });
    },
    AddMedicine: function() {
      if (this.$refs.form.validate()) {
        var self = this;
        axios
          .post("https://api.thewebappdev.com/medicines/add", self.editedItem, {
            headers: {
              Authorization: `Bearer ${window.localStorage.getItem("token")}`,
            },
          })
          .then(function(response) {
            // handle success
            //console.log(response);
            router.push({ name: "md-list" });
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
          })
          .then(function() {
            // always executed
          });
      }
    },
    deleteItem: function(id) {
      console.log(id);
      var self = this;
      if (confirm("Do you want to delete?")) {
        axios
          .get("https://api.thewebappdev.com/medicines/delete/" + id.id, {
            headers: {
              Authorization: `Bearer ${window.localStorage.getItem("token")}`,
            },
          })
          .then(function(response) {
            // handle success
            //console.log(response);
            self.initialize();
          })
          .catch(function(error) {
            // handle error
            console.log(error);
          })
          .then(function() {
            // always executed
          });
      }
    },
  },
  watch: {
    dialog(val) {
      val || this.close();
    },
    dialogDelete(val) {
      val || this.closeDelete();
    },
  },
  created() {
    this.initialize();
  },
};
</script>

<style>
.row-pointer>.v-data-table__wrapper>table>tbody>tr:hover {  
cursor: pointer;
}
</style>
