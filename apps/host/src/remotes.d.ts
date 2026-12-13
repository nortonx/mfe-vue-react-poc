declare module 'remoteVue/ProductCard' {
  import type { DefineComponent } from 'vue'

  const ProductCard: DefineComponent<{ id: string; name: string; price: number }>
  export default ProductCard
}

declare module 'remoteReact/mount' {
  export function mount(el: HTMLElement, props?: { userId?: string }): () => void
}
