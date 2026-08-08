<template>
  <v-container>
    <router-link :to="{ path: '/member/medicines' }">Back to Medicines list</router-link>

    <h2>Edit</h2>
    <v-form>
      <v-text-field
        v-model="medicine.name"
        variant="filled"
        :rules="inputRules"
        color="deep-purple"
        label="Name: "
      />
      <v-text-field
        v-model="medicine.bottle_code"
        variant="filled"
        color="deep-purple"
        label="Bottle Code: "
      />
      <v-text-field
        v-model="medicine.manufacturer"
        variant="filled"
        :rules="inputRules"
        color="deep-purple"
        label="Manufacturer: "
      />
      <v-text-field
        v-model="medicine.potency"
        variant="filled"
        :rules="inputRules"
        color="deep-purple"
        label="Potency: "
      />
      <v-text-field
        v-model="medicine.used_for"
        variant="filled"
        :rules="inputRules"
        color="deep-purple"
        label="Used For: "
      />
      <v-switch v-model="medicine.is_in_stock" inset label="In Stock" />

      <v-btn color="success" variant="flat" class="mr-4" @click="updateMedicine">Update</v-btn>
    </v-form>
  </v-container>
</template>

<script>
import api from '@/services/api'

export default {
  name: 'MedicineEdit',
  data() {
    return {
      inputRules: [(v) => !v || v.length >= 3 || 'Minimum Length is 3 characters'],
      medicine: {
        name: '',
        bottle_code: '',
        manufacturer: '',
        is_available: '',
        is_in_stock: true,
        used_for: null,
        otherInfo: null,
        potency: 30,
      },
    }
  },
  mounted() {
    this.loadMedicine(this.$route.params.mid)
  },
  methods: {
    async updateMedicine() {
      try {
        await api.post('/medicines/edit', this.medicine)
        this.$router.push({ name: 'md-list' })
      } catch (error) {
        console.error(error)
      }
    },
    async loadMedicine(medId) {
      try {
        const response = await api.get(`/medicines/view/${medId}`)
        this.medicine = response.data
      } catch (error) {
        console.error(error)
      }
    },
  },
}
</script>
