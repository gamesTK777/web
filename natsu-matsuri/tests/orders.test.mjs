import test from 'node:test'
import assert from 'node:assert/strict'
import {orders,trays,judge,count,canTake,current,readBook} from '../kitchen/orders.mjs'
import {createCooking} from '../kitchen/service.mjs'
import {tako,yaki} from '../kitchen/hot.mjs'
import {cotton,banana} from '../kitchen/sweets.mjs'
import {ice,drink} from '../kitchen/cold.mjs'

// Make each order through the actual recipe clock and handoff. Only the
// rasterizer is stubbed. Draw along the middle strip of the banana.
function canvas(){
  const surface={toDataURL:()=>'',getContext:()=>ctx}
  const gradient=()=>({addColorStop(){}})
  const ctx=new Proxy({canvas:surface,globalAlpha:1,createLinearGradient:gradient,
    createRadialGradient:gradient,isPointInPath:(x,y)=>x>=50&&x<=160&&y>=30&&y<=335},
    {get:(o,k)=>o[k]??(()=>{})})
  return surface
}
function prepare(order,spice){
  const {id,level}=order
  const recipe={tako,ice,yaki,drink,cotton,banana}[id]
  const dishes=[],ctx=canvas().getContext('2d')
  const game=createCooking(id,recipe,{name:id,order,sfx(){},finish:d=>dishes.push(d)})
  let clock=0,step=0
  const send=(action,x,y,dt=.01)=>game.pointer(action,x,y,clock+=dt)
  const wait=sec=>game.draw(ctx,clock+=sec)
  const next=()=>{wait(.8);assert.equal(game.step,++step,order.key+' '+recipe.steps[step-1])}
  const drag=(x,y,u,v,dt=.2)=>{send('down',x,y);send('up',u,v,dt)}
  const tap=(x,y,dt=.04)=>drag(x,y,x,y,dt)
  const columns=[266,480,694]
  const rows=()=>{for(const y of [224,389])drag(266,y,694,y)}
  if(id==='tako'){
    for(const y of [224,389])for(const x of columns)tap(x,y,.65)
    next();rows();next();wait(.9);wait(.64)
    for(const y of [224,389])for(const x of columns)tap(x,y,.42)
    next()
    for(let i=0;i<6;i++){
      const flavor=level===2?i%3:level===1&&i>=3?1:0
      tap(98,188+115*flavor);tap(columns[i%3],i<3?224:389)
    }
  }else if(id==='yaki'){
    for(const x of [212,480,748])drag(x,391,x,209)
    next();rows();next()
    for(const x of columns)drag(x,397,x,174)
    next();rows();next()
    const hold=spice??[.9,.5,1.32][level]
    send('down',480,300);wait(hold/2);send('up',480,300,hold/2)
  }else if(id==='ice'){
    for(let i=0;i<=50;i++)send(i?'move':'down',735+130*Math.cos(i*Math.PI/10),298+130*Math.sin(i*Math.PI/10))
    send('up',605,298);next()
    const colors=level===0?2:3
    for(let i=0;i<colors;i++){tap(140,165+125*i);drag(308+344*i/colors,292,308+344*(i+1)/colors,292)}
    tap(820,451);next()
    send('down',342,295);send('move',407,230);send('move',480,295);send('move',553,230);send('up',618,295)
    for(let i=0;i<[0,1,3][level];i++)drag(140,249+106*i,388+92*i,260)
    tap(820,451)
  }else if(id==='drink'){
    const x=[480,220,740][level]
    drag(x,345,x,170);next()
    if(level)tap(166,level===1?289:402)
    drag(480,167,725,167);next()
    send('down',480,165);wait(.84);send('up',480,165,.86);next()
    send('down',730,330);wait(1);wait(1);wait(1);send('up',730,330,1)
  }else if(id==='cotton'){
    send('down',160,[301,166,436][level]);wait(.7);send('up',160,[301,166,436][level],.4);next()
    for(let i=0;i<=80;i++)send(i?'move':'down',480+300*Math.cos(i*Math.PI/20),304+126*Math.sin(i*Math.PI/20))
    send('up',780,304);next()
    tap(160,166+135*level);tap(388,170,.94);tap(572,170,.94)
  }else if(id==='banana'){
    drag(480,150,480,398);drag(480,150,480,398);next()
    drag(480,458,480,301);next()
    tap(160,166+135*level);drag(526,180,526,388);next()
    for(let i=0;i<=level;i++){tap(160,166+135*i);drag(538,150,482,455)}
    tap(785,434)
  }
  next()
  assert.equal(step,recipe.steps.length)
  assert.equal(dishes.length,0)
  tap(480,315);tap(480,315);wait(.95);wait(1)
  assert.equal(dishes.length,1,'one handoff')
  return dishes[0]
}

