import { chromium } from 'playwright-core'
import fs from 'node:fs'

const BASE = process.env.E2E_BASE || 'http://127.0.0.1:5180'
const CHROME = process.env.E2E_CHROME || '/home/usefmahmud/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome'
const checks = []
const check = (name, ok, detail = '') => { checks.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`) }

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] })
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })

await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.waitForTimeout(900)
check('home loads products', (await page.locator('article').count()) >= 8)
check('home has hero', (await page.locator('h1').first().innerText()).length > 3)

await page.goto(BASE + '/shop?q=' + encodeURIComponent('عود'), { waitUntil: 'networkidle' })
await page.waitForTimeout(700)
check('shop search finds oud', (await page.getByText('عود أسود').count()) > 0)

await page.goto(BASE + '/product/oud-noir', { waitUntil: 'networkidle' })
await page.waitForTimeout(900)
check('product page renders', (await page.locator('h1').first().innerText()).includes('عود أسود'))
check('product has size variants', (await page.getByRole('button', { name: /^٥٠ مل/ }).count()) > 0 && (await page.getByRole('button', { name: /^١٠٠ مل/ }).count()) > 0)

await page.getByRole('button', { name: /^٥٠ مل/ }).click()
await page.locator('section').getByRole('button', { name: /أضف للسلة/ }).first().click()
await page.waitForTimeout(600)
check('cart drawer opens after add', (await page.getByRole('dialog').count()) > 0)
await page.getByLabel('كود الخصم').fill('WELCOME10')
await page.getByRole('button', { name: 'تطبيق' }).click()
await page.waitForTimeout(800)
check('coupon applied in cart', (await page.getByRole('dialog').innerText()).includes('مفعّل'))
await page.getByRole('link', { name: 'إتمام الطلب' }).click()
await page.waitForURL(/checkout/)
await page.waitForTimeout(700)

const email = `e2e-${Date.now()}@nafas.store`
await page.fill('#co-name', 'عميل تجريبي')
await page.fill('#co-phone', '01012345678')
await page.fill('#co-email', email)
await page.selectOption('#co-gov', 'القاهرة')
await page.fill('#co-city', 'المعادي')
await page.fill('#co-street', 'شارع 9، عمارة 12')
await page.getByRole('button', { name: /تأكيد الطلب/ }).click()
await page.waitForURL(/order-confirmation/, { timeout: 20000 })
await page.waitForTimeout(700)
const text = await page.locator('body').innerText()
const orderNumber = (text.match(/NF-\d{6}-[A-F0-9]{6}/) || [])[0] || ''
check('order placed', Boolean(orderNumber), orderNumber)

await page.goto(BASE + '/track', { waitUntil: 'networkidle' })
await page.fill('#track-number', orderNumber)
await page.fill('#track-email', email)
await page.getByRole('button', { name: /تتبع/ }).click()
await page.waitForTimeout(800)
check('tracking finds order', (await page.locator('body').innerText()).includes('تم استلام الطلب'))

if (process.env.E2E_ADMIN_EMAIL && process.env.E2E_ADMIN_PASSWORD) {
  await page.goto(BASE + '/login', { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  await page.fill('#auth-email', process.env.E2E_ADMIN_EMAIL)
  await page.fill('#auth-password', process.env.E2E_ADMIN_PASSWORD)
  await page.getByRole('button', { name: 'تسجيل الدخول' }).click()
  await page.waitForTimeout(2000)
  await page.goto(BASE + '/admin', { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  check('admin dashboard loads', (await page.locator('body').innerText()).includes('إجمالي المبيعات'))
  await page.goto(BASE + '/admin/products', { waitUntil: 'networkidle' })
  check('admin products load', (await page.locator('body').innerText()).includes('عود أسود'))
  await page.goto(BASE + '/admin/orders', { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  check('admin sees new order', (await page.locator('body').innerText()).includes(orderNumber))
}

// Mobile sanity
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
const mp = await mctx.newPage()
await mp.goto(BASE + '/', { waitUntil: 'networkidle' })
await mp.waitForTimeout(700)
const overflow = await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
check('mobile home has no horizontal overflow', !overflow)
const targets = await mp.evaluate(() => [...document.querySelectorAll('button, a')].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight && r.bottom > 0 }).filter((el) => { const r = el.getBoundingClientRect(); return r.width < 44 || r.height < 44 }).length)
check('mobile primary controls are 44px+', targets === 0, `small=${targets}`)
await mctx.close()

check('console clean', errors.length === 0, errors.slice(0, 3).join(' | '))
await browser.close()
const passed = checks.filter(Boolean).length
console.log(`\nE2E SUMMARY: ${passed}/${checks.length} passed`)
if (passed !== checks.length) process.exit(1)
