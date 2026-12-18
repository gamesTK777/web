import { lottery, mole } from './games/tap.mjs?v=3'
import { goldfish } from './games/scoop.mjs'
import { shoot } from './games/range.mjs'
import { ring, cans, pong, smart } from './games/throw.mjs'
import { label, box, ink, gold, white, clamp, star, rand } from './games/art.mjs'

export const rules={
  goldfish:{how:'金魚の上で押し続け、輪が緑に光ったら離そう。長く浸すと紙がふやけ、速く動かすと破れるよ。ポイは2枚、30秒で6匹を目指そう！',max:500},
  shoot:{how:'6発のコルクで景品を倒そう。押したまま狙いを合わせて離すと発射。低い位置では揺れるだけ。重い景品は頭を狙おう！',max:720},
  lottery:{how:'ひもを1本選んでタップ！ おもちゃを3つ引こう。特賞は100点。',max:300},
  ring:{how:'ねらう棒の上で長押し。光る輪が棒の根元に重なったら離そう。全5投！',max:600},
  cans:{how:'缶を長押しし、パワーが満ちたら離そう。土台を崩すのがコツ。全4球！',max:850},
  pong:{how:'光る的がカップに重なったらタップ！ ワンバウンドで入れよう。全5球。',max:650},
  smart:{how:'どこでも長押し、離すと発射！ ばねの強さを変えて高得点の穴をねらおう。全3球。',max:480},
  mole:{how:'15匹のモグラが順番に登場。穴にかくれる前にタップしよう！',max:900},
}
const factory={goldfish,shoot,lottery,ring,cans,pong,smart,mole}

// Each game owns its clock and effects. The host supplies elapsed seconds
// and all pointer coordinates in the same 960 x 600 virtual space.
export function createGame(id,{sfx,finish}){
  const effects=[]
  let score=0, result='', until=Infinity, finished=false
  const g={sfx,
    gain(x,y,n,t,word=null){
      score=Math.min(rules[id].max,score+n)
      effects.push({x:clamp(x,95,865),y:clamp(y,130,505),n,t,word,
        bits:Array.from({length:n?15:0},()=>[rand(-165,165),rand(-290,-40),rand(0,9)])})
    },
    end(t,text,delay=.85){
      if(!result){
        if(score===0){text+='　参加賞20点';score=20}
        result=text;until=t+delay
      }
    }
  }
  const game=factory[id](g)
  function draw(c,t,dt){
    if(finished)return
    c.save()
    const [count,tip]=game.draw(c,t,Math.min(dt||0,.05))
    for(let i=effects.length-1;i>=0;i--){
      const {x,y,n,t:start,word,bits}=effects[i],p=Math.max(0,t-start)
      if(p>.9){effects.splice(i,1);continue}
      c.save()
      c.globalAlpha=clamp(3-3.5*p)
      for(const [vx,vy,a] of bits)star(c,x+p*vx,y+vy*p+250*p*p,4+a,[gold,white,'#ff7947'][Math.floor(a)%3],a+p*3)
      label(c,word||(n?'+'+n:'おしい！'),x,y-30-52*Math.sin(2*p),41,n?gold:white,ink,8)
      c.restore()
    }
    for(const [x,w] of [[14,218],[736,210]])box(c,x,10,w,51,16,'#151028ec','#ffdf9977',2)
    label(c,count,123,37,26,white)
    label(c,score+' pt',841,37,30,gold)
    const text=result||tip
    const w=Math.min(942,56+text.length*28)
    box(c,480-w/2,537,w,54,27,'#151028ed','#ffdfa680',2)
    label(c,text,480,565,Math.min(27,870/text.length),white)
    c.restore()
    if(t>=until){finished=true;finish(score,result)}
  }
  return {draw,pointer(kind,x,y,t){
    if(result||finished||!Number.isFinite(x+y+t))return
    game.pointer(kind,clamp(x,0,960),clamp(y,0,600),t)
  }}
}
