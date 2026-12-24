import {trials} from './games/challenges.mjs?v=10'
import { lottery, mole } from './games/tap.mjs?v=12'
import { goldfish } from './games/scoop.mjs?v=12'
import { shoot } from './games/range.mjs?v=12'
import { ring, cans, pong, smart } from './games/throw.mjs?v=12'
import {clamp,rand} from './games/art.mjs'
import {award,celebrate,counters,guide} from './games/fair-frame.mjs?v=12'

export const rules={
  goldfish:{how:'金魚の上で長押し、輪が緑になったら離そう。ポイ2枚で30秒。赤・黒・金の3色で＋30点！',max:500},
  shoot:{how:'コルクは6発。押したまま照準を合わせて、威力が緑のときに離そう。',max:720},
  lottery:{how:'景品から鈴を順になぞり、札で離すと＋20点（1回100点まで）。札を押すだけでも引けるよ。全3回。',max:300},
  ring:{how:'押し続けて奥行きを調整し、左右に動かして棒が光ったら離そう。全5投。',max:600},
  cans:{how:'狙う缶を長押し。ゲージがたまったら指を離して投げよう。全4球。',max:850},
  pong:{how:'タイミングよくタップして投げ、球が手前で跳ねる瞬間にもう一度タップ。全5球。',max:650},
  smart:{how:'長押しして離すと発射。落ちる途中で画面の左か右を押して、1球につき2回動かせるよ。全3球。',max:480},
  mole:{how:'穴から顔を出したらタップ。5匹ずつ全3組。連続で当てて金のモグラも仕留めよう！',max:900},
}
const factory={goldfish,shoot,lottery,ring,cans,pong,smart,mole}

// Each game owns its clock and effects. The host supplies elapsed seconds
// and all pointer coordinates in the same 960 x 600 virtual space.
export function createGame(id,{sfx,finish,hint,level=0}){
  if(level!==1&&level!==2)level=0
  const goal=trials[id].goals[level]
  const effects=[]
  const motion=!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  let reached=-10,lastPoint=-10
  let score=0, result='', until=Infinity, finished=false
  const g={sfx,level,
    gain(x,y,n,t,word=null){
      n=Math.min(rules[id].max-score,n)
      if(n>0){
        if(score<goal&&score+n>=goal)reached=t
        lastPoint=t
      }
      score+=n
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
  const game=factory[id](g),scoreboard=counters(id),prompt=guide(id)
  function draw(c,t,dt){
    if(finished)return
    c.save()
    const [count,tip]=game.draw(c,t,Math.min(dt||0,.05))
    for(let i=effects.length-1;i>=0;i--){
      const {x,y,n,t:start,word,bits,retire}=effects[i]
      const p=Math.max(0,t-start,retire==null?0:.72+t-retire)
      if(p>.9){effects.splice(i,1);continue}
      award(c,x,y,p,n,word,bits,motion)
    }
    if(motion&&t-reached<1.1)celebrate(c,clamp((t-reached)/1.1))
    const pulse=motion&&t-lastPoint<.36?Math.sin(clamp((t-lastPoint)/.36)*Math.PI):0
    scoreboard(c,t,count,score,goal,pulse)
    const text=result||tip
    hint?.(text,count+'　'+score+' / '+goal+'点'+(score>=goal?'　達成！':''))
    prompt(c,text,!!result)
    c.restore()
    if(t>=until){finished=true;finish(score,result)}
  }
  return {draw,pointer(kind,x,y,t){
    if(result||finished||!Number.isFinite(x+y+t))return
    // As soon as the next attempt starts, clear any lingering reward
    // ribbons near the player's hand without touching the score or timer.
    if(kind==='down')for(const fx of effects){
      if(Math.abs(fx.x-x)<250&&Math.abs(fx.y-y)<175)fx.retire??=t
    }
    game.pointer(kind,clamp(x,0,960),clamp(y,0,600),t)
  }}
}
