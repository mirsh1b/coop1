const layers={}
let previous,movingRoot
let revision=0,shownRevision=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const source=tier=>tier===1?'room.webp':'room'+tier+'.webp'
export function scene(world,page){
 const {s,role,capital}=world
 const tier=s.tier||1
 const photo=document.querySelector('.scene>img')
 const rev=++revision
 let swapped=false
 const snap={tier,role,page,capital,money:s.money,minute:480+Math.floor(s.t*3.2),players:s.players,
  over:s.over,paused:s.paused,reduced:reduced.matches,day:s.day,event:s.event?.title||'',
  anchors:{window:[[.426,.048,.28,.393],[.406,.047,.305,.389],[.23,.09,.74,.38]][tier-1],
   cat:[.508,.787,.112,.117],faces:[[.219,.446],[.781,.432]],phone:[.254,.503],desk:[.846,.536]},
  swap(){
   // Переезды в очереди показываются по порядку, уже показанный адрес не откатывается.
   if(swapped||rev<shownRevision)return
   swapped=true
   shownRevision=rev
   if(photo.getAttribute('src')!==source(tier))photo.src=source(tier)
  }}
 if(!previous){
  snap.swap()
  for(const name of world.motion||[]){
   import('./motion/'+name+'.js').then(({default:mount})=>{
    if(!previous)return
    const root=document.createElement('div')
    const screen=['phone','rewards'].includes(name)
    root.style.cssText='pointer-events:none;inset:0;position:'+(screen?'fixed':'absolute')+';z-index:'+(screen?15:name==='moving'?9:1)
    root.className='effect-'+name
    document.querySelector(screen?'body':'.scene').append(root)
    try{
     const layer=mount(root,previous)
     if(name==='moving'){
      if(typeof layer?.update!=='function'){
       layer?.destroy?.()
       throw new TypeError('Некорректный модуль переезда')
      }
      movingRoot=root
     }
     layers[name]=layer
    }catch(err){
     root.remove()
     throw err
    }
    if(name==='weather')document.querySelector('.rain').hidden=true
   }).catch(console.error)
  }
 }else{
  // Подключённый moving сам переключает фон: в середине, а при паузе
  // или reduced motion сразу. Таймер не должен обгонять его очередь.
  if(tier!==previous.tier&&!layers.moving)snap.swap()
  for(const [name,layer] of Object.entries(layers)){
   try{layer.update(snap,previous)}catch(err){
    if(name==='moving'){
     delete layers.moving
     try{layer.destroy?.()}catch(cleanupError){console.error(cleanupError)}
     movingRoot?.remove()
     movingRoot=undefined
     if(!swapped&&photo.getAttribute('src')!==source(tier))snap.swap()
    }
    console.error(err)
   }
  }
 }
 if(s.moving!=null&&previous?.moving==null&&tier<3){
  const preload=new Image();preload.src=source(tier+1)
 }
 previous={...snap,moving:s.moving}
}

