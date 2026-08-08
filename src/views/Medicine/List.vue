<template>
  <v-data-table
    :headers="headers"
    :items="medicines"
    :search="search"
    class="elevation-1 row-pointer"
  >
    <template #top>
      <v-toolbar flat>
        <v-toolbar-title>Medicines</v-toolbar-title>
        <v-divider class="mx-4" inset vertical />
        <v-text-field
          v-model="search"
          append-inner-icon="mdi-magnify"
          label="Search"
          single-line
          hide-details
          density="compact"
          class="mr-4"
        />
        <v-spacer />

        <v-dialog v-model="dialog" max-width="600px">
          <template #activator="{ props: activatorProps }">
            <v-btn color="primary" class="mb-2" v-bind="activatorProps">
              New Item
            </v-btn>
          </template>
          <v-card>
            <v-card-title>
              <span class="text-h5">{{ formTitle }}</span>
            </v-card-title>

            <v-card-text>
              <v-container>
                <v-form ref="form">
                  <v-text-field
                    v-model="editedItem.name"
                    variant="filled"
                    :rules="inputRules"
                    color="deep-purple"
                    label="Name: "
                  />
                  <v-text-field
                    v-model="editedItem.bottle_code"
                    variant="filled"
                    :rules="codeRules"
                    color="deep-purple"
                    label="Bottle Code: "
                  />
                  <v-text-field
                    v-model="editedItem.manufacturer"
                    variant="filled"
                    :rules="inputRules"
                    color="deep-purple"
                    label="Manufacturer: "
                  />
                  <v-text-field
                    v-model="editedItem.potency"
                    variant="filled"
                    :rules="inputRules"
                    color="deep-purple"
                    label="Potency: "
                  />
                  <v-text-field
                    v-model="editedItem.stock_size"
                    variant="filled"
                    color="deep-purple"
                    label="Stock Size: "
                  />
                  <v-switch v-model="editedItem.is_in_stock" inset label="In Stock" />
                  <v-switch v-model="editedItem.is_available" inset label="Available" />
                </v-form>
              </v-container>
            </v-card-text>
            <v-card-actions>
              <v-spacer />
              <v-btn color="blue-darken-1" variant="text" @click="close">Cancel</v-btn>
              <v-btn color="blue-darken-1" variant="text" @click="save">Save</v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </v-toolbar>
    </template>

    <template #item.name="{ item }">
      <v-btn variant="text" @click="handleClick(item.id)">{{ item.name }}</v-btn>
    </template>

    <template #item.is_in_stock="{ item }">
      <v-chip :color="item.is_in_stock ? 'green' : 'red'" variant="flat">
        <v-icon start>
          {{ item.is_in_stock ? 'mdi-checkbox-marked-circle' : 'mdi-cancel' }}
        </v-icon>
      </v-chip>
    </template>

    <template #item.actions="{ item }">
      <v-icon size="small" class="me-2" @click="editItem(item)">mdi-pencil</v-icon>
      <v-icon size="small" @click="deleteItem(item)">mdi-delete</v-icon>
    </template>

    <template #no-data>
      <v-btn color="primary" @click="initialize">Reset</v-btn>
    </template>
  </v-data-table>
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
        { title: 'Bottle Code', key: 'bottle_code' },
        { title: 'Manufacturer', key: 'manufacturer' },
        { title: 'Stock size', key: 'stock_size' },
        { title: 'Potency', key: 'potency' },
        { title: 'Is in Stock', key: 'is_in_stock', sortable: true },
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
      return this.editedIndex === -1 ? 'New Item' : 'Edit Item'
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

<style>
.row-pointer > .v-table__wrapper > table > tbody > tr:hover {
  cursor: pointer;
}
</style>
