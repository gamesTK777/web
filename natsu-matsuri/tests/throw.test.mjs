import * as api from '../games/throw.mjs'
import assert from 'node:assert/strict'
const c=new Proxy({},{get:o=>()=>({addColorStop(){}})})
globalThis.document={createElement(){return {getContext(){return c}}}}
const game=id=>{
  const calls={gains:[],ends:[],sounds:[]}
  const play=api[id]({
    sfx:name=>calls.sounds.push(name),
    gain:(x,y,n,t,w)=>calls.gains.push({x,y,n,t,w}),
    end:(t,msg)=>calls.ends.push(msg)
  })
  return {
    calls,draw:t=>play.draw(c,t),
    down:(t,x=480,y=428)=>play.pointer('down',x,y,t),
    up:(t,x=480,y=428)=>play.pointer('up',x,y,t),
    cancel:t=>play.pointer('cancel',480,428,t)
  }
}
for(const id of ['ring','smart','cans']){
  const a=game(id)
  a.down(0);a.cancel(.3);a.up(.8);a.draw(5)
  assert.equal(a.calls.gains.length,0)
  assert(!a.calls.sounds.includes('throw'))
}
const toss=(id,x,y,sec)=>{
  const a=game(id)
  a.down(0,x,y);a.up(sec,x,y);a.draw(sec+1.16)
  return a.calls.gains[0].n
}
assert.equal(toss('ring',480,100,.81),120)
assert.equal(toss('ring',509,100,.81),100)
assert.equal(toss('ring',480,100,.43),100)
assert.equal(toss('ring',480,100,.05),80)
assert.equal(toss('ring',120,100,.81),0)
assert.equal(toss('cans',480,428,.85),330)
assert.equal(toss('cans',480,428,0),55)
assert.equal(toss('cans',480,125,.85),165)
function cup(X,soft){
  const t=(Math.asin((X-480)/378)+.9)/1.86
  const a=game('pong');a.down(t);a.up(t)
  if(soft){
    a.down(t+.56);a.up(t+.56)
    a.down(t+.61);a.up(t+.61)
  }
  a.draw(t+1.29);a.draw(t+1.38);a.draw(t+1.42)
  assert.equal(a.calls.gains.length,1)
  return a.calls.gains[0].n
}
assert.equal(cup(480,false),110)
assert.equal(cup(480,true),130)
assert.equal(cup(537,false),0)
assert.equal(cup(537,true),130)
assert.equal(cup(560,true),0)
function pin(hold,nudges=[],fps=15){
  const a=game('smart');a.down(0);a.up(hold)
  let age=0
  for(const [t,x] of nudges){
    while(age<t){a.draw(hold+age);age+=1/fps}
    a.down(hold+t,x);a.up(hold+t,x)
  }
  while(!a.calls.gains.length&&age<7){
    a.draw(hold+age);age+=1/fps
  }
  const hit=a.calls.gains[0]
  assert(hit&&hit.t-hold<6.38)
  return hit.x
}
const slots={}
for(let i=0;i<60;i++){
  const h=i/60
  const x=pin(h,[],4)
  slots[x]??=h

}
const schedule=[[.53,0],[.96,960]]
const results=[12,30,60,120].map(fps=>pin(.6,schedule,fps))
assert.equal(new Set(results).size,1)
assert.equal(results[0],pin(.6,[...schedule,[1.27,0]]))
assert.equal(Object.keys(slots).length,7)
