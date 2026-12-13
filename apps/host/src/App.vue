<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { userId } from './user'

const cartCount = ref(0)
const onCartAdd = () => cartCount.value++

// Remotes -> host: the Vue remote announces cart additions as a browser event.
onMounted(() => window.addEventListener('cart:add', onCartAdd))
onBeforeUnmount(() => window.removeEventListener('cart:add', onCartAdd))
</script>

<template>
  <header>
    <strong>MFE PoC host</strong>
    <nav>
      <RouterLink to="/">Products</RouterLink>
      <RouterLink to="/recommendations">Recommendations</RouterLink>
    </nav>
    <label>
      User
      <select v-model="userId" data-testid="user-select">
        <option value="ana">ana</option>
        <option value="bruno">bruno</option>
      </select>
    </label>
    <span data-testid="cart-badge">Cart: {{ cartCount }}</span>
  </header>
  <main>
    <RouterView />
  </main>
</template>

<style>
body {
  font-family: system-ui, sans-serif;
  margin: 0;
}
header {
  display: flex;
  gap: 1.5rem;
  align-items: center;
  padding: 1rem;
  background: #f4f4f5;
}
nav {
  display: flex;
  gap: 1rem;
}
main {
  padding: 1rem;
}
</style>
