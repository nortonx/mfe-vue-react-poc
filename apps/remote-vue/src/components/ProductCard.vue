<script setup lang="ts">
const props = defineProps<{ id: string; name: string; price: number }>()

const price = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
  props.price,
)

function addToCart() {
  window.dispatchEvent(new CustomEvent('cart:add', { detail: { id: props.id, name: props.name } }))
}
</script>

<template>
  <article class="product-card" data-testid="product-card">
    <h3>{{ name }}</h3>
    <p>{{ price }}</p>
    <button type="button" @click="addToCart">Add to cart</button>
    <small>served by remote-vue</small>
  </article>
</template>

<style scoped>
.product-card {
  display: inline-flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem;
  border: 2px solid #42b883;
  border-radius: 8px;
}
</style>
