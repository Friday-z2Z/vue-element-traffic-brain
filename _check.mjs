import fs from 'fs'
import path from 'path'
import { pathToFileURL } from 'url'

const src = path.resolve(__dirname, 'src/views/screen/pages/page-one/components/ProjectOnline/data/battleData.js')
const tmp = path.resolve(__dirname, '_bd.mjs')
fs.copyFileSync(src, tmp)

const bd = await import(pathToFileURL(tmp).href)
const projects = bd.projects
const CAT = { continued: '续建', starting: '促开工', toBuilding: '促开工转在建' }
const acc = {}
for (const k of Object.keys(CAT)) acc[k] = { n: 0, plan: 0, done: 0, fund: 0, cumPlan: 0 }
const sumAt = (o, p, v) => { o[p] += (v || 0) }

for (const p of projects) {
  if (!CAT[p.category]) continue
  const o = acc[p.category]
  o.n += 1
  o.plan += p.yearPlan || 0
  o.done += p.cumActual || 0
  o.fund += p.totalInvested || 0
  o.cumPlan += p.cumPlan || 0
}

const yi = v => (v / 10000).toFixed(1)
for (const k of Object.keys(acc)) {
  const o = acc[k]
  console.log(`\n[${CAT[k]}] n=${o.n}`)
  console.log(`  yearPlan(总额)        : ${yi(o.plan)} 亿`)
  console.log(`  cumActual(已完成)     : ${yi(o.done)} 亿`)
  console.log(`  cumPlan(累计计划)     : ${yi(o.cumPlan)} 亿`)
  console.log(`  totalInvested(到位?) : ${yi(o.fund)} 亿`)
}
const all = { plan: 0, done: 0, fund: 0, cumPlan: 0, n: projects.length }
for (const p of projects) { all.plan += p.yearPlan || 0; all.done += p.cumActual || 0; all.fund += p.totalInvested || 0; all.cumPlan += p.cumPlan || 0 }
console.log(`\n[合计] n=${all.n}`)
console.log(`  yearPlan(总额)        : ${yi(all.plan)} 亿`)
console.log(`  cumActual(已完成)     : ${yi(all.done)} 亿`)
console.log(`  cumPlan(累计计划)     : ${yi(all.cumPlan)} 亿`)
console.log(`  totalInvested(到位?) : ${yi(all.fund)} 亿`)

fs.unlinkSync(tmp)
