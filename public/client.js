import {scene} from './effects.js'
const guest=/^\/[0-9a-f]{36}\/$/.test(location.pathname)
const baseURL=()=>new URL('.',location.href).href
if(guest){
 document.querySelectorAll('article .row,article [data-act=create]').forEach(x=>x.hidden=true)
 document.querySelector('article small').textContent='Гостевой вход. Введи код комнаты ведущего.'
}
const $=q=>document.querySelector(q), box=$('#content')
const rub=n=>Math.round(n).toLocaleString('ru-RU')+' ₽', sign=n=>(n>0?'+':'')+n
const btn=(label,action,id='',n='',cls='')=>`<button class="${cls}" data-act="${action}" data-id="${id}" data-n="${n}">${label}</button>`
const link=(label,page,id='',cls='')=>`<button class="${cls}" data-page="${page}" data-id="${id}">${label}</button>`
const row=(...x)=>'<div class="row">'+x.join('')+'</div>',card=(...x)=>'<div class="card">'+x.join('')+'</div>'
const bar=(n,c='var(--mint)')=>`<div class="bar"><i style="width:${Math.min(100,Math.max(0,n))}%;background:${c}"></i></div>`
const names={home:'Дом',jobs:'Подработка',apps:'Телефон',biz:'Бизнес',items:'Вещи',goals:'Цели',market:'Барахолка',lot:'Барахолка',event:'Событие',bank:'Операции',stocks:'Биржа',settings:'Комната',game:'Смена',end:'Итоги месяца'}
const sections=[['home','🏠'],['jobs','🏙️','Город'],['apps','📱'],['biz','💼'],['items','📦'],['goals','🏆']]
let role=0,auth,world,s,p,page='apps',detail='',busy=false,timeout,cleanup,stamp='',audioOn=false
import {taxi,freelance} from './shifts.js'
const plugins={taxi,freelance}
let queued,disconnected=false
function sound(e){if(audioOn)plugins.sound?.(e,.35)}
function toast(t){clearTimeout(timeout);$('#toast').textContent=t;$('#toast').hidden=false;timeout=setTimeout(()=>$('#toast').hidden=true,3200)}
const saved=JSON.parse(localStorage.lyam||'null')
if(saved)$('#resume').innerHTML=btn('Продолжить · '+saved.code,'resume','','','primary')
const hash=location.hash.slice(1).toUpperCase()
if(/^[A-F0-9]{10}$/.test(hash))$('#code').value=hash
function go(next,id=''){
 cleanup?.();cleanup=null;stamp='';page=next;detail=id;box.scrollTop=0;paint()
 if(innerWidth<801&&next!=='home')$('aside').scrollIntoView({block:'nearest'})
}
async function request(action,id,n){
 if(busy){
  if(action!=='sync'&&auth&&(!queued||action==='score'))queued=[action,id,n]
  else if(action!=='sync')toast('Ждём ответ сервера…')
  return
 }
 busy=true
 const slow=setTimeout(()=>{
  if(auth)$('#signal').textContent='◌ Ждём сеть…'
  else toast('Подключаемся…')
 },1800)
 try{
  const args=action==='resume'?saved:action==='join'?{code:$('#code').value.trim().toUpperCase()}:action==='create'?{role}:auth
  const resp=await fetch('api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...args,action:action==='resume'?'sync':action,id,n}),signal:AbortSignal.timeout(12000)})
  const data=await resp.json()
  clearTimeout(slow)
  if(data.error){
   if(auth&&data.error==='Сессия истекла'){
    $('#signal').textContent='○ Сессия закрыта'
    toast('Место открыто в другом браузере. Выйди через ⚙ → В меню.')
   }else{toast(data.error);sound('error')}
   return
  }
  if(disconnected){disconnected=false;toast('Снова на связи')}
  else if(!auth)$('#toast').hidden=true
  const before=s
  if(world?.inviteURL&&data.inviteURL&&world.inviteURL!==data.inviteURL)toast('Адрес изменился. Скопируй свежую ссылку в настройках.')
  world=data;s=data.s;role=data.role;p=s.players[role]
  if(!auth){
   auth={role,key:data.key,code:data.code};localStorage.lyam=JSON.stringify(auth)
   $('#lobby').hidden=true;$('main').hidden=false
   page=action==='create'?'settings':'apps';paint()
   Promise.all(data.addons.map(async name=>{try{plugins[name]=(await import('./addons/'+name+'.js')).default}catch{toast('Не загрузился модуль '+name)}})).then(()=>paint())
   setInterval(()=>request('sync'),1200)
  }
  if(before&&before.log[0]!==s.log[0]){toast(s.log[0]);if(s.money>before.money)sound('cash')}
  if(before&&before.day!==s.day){sound('day');toast('День '+s.day+' • '+s.log[0])}
  if(s.over&&!before?.over){sound('win');go('end')}
  else if(action==='job')go('game')
  else if(action==='buy'||action==='fix')go('items')
  else if(action==='event')go('bank')
  else if(page==='game'&&!p.task)go('jobs')
  else paint()
 }catch(err){
  console.error(err)
  queued=null
  if(auth){disconnected=true;$('#signal').textContent='○ Переподключение…'}
  toast(guest?'Проверь интернет. Если адрес сменился, попроси свежую ссылку.':'Нет связи. Проверь сервер.')
 }finally{
  clearTimeout(slow)
  busy=false
  if(queued){const next=queued;queued=null;request(...next)}
 }
}
$('form').onsubmit=e=>{e.preventDefault();request('join')}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const {act:a,page:to,id,n,role:r}=b.dataset
 if(r!==undefined){role=+r;document.querySelectorAll('[data-role]').forEach(x=>x.classList.toggle('selected',+x.dataset.role===role));return}
 if(b.id==='back'){go(({lot:'market',game:'jobs',market:'apps',stocks:'apps',bank:'apps',event:'apps',apps:'home'})[page]||'apps');return}
 if(to){sound('click');go(to,id);return}
 if(!a)return
 if(a==='offline'&&!confirm('Отключить интернет для всех комнат? Для нового подключения понадобится перезапустить сервер.'))return
 if(a==='copy'){
  const url=(world.inviteURL||baseURL())+'#'+world.code
  const manual=()=>window.prompt('Скопируй ссылку для второго игрока',url)
  if(navigator.clipboard)navigator.clipboard.writeText(url).then(()=>toast('Ссылка скопирована')).catch(manual)
  else manual()
  return
 }
 if(a==='exit'){location.href=baseURL();location.reload();return}
 if(a==='audio'){audioOn=!audioOn;plugins.sound(audioOn?'on':'off',.35);paint();return}
 sound('click')
 request(a,a==='event'?s.event?.title:['move','job','shop','home','buyStock','sellStock'].includes(a)?Number(id):id,n===''?undefined:Number(n))
})
function paint(){
 $('.scene').className='scene up'+s.home+' '+(s.t<85?'morning':s.t<160?'':s.t<220?'dusk':'night')
 const time=(480+Math.floor(s.t*3.2))%1440
 $('#day').textContent='📅 День '+s.day+' / 30'
 $('#clock').textContent=(time<1200?'☀ ':'🌙 ')+String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0')
 $('#balance').textContent=rub(s.money)
 $('#goal').innerHTML='<div class="between">Цель 1 000 000 ₽ <b>'+Math.floor(world.capital/1e4)+'%</b></div>'+bar(world.capital/1e4)
 $('#pause').textContent=s.paused?'▶':'Ⅱ'
 $('#cover').hidden=!s.paused
 $('#news').hidden=!s.event||s.over;$('#news').textContent='✉ '+(s.event?.title||'')
 $('#invite').hidden=(s.invite==null&&s.moving==null)||s.over;$('#invite').textContent=s.invite===role?'Ждём напарника':'🤝 Вместе на смену'
 $('#who').textContent=p.name+' · '+world.code
 $('#signal').textContent=world.online[1-role]?'● Вдвоём':'○ Один в сети'
 const meter=(t,n,c)=>`<div class="meter">${t}<div class="bar"><i style="--pct:${n*10}%;--c:${c}"></i></div>${n}/10</div>`
 $('#players').innerHTML=s.players.map((u,i)=>`<div class="player p${i} ${i===role?'me':''}" style="--accent:var(--${i?'gold':'mint'})"><div class="avatar"></div><div class="stats"><strong>${u.name} <b>· ${!world.online[i]?'Не в сети':u.task?u.task.title+' '+u.task.left+'с':u.ready?'Ждёт утра':i===role?names[page]:'На связи'}</b></strong>${meter('⚡ Силы',u.energy,'var(--mint)')}${meter('🍴 Еда',u.food,'var(--gold)')}</div></div>`).join('')
 const group=({game:'jobs',market:'apps',lot:'apps',bank:'apps',stocks:'apps',event:'apps',end:'goals'})[page]||page
 const nav=sections.map(([key,icon,label])=>link('<span>'+icon+'</span>'+(label||names[key]),key,'',key===group?'selected':'')).join('')
 if($('nav').dataset.page!==group){$('nav').innerHTML=nav;$('nav').dataset.page=group}
 $('#title').textContent=names[page]
 scene(world,page)
 if(page==='game'&&p.task?.job!=null&&!s.over){mini();return}
 const html=panel()
 if(stamp!==html){
  const pos=box.scrollTop;cleanup?.();cleanup=null;box.innerHTML=html;stamp=html;box.scrollTop=pos
  if($('#chart')&&plugins.chart)cleanup=plugins.chart($('#chart'),s.stocks[+detail||0].prices)
 }
}
function panel(){
 const q=s.players[1-role],t=p.task
 const info=card('<strong>'+p.name+' · '+(role?'ремонт дешевле на 30%':'шанс скидки 85%')+'</strong>',row(btn('🍕 Еда · 230 ₽','eat'),btn('Отдых · 17 с','rest')))
 const current=t?card('<strong>'+t.title+' · '+t.left+' с</strong>',bar(100-100*t.left/t.time),t.job!=null?link('К заданию','game'):''):'' 
 switch(page){
 case 'settings':return card('Код для второго игрока','<b class="big">'+world.code+'</b>',guest?'Гостевое подключение':btn('Скопировать ссылку','copy','','','primary'),world.inviteURL?'<small>Интернет подключён. Отправь ссылку только напарнику. Если адрес изменится, скопируй новую ссылку здесь.</small>'+btn('Отключить интернет','offline','','','subtle'):guest?'<small>При потере связи открой свежую ссылку ведущего.</small>':'<em>Локальная игра. Для интернета запусти Internet.cmd.</em>')+info+link('Открыть телефон →','apps','','primary')+(plugins.sound?btn(audioOn?'Выключить музыку':'Включить музыку','audio'):'')+btn('В меню','exit')+'<small>Автосохранение включено. В этом браузере запоминается последняя комната.</small>'
 case 'apps':return current+'<div class="grid">'+[['market','🛍️'],['jobs','🛵'],['stocks','📈'],['bank','💳'],['event','✉️'],['settings','⚙️']].map(([key,ico])=>link('<span>'+ico+'</span>'+names[key],key)).join('')+'</div>'+info+card('<small>Последняя операция</small>',s.log[0])
 case 'home':{
  const cur=s.homes[s.tier-1],dest=s.homes[s.tier]
  return card('<strong>'+cur.name+' · '+s.tier+'/3</strong>','Смены +'+(cur.bonus+10*s.home)+'% · отдых +'+cur.rest+' ⚡','<small>Аренда '+rub(cur.rent)+' / день</small>')+
   (dest?card('<strong>Переезд · уровень '+(s.tier+1)+'</strong>','Цена '+rub(dest.cost)+' · аренда '+rub(dest.rent),'Смены +'+dest.bonus+'% · отдых +'+dest.rest+' ⚡','<small>Разовый расход из общей кассы. Нужны оба голоса. Оборудование остаётся с вами.</small>',btn(s.moving===role?'Отозвать предложение':s.moving!=null?'Подтвердить переезд':'Предложить переезд','move',s.tier+1,'','primary')):'')+
   info+card('<strong>Оборудование · '+s.home+'/3</strong>','Бонус к оплате смен +'+10*s.home+'%',s.home<3?btn(['Новый стол','Новый ПК','Мастерская'][s.home]+' · '+rub([3500,12000,35000][s.home]),'home',s.home):'Всё куплено')+card('До утра '+(300-s.t)+' с','<small>Новый день вернёт силы и 4 еды. Для раннего сна нужны оба голоса.</small>',btn(p.ready?'Отменить сон':q.ready?'Тоже лечь спать':'Лечь спать','ready'))+link('Комната и настройки','settings')
 }
 case 'jobs':case 'game':return current+card('<strong>🤝 Переезд вдвоём</strong>','40 с · 2 ⚡ · 5 100 ₽ каждому',btn(s.invite===role?'Отозвать приглашение':s.invite!=null?'Принять приглашение':'Позвать напарника','team','','','primary'))+world.jobs.map(([title,time,base,energy,icon],i)=>btn(icon+' '+title+' · '+time+' с<br><small>'+energy+' ⚡ · от '+rub(base*(1+s.home*.1+s.homes[s.tier-1].bonus/100+Math.min(.5,p.xp*.01)))+'</small>','job',i)).join('')+info
 case 'market':return '<small>Общий рынок · новый лот каждые 45 с</small>'+s.market.map(o=>link('<span>'+o.icon+'</span><div>'+o.name+'<b>'+rub(o.price)+'</b></div><em>›</em>','lot',o.id,'listing')).join('')+link('Открыть вещи →','items')
 case 'lot':{
  const o=s.market.find(x=>x.id===detail)
  if(!o)return card('Лот уже снят.',link('К объявлениям','market'))
  return '<div class="product">'+o.icon+'</div><strong class="big">'+o.name+'</strong><b class="price">'+rub(o.price)+'</b><small>На рынке ≈ '+rub(o.value)+'</small>'+card('👤 '+o.seller,'<p class="chip">'+o.quote+'</p>',o.seen?'Состояние '+o.quality+'% · сейчас стоит '+rub(o.value*o.quality/100)+'<br>Детали '+rub(Math.ceil(o.fee*(role?.7:1))):'')+row(o.seen?'':btn('Осмотреть','inspect',o.id),o.tried?'<b>−17%</b>':btn('Сбить цену','haggle',o.id))+btn('Купить','buy',o.id,'','primary')+'<small>При неудачном торге продавец снимет объявление.</small>'
 }
 case 'items':return '<small>Общие вещи · '+s.items.length+'/15</small>'+s.items.map(o=>card(o.icon+' '+o.name+' · '+o.quality+'%','<small>Покупка '+rub(o.price)+' · целый '+rub(o.value)+'</small>',o.lock?'На ремонте':(o.fixed?'':btn('Починить · '+rub(Math.ceil(o.fee*(role?.7:1))),'fix',o.id))+btn('Продать · '+rub(o.value*o.quality/100),'sell',o.id,'','primary'))).join('')+link('На барахолку','market')
 case 'biz':return '<b>Доход в день '+rub(s.biz.reduce((v,n,i)=>v+n*world.shops[i][2],0))+'</b><small>Выплата утром. В капитал входит 80% цены покупки.</small>'+world.shops.map(([name,price,rev,icon],i)=>card(icon+' '+name+' × '+s.biz[i],'<b>+'+rub(rev)+' / день</b>',s.biz[i]<3?btn('Открыть · '+rub(price),'shop',i):'Максимум')).join('')
 case 'bank':return '<b class="big">'+rub(s.money)+'</b>'+s.log.map(x=>card('<p>'+x+'</p>')).join('')
 case 'event':return s.event?card('<strong class="big">'+s.event.title+'</strong>',s.event.text,...s.event.choices.map((c,i)=>btn(c.label+'<br><small>'+sign(c.cash)+' ₽ · '+sign(c.energy)+' ⚡</small>','event','',i)),'<small>Выбор общий. Силы меняются у того, кто отвечает.</small>'):card('На сегодня всё!',link('История операций','bank'))
 case 'stocks':{
  const i=+detail||0,a=s.stocks[i],h=a.prices,m=Math.min(...h),d=Math.max(...h)-m||1
  return row(...s.stocks.map((v,j)=>link(v.name.slice(0,5), 'stocks',j,i===j?'selected subtle':'subtle')))+card(a.name,'<b class="big">'+rub(h.at(-1))+'</b>',plugins.chart?'<div id="chart"></div>':'<svg class="spark" viewBox="0 0 220 100"><polyline fill="none" stroke="#71f6bc" stroke-width="3" points="'+h.map((n,k)=>k*220/(h.length-1)+','+(95-90*(n-m)/d)).join(' ')+'"/></svg>','В портфеле '+a.qty+' шт.')+[1,10,100].map(n=>row(btn('Купить '+n,'buyStock',i,n),btn('Продать '+n,'sellStock',i,n))).join('')+'<small>Курс меняется каждые 15 с.</small>'
 }
 default:return card('<strong class="big">'+(s.over?world.capital>=1e6?'Миллионеры!':'Месяц завершён':'Капитал команды')+'</strong>','<b class="price">'+rub(world.capital)+'</b>',bar(world.capital/10000),'До цели '+rub(Math.max(0,1e6-world.capital)),'<small>Касса + вещи по состоянию + акции + 80% цены бизнеса. Итог в конце 30-го дня.</small>')+s.players.map(u=>card(u.name+' · смен '+u.xp,'Заработок на сменах '+rub(u.earned))).join('')+link('История операций','bank')+(s.over?btn('В меню','exit'):'')
 }
}
function mini(){
 const t=p.task,tag=t.id+':'+t.score+':'+s.paused
 if(stamp!==tag){
  cleanup?.();cleanup=null;stamp=tag
  box.innerHTML=card('<div class="between">'+t.title+'<b id="timer"></b></div>','<small>Ставка '+rub(t.base)+' · бонус до 55%</small>')+'<div id="play"></div>'
  const root=$('#play')
  if(s.paused){root.textContent='Пауза';return}
  if(t.score!=null)root.innerHTML=card('Бонус +'+rub(t.base*.55*t.score),'Оплата в конце смены.',link('Открыть телефон','apps'))
  else{
   const finish=score=>{if(p.task?.id===t.id&&(p.task.left>1||score>0))request('score',t.id,score)}
   const fn=plugins[['courier','repair','taxi','freelance'][t.job]]
   if(fn)cleanup=fn(root,{level:Math.min(3,1+Math.floor(p.xp/6)),seconds:t.left,finish})
   else{
    let round=0,hits=0
    function next(){
     const a=3+Math.floor(Math.random()*17),b=2+Math.floor(Math.random()*9),v=t.job===3?a*b:a+b
     root.innerHTML=card('Счёт заказа · '+(round+1)+'/5','<strong class="big">'+a+(t.job===3?' × ':' + ')+b+' = ?</strong>',...[v,v-2,v+3,v+1].sort(()=>Math.random()-.5).map(x=>'<button>'+x+'</button>'))
     root.querySelectorAll('button').forEach(button=>button.onclick=()=>{if(+button.textContent===v)hits++;if(++round===5){root.textContent='Готово';finish(hits/5)}else next()})
    }
    next()
   }
  }
 }
 if($('#timer'))$('#timer').textContent=t.left+' с'
}




