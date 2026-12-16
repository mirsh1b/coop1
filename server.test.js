import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

test('Две роли, общая касса, пауза и повторный вход после перезапуска', {timeout:20000},async t=>{
 const dir=await mkdtemp(join(tmpdir(),'lyam-test-'))
 let child,url
 async function stop(){
  if(!child||child.exitCode!==null||child.signalCode)return
  const exit=once(child,'exit')
  child.kill()
  await exit
 }
 t.after(async()=>{
  await stop()
  await rm(dir,{recursive:true,force:true})
 })
 async function start(){
  child=spawn(process.execPath,[fileURLToPath(new URL('./server.js',import.meta.url))],{
   env:{...process.env,PORT:'0',HOST:'127.0.0.1',SAVE_DIR:dir,SHARE:'0'},
   windowsHide:true,stdio:['ignore','pipe','inherit']
  })
  const [line]=await once(child.stdout,'data')
  const port=/localhost:(\d+)/.exec(line.toString())[1]
  url='http://127.0.0.1:'+port
 }
 async function post(data,expected=200){
  const res=await fetch(url+'/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  assert.equal(res.status,expected)
  return res.json()
 }
 await start()
 const {code,key,role}=await post({action:'create',role:0})
 const a={code,key,role}
 const guest=await post({action:'join',code})
 assert.equal(guest.role,1)
 const b={code,role:1,key:guest.key}
 assert.notEqual(key,b.key)
 assert.equal(JSON.stringify(guest).includes(key),false)
 await post({action:'join',code},400)
 await post({...a,key:b.key,action:'sync'},400)
 await post({...a,action:'shop',id:0})
 await post({...b,action:'pause'})
 const before=await post({...a,action:'sync'})
 assert.equal(before.s.money,15000)
 assert.equal(before.s.paused,true)
 assert.equal((await fetch(url+'/saves/'+code+'.json')).status,404)
 await stop()
 await start()
 const after=await post({...b,action:'sync'})
 assert.deepEqual(after.s,before.s)
 assert.equal(after.capital,before.capital)
 assert.equal((await post({...a,action:'pause'})).s.paused,false)
})
