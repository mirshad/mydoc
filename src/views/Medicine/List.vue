<template>
  <div class="page-shell">
    <header class="page-header">
      <p class="page-kicker">Inventory</p>
      <h1 class="page-title">Medicines</h1>
      <p class="page-subtitle">Search stock, review potency, and update availability.</p>
    </header>

    <section class="surface-panel table-panel">
      <v-data-table
        :headers="headers"
        :items="medicines"
        :search="search"
        class="row-pointer medicine-table"
        density="comfortable"
      >
        <template #top>
          <div class="table-toolbar">
            <v-text-field
              v-model="search"
              append-inner-icon="mdi-magnify"
              label="Search medicines"
              single-line
              hide-details
              density="comfortable"
              class="search-field"
              variant="outlined"
            />

            <v-dialog v-model="dialog" max-width="600px">
              <template #activator="{ props: activatorProps }">
                <v-btn color="primary" variant="flat" prepend-icon="mdi-plus" v-bind="activatorProps">
                  New medicine
                </v-btn>
              </template>
              <v-card>
                <v-card-title>{{ formTitle }}</v-card-title>
                <v-card-text>
                  <v-form ref="form" class="form-stack">
                    <v-text-field v-model="editedItem.name" :rules="inputRules" label="Name" />
                    <v-text-field
                      v-model="editedItem.bottle_code"
                      :rules="codeRules"
                      label="Bottle code"
                    />
                    <v-text-field
                      v-model="editedItem.manufacturer"
                      :rules="inputRules"
                      label="Manufacturer"
                    />
                    <v-text-field
                      v-model="editedItem.potency"
                      :rules="inputRules"
                      label="Potency"
                    />
                    <v-text-field v-model="editedItem.stock_size" label="Stock size" />
                    <v-switch v-model="editedItem.is_in_stock" color="primary" inset label="In stock" />
                    <v-switch
                      v-model="editedItem.is_available"
                      color="primary"
                      inset
                      label="Available"
                    />
                  </v-form>
                </v-card-text>
                <v-card-actions>
                  <v-spacer />
                  <v-btn variant="text" @click="close">Cancel</v-btn>
                  <v-btn color="primary" variant="flat" @click="save">Save</v-btn>
                </v-card-actions>
              </v-card>
            </v-dialog>
          </div>
        </template>

        <template #item.name="{ item }">
          <button type="button" class="name-link" @click="handleClick(item.id)">
            {{ item.name }}
          </button>
        </template>

        <template #item.is_in_stock="{ item }">
          <v-chip :color="item.is_in_stock ? 'success' : 'error'" variant="tonal" size="small">
            <v-icon start>
              {{ item.is_in_stock ? 'mdi-checkbox-marked-circle' : 'mdi-cancel' }}
            </v-icon>
            {{ item.is_in_stock ? 'In stock' : 'Out' }}
          </v-chip>
        </template>

        <template #item.actions="{ item }">
          <v-btn
            icon="mdi-pencil-outline"
            size="small"
            variant="text"
            color="primary"
            aria-label="Edit medicine"
            @click="editItem(item)"
          />
          <v-btn
            icon="mdi-delete-outline"
            size="small"
            variant="text"
            color="error"
            aria-label="Delete medicine"
            @click="deleteItem(item)"
          />
        </template>

        <template #no-data>
          <div class="empty-row">
            <p class="page-subtitle mb-3">No medicines found.</p>
            <v-btn color="primary" variant="tonal" @click="initialize">Refresh</v-btn>
          </div>
        </template>
      </v-data-table>
    </section>
  </div>
</template>

<script>
import api from '@/services/api'

export default {
  name: 'MedicineList',
  data() {
    return {
      search: '',
      medicines: [],
      dialog: false,
      inputRules: [
        (value) => !!value || 'Required.',
        (v) => (v && v.length >= 3) || 'Minimum Length is 3 characters',
      ],
      codeRules: [
        (value) => !!value || 'Required.',
        (v) =>
          (v && v.length >= 2 && v.length < 5) ||
          'Minimum Length is 2 and Max 5 characters',
      ],
      headers: [
        { title: 'Name', align: 'start', sortable: false, key: 'name' },
        { title: 'Bottle code', key: 'bottle_code' },
        { title: 'Manufacturer', key: 'manufacturer' },
        { title: 'Stock size', key: 'stock_size' },
        { title: 'Potency', key: 'potency' },
        { title: 'Stock', key: 'is_in_stock', sortable: true },
        { title: 'Actions', key: 'actions', sortable: false },
      ],
      editedIndex: -1,
      editedItem: {
        name: '',
        bottle_code: '',
        manufacturer: 'SBL',
        is_in_stock: true,
        is_available: true,
        stock_size: '30 ml',
        potency: 0,
        id: 0,
      },
      defaultItem: {
        name: '',
        bottle_code: '',
        manufacturer: 'SBL',
        is_in_stock: false,
        is_available: true,
        stock_size: '30 ml',
        potency: 200,
      },
    }
  },
  computed: {
    formTitle() {
      return this.editedIndex === -1 ? 'New medicine' : 'Edit medicine'
    },
  },
  watch: {
    dialog(val) {
      val || this.close()
    },
  },
  created() {
    this.initialize()
  },
  methods: {
    handleClick(id) {
      this.$router.push({ name: 'md-view', params: { mid: id } })
    },
    async initialize() {
      try {
        const response = await api.get('/medicines/list')
        this.medicines = response.data
      } catch (error) {
        console.error(error)
      }
    },
    editItem(item) {
      this.editedIndex = this.medicines.indexOf(item)
      this.editedItem = Object.assign({}, item)
      this.dialog = true
    },
    close() {
      this.dialog = false
      this.$nextTick(() => {
        this.editedItem = Object.assign({}, this.defaultItem)
        this.editedIndex = -1
      })
    },
    save() {
      if (this.editedIndex > -1) {
        Object.assign(this.medicines[this.editedIndex], this.editedItem)
        this.updateMedicine()
      } else {
        this.addMedicine()
      }
    },
    async updateMedicine() {
      try {
        await api.post('/medicines/edit', this.editedItem)
        this.dialog = false
      } catch (error) {
        console.error(error)
      }
    },
    async addMedicine() {
      const { valid } = await this.$refs.form.validate()
      if (!valid) return

      try {
        await api.post('/medicines/add', this.editedItem)
        await this.initialize()
        this.dialog = false
      } catch (error) {
        console.error(error)
      }
    },
    async deleteItem(item) {
      if (!window.confirm('Do you want to delete?')) return

      try {
        await api.get(`/medicines/delete/${item.id}`)
        await this.initialize()
      } catch (error) {
        console.error(error)
      }
    },
  },
}
</script>

<style scoped>
.table-panel {
  padding: 0.75rem;
  overflow: clip;
}

.table-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem;
  padding: 0.35rem 0.35rem 1rem;
}

.search-field {
  flex: 1 1 16rem;
  max-width: 24rem;
}

.name-link {
  border: 0;
  background: transparent;
  color: var(--color-primary-strong);
  font: inherit;
  font-weight: 650;
  cursor: pointer;
  padding: 0;
}

.name-link:hover {
  color: var(--color-accent);
  text-decoration: underline;
  text-underline-offset: 0.16em;
}

.empty-row {
  padding: 1.5rem 1rem;
  text-align: center;
}
</style>
