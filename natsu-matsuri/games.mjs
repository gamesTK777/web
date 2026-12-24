import { lottery, mole } from './games/tap.mjs?v=7'
import { goldfish } from './games/scoop.mjs?v=7'
import { shoot } from './games/range.mjs?v=7'
import { ring, cans, pong, smart } from './games/throw.mjs?v=7'
import { label, box, ink, gold, white, clamp, star, rand, grad, circle } from './games/art.mjs'

export const rules={
  goldfish:{how:'金魚の上で長押し、輪が緑になったら離そう。中央でそっとすくうと紙が長持ち。ポイ2枚で30秒、6匹が目標。赤・黒・金がそろうたびに＋30点！',max:500},
  shoot:{how:'コルクは6発。押したまま拡大して、頭に緑の照準を合わせて離そう。上段はゆっくり動くよ。中・下段の光る景品と6個撃破で各＋30点！',max:720},
  lottery:{how:'金の招き猫のひもをたどって、番号札で指を離すか札をタップ！ 3回引けるよ。迷ったら光を待とう。',max:300},
  ring:{how:'長押しで奥行きを調整。左右に動かし、棒が光ったら離そう。全5投、ど真ん中は＋20点！',max:600},
  cans:{how:'缶を長押しして狙い、ゲージが満ちたら離そう。全4球で土台を崩して連鎖を狙え！',max:850},
  pong:{how:'狙いが合ったらタップ！ 球が手前で跳ねる瞬間にもう一度タップすると、入りやすくなって＋20点。全5球。',max:650},
  smart:{how:'長押しして離すと発射。落ちる途中で画面の左か右をタップすると、1球につき2回までその方向へ押せるよ。全3球。',max:480},
  mole:{how:'光る穴から顔を出したらタップ！ 5匹ずつ全3組。連続で当てると点数が上がるよ。金のモグラを逃さないで！',max:900},
}
const factory={goldfish,shoot,lottery,ring,cans,pong,smart,mole}

// Each game owns its clock and effects. The host supplies elapsed seconds
// and all pointer coordinates in the same 960 x 600 virtual space.
export function createGame(id,{sfx,finish,hint}){
  const effects=[]
  let score=0, result='', until=Infinity, finished=false
  const g={sfx,
    gain(x,y,n,t,word=null){
      n=Math.min(rules[id].max-score,n)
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
      for(const [vx,vy,a] of bits)star(c,x+p*vx,y+vy*p+250*p*p,4+a,[gold,white,'#ff7947'][Math.floor(a)%3],a+p*3)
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
    // Marks correspond to the silver and gold festival seals.
    box(c,755,56,172,6,3,'#694351')
    if(score)box(c,755,56,172*score/rules[id].max,6,3,gold)
    for(const m of [.5,.8])circle(c,755+172*m,59,3,white)
    label(c,count,123,37,26,white)
    label(c,score+' pt',841,37,30,gold)
    const text=result||tip
    hint?.(text,count+'　'+score+' pt')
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
