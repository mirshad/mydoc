<template>
  <div class="page-shell">
    <router-link class="back-link" :to="{ path: '/member/medicines' }">
      <v-icon icon="mdi-arrow-left" size="small" />
      Back to medicines
    </router-link>

    <header class="page-header">
      <p class="page-kicker">Inventory</p>
      <h1 class="page-title">Add medicine</h1>
      <p class="page-subtitle">Add a new remedy to the clinic inventory.</p>
    </header>

    <section class="surface-panel form-panel">
      <v-form ref="form" class="form-stack">
        <v-text-field v-model="medicine.name" :rules="inputRules" label="Name" />
        <v-text-field v-model="medicine.bottle_code" :rules="numberRules" label="Bottle code" />
        <v-text-field v-model="medicine.manufacturer" :rules="inputRules" label="Manufacturer" />
        <v-text-field v-model="medicine.potency" label="Potency" />
        <v-text-field v-model="medicine.used_for" label="Used for" />
        <v-switch v-model="medicine.is_in_stock" color="primary" inset label="In stock" />

        <div class="action-row">
          <v-btn color="primary" variant="flat" size="large" @click="addMedicine">
            Add medicine
          </v-btn>
        </div>
      </v-form>
    </section>
  </div>
</template>

<script>
import api from '@/services/api'

export default {
  name: 'MedicineAdd',
  data() {
    return {
      inputRules: [(v) => (v && v.length >= 3) || 'Minimum Length is 3 characters'],
      numberRules: [
        (v) => Number.isInteger(parseInt(v, 10)) || 'Enter integer values',
        (v) => parseInt(v, 10) > 0 || 'Enter value greater than 0',
      ],
      medicine: {
        name: '',
        bottle_code: '',
        manufacturer: '',
        is_available: true,
        is_in_stock: true,
        used_for: null,
        otherInfo: null,
        potency: 0,
      },
    }
  },
  methods: {
    async addMedicine() {
      const { valid } = await this.$refs.form.validate()
      if (!valid) return

      try {
        await api.post('/medicines/add', this.medicine)
        this.$router.push({ name: 'md-list' })
      } catch (error) {
        window.alert(error.response?.data || 'Unable to add medicine.')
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
