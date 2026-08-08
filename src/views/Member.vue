<template>
  <div class="page-shell">
    <header class="page-header">
      <p class="page-kicker">Clinic workspace</p>
      <h1 class="page-title">Welcome back</h1>
      <p class="page-subtitle">Choose a section to continue managing care records.</p>
    </header>

    <nav class="member-nav" aria-label="Main sections">
      <router-link class="nav-tile" :to="{ path: '/member/medicines/' }">
        <span class="nav-tile__icon" aria-hidden="true">
          <v-icon icon="mdi-medical-bag" />
        </span>
        <span>
          <p class="nav-tile__title">Medicine Information</p>
          <p class="nav-tile__desc">Browse stock, potency, and bottle details.</p>
        </span>
        <v-icon icon="mdi-chevron-right" color="primary" />
      </router-link>

      <router-link class="nav-tile" :to="{ path: '/member/patient/' }">
        <span class="nav-tile__icon" aria-hidden="true">
          <v-icon icon="mdi-account-supervisor" />
        </span>
        <span>
          <p class="nav-tile__title">Patient Info</p>
          <p class="nav-tile__desc">Open records, visits, and prescriptions.</p>
        </span>
        <v-icon icon="mdi-chevron-right" color="primary" />
      </router-link>
    </nav>
  </div>
</template>

<script>
export default {
  name: 'Member',
}
</script>

<style scoped>
.member-nav {
  display: grid;
  gap: 0.9rem;
  max-width: 40rem;
}
</style>
