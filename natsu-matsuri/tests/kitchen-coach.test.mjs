import test from 'node:test'
import assert from 'node:assert/strict'
import {orders} from '../kitchen/orders.mjs'
import {tako,yaki} from '../kitchen/hot.mjs'
import {cotton,banana} from '../kitchen/sweets.mjs'
import {ice,drink} from '../kitchen/cold.mjs'
import {createCooking} from '../kitchen/service.mjs'
const recipes={tako,yaki,cotton,banana,ice,drink}

function setup(t){
  const gradient=()=>({addColorStop(){}})
  const surface={getContext:()=>c,toDataURL:()=>''}
  const c=new Proxy({canvas:surface,globalAlpha:1,createLinearGradient:gradient,createRadialGradient:gradient,
    isPointInPath:(x,y)=>x>=50&&x<=160&&y>=30&&y<=335},{get:(o,k)=>o[k]??(()=>{})})
  globalThis.document={createElement:()=>surface}
  t.after(()=>{delete globalThis.document})
  return c
}
test('指の案内はプレイヤーに代わって材料を消費したり得点をつけたりしない',t=>{
  const c=setup(t)
  for(const [id,recipe] of Object.entries(recipes)){
    let displays=0
    const play=createCooking(id,recipe,{sfx(){},hint:()=>displays++,finish:()=>assert.fail(id)})
    for(let j=0;j<=25;j++)play.draw(c,j*.5)
    assert.equal(play.step,0)
    assert.equal(displays,26)
    play.dispose()
  }
})
test('6品23工程の実演を順になぞると全18注文を満たせる',t=>{
  const c=setup(t)
  for(const order of orders){
    let clock=0,recipe,handed
    const original=recipes[order.id]
    const link={...original,make(g){recipe=original.make(g);return recipe}}
    const game=createCooking(order.id,link,{order,sfx(){},name:order.id,finish:v=>handed=v})
    const wait=s=>game.draw(c,clock+=s)
    const send=(type,x,y,after=0)=>game.pointer(type,x,y,clock+=after)
    for(let j=0;j<original.steps.length;j++){
      const key=order.key+' '+original.steps[j]
      if(order.id==='tako'&&j===2){wait(.82);wait(.75)}
      for(let k=0;k<20&&game.step===j;k++){
        const guide=recipe.guide()
        assert.ok(guide,key+' の実演がある')
        const {points,seconds}=guide
        for(const [x,y] of points)assert.ok(x>=0&&x<=960&&y>=80&&y<=518,key+' の指が調理範囲にある')
        send('down',...points[0])
        if(points.length===1){
          const slices=Math.ceil(seconds/.45)
          for(let i=1;i<slices;i++)wait(seconds/slices)
          send('up',...points[0],seconds/slices)
        }else{
          for(let n=1;n<points.length;n++){
            const [x,y]=points[n-1],[a,b]=points[n]
            const samples=Math.ceil(Math.hypot(a-x,b-y)/16)
            for(let i=1;i<=samples;i++)send('move',x+(a-x)*i/samples,y+(b-y)*i/samples,seconds/samples/(points.length-1))
          }
          send('up',...points.at(-1))
        }
        wait(order.id==='tako'&&j===2&&k<5?.44:.78)
      }
      assert.equal(game.step,j+1,key)
    }
    send('down',480,315)
    wait(.8)
    assert.ok(handed,order.key)
    assert.ok(order.check(handed.detail),order.key+' 指定の味や仕上げ')
    assert.ok(handed.score>=order.goal,order.key+' 目標点')
  }
})
