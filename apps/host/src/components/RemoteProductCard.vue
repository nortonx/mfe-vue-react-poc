<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import RemoteError from './RemoteError.vue'

const ProductCard = defineAsyncComponent({
  loader: () => import('remoteVue/ProductCard'),
  errorComponent: RemoteError,
  timeout: 5000,
})
</script>

<template>
  <ProductCard id="tractor" name="Tractor" :price="1200" />
</template>
