import { expect, test } from '@playwright/test'

test('host composes the Vue and React remotes', async ({ page }) => {
  await page.goto('/')

  const card = page.getByTestId('product-card')
  await expect(card).toContainText('Tractor')

  await card.getByRole('button', { name: 'Add to cart' }).click()
  await card.getByRole('button', { name: 'Add to cart' }).click()
  await expect(page.getByTestId('cart-badge')).toHaveText('Cart: 2')

  await page.getByRole('link', { name: 'Recommendations' }).click()
  const title = page.getByTestId('recommendations-title')
  await expect(title).toHaveText('Recommended for ana')

  await page.getByTestId('user-select').selectOption('bruno')
  await expect(title).toHaveText('Recommended for bruno')

  // Route change unmounts the React island.
  await page.getByRole('link', { name: 'Products' }).click()
  await expect(title).toHaveCount(0)
})

test('host shows a fallback when the Vue remote is down', async ({ page }) => {
  await page.route('http://localhost:5174/**', (route) => route.abort())
  await page.goto('/')

  await expect(page.getByTestId('vue-remote-error')).toBeVisible()
  await expect(page.getByTestId('cart-badge')).toHaveText('Cart: 0')
})

test('host shows a fallback when the React remote is down', async ({ page }) => {
  await page.route('http://localhost:5175/**', (route) => route.abort())
  await page.goto('/recommendations')

  await expect(page.getByTestId('react-remote-error')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Products' })).toBeVisible()
})
