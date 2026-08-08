<template>
  <div class="page-shell not-found">
    <section class="surface-panel empty-panel">
      <p class="page-kicker">404</p>
      <h1 class="page-title">Page not found</h1>
      <p class="page-subtitle">That route isn’t available. Head back to the clinic workspace.</p>
      <div class="action-row">
        <v-btn color="primary" variant="flat" :to="{ name: 'member' }">Go to workspace</v-btn>
      </div>
    </section>
  </div>
</template>

<script>
export default {
  name: 'NotFoundPage',
}
</script>

<style scoped>
.not-found {
  display: grid;
  place-items: center;
  min-height: calc(100dvh - 8rem);
}

.empty-panel {
  width: min(100%, 28rem);
  padding: clamp(1.25rem, 3vw, 1.75rem);
  text-align: left;
}
</style>
