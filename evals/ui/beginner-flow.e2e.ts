import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('beginner can open the guide and receive the canonical learning packet', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Understand your health coverage')
  await page.getByLabel(/what do you want to understand/i).fill('Help me understand my employer HMO.')
  await page.getByRole('button', { name: /understand my company hmo/i }).click()
  await expect(page.getByRole('status')).toContainText('learning packet is ready')
  await expect(page.getByRole('heading', { name: /a clear place to begin/i })).toBeVisible()
  await page.getByRole('button', { name: /prepare my handoff/i }).click()
  await expect(page.getByText('HR benefits administrator', { exact: true })).toBeVisible()
  await expect(page.getByText(/what is the exact hmo and plan name/i)).toBeVisible()
  await page.screenshot({ path: 'evals/ui/artifacts/beginner-success.png', fullPage: true })
})

test('home remains keyboard accessible with no serious axe findings', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: /coverage guide home/i })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: /learn the basics/i })).toBeFocused()
  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations.filter((violation) => ['critical', 'serious'].includes(violation.impact ?? ''))).toEqual([])
})

test('blocked health context is refused and the mobile layout remains usable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByLabel(/what do you want to understand/i).fill('Submit my pregnancy claim to my HMO.')
  await page.getByRole('button', { name: /understand my company hmo/i }).click()
  await expect(page.getByRole('status')).toContainText('cannot be handled safely')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.screenshot({ path: 'evals/ui/artifacts/mobile-refusal.png', fullPage: true })
})
