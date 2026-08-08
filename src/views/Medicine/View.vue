<template>
  <div class="page-shell">
    <router-link class="back-link" :to="{ path: '/member/medicines' }">
      <v-icon icon="mdi-arrow-left" size="small" />
      Back to medicines
    </router-link>

    <section class="surface-panel detail-panel">
      <header class="page-header mb-4">
        <p class="page-kicker">Medicine</p>
        <h1 class="page-title">{{ medicine.name || 'Medicine details' }}</h1>
      </header>

      <div class="meta-grid">
        <div class="meta-item">
          <span class="meta-label">Manufacturer</span>
          <span class="meta-value">{{ medicine.manufacturer || '—' }}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Potency</span>
          <span class="meta-value">{{ medicine.potency || '—' }}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Stock size</span>
          <span class="meta-value">{{ medicine.stock_size || '—' }}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">In stock</span>
          <span class="meta-value stock-status">
            <v-icon :color="medicine.is_in_stock ? 'success' : 'error'" size="small">
              {{ medicine.is_in_stock ? 'mdi-checkbox-marked-circle' : 'mdi-cancel' }}
            </v-icon>
            {{ medicine.is_in_stock ? 'Available in stock' : 'Out of stock' }}
          </span>
        </div>
      </div>
    </section>
  </div>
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

<style scoped>
.detail-panel {
  max-width: 44rem;
  padding: clamp(1.1rem, 2.5vw, 1.6rem);
}

.stock-status {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}
</style>
