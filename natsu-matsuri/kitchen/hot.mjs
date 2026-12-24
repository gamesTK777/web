// Iron-plate stalls. Reuse the illustrated tools from the chef's demonstration,
// but keep the filling, heat, toppings and movements of each portion independent.
import {
  PI,sin,cos,clamp,mix,p,ease,rnd,pose,stroke,box,ring,line,poly,vert,
  bulb,steel,light,shadow,label,shine,steam,hand,stick,dispenser,griddle,
  paper,vegetable,pork,spatula,noodle
} from './tools.mjs?v=8'

const gold='#ffe291',mint='#80ffd9',ink='#271530',coral='#ff815e'
const columns=[266,480,694]
const wells=()=>Array.from({length:6},(_,i)=>({i,x:columns[i%3],y:i<3?224:389}))
const find=(pieces,x,y)=>pieces.find(v=>Math.hypot((x-v.x)/107,(y-v.y)/84)<=1)
const mean=(pieces,fn)=>Math.round(pieces.reduce((sum,v)=>sum+fn(v),0)/pieces.length)
const count=(pieces,key)=>pieces.filter(v=>v[key]!=null).length
function colorBand(v,lo,hi){return v<lo?gold:v<=hi?mint:coral}
function meter(c,x,y,u,lo,hi,w=156){
  const a=x-w/2
  box(c,a-6,y-12,w+12,26,'#110c20',13)
  box(c,a,y-6,w,14,'#b25439',6)
  box(c,a,y-6,w*lo,14,'#bf863b',6)
  box(c,a+w*lo,y-6,w*(hi-lo),14,mint,3)
  const px=a+w*clamp(u)
  line(c,px,y-10,px,y+12,ink,12)
  line(c,px,y-10,px,y+12,'#fff',6)
}
function tag(c,x,y,text,col=gold){
  const w=26+Math.max(text.length,2)*24
  box(c,x-w/2,y-19,w,38,ink,20);stroke(c,col,2)
  label(c,text,x,y+1,24,col)
}
function target(c,x,y,t,col=gold,rx=85,ry=71){
  const w=sin(t*6)*3
  ring(c,x,y,rx+w,ry+w,'#200c26a2',8)
  c.save();c.setLineDash([13,9]);c.lineDashOffset=-23*t
  ring(c,x,y,rx+w,ry+w,col,4)
  c.restore()
}
function arrow(c,x,y,t,angle=0){
  pose(c,x,y,angle)
  const a=sin(t*7)*7
  ring(c,a,0,32,32,'#181733c7')
  ring(c,a,0,32,32,gold,3)
  line(c,a-16,0,a+15,0,gold,7)
  for(const s of [-1,1])line(c,a+15,0,a,s*15,gold,7)
  c.restore()
}
function flask(c,x,y){
  const dir=x<460?1:-1
  pose(c,x,y,-.07*dir,dir*.78,.78)
  line(c,0,0,0,-118,'#dc9e49',25)
  line(c,0,0,0,-118,'#ffe89c',20)
  line(c,-5,0,-5,-118,'#fffbd3',6)
  poly(c,steel(c,-10,150),-12,-96,3,-171,176,-160,159,-45,47,-55,14,-107)
  ring(c,86,-154,94,48,steel(c,-12,192))
  ring(c,86,-155,85,38,vert(c,-194,76,'#e8ba5e','#fff1b3'))
  hand(c,156,-85,-.32,.9)
  c.restore()
}
function sauceBottle(c,x,y,col){
  line(c,x,y,x,y-46,col,15)
  line(c,x-3,y,x-3,y-46,'#ffedb57c',3)
  pose(c,x,y-43,0,.68)
  dispenser(c,0,0,col,x<480?-.82:.82)
  c.restore()
}
// Resample paths rather than just their endpoints. Swiping a row across a
// low-refresh screen therefore doesn't leave the middle portion untouched.
function swipe(tool,x,y,hit){
  const n=Math.min(80,Math.max(1,Math.ceil(Math.hypot(x-tool.x,y-tool.y)/15)))
  for(let j=1;j<=n;j++)hit(mix(tool.x,x,j/n),mix(tool.y,y,j/n))
  tool.x=x;tool.y=y
}
function garnish(c,x,y,seed,n,t){
  for(let j=0;j<n;j++){
    const a=seed+j*2.4,r=Math.sqrt(rnd(seed+j))
    pose(c,x+45*r*sin(a),y+37*r*cos(a),a+.25*sin(t*7+j))
    if(j%4){
      box(c,-4,-2,9,4,j%2?'#2f5426':'#76a032',1)
    }else{
      poly(c,j%8?'#ffcb85ec':'#d59960e8',-17,-4,-9,-7,-1,-4,16,-8,12,6,-8,3,-15,6)
      line(c,-12,-3,9,0,'#fff0bbbc',2)
    }
    c.restore()
  }
}

