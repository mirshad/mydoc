<template>
  <v-container>
    <router-link :to="{ path: '/member/patient' }">Back to Patients list</router-link>
    <v-card class="mt-4">
      <v-card-title>{{ patient.name }}</v-card-title>
      <v-card-text><strong>Address: </strong>{{ patient.address }}</v-card-text>
      <v-card-text><strong>Contact Number: </strong>{{ patient.contact_number }}</v-card-text>
      <v-card-text><strong>Age: </strong>{{ patient.age }}</v-card-text>
      <v-card-text><strong>Gender: </strong>{{ patient.gender }}</v-card-text>
      <v-card-text><strong>Details: </strong>{{ patient.details }}</v-card-text>
    </v-card>

    <v-card class="mt-4">
      <v-card-title>Patient History</v-card-title>
      <v-card-text>
        <v-dialog v-model="dialog" max-width="500px">
          <template #activator="{ props: activatorProps }">
            <v-btn color="primary" class="mb-2" v-bind="activatorProps" @click="addItem">
              Add Visit
            </v-btn>
          </template>
          <v-card>
            <v-card-title>
              <span class="text-h5">{{ editedIndex >= 0 ? 'Edit Visit' : 'Add Visit' }}</span>
            </v-card-title>

            <v-card-text>
              <v-form ref="form">
                <v-menu
                  v-model="menu"
                  :close-on-content-click="false"
                  transition="scale-transition"
                  min-width="290"
                >
                  <template #activator="{ props: menuProps }">
                    <v-text-field
                      :model-value="formatDate(newVisit.date_of_visit)"
                      label="Enter Visit Date"
                      readonly
                      v-bind="menuProps"
                    />
                  </template>
                  <v-date-picker
                    :model-value="formatDate(newVisit.date_of_visit)"
                    @update:model-value="onDateSelect"
                  >
                    <template #actions>
                      <v-btn variant="text" color="primary" @click="menu = false">Cancel</v-btn>
                      <v-btn variant="text" color="primary" @click="menu = false">OK</v-btn>
                    </template>
                  </v-date-picker>
                </v-menu>

                <v-textarea
                  v-model="newVisit.ailment_details"
                  variant="filled"
                  color="deep-purple"
                  :rules="textRules"
                  label="Notes from Today's Visit: "
                />
                <v-textarea
                  v-model="newVisit.patient_response"
                  variant="filled"
                  color="deep-purple"
                  label="Response: "
                />
              </v-form>
            </v-card-text>

            <v-card-actions>
              <v-spacer />
              <v-btn color="blue-darken-1" variant="text" @click="close">Cancel</v-btn>
              <v-btn
                v-if="editedIndex < 0"
                color="blue-darken-1"
                variant="text"
                @click.stop="save"
              >
                Save
              </v-btn>
              <v-btn v-else color="blue-darken-1" variant="text" @click.stop="update">
                Update
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>

        <v-data-table
          density="compact"
          :headers="headers"
          :items="patient.patientHistory || []"
          class="elevation-1"
        >
          <template #item.date_of_visit="{ item }">
            <span>{{ formatDate(item.date_of_visit) }}</span>
          </template>
          <template #item.actions="{ item }">
            <v-icon size="small" class="me-2" @click="editItem(item)">mdi-eye</v-icon>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import api from '@/services/api'

function toDateInputValue(value) {
  if (!value) return new Date().toISOString().substr(0, 10)
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.substr(0, 10)
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().substr(0, 10)
  }
  return date.toISOString().substr(0, 10)
}

export default {
  name: 'PatientView',
  data() {
    return {
      patient: {},
      menu: false,
      editedIndex: -1,
      headers: [
        { title: 'Date', align: 'start', sortable: false, key: 'date_of_visit' },
        { title: 'Ailment Details', key: 'ailment_details' },
        { title: 'Patient Response', key: 'patient_response' },
        { title: 'Actions', key: 'actions', sortable: false },
      ],
      dialog: false,
      newVisit: {
        patient_id: this.$route.params.pid,
        date_of_visit: new Date().toISOString().substr(0, 10),
        ailment_details: '',
        patient_response: '',
        medicines: [
          {
            med_id: 0,
            duration: 0,
            mode: '',
          },
        ],
        id: 0,
      },
      defaultItem: {
        patient_id: this.$route.params.pid,
        date_of_visit: new Date().toISOString().substr(0, 10),
        ailment_details: '',
        patient_response: '',
        id: 0,
      },
      textRules: [
        (v) => (v && String(v).length > 5) || 'Enter Ailment description (min 5 Characters)',
      ],
    }
  },
  mounted() {
    this.loadPatient(this.$route.params.pid)
  },
  methods: {
    formatDate(value) {
      return toDateInputValue(value)
    },
    onDateSelect(value) {
      this.newVisit.date_of_visit = toDateInputValue(value)
      this.menu = false
    },
    async loadPatient(patientId) {
      try {
        const response = await api.get(`/patient/view/${patientId}`)
        this.patient = response.data
      } catch (error) {
        console.error(error)
      }
    },
    close() {
      this.dialog = false
    },
    async save() {
      const { valid } = await this.$refs.form.validate()
      if (!valid) return

      try {
        await api.post('/patient/history/add', this.newVisit)
        await this.loadPatient(this.$route.params.pid)
        this.dialog = false
      } catch (error) {
        window.alert(error.response?.data || 'Unable to save visit.')
        console.error(error)
      }
    },
    async update() {
      const { valid } = await this.$refs.form.validate()
      if (!valid) return

      try {
        await api.post('/patient/history/edit', this.newVisit)
        await this.loadPatient(this.$route.params.pid)
        this.dialog = false
      } catch (error) {
        window.alert(error.response?.data || 'Unable to update visit.')
        console.error(error)
      }
    },
    editItem(item) {
      this.editedIndex = (this.patient.patientHistory || []).indexOf(item)
      this.newVisit = Object.assign({}, item)
      this.newVisit.id = item.ph_id
      this.newVisit.date_of_visit = toDateInputValue(item.date_of_visit)
      this.dialog = true
    },
    addItem() {
      this.editedIndex = -1
      this.newVisit = Object.assign({}, this.defaultItem)
      this.newVisit.date_of_visit = new Date().toISOString().substr(0, 10)
    },
  },
}
</script>
