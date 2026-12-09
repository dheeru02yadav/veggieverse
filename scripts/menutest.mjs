import { chromium } from 'playwright'
const out = process.argv[2]
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const p = await b.newPage({ viewport: { width: 1261, height: 1240 } })
const errs = []
p.on('pageerror', (e) => errs.push(e.message))
await p.goto('http://127.0.0.1:5182/'); await p.waitForTimeout(12000)
await p.getByLabel('Jump to a vegetable').click(); await p.waitForTimeout(1500)
await p.screenshot({ path: `${out}/menu.png` })
await p.locator('.menu-grid button').last().click(); await p.waitForTimeout(6000)
await p.screenshot({ path: `${out}/menu-jump.png` })
console.log(await p.evaluate(() => [...document.querySelectorAll('section.track')].find((s) => { const r = s.getBoundingClientRect(); return r.top <= 1 && r.bottom > innerHeight })?.id))
console.log(errs.length ? errs.join('\n') : 'no errors')
await b.close()
