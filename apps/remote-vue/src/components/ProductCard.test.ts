import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ProductCard from './ProductCard.vue'

const props = { id: 'tractor', name: 'Tractor', price: 1200 }

describe('ProductCard', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders name and formatted price', () => {
    const wrapper = mount(ProductCard, { props })

    expect(wrapper.get('h3').text()).toBe('Tractor')
    expect(wrapper.text()).toContain('$1,200.00')
  })

  it('dispatches cart:add with id and name on click', async () => {
    const dispatch = vi.spyOn(window, 'dispatchEvent')
    const wrapper = mount(ProductCard, { props })

    await wrapper.get('button').trigger('click')

    expect(dispatch).toHaveBeenCalledTimes(1)
    const event = dispatch.mock.calls[0]![0] as CustomEvent
    expect(event.type).toBe('cart:add')
    expect(event.detail).toEqual({ id: 'tractor', name: 'Tractor' })
  })
})
