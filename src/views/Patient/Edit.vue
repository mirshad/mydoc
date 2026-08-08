<template>
  <v-container>
    <router-link :to="{ path: '/member/patient' }">Back to Patients list</router-link>

    <h2>Edit</h2>
    <v-form>
      <v-text-field
        v-model="patient.name"
        variant="filled"
        :rules="required"
        color="deep-purple"
        label="Name: "
      />
      <v-text-field
        v-model="patient.address"
        variant="filled"
        color="deep-purple"
        label="Address: "
      />
      <v-text-field
        v-model="patient.age"
        variant="filled"
        :rules="inputRules"
        color="deep-purple"
        label="Age: "
      />
      <v-text-field
        v-model="patient.gender"
        variant="filled"
        color="deep-purple"
        label="Gender: "
      />
      <v-text-field
        v-model="patient.contact_number"
        variant="filled"
        :rules="phoneRules"
        color="deep-purple"
        label="Contact Number: "
      />
      <v-textarea
        v-model="patient.details"
        variant="filled"
        color="deep-purple"
        label="Details: "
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

      <div v-if="patient.prescribed_medicines.length" class="selected-medicines mt-2 mb-4">
        <v-chip
          v-for="medicine in patient.prescribed_medicines"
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
      <div v-else class="text-medium-emphasis text-body-2 mb-4 mt-1">
        No medicines prescribed yet. Select from the dropdown above.
      </div>

      <v-btn color="success" variant="flat" class="mr-4" @click="updatePatient">Update</v-btn>
    </v-form>
  </v-container>
</template>

<script>
import api from '@/services/api'

export default {
  name: 'PatientEdit',
  data() {
    return {
      required: [(v) => (v && String(v).length > 0) || 'Value is required'],
      inputRules: [
        (v) =>
          (parseInt(v, 10) >= 0 && parseInt(v, 10) < 100) ||
          'Age should be less than 100 and greater than 0',
      ],
      phoneRules: [(v) => String(v || '').length === 10 || 'Enter valid 10 digit phone number'],
      medicineToAdd: null,
      medicines: [],
      loadingMedicines: false,
      patient: {
        name: '',
        address: '',
        age: '',
        is_first_visit: 'Y',
        gender: null,
        contact_number: null,
        details: '',
        prescribed_medicines: [],
      },
    }
  },
  computed: {
    selectedMedicineIds() {
      return new Set((this.patient.prescribed_medicines || []).map((medicine) => medicine.id))
    },
    availableMedicines() {
      return (this.medicines || [])
        .filter((medicine) => !this.selectedMedicineIds.has(medicine.id))
        .map((medicine) => ({
          id: medicine.id,
          label: this.medicineLabel(medicine),
        }))
    },
  },
  mounted() {
    this.loadMedicines()
    this.loadPatient(this.$route.params.pid)
  },
  methods: {
    medicineLabel(medicine) {
      const parts = [medicine.name]
      if (medicine.potency) parts.push(String(medicine.potency))
      if (medicine.bottle_code) parts.push(`(${medicine.bottle_code})`)
      return parts.join(' ')
    },
    onMedicineSelected(medicineId) {
      if (!medicineId) return

      const medicine = this.medicines.find((item) => item.id === medicineId)
      if (!medicine) {
        this.medicineToAdd = null
        return
      }

      if (!this.selectedMedicineIds.has(medicine.id)) {
        this.patient.prescribed_medicines.push({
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
      this.patient.prescribed_medicines = this.patient.prescribed_medicines.filter(
        (medicine) => medicine.id !== medicineId
      )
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
    async updatePatient() {
      try {
        await api.post('/patient/edit', this.patient)
        this.$router.push({ name: 'pt-list' })
      } catch (error) {
        console.error(error)
      }
    },
    async loadPatient(patientId) {
      try {
        const response = await api.get(`/patient/edit/${patientId}`)
        this.patient = {
          ...response.data,
          prescribed_medicines: response.data.prescribed_medicines || [],
        }
      } catch (error) {
        console.error(error)
      }
    },
  },
}
</script>
