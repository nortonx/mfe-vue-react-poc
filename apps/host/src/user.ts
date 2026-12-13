import { ref, watch } from 'vue'

export const userId = ref('ana')

// Host -> remotes: broadcast user changes as a browser event.
watch(userId, (value) => {
  window.dispatchEvent(new CustomEvent('user:changed', { detail: { userId: value } }))
})
