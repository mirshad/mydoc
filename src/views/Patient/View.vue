<template>
  <v-container>
    <router-link :to="{ path: '/member/patient' }"
      >Back to Patients list</router-link
    >
    <v-card>
      <v-card-title>{{ patient.name }}</v-card-title>
      <v-card-text
        ><strong> Address: </strong>{{ patient.address }}</v-card-text
      >
      <v-card-text
        ><strong>Contact Number: </strong
        >{{ patient.contact_number }}</v-card-text
      >
      <v-card-text><strong>Age: </strong>{{ patient.age }}</v-card-text>
      <v-card-text><strong>Gender: </strong>{{ patient.gender }}</v-card-text>
      <v-card-text><strong>Details: </strong>{{ patient.details }}</v-card-text>
    </v-card>
    <v-card>
      <v-card-title>Patient History</v-card-title>
      <v-dialog v-model="dialog" max-width="500px">
        <template v-slot:activator="{ on, attrs }">
          <v-btn color="primary" dark class="mb-2" v-bind="attrs" v-on="on" @click="addItem">
            Add Visit
          </v-btn>
        </template>
        <v-card>
          <v-card-title>
            <span class="headline">{{editedIndex >=0 ? "" : "Add Visit"}}</span>
          </v-card-title>

          <v-card-text>
            <v-container>
              <v-row>
                <v-form ref="form" max-width="500px">
                  <v-container>
                    <v-row>
                      <v-col cols="12" md="12">
                        <v-menu
                          ref="menu"
                          v-model="menu"
                          :close-on-content-click="false"
                          :nudge-right="40"
                          :return-value.sync="date"
                          lazy
                          transition="scale-transition"
                          offset-y
                          full-width
                          min-width="290px"
                        >
                          <template v-slot:activator="{ on }">
                            <v-text-field
                              v-model="newVisit.date_of_visit"
                              label="Enter Visit Date"
                              readonly
                              v-on="on"
                            ></v-text-field>
                          </template>
                          <v-date-picker
                            v-model="newVisit.date_of_visit"
                            no-title
                            scrollable
                          >
                            <v-spacer></v-spacer>
                            <v-btn flat color="primary" @click="menu = false"
                              >Cancel</v-btn
                            >
                            <v-btn
                              flat
                              color="primary"
                              @click="$refs.menu.save(date)"
                              >OK</v-btn
                            >
                          </v-date-picker>
                        </v-menu>
                      </v-col>
                      <v-col cols="12" md="12">
                        <v-textarea
                          v-model="newVisit.ailment_details"
                          filled
                          color="deep-purple"
                          :rules="textRules"
                          label="Notes from Today's Visit: "
                        ></v-textarea>
                      </v-col>
                      <v-col cols="12" md="12">
                        <v-textarea
                          v-model="newVisit.patient_response"
                          filled
                          color="deep-purple"
                          label="Response: "
                        ></v-textarea>
                      </v-col>
                    </v-row>
                  </v-container>
                </v-form>
              </v-row>
            </v-container>
          </v-card-text>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn color="blue darken-1" text @click="close">
              Cancel
            </v-btn>
            <v-btn v-if="editedIndex < 0" color="blue darken-1" text @click.stop="save">
              Save
            </v-btn>
            <v-btn v-else color="blue darken-1" text @click.stop="update">
              Update
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
      <v-data-table
        dense
        :headers="headers"
        :items="patient.patientHistory"
        item-key="name"
        class="elevation-1"
      >
        <template v-slot:item.date_of_visit="{ item }">
          <span>{{ item ? item.date_of_visit : "" }}</span>
        </template>
        <template v-slot:item.actions="{ item }">
          <v-icon small class="mr-2" @click="editItem(item)">
            mdi-eye
          </v-icon>
        </template>
      </v-data-table>
    </v-card>
  </v-container>
</template>