// A well keeps its own fill level, octopus placement and underside colour.
function well(c,v,t){
  ring(c,v.x,v.y,90,75,steel(c,v.x-90,180))
  ring(c,v.x,v.y,87,73,'#080612')
  ring(c,v.x,v.y,82,68,vert(c,v.y-67,138,'#070716','#2e1c22','#9a6d3e'))
  ring(c,v.x,v.y+1,81,67,'#ffd66a28')
  for(let i=0;i<18;i++){
    const a=2.4*i+v.i
    const r=2+sin(t*5+i)*1.6
    ring(c,v.x+sin(a)*77,v.y+cos(a)*63,r,r*.68,'#ffdc87')
  }
}
function chunk(c,seed){
  box(c,-24,-17,51,34,vert(c,-17,34,'#fff4db','#ffc9bc','#ae1342','#671639'),9)
  stroke(c,'#6f1f31',2)
  line(c,-15,-10,11,-12,'#fff9e8',4)
  for(let i=0;i<3;i++)ring(c,i*13-11,10,4,3,'#fff6d7',2)
  for(let i=0;i<23;i++){
    const a=2.399*i+seed
    pose(c,48*cos(a)*(.56+.39*rnd(i+7)),32*sin(a)*(.68+.35*rnd(i)),a)
    if(i%3===0)ring(c,0,0,6,4,'#4e9435',4)
    else box(c,-7,-3,14,6,i%3===1?'#ea364b':'#e09b3e',2)
    c.restore()
  }
}
function batter(c,v,t,heat){
  const r=clamp(v.fill/.7)**.52
  if(!r)return
  pose(c,v.x,v.y-.5*heat,0,r)
  if(v.fill>1){
    for(let i=0;i<10;i++)ring(c,sin(i*2.4)*73,cos(i*2.4)*59,16*rnd(i+26)+6,14,'#e9b359')
  }
  ring(c,0,0,82,65,bulb(c,-18,-17,103,'#fff7c7','#ffdd82','#ba5718'))
  if(heat>0)ring(c,0,0,80,64,'rgba(136,55,9,'+(.47*clamp(heat))+')')
  ring(c,-21,-31,31,12,'#fffadf88',0,-.22)
  for(let i=0;i<29;i++){
    const a=2.4*i,R=Math.sqrt(rnd(v.i*29+i))*74
    const size=2+1.8*sin(t*6+i*4)
    ring(c,cos(a)*R,sin(a)*R*.78,size,size*.79,'#b5793689',1.3)
  }
  if(v.top!=null){
    const f=1-ease(t-v.top,0,.23)
    pose(c,v.dx*(1-f),v.dy-130*f,v.i*3+f*1.4,1+.25*f)
    chunk(c,v.i)
    c.restore()
  }
  c.restore()
}
function sphere(c,v,t,plate){
  const flight=plate?0:sin(PI*p(t-v.turned,0,.42))
  const r=.81+.23*clamp(v.fill/.74)
  shadow(c,v.x+5,v.y+26,104,61)
  pose(c,v.x+flight*13,v.y-7-flight*53,flight*.84,r,r*(1-.23*flight))
  const col=v.heat>.98?['#ffba4b','#b95a28','#71301e','#3a1320','#20121a']:
    v.heat<.35?['#ffeaa7','#ffdb77','#e99721','#b85517','#673123']:
    ['#ffef80','#ffbd3d','#df7414','#a23711','#50201f']
  ring(c,0,0,73,68,bulb(c,-20,-27,98,...col))
  for(let j=0;j<85;j++){
    const a=j*2.399,r=Math.sqrt(rnd(v.i*89+j))*65
    ring(c,r*cos(a),r*sin(a)*.9,2+3*rnd(j),1+3*rnd(j+8),j%3?'#7130004d':'#fff79381',0,a)
  }
  ring(c,-25,-39,28,9,'#fff6bc7e',0,-.55)
  ring(c,-32,-42,10,4,'#fffdda',0,-.55)
  if(v.sauce!=null){
    const flow=p(t-v.sauce,0,.27)
    pose(c,0,v.sauceY,0,flow)
    ring(c,0,-12,66,46,bulb(c,-15,-28,77,'#cc6229','#923213','#702114','#2b0c0f'))
    for(const dx of [-40,-8,28])ring(c,dx,14,8,13+rnd(v.i+dx)*20,'#571615')
    ring(c,-24,-39,23,5,'#fffac1a0',0,-.28)
    ring(c,-48,-24,8,4,'#ffe4a6b0',0,-.45)
    c.save();c.rotate(v.slant)
    c.beginPath()
    for(let i=-34;i<=34;i++){
      const u=i/34
      c.lineTo(57*u,-11+35*sin(i*.33)*Math.sqrt(1-u*u))
    }
    stroke(c,'#7a281e',10);stroke(c,'#f5d482',8);stroke(c,'#fff9d1',5)
    c.restore()
    // Keep the actual finishing stroke on the photo of the served plate.
    if(v.ribbon.length>1){
      c.beginPath()
      for(const [x,y] of v.ribbon)c.lineTo(x,y-6)
      stroke(c,'#ae502883',10);stroke(c,'#fff8d5',7)
    }
    c.restore()
    garnish(c,0,-11,v.i*53,Math.floor(31*flow),t)
  }
  c.restore()
  return flight
}

