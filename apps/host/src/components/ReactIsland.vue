<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { userId } from '../user'

const el = ref<HTMLElement | null>(null)
const failed = ref(false)
let unmount: (() => void) | undefined

onMounted(async () => {
  try {
    const { mount } = await import('remoteReact/mount')
    unmount = mount(el.value!, { userId: userId.value })
  } catch (error) {
    console.error('remoteReact/mount failed to load', error)
    failed.value = true
  }
})
onBeforeUnmount(() => unmount?.())
</script>

<template>
  <p v-if="failed" data-testid="react-remote-error">Recommendations are unavailable right now.</p>
  <div v-else ref="el" data-testid="react-remote" />
</template>
