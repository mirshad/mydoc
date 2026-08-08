<template>
  <v-container>
    <h2>Patient List</h2>
    <v-text-field
      v-model="searchKey"
      label="Search by Patient Name"
      prepend-inner-icon="mdi-magnify"
      variant="outlined"
      density="compact"
      class="mb-4"
      hide-details
      clearable
    />

    <v-list lines="three">
      <template v-for="(item, index) in filteredPatients" :key="item.id">
        <v-list-item @click="toggle(item.id)">
          <v-list-item-title>{{ item.name }}</v-list-item-title>
          <v-list-item-subtitle>Address: {{ item.address }}</v-list-item-subtitle>
          <v-list-item-subtitle>Gender: {{ item.gender }}</v-list-item-subtitle>
          <v-list-item-subtitle>Age: {{ item.age }}</v-list-item-subtitle>
          <v-list-item-subtitle>Contact Number: {{ item.contact_number }}</v-list-item-subtitle>

          <template #append>
            <v-btn
              icon="mdi-file-edit-outline"
              variant="text"
              :to="{ name: 'pt-edit', params: { pid: item.id } }"
              @click.stop
            />
            <v-btn
              icon="mdi-delete"
              color="red"
              variant="text"
              @click.stop="deleteItem(item.id)"
            />
          </template>
        </v-list-item>
        <v-divider v-if="index < filteredPatients.length - 1" />
      </template>
    </v-list>

    <v-btn
      color="red"
      icon="mdi-plus"
      size="large"
      class="fab-add"
      elevation="2"
      @click="add"
    />
  </v-container>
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
.fab-add {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 5;
}
</style>
