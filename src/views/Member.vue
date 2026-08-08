<template>
  <v-container>
    <h1>Welcome</h1>
    <v-list>
      <v-list-item
        :to="{ path: '/member/medicines/' }"
        title="Medicine Information"
        prepend-icon="mdi-medical-bag"
      />
      <v-list-item
        :to="{ path: '/member/patient/' }"
        title="Patient Info"
        prepend-icon="mdi-account-supervisor"
      />
    </v-list>
  </v-container>
</template>

<script>
export default {
  name: 'Member',
}
</script>
