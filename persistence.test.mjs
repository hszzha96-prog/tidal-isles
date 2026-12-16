import test from 'node:test'
import assert from 'node:assert/strict'
import {readPrefs,progressStore,saveKey,prevKey,prefKey} from './persistence.js'
function memory(){
 const entries=new Map()
 return ()=>({getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,v)})
}
function parse(obj){
 if(obj.v!==1||!Number.isInteger(obj.step))throw Error()
 return obj
}
const game=step=>({v:1,step})
test('A corrupt preferences record cannot suppress an independent save',()=>{
 const store=memory()
 store().setItem(prefKey,'[')
 store().setItem(saveKey,JSON.stringify(game(7)))
 const defaults={sound:false,speed:1,night:'auto'}
 assert.deepEqual(readPrefs(store,defaults),defaults)
 assert.deepEqual(progressStore(store,parse).load(),game(7))
 store().setItem(prefKey,JSON.stringify({sound:true,speed:-4,night:'bad'}))
 assert.deepEqual(readPrefs(store,defaults),{...defaults,sound:true})
})
test('Fallback is the last verified snapshot and remains valid after recovery',()=>{
 const store=memory(),a=progressStore(store,parse)
 assert.equal(a.load(),null)
 a.commit(game(1));a.commit(game(2))
 store().setItem(saveKey,'{"v":2}')
 const b=progressStore(store,parse)
 assert.deepEqual(b.load(),game(1));assert.ok(b.notice)
 assert.ok(b.commit(game(3)))
 assert.deepEqual(JSON.parse(store().getItem(prevKey)),game(1))
 assert.deepEqual(progressStore(store,parse).load(),game(3))
})
test('Bad local history is preserved until explicit replacement',()=>{
 const store=memory(),p=progressStore(store,parse)
 store().setItem(saveKey,'{')
 store().setItem(prevKey,'[]')
 assert.equal(p.load(),null)
 assert.ok(p.status);assert.equal(p.commit(game(8)),false)
 assert.equal(store().getItem(saveKey),'{')
 assert.equal(store().getItem(prevKey),'[]')
 assert.ok(p.commit(game(1),true))
 assert.equal(p.status,'')
 for(const k of [saveKey,prevKey])assert.deepEqual(JSON.parse(store().getItem(k)),game(1))
})
test('Another tab changing the save stops later stale writes',()=>{
 const store=memory(),a=progressStore(store,parse),b=progressStore(store,parse)
 a.load();a.commit(game(1));b.load();a.commit(game(2))
 assert.equal(b.commit(game(3)),false)
 assert.ok(b.status)
 assert.deepEqual(progressStore(store,parse).load(),game(2))
})
test('Denied storage and backup quota failures do not throw',()=>{
 const p=progressStore(()=>{throw Error('disabled')},parse)
 assert.equal(p.load(),null);assert.ok(p.status);assert.equal(p.commit(game(1),true),false)
 const store=memory()
 const limited=()=>({...store(),setItem(k,v){if(k===prevKey)throw Error('quota');store().setItem(k,v)}})
 const a=progressStore(limited,parse)
 a.load();assert.ok(a.commit(game(5)))
 assert.equal(a.status,'');assert.ok(a.notice)
 assert.deepEqual(progressStore(store,parse).load(),game(5))
})
