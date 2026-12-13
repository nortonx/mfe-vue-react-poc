import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import ProductsView from './views/ProductsView.vue'
import RecommendationsView from './views/RecommendationsView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: ProductsView },
    { path: '/recommendations', component: RecommendationsView },
  ],
})

createApp(App).use(router).mount('#app')
