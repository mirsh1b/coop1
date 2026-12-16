import {spawn} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {createServer} from 'node:http'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

export function share(handle,dir){
 const prefix='/'+randomBytes(18).toString('hex')+'/'
 let url='',tunnel,closed=false,retry=2000
 const inviteFile=resolve(dir,'invite.txt')
 writeFileSync(inviteFile,'')
 const gateway=createServer((req,res)=>{
  if(!req.url.startsWith(prefix)){res.writeHead(404);res.end();return}
  req.url=req.url.slice(prefix.length-1)
  handle(req,res,true)
 })
 function connect(){
  if(closed)return
  const port=gateway.address().port
  const ssh=spawn('ssh',['-F','none','-o','UserKnownHostsFile='+JSON.stringify(resolve(dir,'known_hosts').replaceAll('\\','/')),'-o','StrictHostKeyChecking=accept-new','-o','IdentityAgent=none','-o','PubkeyAuthentication=no','-o','BatchMode=yes','-o','ExitOnForwardFailure=yes','-o','ServerAliveInterval=20','-o','ServerAliveCountMax=3','-o','ConnectTimeout=12','-R','80:127.0.0.1:'+port,'nokey@localhost.run','--','--output','json'],{windowsHide:true,stdio:['ignore','pipe','pipe']})
  tunnel=ssh;const guard=setTimeout(()=>{if(!url)ssh.kill()},22000)
  let buf=''
  function read(chunk){
   buf=(buf+chunk.toString()).slice(-65536)
   const matches=[...buf.matchAll(/"subject"\s*:\s*"([a-z0-9-]+(?:\.app)?\.(?:lhr\.life|localhost\.run|lhr\.rocks))"/gi)]
   const addr=matches.length?'https://'+matches.at(-1)[1]:''
   if(addr&&!addr.includes('admin.')&&addr+prefix!==url){
    url=addr+prefix;retry=2000
    writeFileSync(inviteFile,url)
    console.log('Гостевой адрес: '+url)
   }
  }
  ssh.stdout.on('data',read);ssh.stderr.on('data',()=>{})

  ssh.on('error',e=>console.error(e.message))
  ssh.on('close',()=>{clearTimeout(guard);url='';if(!closed){writeFileSync(inviteFile,'');setTimeout(connect,retry)}retry=Math.min(30000,retry*2)})
 }
 gateway.listen(0,'127.0.0.1',connect)
 const close=()=>{closed=true;url='';writeFileSync(inviteFile,'');tunnel?.kill();gateway.close();gateway.closeAllConnections()}
 const stop=()=>{close();process.exit()}
 process.once('SIGINT',stop);process.once('SIGTERM',stop)
 return Object.assign(()=>url,{close})
}




