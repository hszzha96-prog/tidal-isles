// Compare exported production histories to the source engine and ranking.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {create,play,rank,parts} from './game.js'
const {v,cfg,history}=JSON.parse(fs.readFileSync(0,'utf8'))
assert.equal(v,1)
const s=create(cfg)
for(const a of history)assert.ok(play(s,a))
assert.equal(s.phase,'over')
const sorted=s.players.slice().sort(rank)
assert.ok(sorted[0].points>=cfg.target)
console.log(JSON.stringify({
 winners:sorted.filter(p=>!rank(p,sorted[0])).map(q=>q.name).join('、'),
 rows:sorted.map(p=>[p.name,...parts(p),p.points].map(String)),
 rounds:s.round,steps:history.length
}))
