import {trials} from './games/challenges.mjs?v=10'
import { lottery, mole } from './games/tap.mjs?v=10'
import { goldfish } from './games/scoop.mjs?v=10'
import { shoot } from './games/range.mjs?v=10'
import { ring, cans, pong, smart } from './games/throw.mjs?v=10'
import { label, box, ink, gold, white, clamp, star, rand, grad, circle } from './games/art.mjs'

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
      if(n&&motion&&p>.12&&p<.68){
        // A shooting star carries this hit to the meter without delaying scoring.
        for(let j=4;j>=0;j--){
          const u=clamp((p-.12-j*.023)/.46)
          const tx=x+(804-x)*u,ty=y+(45-y)*u-180*u*(1-u)
          star(c,tx,ty,(5-j)*1.9,j?gold:white,p*6)
        }
      }
      if(motion)for(const [vx,vy,a] of bits)star(c,x+p*vx,y+vy*p+250*p*p,4+a,[gold,white,'#ff7947'][Math.floor(a)%3],a+p*3)
      const text=word||(n?'+'+n:'おしい！')
      const size=Math.min(41,370/text.length)*(1+.16*Math.sin(Math.min(1,p*4)*Math.PI))
      const edge=Math.min(235,size*text.length*.53+10)
      label(c,text,clamp(x,edge,960-edge),Math.max(84,y-32-52*Math.sin(2*p)),size,n?gold:white,ink,7)
      c.restore()
    }
    for(const [x,w] of [[14,218],[736,210]]){
      box(c,x,10,w,51,15,grad(c,10,61,'#3e233a','#17142bef'),'#f8ce81',2)
      for(const end of [x+10,x+w-10])circle(c,end,35,2.5,'#ffd38a')
    }
    // The right-hand lozenge always reports the same goal as the course ticket.
    box(c,755,56,172,6,3,'#694351')
    if(score)box(c,755,56,172*clamp(score/goal),6,3,score>=goal?'#91ffcf':gold)
    label(c,count,123,37,Math.min(26,193/count.length),white)
    const pulse=motion?Math.max(0,Math.sin(clamp((t-lastPoint)/.36)*Math.PI)):0
    label(c,score+'',792,36,30+5*pulse,pulse>.5?white:gold)
    label(c,score>=goal?'達成！':'/ '+goal,881,36,23,score>=goal?'#91ffcf':white)
    if(motion&&t-reached<1.1){
      const u=clamp((t-reached)/1.1)
      c.save();c.globalAlpha=1-u*u
      for(let j=0;j<14;j++){
        const a=j*2.4,d=(34+j*5)*Math.sqrt(u)
        star(c,854+Math.cos(a)*d,44+Math.sin(a)*d,j%2?7:10,j%2?'#8affef':gold,a+3*u)
      }
      c.restore()
    }
    const text=result||tip
    hint?.(text,count+'　'+score+' / '+goal+'点'+(score>=goal?'　達成！':''))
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
