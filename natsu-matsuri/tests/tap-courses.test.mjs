import {test} from 'node:test'
import assert from 'node:assert/strict'

// Observe the same drawings used by players, without exposing hidden state.
let seed=328774
Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32)
function canvas(){
  let x=0,y=0,stack=[],curve=[],arc=null
  return new Proxy({
    sprites:[],cords:[],save(){stack.push([x,y])},restore(){[x,y]=stack.pop()},
    translate(a,b){x+=a;y+=b},
    drawImage(img,sx,sy){if(img instanceof Image)this.sprites.push({sx,sy,x,y})},
    beginPath(){curve=[];arc=null},lineTo(a,b){curve.push([a,b])},
    bezierCurveTo(...args){curve.push(args)},ellipse(...args){arc=args},
    stroke(){
      if(this.lineWidth===18)this.cords.push(curve)
      if(arc?.[2]===92&&arc[3]===33&&this.lineWidth===5&&!this.hole)this.hole=[arc[0],arc[1]-5]
      if(arc?.[2]===48&&this.lineWidth===4)this.bomb=[x,y]
    },
  },{get(obj,k){return k==='hole'||k==='bomb'?obj[k]:(obj[k]??(()=>({addColorStop(){}})))}})
}
globalThis.document={createElement(){return {getContext:canvas}}}
globalThis.Image=class{get naturalWidth(){return 1254}}
const {lottery,mole}=await import('../games/tap.mjs')
function start(fn,level){
  const gains=[],ends=[]
  const obj=fn({level,sfx(){},end(t,text){ends.push(text)},gain(x,y,value){gains.push(value)}})
  function frame(t){const c=canvas();const [count,tip]=obj.draw(c,t,1/60);return {c,count,tip}}
  return {gains,ends,frame,input:obj.pointer}
}
for(const level of [0,1,2]){
  test('福鈴の経路と景品が一致した場合のみ加点、上限100、二重入力を無視 '+level,()=>{
    const {gains,frame,input,ends}=start(lottery,level)
    for(const [turn,sx] of [444,22,878].entries()){
      const t=turn*2,{c}=frame(t)
      const prize=c.sprites.find(o=>o.sx===sx&&o.sy<100)
      const route=c.cords.find(curve=>curve[0][0]===prize.x)
      const knots=route.filter(p=>p.length===6)
      assert.equal(knots.length,2+turn+(level?1:0))
      input('down',prize.x,153,t)
      for(const p of knots)input('move',p[4],p[5],t)
      assert.match(frame(t).tip,/光った番号札/)
      // On the third turn pull the daruma (30), not the traced robot.
      const other=c.cords.find(curve=>curve[0][0]===c.sprites.find(o=>o.sx===14).x)
      const x=(turn===2?other:route).at(-1)[0]
      input('up',x,475,t);input('up',x,475,t)
      frame(t+.5);frame(t+.8)
      assert.equal(gains[turn],[95,100,30][turn])
    }
    assert.equal(gains.length,3);assert.equal(ends.length,1)
  })
  test('全15匹を長押しで一撃、上限900点 '+level,()=>{
    const {frame,input,gains,ends}=start(mole,level)
    let pulled=-1
    for(let i=0;i<1200&&!ends.length;i++){
      const t=i/40,{c}=frame(t)
      if(c.hole&&pulled!==gains.length){
        input('down',...c.hole,t);pulled=gains.length
      }
      if(pulled>=0&&gains.length>pulled)input('up',0,0,t)
    }
    assert.deepEqual(gains,Array(3).fill([40,45,50,55,110]).flat())
    assert.match(ends[0],/大槌 15 回/)
  })
}
test('お手軽以外の鈴は選択が必要、やり直しは無料',()=>{
  const {frame,input,gains}=start(lottery,2)
  const {c}=frame(0),cord=c.cords[0],p=cord.find(a=>a.length===6)
  input('down',cord[0][0],139,0)
  input('move',810,p[5],.5)
  assert.match(frame(.5).tip,/別のひも/)
  input('up',810,300,.6)
  assert.match(frame(.7).count,/残り 3/)
  input('down',150,150,1)
  input('cancel',810,475,1)
  input('up',810,475,1)
  frame(2);assert.deepEqual(gains,[])
})
test('長押しの中断、兜の2打と爆弾',()=>{
  const {frame,input,gains}=start(mole,2)
  const a=frame(.2).c.hole
  input('down',...a,.2);input('cancel',...a,.45)
  frame(.7);assert.deepEqual(gains,[])
  input('down',...a,.71)
  assert.deepEqual(gains,[40])
  const b=frame(1.1).c.hole
  frame(1.66);input('down',...b,1.67);input('down',...b,1.68)
  assert.deepEqual(gains,[40])
  assert.match(frame(1.81).tip,/もう一度/)
  input('down',...b,1.82)
  assert.deepEqual(gains,[40,45])
  const third=frame(2.24).c
  input('down',...third.bomb,2.25)
  assert.match(frame(2.35).tip,/爆弾に注意/)
  input('down',...third.hole,2.44)
  assert.deepEqual(gains,[40,45])
})
