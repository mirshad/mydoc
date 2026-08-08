<template>
  <div class="page-shell">
    <router-link class="back-link" :to="{ path: '/member/medicines' }">
      <v-icon icon="mdi-arrow-left" size="small" />
      Back to medicines
    </router-link>

    <header class="page-header">
      <p class="page-kicker">Inventory</p>
      <h1 class="page-title">Edit medicine</h1>
      <p class="page-subtitle">Update remedy details and stock status.</p>
    </header>

    <section class="surface-panel form-panel">
      <v-form class="form-stack">
        <v-text-field v-model="medicine.name" :rules="inputRules" label="Name" />
        <v-text-field v-model="medicine.bottle_code" label="Bottle code" />
        <v-text-field v-model="medicine.manufacturer" :rules="inputRules" label="Manufacturer" />
        <v-text-field v-model="medicine.potency" :rules="inputRules" label="Potency" />
        <v-text-field v-model="medicine.used_for" :rules="inputRules" label="Used for" />
        <v-switch v-model="medicine.is_in_stock" color="primary" inset label="In stock" />

        <div class="action-row">
          <v-btn color="primary" variant="flat" size="large" @click="updateMedicine">
            Update medicine
          </v-btn>
        </div>
      </v-form>
    </section>
  </div>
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

<style scoped>
.form-panel {
  max-width: 40rem;
  padding: clamp(1.1rem, 2.5vw, 1.6rem);
}
</style>
