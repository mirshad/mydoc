<template>
  <v-container>
    <router-link :to="{ path: '/member/medicines' }">Back to Medicines list</router-link>

    <h2>Add</h2>
    <v-form ref="form">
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
        :rules="numberRules"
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
        color="deep-purple"
        label="Potency: "
      />
      <v-text-field
        v-model="medicine.used_for"
        variant="filled"
        color="deep-purple"
        label="Used for: "
      />
      <v-switch v-model="medicine.is_in_stock" inset label="In Stock" />

      <v-btn color="success" variant="flat" class="mr-4" @click="addMedicine">Add</v-btn>
    </v-form>
  </v-container>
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
