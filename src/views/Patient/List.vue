<template>
  <div class="page-shell">
    <header class="page-header">
      <p class="page-kicker">Patients</p>
      <h1 class="page-title">Patient list</h1>
      <p class="page-subtitle">Search and open a patient record to review visits.</p>
    </header>

    <v-text-field
      v-model="searchKey"
      label="Search by patient name"
      prepend-inner-icon="mdi-magnify"
      variant="outlined"
      density="comfortable"
      class="search-field mb-4"
      hide-details
      clearable
    />

    <section v-if="filteredPatients.length" class="patient-list surface-panel">
      <article
        v-for="item in filteredPatients"
        :key="item.id"
        class="patient-row"
        role="button"
        tabindex="0"
        @click="toggle(item.id)"
        @keydown.enter.prevent="toggle(item.id)"
        @keydown.space.prevent="toggle(item.id)"
      >
        <div>
          <h2 class="patient-row__name">{{ item.name }}</h2>
          <div class="patient-row__meta">
            <span v-if="item.age != null">Age {{ item.age }}</span>
            <span v-if="item.gender">{{ item.gender }}</span>
            <span v-if="item.contact_number">{{ item.contact_number }}</span>
            <span v-if="item.address">{{ item.address }}</span>
          </div>
        </div>

        <div class="patient-row__actions" @click.stop>
          <v-btn
            icon="mdi-file-edit-outline"
            variant="text"
            color="primary"
            aria-label="Edit patient"
            :to="{ name: 'pt-edit', params: { pid: item.id } }"
          />
          <v-btn
            icon="mdi-delete-outline"
            variant="text"
            color="error"
            aria-label="Delete patient"
            @click="deleteItem(item.id)"
          />
        </div>
      </article>
    </section>

    <section v-else class="empty-state surface-panel">
      <p class="page-subtitle mb-0">No patients match your search.</p>
    </section>

    <v-btn
      color="primary"
      icon="mdi-plus"
      size="large"
      class="fab-add"
      aria-label="Add patient"
      @click="add"
    />
  </div>
</template>

<script>
import api from '@/services/api'

export default {
  name: 'PatientList',
  data() {
    return {
      patients: [],
      searchKey: '',
    }
  },
  computed: {
    filteredPatients() {
      const key = (this.searchKey || '').toLowerCase()
      if (!key) return this.patients
      return this.patients.filter((patient) =>
        String(patient.name || '')
          .toLowerCase()
          .includes(key)
      )
    },
  },
  created() {
    this.initialize()
  },
  methods: {
    add() {
      this.$router.push({ name: 'pt-add' })
    },
    async initialize() {
      try {
        const response = await api.get('/patient/list')
        this.patients = response.data
      } catch (error) {
        console.error(error)
      }
    },
    toggle(id) {
      this.$router.push({ name: 'pt-view', params: { pid: id } })
    },
    async deleteItem(id) {
      if (!window.confirm('Do you want to delete?')) return

      try {
        await api.get(`/patient/delete/${id}`)
        await this.initialize()
      } catch (error) {
        console.error(error)
      }
    },
  },
}
</script>

<style scoped>
.search-field {
  max-width: 28rem;
}

.patient-list {
  display: grid;
  gap: 0.55rem;
  padding: 0.55rem;
}

.empty-state {
  padding: 1.25rem 1.35rem;
}
</style>
