<template>
  <div class="page-shell">
    <router-link class="back-link" :to="{ path: '/member/patient' }">
      <v-icon icon="mdi-arrow-left" size="small" />
      Back to patients
    </router-link>

    <header class="page-header">
      <p class="page-kicker">Patients</p>
      <h1 class="page-title">Edit patient</h1>
      <p class="page-subtitle">Update contact details and clinical notes.</p>
    </header>

    <section class="surface-panel form-panel">
      <v-form class="form-stack">
        <v-text-field v-model="patient.name" :rules="required" label="Name" />
        <v-text-field v-model="patient.address" label="Address" />
        <v-text-field v-model="patient.age" :rules="inputRules" label="Age" />
        <v-text-field v-model="patient.gender" label="Gender" />
        <v-text-field
          v-model="patient.contact_number"
          :rules="phoneRules"
          label="Contact number"
        />
        <v-textarea v-model="patient.details" label="Details" auto-grow />

        <div class="action-row">
          <v-btn color="primary" variant="flat" size="large" @click="updatePatient">
            Update patient
          </v-btn>
        </div>
      </v-form>
    </section>
  </div>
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
      patient: {
        name: '',
        address: '',
        age: '',
        is_first_visit: 'Y',
        gender: null,
        contact_number: null,
        details: '',
      },
    }
  },
  mounted() {
    this.loadPatient(this.$route.params.pid)
  },
  methods: {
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
        this.patient = response.data
      } catch (error) {
        console.error(error)
      }
    },
  },
}
</script>

<style scoped>
.form-panel {
  max-width: 40rem;
  padding: clamp(1.1rem, 2.5vw, 1.6rem);
}
</style>
