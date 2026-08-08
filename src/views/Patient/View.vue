<template>
  <div class="page-shell">
    <router-link class="back-link" :to="{ path: '/member/patient' }">
      <v-icon icon="mdi-arrow-left" size="small" />
      Back to patients
    </router-link>

    <section class="surface-panel patient-summary mb-5">
      <header class="page-header mb-4">
        <p class="page-kicker">Patient record</p>
        <h1 class="page-title">{{ patient.name || 'Patient' }}</h1>
      </header>

      <div class="meta-grid">
        <div class="meta-item">
          <span class="meta-label">Address</span>
          <span class="meta-value">{{ patient.address || '—' }}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Contact</span>
          <span class="meta-value">{{ patient.contact_number || '—' }}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Age</span>
          <span class="meta-value">{{ patient.age ?? '—' }}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Gender</span>
          <span class="meta-value">{{ patient.gender || '—' }}</span>
        </div>
      </div>

      <div v-if="patient.details" class="details-block">
        <span class="meta-label">Details</span>
        <p class="details-text">{{ patient.details }}</p>
      </div>
    </section>

    <section class="surface-panel history-panel">
      <div class="history-header">
        <div>
          <p class="page-kicker">Care timeline</p>
          <h2 class="section-title">Patient history</h2>
        </div>

        <v-dialog v-model="dialog" max-width="640px">
          <template #activator="{ props: activatorProps }">
            <v-btn
              color="primary"
              variant="flat"
              prepend-icon="mdi-plus"
              v-bind="activatorProps"
              @click="addItem"
            >
              Add visit
            </v-btn>
          </template>

          <v-card class="visit-dialog">
            <v-card-title class="dialog-title">
              {{ editedIndex >= 0 ? 'Edit visit' : 'Add visit' }}
            </v-card-title>

            <v-card-text>
              <v-form ref="form" class="form-stack">
                <v-menu
                  v-model="menu"
                  :close-on-content-click="false"
                  transition="scale-transition"
                  min-width="290"
                >
                  <template #activator="{ props: menuProps }">
                    <v-text-field
                      :model-value="formatDate(newVisit.date_of_visit)"
                      label="Visit date"
                      readonly
                      prepend-inner-icon="mdi-calendar"
                      v-bind="menuProps"
                    />
                  </template>
                  <v-date-picker
                    :model-value="formatDate(newVisit.date_of_visit)"
                    @update:model-value="onDateSelect"
                  >
                    <template #actions>
                      <v-btn variant="text" color="primary" @click="menu = false">Cancel</v-btn>
                      <v-btn variant="text" color="primary" @click="menu = false">OK</v-btn>
                    </template>
                  </v-date-picker>
                </v-menu>

                <v-textarea
                  v-model="newVisit.ailment_details"
                  :rules="textRules"
                  label="Notes from today's visit"
                  rows="3"
                  auto-grow
                />
                <v-textarea
                  v-model="newVisit.patient_response"
                  label="Response"
                  rows="2"
                  auto-grow
                />

                <v-select
                  v-model="medicineToAdd"
                  :items="availableMedicines"
                  item-title="label"
                  item-value="id"
                  label="Medicine prescribed"
                  :loading="loadingMedicines"
                  :disabled="loadingMedicines"
                  clearable
                  hide-details="auto"
                  prepend-inner-icon="mdi-pill"
                  no-data-text="No more medicines to select"
                  @update:model-value="onMedicineSelected"
                />

                <div
                  v-if="editedIndex < 0 && previousVisitMedicines.length"
                  class="continue-row"
                >
                  <v-btn
                    size="small"
                    variant="tonal"
                    color="primary"
                    prepend-icon="mdi-content-copy"
                    @click="continuePreviousMedicines"
                  >
                    Continue previous visit medicines
                  </v-btn>
                  <span class="hint-text">
                    {{ previousVisitMedicines.length }} medicine(s) from last visit
                  </span>
                </div>

                <div
                  v-if="newVisit.prescribed_medicines.length"
                  class="selected-medicines"
                >
                  <v-chip
                    v-for="medicine in newVisit.prescribed_medicines"
                    :key="medicine.id"
                    class="ma-1"
                    color="primary"
                    variant="tonal"
                    closable
                    @click:close="removeMedicine(medicine.id)"
                  >
                    {{ medicineLabel(medicine) }}
                  </v-chip>
                </div>
                <p v-else class="hint-text">No medicines prescribed for this visit yet.</p>
              </v-form>
            </v-card-text>

            <v-card-actions class="dialog-actions">
              <v-spacer />
              <v-btn variant="text" @click="close">Cancel</v-btn>
              <v-btn
                v-if="editedIndex < 0"
                color="primary"
                variant="flat"
                @click.stop="save"
              >
                Save
              </v-btn>
              <v-btn v-else color="primary" variant="flat" @click.stop="update">
                Update
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </div>

      <v-data-table
        density="comfortable"
        :headers="headers"
        :items="patient.patientHistory || []"
        class="history-table"
      >
        <template #item.date_of_visit="{ item }">
          <span class="date-cell">{{ formatDate(item.date_of_visit) }}</span>
        </template>
        <template #item.prescribed_medicines="{ item }">
          <span v-if="!(item.prescribed_medicines || []).length" class="hint-text">—</span>
          <div v-else class="d-flex flex-wrap">
            <v-chip
              v-for="medicine in item.prescribed_medicines"
              :key="medicine.id"
              class="ma-1"
              size="small"
              color="primary"
              variant="tonal"
            >
              {{ medicine.name }}
            </v-chip>
          </div>
        </template>
        <template #item.actions="{ item }">
          <v-btn
            icon="mdi-pencil-outline"
            size="small"
            variant="text"
            color="primary"
            aria-label="Edit visit"
            @click="editItem(item)"
          />
        </template>
      </v-data-table>
    </section>
  </div>
