// Character review shots: front, mid-wave action, 3/4 orbit, plus mesh/draw counts.
// usage: node scripts/shot-orbit-a.mjs <id> <outdir> [dragPx=120] [zoom=0]
import { chromium } from 'playwright'
const [id = 'carrot', outDir = '.', dragPx = 120, zoom = 0] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const p = await b.newPage({ viewport: { width: 1000, height: 900 } })
const errs = []
p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
await p.goto(`http://localhost:5182/?v=${id}`); await p.waitForTimeout(4500)
const box = await (await p.$('canvas')).boundingBox()
const cx = box.x + box.width / 2, cy = box.y + box.height / 2
await p.mouse.move(cx, cy - 150)
if (+zoom) { await p.mouse.wheel(0, -(+zoom)); await p.waitForTimeout(800) }
await p.screenshot({ path: `${outDir}/${id}-front.png` })
// action: click → wave
await p.mouse.click(cx, cy + 300)
await p.waitForTimeout(900)
await p.screenshot({ path: `${outDir}/${id}-wave.png` })
await p.waitForTimeout(4000)
// 3/4 orbit
await p.mouse.move(cx, cy + 300); await p.mouse.down()
for (let i = 1; i <= 10; i++) await p.mouse.move(cx + (+dragPx * i) / 10, cy + 300)
await p.mouse.up()
await p.waitForTimeout(5500)
await p.mouse.move(cx, cy - 150)
await p.screenshot({ path: `${outDir}/${id}-q34.png` })
const counts = await p.evaluate(async (id) => {
  const m = await import(`/src/vegetables/${id}.ts`)
  const r = m.build('high')
  let meshes = 0, visible = 0, inst = 0, tris = 0
  r.root.traverse((o) => {
    if (!o.isMesh) return
    meshes++
    let v = true, x = o
    while (x) { if (!x.visible) v = false; x = x.parent }
    if (v) {
      visible++
      const g = o.geometry
      const t = (g.index ? g.index.count : g.attributes.position.count) / 3
      tris += o.isInstancedMesh ? t * o.count : t
      if (o.isInstancedMesh) inst++
    }
  })
  let bodyMeshes = 0
  r.body.traverse((o) => { if (o.isMesh) bodyMeshes++ })
  return { meshes, visible, inst, bodyMeshes, tris: Math.round(tris), height: r.height }
}, id)
console.log(JSON.stringify(counts))
console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no errors')
await b.close()
