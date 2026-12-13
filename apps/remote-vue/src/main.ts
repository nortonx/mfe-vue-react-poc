import { createApp } from 'vue'
import ProductCard from './components/ProductCard.vue'

createApp(ProductCard, { id: 'demo', name: 'Standalone tractor', price: 1200 }).mount('#app')
