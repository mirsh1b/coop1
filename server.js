import {createServer} from 'node:http'
import {readFileSync,existsSync,mkdirSync,renameSync,writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {fresh,act,tick,capital,shops,jobs,homes} from './game.js'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {share} from './share.js'
const here=fileURLToPath(new URL('.',import.meta.url))
const dir=resolve(process.env.SAVE_DIR||here+'/saves')
mkdirSync(dir,{recursive:true})
const rooms=new Map()
const code=()=>randomBytes(5).toString('hex').toUpperCase()
const save=r=>{
 const file=dir+'/'+r.code+'.json'
 writeFileSync(file+'.tmp',JSON.stringify({code:r.code,s:r.s,keys:r.keys,guest:r.guest}))
 renameSync(file+'.tmp',file)
}
function load(k){
 if(!/^[A-F0-9]{10}$/.test(k))throw Error('Проверь код комнаты')
 if(!rooms.has(k)){
  if(!existsSync(dir+'/'+k+'.json'))throw Error('Комната не найдена')
  rooms.set(k,{...JSON.parse(readFileSync(dir+'/'+k+'.json')),seen:[0,0]})
 }
 return rooms.get(k)
}
function online(r){return r.seen.map(t=>Date.now()-t<8500)}
setInterval(()=>{
 for(const [k,r] of rooms){
  if(!online(r).some(Boolean)){rooms.delete(k);save(r);continue}
  if(!r.s.over&&!r.s.paused){
   tick(r.s)
   if(r.s.t%5===0)save(r)
  }
 }
},1000).unref()
function api(b,remote){
 let k=b.code,i=b.role,key=b.key
 if(b.action==='create'){
  if(remote)throw Error('Комнату создаёт ведущий')
  if(rooms.size>=100)throw Error('Слишком много комнат')
  k=code()
  rooms.set(k,{code:k,s:fresh(),keys:[null,null],seen:[0,0]})
 }
 const r=load(k)
 if(b.action==='join'){
  i=r.keys.findIndex(v=>!v)
  if(remote&&i<0&&r.guest!=null&&!online(r)[r.guest])i=r.guest
  if(remote&&i>=0)r.guest=i
 }
 if(![0,1].includes(i))throw Error('Оба места заняты. Вернитесь с исходного браузера.')
 if(b.action==='join'||b.action==='create')key=r.keys[i]=randomBytes(24).toString('hex')
 if(!key||r.keys[i]!==key)throw Error('Сессия истекла')
 if(remote&&r.guest!==i)throw Error('Нужна гостевая роль')
 if(!remote&&b.action==='offline'){inviteURL.close?.();b.action='sync'}
 r.seen[i]=Date.now()
 if(!['create','join','sync'].includes(b.action))act(r.s,i,b)
 if(b.action!=='sync')save(r)
 const s=structuredClone(r.s)
 s.tier??=1
 s.homes=homes
 for(const o of s.market)if(!o.seen){delete o.quality;delete o.fee}
 return {code:k,role:i,key,s,capital:capital(s),online:online(r),jobs,shops,inviteURL:remote?'':inviteURL(),motion:['weather','people','cat','rewards','moving','phone'].filter(x=>existsSync(here+'public/motion/'+x+'.js')),addons:['courier','repair','chart','sound'].filter(x=>existsSync(here+'public/addons/'+x+'.js'))}
}
async function handle(req,res,remote=false){
 res.setHeader('Cache-Control',req.url.endsWith('.webp')?'private, max-age=86400':'no-store')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'")
 try{
  if(req.method==='POST'&&req.url==='/api'){
   res.setHeader('Content-Type','application/json; charset=utf-8')
   if(req.headers['content-type']!=='application/json')throw Error('Неверный формат')
   let body=''
   for await(const part of req){body+=part;if(body.length>2048)throw Error('Слишком длинный запрос')}
   res.end(JSON.stringify(api(JSON.parse(body),remote)));return
  }
  const path=req.url.split('?')[0]==='/'?'/index.html':req.url.split('?')[0]
  if(req.method!=='GET'||!/^\/((addons|motion)\/)?[a-z0-9_-]+\.(js|html|css|png|webp)$/.test(path)||!existsSync(here+'public'+path)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({js:'text/javascript',html:'text/html',css:'text/css',png:'image/png',webp:'image/webp'})[path.split('.').pop()])
  res.end(readFileSync(here+'public'+path))
 }catch(err){res.writeHead(400);res.end(JSON.stringify({error:err.code?'Ошибка сохранения':err.message}))}
}
const inviteURL=process.env.SHARE==='1'?share(handle,dir):()=>''
const server=createServer(handle)
server.listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1',()=>console.log('Лям за месяц • http://localhost:'+server.address().port))


