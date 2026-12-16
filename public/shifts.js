// Два коротких задания. Длительность и выплату контролирует сервер.
export function taxi(root,{finish}){
 let x=0,y=0,moves=0,stops=0
 const route=[[3,1],[1,3],[4,4],[0,2]]
 const blocked=new Set([2,6,13,17,19])
 function draw(){
  root.innerHTML='<div class="card"><strong>Такси · '+stops+' / 4</strong><small>Нажимай соседние клетки и вези пассажиров к 📍. Объезжай ремонт. Для полной премии хватит 20 ходов.</small><div class="roads"></div><b>Ходов '+moves+'</b></div>'
  const field=root.querySelector('.roads')
  for(let i=0;i<25;i++){
   const j=i%5,k=Math.floor(i/5),button=document.createElement('button')
   const dest=j===route[stops][0]&&k===route[stops][1]
   button.textContent=blocked.has(i)?'🚧':dest?'📍':x===j&&y===k?'🚕':'·'
   button.disabled=blocked.has(i)||Math.abs(x-j)+Math.abs(y-k)!==1
   if(dest)button.className='selected'
   button.onclick=()=>{
    x=j;y=k;moves++
    if(dest)stops++
    if(stops===4){root.textContent='Все приехали!';finish(Math.min(1,20/moves))}
    else draw()
   }
   field.append(button)
  }
 }
 draw()
 return ()=>root.replaceChildren()
}
export function freelance(root,{finish}){
 const icons=['📁','✏️','📊','🔑','📸','💾']
 const cards=[...icons,...icons]
 for(let i=cards.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[cards[i],cards[j]]=[cards[j],cards[i]]
 }
 let last=null,pairs=0,turns=0,timer
 root.innerHTML='<div class="card"><strong>Фриланс · архив</strong><small>Найди шесть пар одинаковых файлов. За 12 попыток или меньше получишь полную премию.</small><div class="roads files"></div><b>Попыток 0</b></div>'
 const field=root.querySelector('.roads')
 for(const symbol of cards){
  const button=document.createElement('button')
  button.textContent='?'
  button.onclick=()=>{
   if(timer||button===last)return
   button.textContent=symbol
   if(!last){last=button;return}
   root.querySelector('b').textContent='Попыток '+(++turns)
   if(last.textContent===symbol){
    last.disabled=button.disabled=true;last.className=button.className='selected';last=null
    if(++pairs===6){root.textContent='Архив разобран!';finish(Math.min(1,12/turns))}
   }else timer=setTimeout(()=>{last.textContent=button.textContent='?';last=null;timer=null},620)
  }
  field.append(button)
 }
 return ()=>{clearTimeout(timer);root.replaceChildren()}
}
