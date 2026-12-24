import test from 'node:test'
import assert from 'node:assert/strict'
import {createCooking} from '../kitchen/service.mjs'
import {tako,yaki} from '../kitchen/hot.mjs'
import {cotton,banana} from '../kitchen/sweets.mjs'
import {ice,drink} from '../kitchen/cold.mjs'
import {loadEntry,updateEntry} from '../kitchen/notebook.mjs'

// Only the clock, gestures and results are tested. Stub canvas drawing and
// use the centre strip of the banana for the decoration hit test.
const jpeg='data:image/jpeg;base64,AAAA'
function canvas(){
  const gradient=()=>({addColorStop(){}})
  const surface={toDataURL:()=>jpeg,getContext:()=>ctx}
  const ctx=new Proxy({canvas:surface,globalAlpha:1,createLinearGradient:gradient,
    createRadialGradient:gradient,isPointInPath:(x,y)=>x>=50&&x<=160&&y>=30&&y<=335},
    {get:(o,k)=>o[k]??(()=>{})})
  return surface
}
function cook(t,id,recipe,play){
  globalThis.document={createElement:canvas}
  t.after(()=>{delete globalThis.document})
  const ctx=canvas().getContext('2d'),results=[]
  const game=createCooking(id,recipe,{name:id,sfx(){},finish:r=>results.push(r)})
  let time=0,step=0
  const wait=seconds=>game.draw(ctx,time+=seconds)
  const send=(kind,x,y,dt=0)=>game.pointer(kind,x,y,time+=dt)
  const drag=(x,y,a,b,sec=.24)=>{send('down',x,y);send('up',a,b,sec)}
  const hold=(x,y,sec=.04)=>drag(x,y,x,y,sec)
  const next=()=>{wait(.8);assert.equal(game.step,++step,recipe.steps[step-1])}
  send('down',NaN,150);send('down',0,Infinity)
  send('down',480,345);send('cancel',0,0);send('up',480,120)
  for(let i=0;i<30;i++)send('move',480,200,1)
  wait(.8)
  assert.equal(game.step,0)
  const stays=()=>{wait(.8);assert.equal(game.step,step)}
  play({send,drag,hold,wait,next,stays})
  assert.equal(game.step,recipe.steps.length)
  assert.equal(results.length,0)
  for(let i=0;i<2;i++)hold(480,300,.35)
  wait(.9);assert.equal(results.length,0)
  hold(480,300,.35);hold(480,300,.35)
  wait(.9);wait(.9)
  assert.equal(results.length,1)
  const {grades,score,shot}=results[0]
  assert.deepEqual(grades.map(r=>r.label),recipe.steps)
  assert.ok(grades.every(r=>r.score>0&&r.score<=100))
  assert.equal(score,Math.round(grades.reduce((sum,r)=>sum+r.score,0)/grades.length))
  assert.equal(shot.thumb,jpeg)
}

const columns=[266,480,694]
function rows(drag){for(const y of [224,389])drag(266,y,694,y)}
test('たこ焼き：生地の中断後に６個注ぎ、具入れ・焼き返し・仕上げ',t=>cook(t,'tako',tako,({send,drag,hold,wait,next})=>{
  send('down',266,224);wait(.4);send('cancel',0,0)
  for(const y of [224,389])for(const x of columns)hold(x,y,.65)
  next();rows(drag);next()
  wait(.9);wait(.6)
  for(const y of [224,389])for(const x of columns)hold(x,y,.44)
  next();rows(drag);next()
}))
test('焼きそば：３種の具材と麺を投入、炒めて返し、ソースと薬味',t=>cook(t,'yaki',yaki,({drag,hold,next})=>{
  for(const x of [212,480,748])drag(x,391,x,209)
  next();rows(drag);next()
  for(const x of columns)drag(x,397,x,174)
  next();rows(drag);next();hold(480,300,.9);next()
}))
test('わたあめ：ザラメ、２周巻き取り、耳の成形',t=>cook(t,'cotton',cotton,({send,hold,next})=>{
  send('down',160,301);send('move',160,301,.7);send('up',160,301,.4);next()
  for(let i=0;i<=80;i++)send(i?'move':'down',480+300*Math.cos(i*Math.PI/20),304+126*Math.sin(i*Math.PI/20),.012)
  send('up',780,304);next()
  hold(388,170,.95);hold(572,170,.94);next()
}))
test('チョコバナナ：皮２枚と串、チョコ、飾りなしでは完成不可',t=>cook(t,'banana',banana,({drag,hold,next,stays})=>{
  drag(480,150,480,398);drag(480,150,480,398);next()
  drag(480,458,480,301);next();drag(526,180,526,388);next()
  hold(785,434);stays();drag(538,150,482,455);hold(785,434);next()
}))
test('かき氷：氷を削ってシロップとミルクをかける',t=>cook(t,'ice',ice,({send,drag,hold,next})=>{
  // Exactly 2.5 turns, with a small rounding error in the final CSS coordinate.
  for(let i=0;i<=50;i++)send(i?'move':'down',735+130*Math.cos(i*Math.PI/10),298+130*Math.sin(i*Math.PI/10)+(i===50?1:0),.012)
  next();drag(308,292,652,292);hold(820,451);next()
  send('down',342,295);send('move',407,230);send('move',480,295);send('move',553,230)
  send('up',618,295);hold(820,451);next()
}))
test('ドリンク：取り出し、開栓、泡抜き、注ぎの中断と再開',t=>cook(t,'drink',drink,({send,drag,wait,next})=>{
  drag(480,340,480,160);next();drag(480,167,725,167);next()
  send('down',480,160);wait(.3);send('cancel',0,0);wait(.9)
  send('down',480,160);wait(.9);send('up',480,160,.82);next()
  send('down',730,330);wait(1);send('cancel',0,0);wait(.9)
  send('down',730,330);wait(1);wait(1);send('up',730,330,1);next()
}))

test('手帖：練習では出店時の記録を更新せず、自己最高の写真を保持する',()=>{
  const first=updateEntry(loadEntry('{'),{score:95,shot:{thumb:jpeg}},true)
  assert.deepEqual(first,{best:95,paid:null,thumb:jpeg})
  const paid=updateEntry(first,{score:80,shot:{thumb:jpeg+'AA'}},false)
  assert.deepEqual(loadEntry(JSON.stringify(paid)),{best:95,paid:80,thumb:jpeg})
  assert.deepEqual(loadEntry('{"best":101,"paid":-1,"thumb":"x"}'),loadEntry(null))
})
