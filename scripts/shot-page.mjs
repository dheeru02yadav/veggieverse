// screenshots of the main page at given scroll positions: node scripts/shot-page.mjs out-prefix w h "sel:frac,sel:frac" [introWaitMs]
import { chromium } from 'playwright'
const [prefix, w = 1440, h = 900, spots = 'hero:0', wait = 9000] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const p = await b.newPage({ viewport: { width: +w, height: +h } })
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
await p.goto('http://localhost:5182/'); await p.waitForTimeout(+wait)
for (const s of spots.split(',')) {
  const [id, frac] = s.split(':')
  await p.evaluate(([id, frac]) => {
    const el = document.getElementById(id); const r = el.getBoundingClientRect()
    const y = r.top + scrollY + (r.height - innerHeight) * +frac
    window.__lenis.scrollTo(y, { immediate: true })
  }, [id, frac])
  await p.waitForTimeout(2200)
  await p.screenshot({ path: `${prefix}-${id}-${frac}.png` })
}
console.log(errs.length ? 'ERRORS:\n' + [...new Set(errs)].slice(0, 15).join('\n') : 'no errors')
await b.close()
