// Deterministic smoke tests for the same public pointer/draw API as games.mjs.
// Probe drawn rope endpoints and sprite positions; never read hidden game state.
import {test} from 'node:test'
import assert from 'node:assert/strict'
let seed=77071
Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32)
const canvas=()=> {
  let x=0,y=0,stack=[],curve=[]
  return new Proxy({
    sprites:[],cords:[],save(){stack.push([x,y])},restore(){[x,y]=stack.pop()},
    translate(a,b){x+=a;y+=b},
    drawImage(img,sx,sy){if(img instanceof Image)this.sprites.push({sx,sy,x,y})},
    beginPath(){curve=[]},lineTo(a,b){curve.push([a,b])},
    bezierCurveTo(...args){curve.push(args)},
    stroke(){if(this.lineWidth===18)this.cords.push(curve)},
  },{get(obj,k){return obj[k]??(()=>({addColorStop(){}}))}})
}
globalThis.document={createElement(){return {getContext:canvas}}}
let loaded=true
globalThis.Image=class{get naturalWidth(){return loaded?1254:0}}
const {lottery,mole}=await import('../games/tap.mjs')
function start(fn){
  const gains=[],ends=[]
  const obj=fn({sfx(){},end(t,text){ends.push(text)},gain(x,y,value){gains.push(value)}})
  function frame(t){const c=canvas();const [count,tip]=obj.draw(c,t,1/60);return {c,count,tip}}
  return {gains,ends,frame,input:obj.pointer}
}
test('100 starts × three draws. Each prize maps to one visible tag. Cancellation, stray taps and repeat events do not consume draws.',()=>{
  for(let i=0;i<100;i++){
    const {gains,ends,frame,input}=start(lottery)
    for(let turn=0;turn<3;turn++){
      const now=turn*2
      const {c}=frame(now)
      assert.equal(c.cords.length,5)
      const anchors=c.cords.map(curve=>curve.at(-1)[0])
      assert.deepEqual(anchors.slice().sort((a,b)=>a-b),[150,315,480,645,810])
      const cat=c.sprites.find(({sx,sy})=>sx===22&&sy===10)
      const item=c.cords.find(a=>a[0][0]===cat.x)
      assert.equal(item.filter(p=>p.length===6).length,turn+2)
      const x=item.at(-1)[0]
      input('down',x,120,now)
      input('move',x,455,now)
      input('cancel',x,455,now)
      input('up',x,455,now)
      input('down',x,170,now)
      input('up',x,312,now)
      assert.match(frame(now).count,new RegExp('残り '+(3-turn)+' 回'))
      if(turn===1){
        input('down',cat.x,160,now)
        input('move',x,404,now)
        input('up',x,476,now)
      }else input('down',x,476,now)
      for(let j=0;j<20;j++)input('down',150,437,now+.03*j)
      frame(now+.49);frame(now+.51)
      assert.equal(gains.length,turn+1)
    }
    frame(8);frame(9)
    assert.deepEqual(gains,[100,100,100]);assert.equal(ends.length,1)
  }
})
test('moles can be hit in midair and earn exactly 900 points with double taps ignored',()=>{
  const {gains,ends,frame,input}=start(mole)
  let last=-2
  for(let n=0;n<3000&&!ends.length;n++){
    const t=n/60,{c}=frame(t)
    const o=c.sprites.find(o=>o.sy>=850&&o.sx<800)
    if(!o)continue
    if([7,11,13].includes(gains.length)){
      if(o.x>=693||o.x<=283||Math.abs(o.x-480)<65)continue
    }
    if(t-last>.4&&o.y<525){
      input('down',o.x,o.y-70,t)
      input('down',o.x,o.y-70,t+.01)
      last=t
    }
  }
  assert.deepEqual(gains,Array(3).fill([40,45,50,55,110]).flat())
  assert.equal(ends.length,1)
})
test('a wrong hole breaks the chain, then a miss expires safely',()=>{
  const {gains,ends,frame,input}=start(mole)
  let wrong=-1
  for(let n=0;n<2500&&!ends.length;n++){
    const t=n/60,{c}=frame(t)
    const o=c.sprites.find(o=>o.sy>=850&&o.sx<800)
    // The pose is selectable when visible. Wait for a face above the rim.
    if(!o||![210,354,498].includes(o.y)||gains.length>=3)continue
    if(gains.length===1&&wrong<0){
      input('down',24,180,t)
      wrong=t
    }
    if(t-wrong>.21)input('down',o.x,o.y-67,t)
  }
  assert.deepEqual(gains,[40,40,45]);assert.equal(ends.length,1)
})
test('games remain usable if the browser cannot decode the sheet',()=>{
  loaded=false
  const a=start(lottery)
  for(let i=0;i<3;i++){a.frame(i*2);a.input('down',150,465,i*2);a.frame(i*2+.9)}
  assert.equal(a.gains.length,3)
  const b=start(mole)
  for(let n=0;n<1800&&!b.ends.length;n++)b.frame(n/60)
  assert.equal(b.ends.length,1)
  assert.deepEqual(b.gains,[])
})