</template>

<script>
import api from '@/services/api'

function toDateInputValue(value) {
  if (!value) return new Date().toISOString().substr(0, 10)
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.substr(0, 10)
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().substr(0, 10)
  }
  return date.toISOString().substr(0, 10)
}

function emptyVisit(patientId) {
  return {
    patient_id: patientId,
    date_of_visit: new Date().toISOString().substr(0, 10),
    ailment_details: '',
    patient_response: '',
    prescribed_medicines: [],
    id: 0,
  }
}

export default {
  name: 'PatientView',
  data() {
    return {
      patient: {},
      menu: false,
      editedIndex: -1,
      medicineToAdd: null,
      medicines: [],
      loadingMedicines: false,
      headers: [
        { title: 'Date', align: 'start', sortable: false, key: 'date_of_visit' },
        { title: 'Ailment details', key: 'ailment_details' },
        { title: 'Patient response', key: 'patient_response' },
        { title: 'Medicines', key: 'prescribed_medicines', sortable: false },
        { title: 'Actions', key: 'actions', sortable: false },
      ],
      dialog: false,
      newVisit: emptyVisit(this.$route.params.pid),
      textRules: [
        (v) => (v && String(v).length > 5) || 'Enter ailment description (min 5 characters)',
      ],
    }
  },
  computed: {
    selectedMedicineIds() {
      return new Set((this.newVisit.prescribed_medicines || []).map((medicine) => medicine.id))
    },
    availableMedicines() {
      return (this.medicines || [])
        .filter((medicine) => !this.selectedMedicineIds.has(medicine.id))
        .map((medicine) => ({
          id: medicine.id,
          label: this.medicineLabel(medicine),
        }))
    },
    previousVisitMedicines() {
      const history = this.patient.patientHistory || []
      if (!history.length) return []
      return [...(history[0].prescribed_medicines || [])]
    },
  },
  mounted() {
    this.loadMedicines()
    this.loadPatient(this.$route.params.pid)
  },
  methods: {
    formatDate(value) {
      return toDateInputValue(value)
    },
    medicineLabel(medicine) {
      const parts = [medicine.name]
      if (medicine.potency) parts.push(String(medicine.potency))
      if (medicine.bottle_code) parts.push(`(${medicine.bottle_code})`)
      return parts.join(' ')
    },
    onDateSelect(value) {
      this.newVisit.date_of_visit = toDateInputValue(value)
      this.menu = false
    },
    onMedicineSelected(medicineId) {
      if (!medicineId) return

      const medicine = this.medicines.find((item) => item.id === medicineId)
      if (!medicine) {
        this.medicineToAdd = null
        return
      }

      if (!this.selectedMedicineIds.has(medicine.id)) {
        this.newVisit.prescribed_medicines.push({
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
      this.newVisit.prescribed_medicines = this.newVisit.prescribed_medicines.filter(
        (medicine) => medicine.id !== medicineId
      )
    },
    continuePreviousMedicines() {
      const currentIds = this.selectedMedicineIds
      for (const medicine of this.previousVisitMedicines) {
        if (!currentIds.has(medicine.id)) {
          this.newVisit.prescribed_medicines.push({ ...medicine })
        }
      }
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
    async loadPatient(patientId) {
      try {
        const response = await api.get(`/patient/view/${patientId}`)
        this.patient = response.data
      } catch (error) {
        console.error(error)
      }
    },
    close() {
      this.dialog = false
    },
    async save() {
      const { valid } = await this.$refs.form.validate()
      if (!valid) return

      try {
        await api.post('/patient/history/add', this.newVisit)
        await this.loadPatient(this.$route.params.pid)
        this.dialog = false
      } catch (error) {
        window.alert(error.response?.data || 'Unable to save visit.')
        console.error(error)
      }
    },
    async update() {
      const { valid } = await this.$refs.form.validate()
      if (!valid) return

      try {
        await api.post('/patient/history/edit', this.newVisit)
        await this.loadPatient(this.$route.params.pid)
        this.dialog = false
      } catch (error) {
        window.alert(error.response?.data || 'Unable to update visit.')
        console.error(error)
      }
    },
    editItem(item) {
      this.editedIndex = (this.patient.patientHistory || []).indexOf(item)
      this.medicineToAdd = null
      this.newVisit = {
        ...item,
        id: item.ph_id,
        date_of_visit: toDateInputValue(item.date_of_visit),
        prescribed_medicines: [...(item.prescribed_medicines || [])],
      }
      this.dialog = true
    },
    addItem() {
      this.editedIndex = -1
      this.medicineToAdd = null
      this.newVisit = emptyVisit(this.$route.params.pid)
    },
  },
}
</script>

<style scoped>
.patient-summary,
.history-panel {
  padding: clamp(1.1rem, 2.5vw, 1.6rem);
}

.details-block {
  margin-top: 1.15rem;
  padding-top: 1rem;
  border-top: 1px solid var(--color-border);
}

.details-text {
  margin: 0.35rem 0 0;
  line-height: 1.55;
  color: var(--color-ink);
}

.history-header {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.section-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.2rem, 2vw, 1.45rem);
  font-weight: 650;
  letter-spacing: -0.02em;
}

.continue-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
  margin-top: 0.35rem;
}

.selected-medicines {
  margin-top: 0.35rem;
}

.hint-text {
  margin: 0.35rem 0 0;
  color: var(--color-ink-muted);
  font-size: 0.9rem;
}

.date-cell {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

.dialog-title {
  font-family: var(--font-display);
  padding-bottom: 0.25rem;
}

.dialog-actions {
  padding: 0.5rem 1rem 1rem;
}

.visit-dialog {
  border: 1px solid var(--color-border);
}
</style>
