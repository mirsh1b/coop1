import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,act,tick,capital,shops} from './game.js'

test('Один лот, общие деньги, блокировка на время ремонта',()=>{
 const s=fresh();s.money=100000
 const o=s.market[0],id=o.id
 act(s,0,{action:'buy',id})
 assert.throws(()=>act(s,1,{action:'buy',id}))
 act(s,1,{action:'fix',id})
 assert.throws(()=>act(s,0,{action:'sell',id}))
 for(let i=0;i<30;i++)tick(s)
 act(s,0,{action:'sell',id})
 assert.equal(s.money,100000-o.price-Math.ceil(o.fee*.7)+o.value)
})
test('Совместная смена, пауза, оплата ровно раз',()=>{
 const s=fresh()
 for(const i of [0,1])act(s,i,{action:'team'})
 act(s,0,{action:'pause'});tick(s);assert.equal(s.t,0)
 act(s,1,{action:'pause'})
 for(let i=0;i<41;i++)tick(s)
 assert.equal(s.money,40200)
})
test('Нельзя продать чужие акции или увеличить бонус повторно',()=>{
 const s=fresh()
 assert.throws(()=>act(s,0,{action:'sellStock',id:0,n:1}))
 act(s,1,{action:'job',id:0})
 const id=s.players[1].task.id
 act(s,1,{action:'score',id,n:1})
 assert.throws(()=>act(s,1,{action:'score',id,n:1}))
 for(let i=0;i<25;i++)tick(s)
 assert.equal(s.money,32325)
})
test('Месяц за 9000 секунд. Активная пара может выиграть',()=>{
 const s=fresh()
 for(let day=1;day<=30;day++){
  for(let k=0;k<300;k++){
   if(k%50===0&&k<200)for(const i of [0,1])act(s,i,{action:'job',id:1})
   if(k===240&&s.money>shops[1][1]+750&&s.biz[1]<2)act(s,0,{action:'shop',id:1})
   tick(s)
  }
  assert.equal(s.over,day===30)
 }
 assert.ok(capital(s)>=1e6)
 assert.throws(()=>act(s,0,{action:'rest'}))
})
test('На старте без работы цель недостижима',()=>{
 const s=fresh()
 for(let k=0;k<9000;k++)tick(s)
 assert.equal(capital(s),7500)
})

test('На месяц хватает разных событий, на рынке есть два доступных лота',()=>{
 const s=fresh(),titles=new Set()
 for(let day=1;day<=30;day++){
  titles.add(s.event.title)
  assert.equal(new Set(s.market.map(o=>o.name)).size,6)
  assert.ok(s.market.filter(o=>o.value<15000).length>=2)
  for(const i of [0,1])act(s,i,{action:'ready'})
 }
 assert.equal(titles.size,30)
})
test('Переезд требует двух согласий, однократной оплаты и сохраняется',()=>{
 const s=fresh();s.money=300000
 const approve={action:'move',id:2}
 act(s,0,approve);act(s,0,approve);assert.equal(s.tier,1)
 act(s,1,approve);act(s,0,approve)
 assert.equal(s.money,252000);assert.equal(s.tier,2)
 assert.throws(()=>act(s,1,approve))
 for(const i of [0,1])act(s,i,{action:'move',id:3})
 assert.equal(s.money,87000)
 const copy=JSON.parse(JSON.stringify(s))
 for(let i=0;i<300;i++)tick(copy)
 assert.equal(copy.money,84600);assert.equal(copy.tier,3)
})