<script>
import axios from "axios";
import router from "../../router";
export default {
  data: function() {
    return {
      patient: [],
      menu: false,
      editedIndex: -1,
      headers: [
        {
          text: "Date",
          align: "start",
          sortable: false,
          value: "date_of_visit",
        },
        { text: "Ailment Details", value: "ailment_details" },
        { text: "Patient Response", value: "patient_response" },
        { text: "Actions", value: "actions", sortable: false },
      ],
      date: '',
      dialog: false,
      newVisit: {
        patient_id: this.$route.params.pid,
        date_of_visit: '',
        ailment_details: "",
        patient_response: "",
        medicines: [
          {
            med_id: 0,
            duration: 0,
            mode: "",
          },
        ],
        id: 0
      },
      defaultItem: {
        patient_id: this.$route.params.pid,
        date_of_visit: new Date().toISOString().substr(0, 10),
        ailment_details: "",
        patient_response: "",        
        id: 0
      },

      inputRules: [
        (v) =>
          (parseInt(v) >= 0 && parseInt(v) < 100) ||
          "Age should be less than 100 and greater than 0",
      ],
      numberRules: [
        (v) => Number.isInteger(parseInt(v)) || "Enter integer values",
        (v) => parseInt(v) > 0 || "Enter value greaater than 0",
      ],
      textRules: [
        (v) => v.length > 5 || "Enter Ailment description (min 5 Characters)",
      ],
      phoneRules: [
        (v) => v.length == 10 || "Enter valid 10 digit phone number",
      ],
    };
  },
  methods: {
    findinvoice: function(med_id) {
      var self = this;
      axios
        .get("/patient/view/" + med_id, {
          headers: {
            Authorization: `Bearer ${window.localStorage.getItem("token")}`,
          },
      })
        .then(function(response) {
          // handle success
          //console.log(response);
          self.patient = response.data;
        })
        .catch(function(error) {
          // handle error
          if (error.response && error.response.status === 401) {
            router.push({ name: "login" });
          }
          console.log(error);
          return null;
        })
        .then(function() {
          // always executed
        });
    },
    close: function() {
      this.dialog = false;
    },
    save: function() {
      if (this.$refs.form.validate()) {
        var self = this;
        axios
          .post(
            "/patient/history/add",
            self.newVisit,
            {
              headers: {
                Authorization: `Bearer ${window.localStorage.getItem("token")}`,
              },
            }
          )
          .then(function(response) {
            // handle success
            //console.log(response);
            self.findinvoice(self.$route.params.pid);
            self.dialog = false;
          })
          .catch(function(error) {
            // handle error
            if (error.response && error.response.status === 401) {
              router.push({ name: "login" });
            }
            alert(error.response.data);
            console.log(error);
          })
          .then(function() {
            // always executed
          });
      }
    },
    update: function() {
      if (this.$refs.form.validate()) {
        var self = this;
        axios
          .post(
            "/patient/history/edit",
            self.newVisit,
            {
              headers: {
                Authorization: `Bearer ${window.localStorage.getItem("token")}`,
              },
            }
          )
          .then(function(response) {
            // handle success
            //console.log(response);
            self.findinvoice(self.$route.params.pid);
            self.dialog = false;
          })
          .catch(function(error) {
            // handle error
            if (error.response && error.response.status === 401) {
              router.push({ name: "login" });
            }
            alert(error.response.data);
            console.log(error);
          })
          .then(function() {
            // always executed
          });
      }
    },
    editItem(item) {
      this.editedIndex = this.patient.patientHistory.indexOf(item);
      this.newVisit = Object.assign({}, item);
      this.newVisit.id = item.ph_id;
      console.log(this.newVisit);
      this.dialog = true;
    },
    addItem() {
      this.editedIndex = -1;
      this.newVisit =   Object.assign({}, this.defaultItem);
    }
  },
  mounted() {
    this.findinvoice(this.$route.params.pid);
  },
};
</script>

<style></style>