export const tako={
  steps:['生地','具入れ','返し','仕上げ'],
  how:'穴を長押しして生地を注ぎ、タコを入れよう。緑の合図で一つずつ返して、ソースとマヨをかけたら完成！',
  make(g){
    const balls=wells().map(v=>({...v,fill:0}))
    const heat=v=>p(g.age-v.i*.44,0,4)
    let tool=null,pour=null,feedback='',until=0
    function tip(x,y,text){
      feedback=text;until=g.time+.75;g.fx(x,y,text)
    }
    function endIfReady(key,fn,word){
      if(count(balls,key)!==6)return
      tool=pour=null
      const grade=mean(balls,fn)
      g.next(grade,grade>=80?word:'６個できた！')
    }
    function stop(){
      if(!pour)return
      const v=pour
      pour=null
      if(v.fill<.27){
        tip(v.x,v.y,'もう少し')
        return
      }
      v.ready=true
      v.grade=v.fill<.48?65:v.fill<=.96?100:56
      g.sfx('cook')
      tip(v.x,v.y,v.grade===100?'ぴったり':v.fill<.48?'小さめ':'あふれた')
      endIfReady('ready',v=>v.grade,'きれいに注げた！')
    }
    function apply(x,y){
      const v=find(balls,x,y)
      if(!v)return
      if(g.step===1){
        if(v.top==null){
          v.top=g.time;v.offset=Infinity;g.sfx('pop')
        }
        const d=Math.hypot(x-v.x,y-v.y)
        if(d<v.offset){
          v.offset=d;v.dx=(x-v.x)*.29;v.dy=(y-v.y)*.34
        }
      }else if(g.step===3){
        if(v.sauce==null){
          v.sauce=g.time;v.sauceY=(y-v.y)*.21
          v.slant=.28*sin(v.i)+(x-v.x)*.003
          v.ribbon=[];g.sfx('tap')
        }
        const u=x-v.x,w=y-v.y-v.sauceY+6
        if(v.ribbon.length<72&&Math.hypot(u/62,w/49)<1){
          const previous=v.ribbon.at(-1)
          if(!previous||Math.hypot(previous[0]-u,previous[1]-w)>4)v.ribbon.push([u,w])
        }
      }
    }
    function turn(v){
      if(!v||v.turned!=null)return
      const u=heat(v)
      if(u<.12){tip(v.x,v.y,'まだ待って');return}
      v.heat=u;v.turned=g.time
      v.crust=u<.35?55:u<.82?100:u<=.98?76:46
      g.sfx('cook')
      tip(v.x,v.y,v.crust===100?'こんがり！':u<.35?'早め':'よく焼き')
      endIfReady('turned',v=>v.crust,'焼き加減ぴったり！')
    }
    return {
      pointer(kind,x,y){
        if(kind==='cancel'){
          if(pour)pour.fill=tool.start
          tool=pour=null
          return
        }
        if(kind==='down'){
          if(tool)return
          const v=find(balls,x,y)
          if(g.step===2){turn(v);return}
          if(g.step===0){
            if(!v||v.ready)return
            pour=v
            g.sfx('water')
          }
          tool={x,y,start:v?.fill}
          if(g.step!==0)apply(x,y)
        }else if(tool){
          if(g.step!==0)swipe(tool,x,y,apply)
          if(kind==='up'){
            stop();tool=null
            if(g.step===1)endIfReady('top',v=>v.offset<54?100:65,'タコ入り６個！')
            if(g.step===3)endIfReady('sauce',v=>Math.abs(v.sauceY)<10?100:68,'つやつやのソース！')
          }
        }
      },
      update(dt){
        if(pour){
          pour.fill+=dt
          if(pour.fill>=1.23){stop();tool=null}
        }
      },
      draw(c){
        const {step,time:t}=g
        if(step===3)paper(c,true)
        else griddle(c,t)
        let pivot
        for(const v of balls){
          const {x,y}=v,h=step===2?heat(v):0
          if(step<3)well(c,v,t)
          if(v.turned==null)batter(c,v,t,h)
          else if(sphere(c,v,t,step===3)>.01)pivot=v
          if(step===0&&!v.ready){
            if(v===pour){
              target(c,x,y,t,colorBand(v.fill,.48,.96))
              meter(c,x,y+54,v.fill/1.23,.48/1.23,.96/1.23)
            }else{
              target(c,x,y,t)
              tag(c,x,y,v.fill?'足す':'長押し')
            }
          }else if(step===1&&v.top==null){
            target(c,x,y,t)
            tag(c,x,y,'タコ')
          }else if(step===2&&v.turned==null){
            const col=colorBand(h,.35,.82)
            target(c,x,y,t,col)
            meter(c,x,y+51,h,.35,.82)
            if(h>=.35)tag(c,x,y,h<=.82?'返す！':'急いで',col)
          }else if(step===3&&v.sauce==null)target(c,x,y,t+v.i)
        }
        if(step>0)steam(c,480,337,t,step===3?5:9)
        if(pour)flask(c,pour.x,pour.y)
        if(pivot){
          const {x,y}=pivot,k=sin(PI*p(t-pivot.turned,0,.42))
          stick(c,x-12,y+18-42*k,x+133,y-155-42*k,8)
          hand(c,x+108,y-114-42*k,-.81,.71)
        }
        if(step===3&&tool)sauceBottle(c,tool.x,tool.y,'#93270f')
        const done=count(balls,['ready','top','turned','sauce'][step])
        const text=['穴ごとに長押し → 緑で離そう','タップかドラッグでタコを入れよう',
          '緑に光った順にタップで返そう','６個の上をなぞってソースとマヨ！'][step]
        return [pour?pour.fill<.48?'緑のところまで長押し！':pour.fill<=.96?'いま離して！':'多いよ、離そう！':
          step===0&&t<until?feedback+'　残り '+(6-done)+' 個':text,done/6]
      },
      serve(c,eaten){
        paper(c,true)
        for(let i=0;i<6-eaten*2;i++)sphere(c,balls[i],g.time+1,true)
        if(eaten<3){steam(c,480,317,g.time);shine(c,275,156,11);shine(c,681,305,13)}
      }
    }
  }
}

