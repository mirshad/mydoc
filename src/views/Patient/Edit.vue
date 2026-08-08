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
