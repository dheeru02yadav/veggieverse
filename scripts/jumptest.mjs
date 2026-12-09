import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const p = await b.newPage({ viewport: { width: 1261, height: 1240 } })
await p.goto('http://127.0.0.1:5182/'); await p.waitForTimeout(12000)
for (const id of ['ask', 'ch-tomato']) {
  await p.evaluate((id) => { const el = document.getElementById(id); const r = el.getBoundingClientRect(); window.__lenis.scrollTo(r.top + scrollY + (r.height - innerHeight) * 0.5, { immediate: true, force: true }) }, id)
  await p.waitForTimeout(2500)
  const m = () => p.evaluate((id) => ({ y: scrollY, top: document.querySelector(`#${id} .stage`).getBoundingClientRect().top, sh: document.documentElement.scrollHeight, ov: getComputedStyle(document.documentElement).overflow }), id)
  console.log(id, 'before', await m())
  await p.evaluate(() => window.dispatchEvent(new Event('x')))
  await p.evaluate(async () => { const m = await import('/src/utils/appState.ts'); m.app.set({ chat: 'onion' }) })
  await p.waitForTimeout(2500)
  console.log(id, 'after', await m())
  await p.evaluate(async () => { const m = await import('/src/utils/appState.ts'); m.app.set({ chat: null }) })
  await p.waitForTimeout(1500)
  console.log(id, 'closed', await m())
}
await b.close()