// A noodle toss is a lift in each lane followed by a short ballistic arc.
// Both halves of that lane cook together, but sauce is applied section by section.
const trayX=[212,480,748]
function ingredient(c,index,x,y,hot,scale){
  pose(c,x,y,0,scale)
  for(let i=0;i<(index===0?5:15);i++){
    const a=i*2.4,r=32*Math.sqrt(rnd(51+i))
    pose(c,(index===2?.73:1.78)*r*cos(a),r*sin(a),sin(i*1.2)*.43)
    if(index===0){pork(c,hot,i);stroke(c,'#93292f83',1.2)}
    else if(index===1)vegetable(c,i)
    else noodle(c,0,0,i,false)
    c.restore()
  }
  c.restore()
}
function prep(c,trays,held,t){
  for(let i=0;i<3;i++){
    const x=trayX[i],drag=held?.i===i,moved=trays[i]
    shadow(c,x,449,156,38)
    box(c,x-114,332,228,135,'#71462c',19)
    box(c,x-112,326,224,131,vert(c,325,131,'#fff9e4','#eaac66','#fff2e1'),18)
    box(c,x-104,335,208,112,vert(c,335,112,'#702e30','#cc8e5d','#f6ce8f'),16)
    if(!moved&&!drag)shadow(c,x,395,130,52)
    if(moved){
      ingredient(c,i,x,218,0,.97)
      tag(c,x,392,'投入',mint)
    }else{
      if(!drag)ingredient(c,i,x,382,0,.83)
      target(c,x,218,t,drag?mint:gold,96,61)
      arrow(c,x,265,t,-PI/2)
      tag(c,x,452,['豚肉','野菜','蒸し麺'][i])
    }
  }
  if(held){
    const {x,y,i}=held
    shadow(c,x,y+38,139,42)
    ingredient(c,i,x,y-31,0,1.11)
    spatula(c,x+102,y+16,true,.32)
  }
}
function stir(c,v,t){
  const done=v.fried!=null,arc=done?sin(PI*p(t-v.fried,0,.46)):0
  shadow(c,v.x,v.y+37,129,62)
  for(let i=0;i<7;i++){
    pose(c,v.x+sin(3.1*i+v.i)*24,v.y+cos(2*i+v.i)*20-arc*45,sin(3*i+v.i)*.45,.76)
    noodle(c,0,0,i+v.i*7,false);c.restore()
  }
  for(let i=0;i<14;i++){
    const a=i*2.4+v.i*.7,r=Math.sqrt(rnd(121+i))*.82
    pose(c,v.x+cos(a)*r*103,v.y+sin(a)*r*66-arc*(14+rnd(i)*65),a+arc*1.74)
    if(i%4===0)pork(c,done?1:0,i)
    else vegetable(c,i)
    c.restore()
  }
  if(!done){
    target(c,v.x,v.y,t,gold,95,70)
    arrow(c,v.x,v.y,t,v.i<3?0:PI)
  }
}
function strands(c,v,t,held,eaten,plate){
  const lane=v.i%3
  const progress=held?.i===lane?clamp((held.startY-held.y)/170):0
  const toss=v.tossed!=null?p(t-v.tossed,0,.5):0
  const arc=(toss?sin(toss*PI):progress)*v.power
  const done=v.sauced!=null
  const flip=done&&!plate?sin(PI*p(t-v.sauced,0,.53)):0
  const x=plate?480+(lane-1)*163:v.x
  const y=plate?v.i<3?249:349:v.y
  if(eaten>lane)return
  shadow(c,x,y+34,142,76)
  pose(c,x,y,0,plate?.97:1.08,plate?.94:1)
  const seed=v.i*36
  if(plate){
    for(let i=0;i<13;i++){
      pose(c,sin(seed+i)*23,cos(i)*32,cos(i*9+seed)*.67,.96,.79)
      noodle(c,0,0,i+seed,true);c.restore()
    }
  }
  for(let j=0;j<24;j++){
    const key=j+seed,r=Math.sqrt(rnd(41+key)),a=j*2.4+v.i*.4
    const rise=arc*(48+56*rnd(key))+flip*r*54
    const dx=cos(a)*r*(j%2===0?44:91),dy=sin(a)*r*(plate?54:60)
    pose(c,dx,dy-rise,sin(2*key)*.45+.59*arc+.48*flip,j%2===0?.97:.78)
    if(j%2===0){
      noodle(c,0,0,key,done&&t-v.sauced>=.008*j)
    }else if(j%7===0){
      pork(c,1,key)
    }else{
      vegetable(c,key)
    }
    c.restore()
  }
  if(done&&!plate){
    const f=1-p(t-v.sauced,.14,.5)
    if(f>0){
      c.globalAlpha=f
      c.beginPath()
      for(let j=-13;j<=13;j++)c.lineTo(j*6,36*sin(j*.46+v.i))
      stroke(c,'#5a1f11',15);stroke(c,'#ad4a1a',7)
    }
  }
  c.restore()
}
function season(c,amount,t,eaten){
  if(!amount||eaten===3)return
  const x=480+eaten*79,y=296
  const width=237-80*eaten
  for(let j=0;j<amount*(155-40*eaten);j++){
    const r=Math.sqrt(rnd(330+j)),a=j*2.4
    pose(c,x+r*width*sin(a),y+r*108*cos(a),a)
    box(c,-5,-2,10,4,j%2?'#395822':'#6fa72f',1)
    c.restore()
  }
  for(let j=0;j<Math.min(1,amount*1.2)*32;j++){
    const a=2.4*j,r=Math.sqrt(rnd(j+51))
    pose(c,x+r*54*sin(a),y+r*34*cos(a),sin(j*11)*1.26)
    box(c,-28,1,57,10,'#692c1844',5)
    box(c,-28,-5,57,9,j%3?'#e81740':'#ff5269',4)
    line(c,-24,-3,17,-3,'#ffaca5',2)
    c.restore()
  }
}

