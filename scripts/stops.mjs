// usage: node scripts/stops.mjs outDir w h "sectionId:p,sectionId:p,..." [waitMs]
import { chromium } from 'playwright'
const [out, w = 1261, h = 1240, stops, wait = 4000] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const p = await b.newPage({ viewport: { width: +w, height: +h } })
const errs = []
p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
await p.goto('http://127.0.0.1:5182/'); await p.waitForTimeout(12000)
for (const s of stops.split(',')) {
  const [id, pr] = s.split(':')
  await p.evaluate(([id, pr]) => {
    const el = document.getElementById(id); const r = el.getBoundingClientRect()
    const y = r.top + scrollY + (r.height - innerHeight) * +pr
    window.__lenis.scrollTo(y, { immediate: true, force: true })
  }, [id, pr])
  await p.waitForTimeout(+wait)
  await p.screenshot({ path: `${out}/${id}-${pr}.png` })
  console.log('shot', id, pr)
}
console.log(errs.length ? 'ERRORS:\n' + [...new Set(errs)].join('\n') : 'no errors')
await b.close()
