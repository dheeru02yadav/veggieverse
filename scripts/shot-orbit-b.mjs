// Screenshot the Character Lab after orbiting the camera by dragging the canvas.
// usage: node scripts/shot-orbit-b.mjs "<url>" out.png [dragX=260] [dragY=0] [wait=4000] [click=0]
// (pointer-down plays an action, so we wait for it to finish before the shot; click=1 shoots mid-action)
import { chromium } from 'playwright'
const [url, out, dx = 260, dy = 0, wait = 4000, click = 0] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
const errs = []
p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
await p.goto(url); await p.waitForTimeout(+wait)
if (+dx || +dy) {
  await p.mouse.move(640, 400); await p.mouse.down()
  for (let i = 1; i <= 20; i++) { await p.mouse.move(640 + (dx * i) / 20, 400 + (dy * i) / 20); await p.waitForTimeout(20) }
  await p.mouse.up()
}
if (+click) { await p.mouse.click(640, 120); await p.waitForTimeout(+click) }
else await p.waitForTimeout(3200)
await p.screenshot({ path: out })
console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no errors')
await b.close()
