<template>
  <v-container>
    <router-link :to="{ path: '/member/medicines' }">Back to medicine list</router-link>
    <v-card class="mt-4">
      <v-card-title>{{ medicine.name }}</v-card-title>
      <v-card-text>
        <strong>Manufacturer:</strong>
        {{ medicine.manufacturer }}
      </v-card-text>
      <v-card-text>
        <strong>Potency:</strong>
        {{ medicine.potency }}
      </v-card-text>
      <v-card-text>
        <strong>Stock size:</strong>
        {{ medicine.stock_size }}
      </v-card-text>
      <v-card-text>
        <strong>In Stock:</strong>
        <v-icon :color="medicine.is_in_stock ? 'green' : 'red'">
          {{ medicine.is_in_stock ? 'mdi-checkbox-marked-circle' : 'mdi-cancel' }}
        </v-icon>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import api from '@/services/api'

export default {
  name: 'MedicineView',
  data() {
    return {
      medicine: {},
    }
  },
  mounted() {
    this.loadMedicine(this.$route.params.mid)
  },
  methods: {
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
