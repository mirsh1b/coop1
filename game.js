import {existsSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
async function data(name,fallback){
 const url=new URL('./public/addons/'+name+'.js', import.meta.url)
 return existsSync(url) ? (await import(url)).default : fallback
}
const goods=await data('goods',[
 ['iPhone 13 Pro','📱',32000,'Только экран моргает…'],['Горный велосипед','🚲',15000,'До метро доезжает быстрее меня.'],['Гитара','🎸',9300,'Соседи очень просили продать.'],['Монитор','🖥️',11500,'Поменял на проектор.'],['Ноутбук','💻',25500,'Для учёбы и танков.'],['Кофемашина','☕',8800,'Бодрит весь подъезд.'],['Игровая приставка','🎮',23000,'Уезжаю на дачу.'],['Наушники','🎧',4900,'В метро идеально.'],['Зеркалка','📷',18500,'Снял три свадьбы.'],['Синтезатор','🎹',12700,'Педаль в подарок.']
].map(([name,icon,value,quote],i)=>({name,icon,value,quote,seller:['Артур','Аня','Саша','Игорь','Лика'][i%5]})))
const events=await data('events',[
 ['Ночной переезд','Соседям надо занести диван на восьмой этаж.','Тащить',2300,'Соседи заплатили за каждый этаж.'],
 ['Кот у подъезда','Рыжему нужен дом и запас корма.','Забрать домой',-500,'Теперь у вас есть будильник на пять утра.'],
 ['Музыкальная пауза','Кафе ищет диджея на вечер.','Включить свой плейлист',1700,'Подпевала даже охрана.'],
 ['Крыша зовёт','Соседи зовут встречать рассвет.','Купить пиццу на всех',-800,'Наконец-то выдохнули.'],
 ['Домовой чат','Всему подъезду нужен новый интернет.','Настроить роутеры',3200,'У каждого этажа свой пароль.'],
 ['День района','Предлагают поработать в костюме пельменя.','Влезть в костюм',2600,'Вы попали в районную газету.']
].map(([title,text,label,cash,result])=>({title,text,choices:[{label,cash,energy:cash>0?-2:3,result},{label:'Остаться дома',cash:0,energy:1,result:'Перерыв тоже дело.'}]})))
export const shops=[['Кофе-автомат',15000,1100,'☕'],['Шаурма',36000,3000,'🌯'],['Пункт выдачи',65000,5500,'📦'],['Мастерская',98000,8500,'🛠️'],['Компьютерный клуб',155000,14200,'🖥️'],['Таксопарк',245000,24000,'🚕']]
export const jobs=[['Курьер',25,1500,1,'🚲'],['Ремонт',35,2650,2,'🔧'],['Такси',30,2050,2,'🚕'],['Фриланс',45,4100,3,'💻']]
const pick=a=>a[Math.floor(Math.random()*a.length)]
export const homes=[
 {name:'Стартовая квартира',cost:0,rent:750,bonus:0,rest:5},
 {name:'Квартира в центре',cost:48000,rent:1300,bonus:20,rest:7},
 {name:'Пентхаус',cost:165000,rent:2400,bonus:50,rest:10}
]
export function rate(s,p){return 1+.1*s.home+homes[(s.tier||1)-1].bonus/100+Math.min(.5,p.xp*.01)}
function offer(exclude=[],cheap=false){
 const pool=goods.filter(g=>!exclude.some(o=>o.name===g.name)&&(!cheap||g.value<15000))
 const g=pick(pool.length?pool:goods), quality=pick([35,48,60,74,85,96])
 return {...g,id:randomUUID(),quality,price:Math.round(g.value*(quality/100)*(0.71+Math.random()*.55)),fee:Math.ceil(g.value*(100-quality)*.0055),fixed:false}
}
function market(){
 const list=[]
 while(list.length<6)list.push(offer(list,list.length<2))
 return list
}
function dailyEvent(s){
 s.pastEvents??=[]
 const unseen=events.filter(e=>!s.pastEvents.includes(e.title))
 if(!unseen.length)s.pastEvents=[]
 const e=pick(unseen.length?unseen:events)
 s.pastEvents.push(e.title)
 return e
}
function check(v,msg='Действие недоступно'){if(!v)throw Error(msg)}
function note(s,msg){s.log.unshift(msg);s.log.length=Math.min(24,s.log.length)}
function pay(s,n){check(s.money>=n,'В кассе не хватает денег');s.money-=n}
function worth(o){return Math.round(o.value*o.quality/100)}
export function capital(s){return s.money+s.items.reduce((v,o)=>v+worth(o),0)+s.biz.reduce((v,n,i)=>v+n*shops[i][1]*.8,0)+s.stocks.reduce((v,a)=>v+a.qty*a.prices.at(-1),0)}
export function fresh(){
 const history={tier:1}
 return {day:1,t:0,money:30000,paused:false,over:false,log:['Старт • в кассе 30 000 ₽'],market:market(),items:[],biz:shops.map(()=>0),stocks:['ПельменьБанк','ГазМяс','КефирКоин'].map((name,i)=>({name,prices:[[750,731,785],[1340,1300,1240],[14,11,12]][i],qty:0})),event:dailyEvent(history),...history,home:0,
 players:['Влад','Юля'].map(name=>({name,energy:10,food:10,task:null,ready:false,earned:0,xp:0}))}
}
function start(p,title,time,energy,extra={}){
 check(p.energy>=energy,'Нужен отдых')
 check(!energy||p.food>0,'Сначала перекуси')
 p.energy-=energy
 if(energy)p.food--
 p.task={title,time,left:time,id:randomUUID(),...extra}
}
function endDay(s){
 const rev=s.biz.reduce((v,n,i)=>v+shops[i][2]*n,0)
 const rent=homes[(s.tier||1)-1].rent
 s.money+=rev-rent
 note(s,'День '+s.day+' • бизнес +'+rev+' ₽, аренда −'+rent+' ₽')
 for(const p of s.players){p.ready=false;p.energy=10;p.food=Math.min(10,p.food+4)}
 if(s.day===30){s.over=true;note(s,capital(s)>=1e6?'Миллион взят!':'Месяц завершён');return}
 s.day++;s.t=0;s.event=dailyEvent(s);s.market=market()
}
export function tick(s){
 if(s.over||s.paused)return
 s.t++
 for(const p of s.players){
  const task=p.task
  if(!task||--task.left>0)continue
  if(task.rest)p.energy=Math.min(10,p.energy+homes[(s.tier||1)-1].rest)
  if(task.item){
   const o=s.items.find(o=>o.id===task.item)
   o.fixed=true;o.quality=100;delete o.lock
  }
  if(task.base){
   const sum=Math.round(task.base*(1+(task.score||0)*.55))
   p.earned+=sum;p.xp++;s.money+=sum
   note(s,p.name+' • '+task.title+' +'+sum+' ₽')
  }else note(s,p.name+' • '+task.title+' ✓')
  p.task=null
 }
 if(s.t%15===0)for(const [i,a] of s.stocks.entries()){
  a.prices.push(Math.max(2,Math.round(a.prices.at(-1)*(1+(Math.random()-.5)*[.08,.16,.38][i]))))
  if(a.prices.length>120)a.prices.shift()
 }
 if(s.t%45===0){if(s.market.length===6)s.market.shift();s.market.push(offer(s.market))}
 if(s.t>=300)endDay(s)
}
export function act(s,i,{action:a,id,n}){
 const p=s.players[i],q=s.players[1-i]
 check(!s.over,'Месяц завершён')
 if(a==='pause'){s.paused=!s.paused;return}
 check(!s.paused,'Сначала сними паузу')
 if(a==='move'){
  s.tier??=1
  const target=homes[s.tier]
  check(target&&id===s.tier+1,'Проверь уровень квартиры')
  if(s.moving===i){delete s.moving;return}
  check(s.money>=target.cost,'К переезду надо ещё накопить')
  if(s.moving==null){s.moving=i;return}
  pay(s,target.cost);s.tier++;delete s.moving
  note(s,'Новоселье • '+target.name+' −'+target.cost+' ₽')
  return
 }
 if(a==='score'){
  check(p.task?.id===id&&p.task?.job!=null&&p.task.score==null&&Number.isFinite(n)&&n>=0&&n<=1)
  p.task.score=n;return
 }
 if(a==='ready'){
  check(!p.task,'Дождись конца задания')
  p.ready=!p.ready
  if(q.ready&&p.ready)endDay(s)
  return
 }
 if(a==='eat'){check(p.food<10,'Уже сыт');pay(s,230);p.food=Math.min(10,p.food+5);return}
 if(a==='event'){
  const c=s.event?.choices[n]
  check(s.event&&s.event.title===id&&[0,1].includes(n)&&c&&p.energy+c.energy>=0,'Проверь энергию и событие')
  if(c.cash<0)pay(s,-c.cash);else s.money+=c.cash
  p.energy=Math.min(10,p.energy+c.energy);note(s,p.name+' • '+c.result+' ('+c.cash+' ₽)');s.event=null;return
 }
 if(['buyStock','sellStock'].includes(a)){
  const b=s.stocks[id];check(Number.isInteger(id)&&b&&[1,10,100].includes(n))
  const cost=n*b.prices.at(-1)
  if(a==='buyStock'){pay(s,cost);b.qty+=n}else{check(b.qty>=n,'Мало акций');b.qty-=n;s.money+=cost}
  note(s,p.name+' • '+b.name+' '+(a==='buyStock'?'−':'+')+cost+' ₽');return
 }
 if(a==='shop'){
  check(Number.isInteger(id)&&shops[id]&&s.biz[id]<3)
  pay(s,shops[id][1]);s.biz[id]++;note(s,p.name+' • '+shops[id][0]+' −'+shops[id][1]+' ₽');return
 }
 if(a==='home'){
  check(s.home<3&&s.home===id);pay(s,[3500,12000,35000][id]);s.home++;note(s,'Дом улучшен • бонус к сменам +'+s.home*10+'%');return
 }
 if(['buy','haggle','inspect'].includes(a)){
  const o=s.market.find(x=>x.id===id);check(o,'Лот уже ушёл')
  if(a==='buy'){
   check(s.items.length<15,'Освободи место в вещах');pay(s,o.price);s.market.splice(s.market.indexOf(o),1);s.items.push(o)
   note(s,p.name+' • '+o.name+' −'+o.price+' ₽')
  }else if(a==='inspect'){check(!o.seen);o.seen=true}
  else{
   check(!o.tried);o.tried=true
   if(Math.random()<(i===0?.85:.55)){o.price=Math.round(o.price*.83);note(s,'Скидка 17% • '+o.name)}
   else {s.market.splice(s.market.indexOf(o),1);note(s,'Продавец снял лот • '+o.name)}
  }
  return
 }
 if(a==='sell'){
  const o=s.items.find(x=>x.id===id);check(o&&!o.lock)
  s.money+=worth(o);s.items.splice(s.items.indexOf(o),1);note(s,p.name+' • '+o.name+' +'+worth(o)+' ₽');return
 }
 check(!p.task&&!p.ready,'Сначала закончи смену или отмени сон')
 if(a==='fix'){
  const o=s.items.find(x=>x.id===id);check(o&&!o.fixed&&!o.lock)
  const fee=Math.ceil(o.fee*(i===1?.7:1))
  check(s.money>=fee,'Не хватает на детали')
  start(p,'Ремонт вещи',30,2,{item:id});pay(s,fee);o.lock=true
 }else if(a==='job'){
  check(Number.isInteger(id)&&jobs[id])
  const [title,time,payRate,energy]=jobs[id]
  start(p,title,time,energy,{job:id,base:Math.round(payRate*rate(s,p))})
 }else if(a==='rest')start(p,'Отдых',17,0,{rest:true})
 else if(a==='team'){
  if(s.invite===i){delete s.invite;return}
  check(p.food&&p.energy>=2,'Нужны еда и 2 энергии')
  if(s.invite===1-i){
   check(!q.ready&&!q.task&&q.food&&q.energy>=2,'Напарник пока занят')
   for(const u of s.players)start(u,'Переезд',40,2,{base:5100})
   delete s.invite
  }else s.invite=i
 }else throw Error('Нет такого действия')
 if(a!=='team'&&s.invite===i)delete s.invite
}
