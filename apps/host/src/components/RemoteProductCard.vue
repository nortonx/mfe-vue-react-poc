<script setup lang="ts">
import { defineAsyncComponent, h } from 'vue'

const ProductCard = defineAsyncComponent({
  loader: () => import('remoteVue/ProductCard'),
  errorComponent: () =>
    h('p', { 'data-testid': 'vue-remote-error' }, 'The product card is unavailable right now.'),
  timeout: 5000,
})
</script>

<template>
  <ProductCard id="tractor" name="Tractor" :price="1200" />
</template>
