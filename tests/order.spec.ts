import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import order from '../materials/order.json' with { type: 'json' }

async function scenario(page: Page, name: string) {
  await page.getByRole('button', { name: /Демо/ }).click()
  await page.getByRole('button', { name, exact: true }).click()
}

test.beforeEach(async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Заявка №853933' })).toBeVisible()
})

test('все позиции, цены и сроки соответствуют заявке', async ({ page }) => {
  const rows = page.locator('tbody tr')
  await expect(rows).toHaveCount(10)
  const rubles = (value: number) => (value / 100).toLocaleString('ru-RU') + ' ₽'
  let total = 0
  for (const [i, item] of order.items.entries()) {
    const row = rows.nth(i)
    await expect(row.locator('.requested')).toContainText(item.clientName)
    await expect(row.locator('.quantity')).toContainText(item.quantity + ' ' + item.unit)
    if (item.status === 'matched') {
      await expect(row.locator('.offer')).toContainText(item.supplierName!)
      await expect(row.locator('.offer')).toContainText(item.supplierSku!)
      await expect(row.locator('.price')).toContainText(rubles(item.unitPriceKopecks!))
      await expect(row.locator('.sum')).toContainText(rubles(item.lineTotalKopecks!))
      await expect(row.locator('.eta')).toContainText(i < 7 ? '2–3 раб. дня' : '5–7 раб. дней')
      await expect(row.locator('.eta')).toContainText('после оплаты')
      total += item.quantity * item.unitPriceKopecks!
    } else {
      await expect(row.getByText('Ожидает подбора')).toBeVisible()
      await expect(row.getByText('В сумму не входит')).toBeVisible()
      for (const field of ['price', 'sum', 'eta']) await expect(row.locator('.' + field)).toContainText('—')
    }
  }
  expect(total).toBe(13178600)
  await expect(page.locator('.invoice strong')).toHaveText('131 786 ₽')
  await expect(page.locator('.total strong')).toHaveText('131 786 ₽')
})

test('скачивается исходный счёт', async ({ page }) => {
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: /Скачать счёт/ }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe(order.invoice.filename)
  const original = await readFile('materials/invoice-demo.pdf')
  expect(original.equals(await readFile(await file.path()))).toBe(true)
})

test('реквизиты открываются и закрываются с клавиатуры', async ({ page }) => {
  const button = page.getByRole('button', { name: /Реквизиты|Учебный покупатель/ })
  await button.press('Enter')
  const dialog = page.getByRole('dialog')
  const { name, inn, kpp, address, email } = order.payer
  for (const value of [name, inn, kpp, address, email]) {
    await expect(dialog.getByText(value, { exact: true })).toBeVisible()
  }
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(button).toBeFocused()
})

test('фильтры и поиск по артикулу и обоим наименованиям не влияют на сумму', async ({ page }) => {
  const rows = page.locator('tbody tr')
  await page.getByRole('button', { name: /В подборе/ }).click()
  await expect(rows).toHaveCount(1)
  await expect(rows.first()).toContainText('Тройник DN160/110')
  await expect(page.locator('.total strong')).toHaveText('131 786 ₽')
  await page.getByRole('button', { name: /Подобраны/ }).click()
  await expect(rows).toHaveCount(9)
  const search = page.getByRole('textbox')
  for (const query of ['demo-001', 'sinikon', 'НПВХ для']) {
    await search.fill(query)
    await expect(rows).toHaveCount(1)
    await expect(rows.first()).toContainText('DEMO-001')
  }
  await search.fill('xyz')
  await page.getByRole('button', { name: /Сбросить/ }).click()
  await expect(rows).toHaveCount(10)
})

test('обработка, подтверждение и оплата независимы', async ({ page }) => {
  await scenario(page, 'Принята')
  await expect(page.getByText('Счёт пока не готов')).toBeVisible()
  await expect(page.getByText('Ожидает подбора')).toHaveCount(10)
  await expect(page.getByRole('link', { name: /Скачать/ })).toHaveCount(0)
  await scenario(page, 'Согласование')
  await expect(page.getByText('Нет предложений', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: /Подтвердить/ }).click()
  await expect(page.getByText('Заявка согласована')).toBeVisible()
  await expect(page.getByText('Не оплачен')).toBeVisible()
  await scenario(page, 'Подбор товаров (9 из 10)')
  await expect(page.getByText('Ожидает подбора')).toHaveCount(1)
})