export const yaki={
  steps:['投入','炒め','麺返し','ソース','薬味'],
  how:'具材を鉄板へ。ヘラで炒め、上へさっと動かして麺を返そう！ ソースを絡めて青のりと紅しょうがを盛りつけよう。',
  make(g){
    const parts=wells().map(v=>({...v,power:1}))
    const trays=[0,0,0]
    let held=null,spice=0
    function rub(x,y){
      const v=find(parts,x,y)
      if(!v)return
      const target=g.step===1?'fried':'sauced'
      if(target==='fried'){
        // Credit the first ingredients touched by a long sweep as well.
        for(const piece of parts)if(piece.swipe===held)piece.drags=held.distance
      }
      if(v[target]!=null)return
      v[target]=g.time
      if(target==='fried'){v.drags=held.distance;v.swipe=held}
      else v.offset=Math.abs(y-v.y)
      if(v.i%2===0)g.sfx('cook')
      if(count(parts,target)===6){
        held=null
        if(target==='fried'){
          const score=mean(parts,w=>w.drags>38?100:76)
          g.next(score,score>=80?'シャキッと炒めた！':'香ばしい焼き色！')
        }else{
          g.next(mean(parts,w=>w.offset<48?100:68),'ソースがからんだ！')
        }
      }
    }
    function pick(x,y){
      if(g.step===0){
        const i=trayX.findIndex((X,j)=>!trays[j]&&Math.abs(X-x)<129&&y>305&&y<500)
        if(i<0)return
        held={i,x,y};g.sfx('tap')
      }else if(g.step===2){
        const i=columns.findIndex((X,j)=>parts[j].tossed==null&&Math.abs(X-x)<=107)
        if(i<0||y<260||y>510)return
        held={i,x,y,startY:y,start:g.time};g.sfx('cook')
      }else if(g.step===4){
        if(Math.hypot((x-480)/258,(y-300)/132)>1)return
        held={};g.sfx('pop')
      }else{
        held={x,y,distance:0}
        g.sfx(g.step===1?'tap':'water')
        rub(x,y)
      }
    }
    function letGo(){
      if(!held)return
      const {i,x,y,startY,start}=held
      held=null
      if(g.step===0){
        if(y>311||x<88||x>872){g.fx(trayX[i],372,'上へ運ぼう');return}
        trays[i]=Math.abs(x-trayX[i])<117?100:74
        g.sfx('cook');g.fx(trayX[i],216,'ジュッ！')
        if(trays.every(Boolean))g.next(mean(trays,v=>v),'３つとも入った！')
      }else if(g.step===2){
        if(startY-y<88){g.fx(columns[i],300,'上へ大きく');return}
        const speed=(startY-y)/Math.max(.04,g.time-start)
        const high=speed>292&&startY-y>135
        for(const j of [i,i+3]){
          parts[j].tossed=g.time
          parts[j].power=high?1.12:.63
        }
        g.sfx('throw')
        g.fx(columns[i],306,high?'ふわっ！':'返せた！')
        if(count(parts,'tossed')===6)g.next(mean(parts,v=>v.power>1?100:62),'麺がほぐれた！')
      }else if(g.step===4){
        if(spice<.36){g.fx(480,264,'もう少し！');return}
        const hit=spice>=.65&&spice<=1.19
        g.next(hit?100:58,hit?'盛りつけ名人！':spice<.65?'あっさり仕上げ':'薬味たっぷり！')
      }
    }
    return {
      pointer(kind,x,y){
        if(kind==='cancel'){held=null;return}
        if(kind==='down'){
          if(!held)pick(x,y)
        }else if(held){
          if(g.step===1||g.step===3){
            held.distance+=Math.hypot(held.x-x,held.y-y)
            swipe(held,x,y,rub)
          }else{
            held.x=x;held.y=y
          }
          if(kind==='up')letGo()
        }
      },
      update(dt){
        if(g.step===4&&held){
          spice+=dt
          if(spice>=1.48)letGo()
        }
      },
      draw(c){
        const {step,time:t}=g
        if(step===4)paper(c)
        else griddle(c,t)
        if(step===0){
          prep(c,trays,held,t)
          return ['３つの食材を上の鉄板へドラッグ',trays.filter(Boolean).length/3]
        }
        if(step===1){
          for(const v of parts)stir(c,v,t)
          steam(c,480,318,t)
          if(held)spatula(c,held.x,held.y,true,-.12+.22*sin(t*9))
          else{
            spatula(c,104,298,false,.18)
            spatula(c,856,298,true,-.18)
          }
          return ['上下２段の具を左右になぞって炒めよう',count(parts,'fried')/6]
        }
        for(const v of parts)strands(c,v,t,held,0,step===4)
        steam(c,480,324,t,8)
        if(step===2){
          columns.forEach((x,i)=>{
            if(parts[i].tossed!=null)return
            if(held?.i===i){
              const y=held.y+42
              spatula(c,x-58,y,false,.22);spatula(c,x+58,y,true,-.22)
              return
            }
            line(c,x,388,x,223,'#24142ca8',20)
            c.save();c.setLineDash([11,14]);c.lineDashOffset=-26*t
            line(c,x,388,x,215,gold,8);c.restore()
            arrow(c,x,201,t,-PI/2)
            target(c,x,388,t,mint,58,50)
            tag(c,x,388,'ここから',mint)
          })
          return ['緑の丸から上へ大きく素早くスワイプ！',count(parts,'tossed')/6]
        }
        if(step===3){
          for(const {x,y,sauced} of parts)if(sauced==null)target(c,x,y,t)
          if(held)sauceBottle(c,held.x,held.y,'#702709')
          return ['麺をなぞってソースをまんべんなく！',count(parts,'sauced')/6]
        }
        season(c,spice/1.2,t,0)
        if(!held){
          target(c,480,300,t,gold,109,67)
          tag(c,480,300,'長押し')
        }else{
          hand(c,590,161,-.47,.76)
          for(let j=0;j<24;j++){
            const u=(t*2.5+j*.314)%1
            pose(c,592-u*(112+169*sin(j*13)),172+176*u*u,t*9+j)
            box(c,-5,-2,11,5,j%4?'#67a532':'#ef3655',2)
            c.restore()
          }
        }
        meter(c,480,431,spice/1.48,.65/1.48,1.19/1.48,390)
        return [held&&spice>1.19?'多いよ、離そう！':held&&spice>=.65?'いま離して！':'真ん中を長押しして緑で離そう',clamp(spice/.83)]
      },
      serve(c,eaten){
        paper(c)
        for(const v of parts)strands(c,v,g.time+1,null,eaten,true)
        season(c,spice/1.2,g.time,eaten)
        if(eaten<3){
          steam(c,480+eaten*75,320,g.time)
          shine(c,706,178,12);shine(c,576,358,10)
        }
      }
    }
  }
}