const wrong={
  tako:[{classic:5,negi:1},{classic:3,negi:2,mentai:1},{classic:2,negi:3,mentai:1}],
  ice:[{colors:1},{colors:3,toppings:0},{colors:3,toppings:2}],
  yaki:[{spice:.64},{spice:.65},{spice:1.19}],
  drink:[{flavor:0},{flavor:0,extra:0},{flavor:2,extra:1}],
  cotton:[{flavor:1,animal:1},{flavor:0,animal:0},{flavor:2,animal:1}],
  banana:[{flavor:2},{flavor:1,pens:1},{flavor:2,pens:2}]
}
const blank=()=>readBook(null)
const reload=book=>readBook(JSON.stringify(book))
const simulatedCanvas=t=>{globalThis.document={createElement:canvas};t.after(()=>{delete globalThis.document})}

test('全18注文で調理から手渡しまで。料理と点数を両方満たした初回にだけ新しい印が付く',t=>{
  simulatedCanvas(t)
  let book=blank()
  const rewards=[]
  assert.equal(new Set(orders.map(o=>o.key)).size,18)
  for(const o of orders){
    const dish=prepare(o)
    assert.equal(o.goal,[65,78,90][o.level])
    assert.equal(current(book,o.id),o)
    assert(canTake(book,o))
    if(o.level>0){
      assert(!canTake(blank(),o))
      assert(!judge(blank(),o,dish).pass)
    }
    const mismatch=judge(book,o,{detail:wrong[o.id][o.level],score:100})
    assert(!mismatch.matched&&!mismatch.pass,o.key)
    const low=judge(book,o,{...dish,score:o.goal-1})
    assert(low.matched&&!low.pass,o.key)
    assert.deepEqual(low.book,book)
    assert(judge(book,o,dish).pass,o.key+' '+JSON.stringify(dish.detail))
    const result=judge(book,o,{...dish,score:o.goal})
    assert(result.pass&&result.first)
    assert.equal(count(result.book),count(book)+1)
    if(result.reward>=0){
      rewards.push(count(result.book))
      assert.equal(result.book.tray,result.reward)
      assert.equal(trays[result.reward].need,count(result.book))
    }
    const repeat=judge(result.book,o,{...dish,score:100})
    assert(repeat.pass&&!repeat.first)
    assert.equal(repeat.reward,-1)
    const retry=judge(repeat.book,o,{...dish,score:o.goal})
    assert.equal(retry.book.best[o.key],100)
    assert.equal(count(retry.book),count(result.book))
    book=reload(retry.book)
    assert.deepEqual(book,retry.book)
  }
  assert.deepEqual(rewards,[1,6,12,18])
  assert.equal(count(book),18)
  for(const id of Object.keys(wrong))assert.equal(current(book,id).level,2)
})

test('焼きそばは緑の範囲と合格判定が注文ごとに変わる',t=>{
  simulatedCanvas(t)
  const list=orders.filter(o=>o.id==='yaki')
  for(const o of list){
    for(const [dt,level] of [[.53,1],[.91,0],[1.32,2]]){
      const dish=prepare(o,dt)
      assert.equal(dish.grades.at(-1).score,level===o.level?100:58)
      assert.equal(judge(blank(),o,dish).matched,level===o.level)
    }
    for(const [spice,level] of [[.35,-1],[.36,1],[.65,0],[1.19,0],[1.191,2]]){
      assert.equal(o.check({spice}),level===o.level)
    }
  }
})

test('保存データの欠損・飛び級・未解放のお盆は無効。有効な記録は保持',()=>{
  for(const raw of ['{','null','42','[]','{"best":null,"tray":"0"}'])assert.deepEqual(readBook(raw),blank())
  const bad={best:{'tako-0':65,'tako-1':77,'tako-2':100,'ice-0':'80','drink-0':90.5,'drink-1':95,'banana-0':101,'xx-0':100},tray:4}
  assert.deepEqual(reload(bad),{best:{'tako-0':65},tray:0})
  assert.equal(reload({...bad,tray:1}).tray,1)
  assert.equal(current(blank(),'unknown'),undefined)
})

test('存在しない注文・不正な点数・材料の不足では受賞できない',()=>{
  const o=orders.find(o=>o.key==='ice-0')
  for(const score of [150,65.1,NaN,Infinity,-1,null,'90'])assert(!judge(blank(),o,{score,detail:{colors:2}}).pass)
  for(const colors of [undefined,null,'2',Infinity,NaN])assert(!judge(blank(),o,{score:100,detail:{colors}}).pass)
  for(const unknown of [null,undefined,{...o,key:'unknown-0',id:'unknown'}]){
    assert(!canTake(blank(),unknown))
    assert(!judge(blank(),unknown,{score:100,detail:{colors:3}}).pass)
  }
  assert(!judge(blank(),o,{score:100}).pass)
})
