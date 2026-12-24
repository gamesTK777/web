import assert from 'node:assert/strict'
import * as games from '../games/throw.mjs'

const ctx=new Proxy({},{get:()=>()=>({addColorStop(){}})})
globalThis.document={createElement(){return {getContext(){return ctx}}}}
function round(id,level=0){
  const gains=[],ends=[],sounds=[]
  const game=games[id]({
    level,gain:(x,y,n,t,msg)=>gains.push({x,n,msg}),sfx:s=>sounds.push(s),end:(t,msg)=>ends.push(msg)
  })
  return {
    gains,sounds,ends,
    draw:t=>game.draw(ctx,t),
    tap:(t,x=480,y=400)=>game.pointer('down',x,y,t),
    hold(t,d,x,y){
      game.pointer('down',x,y,t)
      game.pointer('up',x,y,t+d)
    }
  }
}
{
  const a=round('ring')
  for(const [j,x] of [293,480,667,667,667].entries()){
    a.hold(j*2,.81,x,220)
    a.draw(j*2+1.98)
  }
  assert.equal(a.gains[2].n,180)
  assert.match(a.gains[2].msg,/ビンゴ/)
  assert.doesNotMatch(a.gains[3].msg,/ビンゴ/)
  assert.match(a.ends[0],/ビンゴ 1 列/)
}
for(const level of [1,2]){
  const a=round('ring',level)
  const t=.63,d=.81
  const peg=480+31*Math.sin((level===2?1.65:1.14)*(t+d+.64))
  const depth=452-294*(1-Math.cos(d*3.65))/2
  const drift=level===2?Math.sin((t+d)*1.36)*59*(510-depth)/352:0
  a.hold(t,d,peg-drift,140)
  a.draw(t+d+1.1)
  assert.equal(a.gains[0].n,120)
}
{
  const a=round('cans')
  a.hold(0,.85,351,352)
  a.draw(2)
  assert.match(a.gains[0].msg,/花火/)
  assert.ok(a.gains[0].n>330)
  const b=round('cans',1)
  b.hold(0,.01,394,428);b.draw(1.2)
  b.hold(1.5,.01,394,428);b.draw(2.7)
  assert.deepEqual(b.gains.map(g=>g.n),[0,55])
  const c=round('cans',2)
  c.hold(0,.85,480+226*Math.sin(1.19*2.42),401);c.draw(2)
  assert.equal(c.gains[0].n,0)
  assert.match(c.gains[0].msg,/ガード/)
}
{
  // On the same throw steer a shot for the neighbouring gold bowl or
  // leave it straight. Never credit a second input twice.
  const play=(x,y,time=.56,level=0)=>{
    const a=round('pong',level)
    a.tap(.33)
    a.tap(.33+time,x,y)
    a.tap(.33+time+.02,313,170)
    a.draw(1.68)
    assert.equal(a.gains.length,1)
    return a.gains[0].n
  }
  assert.equal(play(480,178),130)
  assert.equal(play(480,430),100)
  assert.equal(play(480,178,.2),0)
  assert.equal(play(480,178,.45,2),130)
}
function marble(level,h,fps,nudges=[]){
  const a=round('smart',level)
  a.hold(0,h,820,420)
  let frame=0
  for(const [time,x] of nudges){
    while(frame/fps<time)a.draw(h+frame++/fps)
    a.tap(h+time,x)
  }
  while(!a.gains.length&&frame<7*fps)a.draw(h+frame++/fps)
  assert.equal(a.gains.length,1)
  assert.ok(a.gains[0].n<=160)
  return a.gains[0]
}
assert.match(marble(0,11/60,30).msg,/太鼓/)
for(const level of [0,1,2]){
  for(const taps of [[],[[.62,80],[.88,808],[1.06,80]]]){
    const value=marble(level,.19,5,taps)
    assert.deepEqual(marble(level,.19,60,taps),value)
  }
}
