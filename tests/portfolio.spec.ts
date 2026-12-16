import { expect, test } from '@playwright/test'

test('keyboard navigation preserves section order and local images', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Example project' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/projects\/sample\/$/)
  await expect(page.locator('article p')).toHaveText(['First section. This example only runs locally.', 'Second section.'])
  expect(await page.locator('article p').first().innerText()).toBe('First section.\n\nThis example only runs locally.')
  await expect(page.getByRole('img')).toHaveJSProperty('complete', true)
  expect(await page.getByRole('img').evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  await page.locator('article a[href="/"]').click()
  await expect(page).toHaveURL('/')
})

test.describe('small touch screen', () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true,
    javaScriptEnabled: false, reducedMotion: 'reduce' })
  test('reads both languages without JavaScript', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Example project' }).tap()
    await page.getByRole('link', { name: 'Deutsch' }).tap()
    await expect(page).toHaveURL('/de/projects/sample/')
    await expect(page.getByRole('heading')).toHaveText('Beispielprojekt')
    await expect(page.getByText('Beispielkategorie')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
    await page.locator('article a[href="/de/"]').tap()
    await expect(page).toHaveURL('/de/')
  })
})
