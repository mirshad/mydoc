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
        <v-dialog v-model="dialog" max-width="600px">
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

                <v-select
                  v-model="medicineToAdd"
                  :items="availableMedicines"
                  item-title="label"
                  item-value="id"
                  label="Medicine Prescribed"
                  variant="filled"
                  color="deep-purple"
                  :loading="loadingMedicines"
                  :disabled="loadingMedicines"
                  clearable
                  hide-details="auto"
                  no-data-text="No more medicines to select"
                  @update:model-value="onMedicineSelected"
                />

                <div
                  v-if="editedIndex < 0 && previousVisitMedicines.length"
                  class="d-flex align-center flex-wrap ga-2 mt-2 mb-1"
                >
                  <v-btn
                    size="small"
                    variant="tonal"
                    color="deep-purple"
                    prepend-icon="mdi-content-copy"
                    @click="continuePreviousMedicines"
                  >
                    Continue previous visit medicines
                  </v-btn>
                  <span class="text-caption text-medium-emphasis">
                    {{ previousVisitMedicines.length }} medicine(s) from last visit
                  </span>
                </div>

                <div
                  v-if="newVisit.prescribed_medicines.length"
                  class="selected-medicines mt-2 mb-2"
                >
                  <v-chip
                    v-for="medicine in newVisit.prescribed_medicines"
                    :key="medicine.id"
                    class="ma-1"
                    color="deep-purple"
                    variant="tonal"
                    closable
                    @click:close="removeMedicine(medicine.id)"
                  >
                    {{ medicineLabel(medicine) }}
                  </v-chip>
                </div>
                <div v-else class="text-medium-emphasis text-body-2 mt-2 mb-2">
                  No medicines prescribed for this visit yet.
                </div>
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
          <template #item.prescribed_medicines="{ item }">
            <span v-if="!(item.prescribed_medicines || []).length" class="text-medium-emphasis">
              —
            </span>
            <div v-else class="d-flex flex-wrap">
              <v-chip
                v-for="medicine in item.prescribed_medicines"
                :key="medicine.id"
                class="ma-1"
                size="small"
                color="deep-purple"
                variant="tonal"
              >
                {{ medicine.name }}
              </v-chip>
            </div>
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

function emptyVisit(patientId) {
  return {
    patient_id: patientId,
    date_of_visit: new Date().toISOString().substr(0, 10),
    ailment_details: '',
    patient_response: '',
    prescribed_medicines: [],
    id: 0,
  }
}

export default {
  name: 'PatientView',
  data() {
    return {
      patient: {},
      menu: false,
      editedIndex: -1,
      medicineToAdd: null,
      medicines: [],
      loadingMedicines: false,
      headers: [
        { title: 'Date', align: 'start', sortable: false, key: 'date_of_visit' },
        { title: 'Ailment Details', key: 'ailment_details' },
        { title: 'Patient Response', key: 'patient_response' },
        { title: 'Medicines', key: 'prescribed_medicines', sortable: false },
        { title: 'Actions', key: 'actions', sortable: false },
      ],
      dialog: false,
      newVisit: emptyVisit(this.$route.params.pid),
      textRules: [
        (v) => (v && String(v).length > 5) || 'Enter Ailment description (min 5 Characters)',
      ],
    }
  },
  computed: {
    selectedMedicineIds() {
      return new Set((this.newVisit.prescribed_medicines || []).map((medicine) => medicine.id))
    },
    availableMedicines() {
      return (this.medicines || [])
        .filter((medicine) => !this.selectedMedicineIds.has(medicine.id))
        .map((medicine) => ({
          id: medicine.id,
          label: this.medicineLabel(medicine),
        }))
    },
    previousVisitMedicines() {
      const history = this.patient.patientHistory || []
      if (!history.length) return []
      return [...(history[0].prescribed_medicines || [])]
    },
  },
  mounted() {
    this.loadMedicines()
    this.loadPatient(this.$route.params.pid)
  },
  methods: {
    formatDate(value) {
      return toDateInputValue(value)
    },
    medicineLabel(medicine) {
      const parts = [medicine.name]
      if (medicine.potency) parts.push(String(medicine.potency))
      if (medicine.bottle_code) parts.push(`(${medicine.bottle_code})`)
      return parts.join(' ')
    },
    onDateSelect(value) {
      this.newVisit.date_of_visit = toDateInputValue(value)
      this.menu = false
    },
    onMedicineSelected(medicineId) {
      if (!medicineId) return

      const medicine = this.medicines.find((item) => item.id === medicineId)
      if (!medicine) {
        this.medicineToAdd = null
        return
      }

      if (!this.selectedMedicineIds.has(medicine.id)) {
        this.newVisit.prescribed_medicines.push({
          id: medicine.id,
          name: medicine.name,
          bottle_code: medicine.bottle_code,
          manufacturer: medicine.manufacturer,
          potency: medicine.potency,
        })
      }

      this.$nextTick(() => {
        this.medicineToAdd = null
      })
    },
    removeMedicine(medicineId) {
      this.newVisit.prescribed_medicines = this.newVisit.prescribed_medicines.filter(
        (medicine) => medicine.id !== medicineId
      )
    },
    continuePreviousMedicines() {
      const currentIds = this.selectedMedicineIds
      for (const medicine of this.previousVisitMedicines) {
        if (!currentIds.has(medicine.id)) {
          this.newVisit.prescribed_medicines.push({ ...medicine })
        }
      }
    },
    async loadMedicines() {
      this.loadingMedicines = true
      try {
        const response = await api.get('/medicines/list')
        this.medicines = response.data || []
      } catch (error) {
        console.error(error)
      } finally {
        this.loadingMedicines = false
      }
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
      this.medicineToAdd = null
      this.newVisit = {
        ...item,
        id: item.ph_id,
        date_of_visit: toDateInputValue(item.date_of_visit),
        prescribed_medicines: [...(item.prescribed_medicines || [])],
      }
      this.dialog = true
    },
    addItem() {
      this.editedIndex = -1
      this.medicineToAdd = null
      this.newVisit = emptyVisit(this.$route.params.pid)
    },
  },
}
</script>
