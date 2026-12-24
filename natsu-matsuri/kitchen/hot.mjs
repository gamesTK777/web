import {press,trace} from './coach.mjs?v=11'
// Iron-plate stalls. Reuse the illustrated tools from the chef's demonstration,
// but keep the filling, heat, toppings and movements of each portion independent.
import {
  PI,sin,cos,clamp,mix,p,ease,rnd,pose,stroke,box,ring,line,poly,vert,
  bulb,steel,light,shadow,label,shine,steam,hand,stick,dispenser,griddle,
  paper,vegetable,pork,spatula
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
// The counters and natural textures are baked once, at the activity resolution.
// Tool positions, flying pieces and highlights stay live over the still surface.
function surface(w,h,paint){
  const a=document.createElement('canvas')
  a.width=w;a.height=h
  const ctx=a.getContext('2d')
  ctx.lineJoin=ctx.lineCap='round'
  paint(ctx)
  return a
}
let stove,boat,tray
function iron(c,t){
  if(!stove)stove=surface(960,600,d=>{
    griddle(d,0)
    box(d,85,135,790,354,bulb(d,444,413,470,'#ffa44925','#ff6e1510','#2c233100'),18)
    for(let j=0;j<390;j++){
      const x=100+rnd(j*111)*731,y=152+rnd(j+62)*326
      const w=.55+rnd(j+104)*4
      ring(d,x,y,w,w*.6,'#09061150')
      ring(d,x-w*.3,y-w*.26,w*.69,w*.22,'#ffd9936e')
    }
    for(const x of [89,871])for(const y of [140,483]){
      ring(d,x,y,6,6,'#322838')
      ring(d,x,y-1,4,4,steel(d,x-4,8))
      line(d,x-2,y-2,x+2,y+1,'#55443e',1.4)
    }
  })
  c.drawImage(stove,0,0)
  for(let i=0;i<9;i++){
    const x=165+79*i
    light(c,x,504,32,'#ff592a',.27+.13*sin(14*t+11*i))
    box(c,x-9,502,18,4,'#ffa141cf',2)
  }
}
function bamboo(c,x,y,angle,size){
  pose(c,x,y,angle,size)
  c.beginPath();c.moveTo(0,0)
  c.bezierCurveTo(31,-48,125,-50,245,0)
  c.bezierCurveTo(123,19,56,45,0,0);c.closePath()
  c.fillStyle=vert(c,-38,70,'#224532','#7a9b29','#4b7b28','#134529');c.fill()
  c.clip()
  for(let i=-25;i<26;i++){
    line(c,0,i*.5,248,i*2,i%2?'#ffde881f':'#0c2a202f',1.8)
  }
  line(c,0,0,240,0,'#d9ec7c91',2.8)
  c.restore()
}
function plate(c,wood=false){
  if(wood&&!boat)boat=surface(960,600,d=>{
    paper(d,true)
    for(let i=0;i<120;i++){
      const y=144+rnd(i+460)*311,x=173+rnd(i*91)*430
      line(d,x,y,x+36+rnd(i)*140,y-.8,'#a4521a29',rnd(i*5)*2)
    }
    for(let i=0;i<3;i++){
      bamboo(d,580+i*5,283,-.57+i*.19,.91)
      bamboo(d,403,345+i*8,PI-.5+i*.23,.95)
    }
    for(const a of [0,PI]){
      pose(d,480,314,a)
      for(let j=0;j<3;j++){
        line(d,-315,-169+5*j,314,-169+5*j,'#c1592f99',1.6)
      }
      d.restore()
    }
  })
  if(!wood&&!tray)tray=surface(960,600,d=>{
    paper(d)
    box(d,118,134,724,336,'#fff3bf2a',38);stroke(d,'#932629bb',3)
    for(const x of [145,815])for(let i=0;i<9;i++){
      const y=177+i*31
      for(let k=0;k<3;k++)ring(d,x,y,3+k*3,3+k*3,'#be58367e',1.4)
    }
    bamboo(d,593,238,-.31,.93)
    bamboo(d,598,239,-.13,.9)
  })
  c.drawImage(wood?boat:tray,0,0)
}
function sizzle(c,x,y,age,seed){
  if(age<0||age>.57)return
  c.save()
  for(let j=0;j<19;j++){
    const u=p(age,0,.32+.25*rnd(seed+j)),a=2.4*j+seed
    const dx=sin(a)*(.45+.55*rnd(70+j))*(56+u*62)
    const dy=cos(a)*(44+22*u)-u*(1-u)*(127+72*rnd(j))
    const w=1.5+1.6*rnd(seed*5+j)
    c.globalAlpha=1-u*u
    ring(c,x+dx,y+dy,w,w*1.48,j%3?'#ffce52':'#fff8df',0,dx*.009)
    ring(c,x+dx-.5*w,y+dy-.5*w,w*.62,w*.66,'#fff8df')
  }
  c.restore()
}
function crumbs(c,x,y,seed,col){
  for(let j=0;j<13;j++){
    const a=seed+j*2.4,r=10+54*rnd(seed+j)
    ring(c,x+r*sin(a),y+r*.72*cos(a),1.5+7*rnd(j),1.2+3*rnd(j+111),j%4?col:'#55762e95',0,a)
  }
}
// Three bites lift portions off the same plate; the original shot is taken
// before the first tap. The motion never drives (or blocks) the bite counter.
function takeBite(){
  let previous=0,taken=-1
  return (c,t,n,x,y,paint)=>{
    if(!n)return
    if(n!==previous){previous=n;taken=t}
    const u=ease(t-taken,0,.39)
    if(u>=1)return
    pose(c,x+68*u,y-u*185,sin(PI*u)*.19,1+.24*u)
    c.globalAlpha*=1-ease(u,.54,1)
    stick(c,-30,-8,547,-163,16)
    paint()
    stick(c,-17,24,563,-50,16)
    c.restore()
  }
}
function garnish(c,x,y,seed,n,t){
  for(let j=0;j<n;j++){
    const a=seed+j*2.4,r=Math.sqrt(rnd(seed+j))
    pose(c,x+45*r*sin(a),y+37*r*cos(a),a+.25*sin(t*7+j))
    if(j%4){
      box(c,-4,-2,8,4,j%2?'#2f5426':'#76a032',1)
    }else{
      c.scale(1,.61+.28*sin(t*5+j))
      poly(c,'#61150d99',-17,0,-1,0,15,-6,12,8,-9,4,-15,10)
      poly(c,vert(c,-7,14,'#ffe4aa','#f7b96be8','#bd5f36da'),-17,-4,-9,-7,-1,-4,16,-8,12,6,-8,3,-15,6)
      line(c,-12,-3,9,0,'#fff0bbbc',1.6)
      line(c,-9,-1,10,2,'#ffe693bc',.7)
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
const flavours=[
  {name:'定番',c:['#f89947','#b94319','#741f12','#300e0a'],line:'#fff7ce'},
  {name:'ねぎ塩',c:['#ffee99','#fcb347','#d47e1a','#9d4316'],line:'#fff4af'},
  {name:'明太',c:['#ffc291','#ff745b','#c72a35','#942525'],line:'#fff3ce'}
]
function chive(c,x,y,angle,size){
  pose(c,x,y,angle,size,size*.72)
  ring(c,0,3,8,8,'#0a2610cd',6)
  ring(c,0,0,8,8,vert(c,-11,22,'#dff681','#8ac935','#38712b'),5)
  ring(c,0,0,5,5,'#ebff958a',1.9);c.restore()
}
function dress(c,x,y,seed,flavour,t,n){
  if(!flavour){garnish(c,x,y,seed,n,t);return}
  for(let j=0;j<n;j++){
    const a=j*2.4+seed,r=Math.sqrt(rnd(seed+j*11))
    const u=x+48*r*cos(a),v=y+36*r*sin(a)
    if(flavour===1){
      if(j%2===0)chive(c,u,v,a,.72+.41*rnd(seed+12*j))
      else ring(c,u,v,4,2,'#ffefaa',0,a)
    }else if(j%3===0){
      pose(c,u,v,a*.45-.7)
      box(c,-16,0,32,5,'#13262a',1);line(c,-14,1,12,1,'#446351',1.3);c.restore()
    }else{
      ring(c,u,v,3.8,3.4,'#af1b20')
      ring(c,u,v-.6,3.1,2.9,'#ff773a')
      ring(c,u-1,v-2,1.4,1,'#fff29e')
    }
  }
}
function menu(c,selected,balls,t){
  box(c,19,127,158,352,vert(c,127,352,'#361726','#100f21'),23);stroke(c,'#ffd787',2)
  box(c,795,163,148,280,'#231125eb',22);stroke(c,'#ffcc7a',2)
  label(c,'味ごと',868,194,24,gold)
  for(let i=0;i<3;i++){
    const f=flavours[i],x=98,y=188+115*i,active=i===selected
    box(c,x-70,y-51,140,102,active?'#ac3422':'#57404a',16);stroke(c,active?'#fff6b5':'#93604c',active?4:1.5)
    if(active)shine(c,x+51,y-36,8+3*sin(t*6))
    pose(c,x,y-17,0,.52)
    ring(c,0,0,62,49,bulb(c,-9,-14,65,...f.c))
    for(let j=0;j<5;j++)line(c,-37+j*17,22,-20+j*17,-23,f.line,7)
    dress(c,0,0,132+i*9,i,t,18)
    c.restore()
    label(c,f.name,x,y+29,24,active?'#fff9dd':'#ede6d5')
    const amount=balls.filter(v=>v.flavour===i).length
    line(c,807,213+i*72,932,213+i*72,'#ffdd9766',1)
    label(c,f.name,869,231+i*72,21,amount?gold:'#d2bbad')
    label(c,amount+' 個',869,260+i*72,25,amount?mint:'#bea997')
  }
}
function seared(v,col){
  return surface(156,146,d=>{
    d.translate(78,73)
    ring(d,0,0,73,68,bulb(d,-20,-27,98,...col))
    d.clip()
    for(let j=0;j<420;j++){
      const a=j*2.399,r=Math.sqrt(rnd(v.i*853+j))*74
      const x=r*cos(a),y=r*sin(a)*.94,size=.45+4*rnd(j*13)
      ring(d,x,y,size,size*.72,j%3?'#70200242':'#ffed7f7c',0,a)
      if(j%4===1){
        ring(d,x-.2,y-1.4,size*.86,size*.58,'#4f160d91',0,a)
        ring(d,x+1,y+1,size*.5,size*.43,'#ffd05a8b',0,a)
      }
    }
    for(let j=0;j<24;j++){
      const a=j*2.399,r=Math.sqrt(rnd(v.i*39+j))*58
      ring(d,r*cos(a),r*sin(a),4+6*rnd(j),2+5*rnd(j+11),v.heat>.98?'#190f14ad':'#85390b75',0,a)
    }
    ring(d,-25,-39,28,9,'#fff6bc7e',0,-.55)
    ring(d,-32,-42,10,4,'#fffdda',0,-.55)
  })
}
function sphere(c,v,t,plate){
  const flight=plate?0:sin(PI*p(t-v.turned,0,.42))
  const r=.81+.23*clamp(v.fill/.74)
  shadow(c,v.x+5,v.y+26,104,61)
  pose(c,v.x+flight*13,v.y-7-flight*53,flight*.84,r,r*(1-.23*flight))
  const col=v.heat>.98?['#ffba4b','#b95a28','#71301e','#3a1320','#20121a']:
    v.heat<.35?['#ffeaa7','#ffdb77','#e99721','#b85517','#673123']:
    ['#ffef80','#ffbd3d','#df7414','#a23711','#50201f']
  v.surface??=seared(v,col)
  c.drawImage(v.surface,-78,-73)
  if(v.sauce!=null){
    const f=flavours[v.flavour]
    const flow=p(t-v.sauce,0,.27)
    pose(c,0,v.sauceY,0,flow)
    const gloss=bulb(c,-17,-25,82,...f.c)
    ring(c,0,-12,65,46,gloss)
    for(const dx of [-40,-8,28]){
      const h=13+rnd(v.i+dx)*20
      ring(c,dx,14,8,h,gloss)
      line(c,dx-2,24,dx-2,11+h,'#ffcc889c',1.8)
    }
    for(let k=0;k<17;k++){
      const a=k*2.399+.7*v.i
      ring(c,51*cos(a),31*sin(a)-9,1+rnd(k)*3,1.2,'#fff2c980',0,a-PI/2)
    }
    ring(c,-24,-39,23,5,'#fffac1a0',0,-.28)
    ring(c,-48,-24,8,4,'#ffe4a6b0',0,-.45)
    c.save();c.rotate(v.slant)
    c.beginPath()
    for(let i=-34;i<=34;i++){
      const u=i/34
      c.lineTo(57*u,-11+35*sin(i*.33)*Math.sqrt(1-u*u))
    }
    stroke(c,'#6a1a14a1',11);stroke(c,'#f5d482',8);stroke(c,f.line,5)
    c.restore()
    // Keep the actual finishing stroke on the photo of the served plate.
    if(v.ribbon.length>1){
      c.beginPath()
      for(const [x,y] of v.ribbon)c.lineTo(x,y-6)
      stroke(c,'#ae502883',10);stroke(c,'#fff8d5',7)
    }
    c.restore()
    dress(c,0,-11,v.i*53,v.flavour,t,Math.floor(27*flow))
  }
  c.restore()
  return flight
}

export const tako={
  steps:['生地','具入れ','返し','仕上げ'],
  how:'穴を長押しして生地を注ぎ、タコを入れよう。緑の合図で一つずつ返して、左で味を選んで仕上げよう！',
  make(g){
    const balls=wells().map(v=>({...v,fill:0}))
    const bite=takeBite()
    const heat=v=>p(g.age-v.i*.44,0,4)
    let tool=null,pour=null,feedback='',until=0,flavour=0
    function tip(x,y,text){
      feedback=text;until=g.time+.75;g.fx(x,y,text)
    }
    function endIfReady(key,fn,word){
      if(count(balls,key)!==6)return
      tool=pour=null
      if(key==='sauce'){
        const [classic,negi,mentai]=flavours.map((f,i)=>balls.filter(v=>v.flavour===i).length)
        g.note?.({classic,negi,mentai})
      }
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
        if(v.flavour!==flavour){
          v.flavour=flavour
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
      g.sfx(v.i%2?'cook':'sizzle',.42)
      tip(v.x,v.y,v.crust===100?'こんがり！':u<.35?'早め':'よく焼き')
      endIfReady('turned',v=>v.crust,'焼き加減ぴったり！')
    }
    return {
      guide(){
        const key=['ready','top','turned','sauce'][g.step]
        const todo=balls.filter(v=>v[key]==null)
        if(!todo.length)return
        const {x,y}=todo[0]
        if(g.step===0)return press('穴を長押し。緑になったら離すよ',x,y,.72)
        if(g.step===1){
          const last=todo.filter(v=>v.y===y).at(-1)
          return last.x===x?press('残った穴をタップしよう',x,y):trace('横にすべらせるとまとめて入るよ',[x,y],[last.x,y])
        }
        if(g.step===2)return heat(todo[0])>=.35?press('焼けた玉をここから返そう',x,y):null
        if(g.order){
          const needed=[[6,0,0],[3,3,0],[2,2,2]][g.order.level]
          const missing=needed.map((n,i)=>n-balls.filter(v=>v.flavour===i).length)
          if(missing[flavour]<=0)return press('次の味を選ぼう',98,188+115*missing.findIndex(v=>v>0))
          const extra=balls.find(v=>missing[v.flavour]<0)
          if(extra)return press('味が多いときは塗り直せるよ',extra.x,extra.y)
          if(g.order.level===2){
            const row=todo.filter(v=>v.x===x)
            if(row.length===2&&missing[flavour]===2)return trace('この味で縦に２個ずつ！',[x,y],[x,row[1].y])
            return press('ここにも同じ味をぬろう',x,y)
          }
          if(missing[flavour]<3)return press('あと'+missing[flavour]+'個、この味をぬろう',x,y)
        }
        const last=todo.filter(v=>v.y===y).at(-1)
        return last.x===x||todo.filter(v=>v.y===y).length<3?press('この玉にソースをぬろう',x,y):
          trace('玉のまん中を通るときれいだよ',[x,y],[last.x,y])
      },
      pointer(kind,x,y){
        if(kind==='cancel'){
          if(pour)pour.fill=tool.start
          tool=pour=null
          return
        }
        if(kind==='down'){
          if(tool)return
          if(g.step===3&&x<=177){
            const i=Math.round((y-188)/115)
            if(i>=0&&i<3&&Math.abs(y-188-i*115)<=55){
              flavour=i;g.sfx('tap')
            }
            return
          }
          const v=find(balls,x,y)
          if(g.step===2){turn(v);return}
          if(g.step===0){
            if(!v||v.ready)return
            pour=v
            v.start=g.time
            g.sfx('water')
            if(v.i%2===0)g.sfx('sizzle',.37)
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
        if(step===3)plate(c,true)
        else iron(c,t)
        let pivot
        for(const v of balls){
          const {x,y}=v,h=step===2?heat(v):0
          if(step<3)well(c,v,t)
          if(v.turned==null)batter(c,v,t,h)
          else if(sphere(c,v,t,step===3)>.01)pivot=v
          if(step<3){
            const age=t-(step===0?v.start:step===1?v.top:v.turned)
            if(Number.isFinite(age))sizzle(c,x,y,age,v.i)
          }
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
        if(step===3){
          menu(c,flavour,balls,t)
          if(tool)sauceBottle(c,tool.x,tool.y,flavours[flavour].c[1])
        }
        const done=count(balls,['ready','top','turned','sauce'][step])
        const text=['穴ごとに長押し → 緑で離そう','タップかドラッグでタコを入れよう',
          '緑に光った順にタップで返そう','左で味を選んで、玉をなぞろう！'][step]
        return [pour?pour.fill<.48?'緑のところまで長押し！':pour.fill<=.96?'いま離して！':'多いよ、離そう！':
          step===0&&t<until?feedback+'　残り '+(6-done)+' 個':text,done/6]
      },
      serve(c,eaten){
        plate(c,true)
        const left=6-eaten*2
        for(const v of balls){
          if(v.i<left)sphere(c,v,g.time+1,true)
          else{
            ring(c,v.x,v.y,63,48,'#d2651d40')
            crumbs(c,v.x,v.y,v.i*4,flavours[v.flavour].c[2]+'8d')
          }
        }
        if(eaten){
          const v=balls[left+1]
          bite(c,g.time,eaten,v.x,v.y,()=>{
            c.save();c.translate(-v.x,-v.y)
            sphere(c,v,g.time+1,true);c.restore()
          })
        }
        if(eaten<3){steam(c,480,317,g.time);shine(c,275,156,11);shine(c,681,305,13)}
      }
    }
  }
}

// A noodle toss is a lift in each lane followed by a short ballistic arc.
// Both halves of that lane cook together, but sauce is applied section by section.
const trayX=[212,480,748]
// Spirals overlap at different depths. Each strand has a small, broken
// highlight. Reuse the same small set of noodle tiles throughout the recipe.
const curls=[]
function curl(c,k,brown){
  const slot=k%22+(brown?22:0)
  k=slot%22
  if(!curls[slot])curls[slot]=surface(192,98,d=>{
    const base=brown?['#8e320f','#ad4417','#cd6119','#ed8b2e','#ffdb78']:
      ['#904019','#d5821c','#efad36','#ffda71','#ffffc1']
    d.translate(96,49)
    const phase=rnd(90+k)*6
    const pts=Array.from({length:9},(_,i)=>[
      -81+20*i+sin(phase+i*2.3)*7,
      11*cos(phase+i*1.44)+(i%2?-1:1)*(16+14*rnd(k*33+i))
    ])
    d.beginPath();d.moveTo(...pts[0])
    for(let j=1;j<8;j++){
      const [x,y]=pts[j],[u,v]=pts[j+1]
      d.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)
    }
    d.lineTo(...pts[8])
    stroke(d,'#49170363',13)
    stroke(d,base[0],10.5)
    stroke(d,base[1+k%2],8.7)
    stroke(d,base[3],5.25)
    d.setLineDash([7,3,14,13])
    stroke(d,base[4],1.85)
  })
  c.drawImage(curls[slot],-96,-49)
}
function greens(c,i,hot){
  if(i%5<2){vegetable(c,i);return}
  const w=hot?1:.75
  pose(c,0,0,sin(i*2),w*(.85+.33*rnd(i)),w)
  poly(c,'#532b1759',-33,8,-21,-15,31,-13,37,13,18,24,-12,16)
  poly(c,vert(c,-19,37,hot?'#ffde6e':'#eff992','#7ebe31','#42772b'),
    -35,5,-27,-15,-14,-13,-6,-19,8,-13,19,-17,26,-8,36,5,27,12,17,19,1,13,-18,11)
  line(c,-25,-5,23,10,'#d7e575',4)
  for(let j=0;j<3;j++){
    const x=-20+14*j,y=1+j*3
    line(c,x,y,x+8,-11,'#eff3b0ab',1.9)
  }
  if(hot){
    ring(c,15,-8,7,3,'#9d471599',0,-.44)
    ring(c,22,-4,3,2,'#642015a0')
  }
  c.restore()
}
function browned(c,key){
  pork(c,1,key)
  for(let i=0;i<15;i++){
    const a=rnd(key*13+i)*67-33,b=rnd(i*82+key)*12-6
    ring(c,a,b,1+4*rnd(i),1.6,'#822b1bba',0,-.41)
  }
  line(c,-31,9,-4,7,'#ffcf83c0',2.6)
}
function ingredient(c,index,x,y,hot,scale){
  pose(c,x,y,0,scale)
  for(let i=0;i<(index===0?5:15);i++){
    const a=i*2.4,r=32*Math.sqrt(rnd(51+i))
    pose(c,(index===2?.73:1.78)*r*cos(a),r*sin(a),sin(i*1.2)*.43)
    if(index===0){pork(c,hot,i);stroke(c,'#93292f83',1.2)}
    else if(index===1)greens(c,i,false)
    else curl(c,i,false)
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
    curl(c,i+v.i*7,false);c.restore()
  }
  for(let i=0;i<14;i++){
    const a=i*2.4+v.i*.7,r=Math.sqrt(rnd(121+i))*.82
    pose(c,v.x+cos(a)*r*103,v.y+sin(a)*r*66-arc*(14+rnd(i)*65),a+arc*1.74)
    if(i%4===0){if(done)browned(c,i);else pork(c,0,i)}
    else greens(c,i,done)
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
      curl(c,i+seed,true);c.restore()
    }
  }
  for(let j=0;j<24;j++){
    const key=j+seed,r=Math.sqrt(rnd(41+key)),a=j*2.4+v.i*.4
    const rise=arc*(48+56*rnd(key))+flip*r*54
    const dx=cos(a)*r*(j%2===0?44:91),dy=sin(a)*r*(plate?54:60)
    pose(c,dx,dy-rise,sin(2*key)*.45+.59*arc+.48*flip,j%2===0?.97:.78)
    if(j%2===0){
      curl(c,key,done&&t-v.sauced>=.008*j)
    }else if(j%7===0){
      browned(c,key)
    }else{
      greens(c,key,true)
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
function season(c,amount,t,eaten,strokes){
  if(!amount||eaten===3)return
  const x=480+eaten*79,y=296
  const width=237-80*eaten
  for(let j=0;j<amount*171;j++){
    const r=Math.sqrt(rnd(330+j)),a=j*2.4
    const hand=strokes[Math.floor(j*1.2*30/171)]
    const dx=hand?(hand.x-480)/259:0,dy=hand?(hand.y-300)/132:0
    const u=sin(a)*r,v=cos(a)*r
    const px=480+230*(u+dx*(1-Math.abs(u)))
    const py=y+104*(v+dy*(1-Math.abs(v)))
    if(eaten&&px<x-width)continue
    pose(c,px,py,a)
    box(c,-5,0,11,4,'#5a271683',1)
    box(c,-5,-2,10,4,j%2?'#255522':'#67a231',1)
    if(j%5===1)line(c,-4,-2,2,-2,'#abd04a',1.3)
    c.restore()
  }
  for(let j=0;j<Math.min(1,amount*1.2)*32;j++){
    const a=2.4*j,r=Math.sqrt(rnd(j+51))
    pose(c,x+r*54*sin(a),y+r*34*cos(a),sin(j*11)*1.32)
    c.beginPath();c.moveTo(-24,0);c.quadraticCurveTo(11,18*sin(j*.6),26,0)
    stroke(c,'#70231a69',11);stroke(c,'#b01038',8)
    stroke(c,j%3?'#eb1c42':'#ff516b',6)
    c.setLineDash([11,6]);stroke(c,'#ff9f98',2.2)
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
    const strokes=[],dropped=[],bite=takeBite()
    const [low,high,description]=g.order?.level===1?[.36,.65,'少なめ']:
      g.order?.level===2?[1.19,1.48,'大盛り']:[.65,1.19,'']
    // Keep edges in agreement with scoring for a normal portion.
    const seasonState=()=>spice<low||(low===1.19&&spice===low)?-1:
      spice>high||(high===.65&&spice===high)?1:0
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
      if(v.i%2===0)g.sfx(v.i===0?'sizzle':'cook',.49)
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
        held={x,y};g.sfx('pop')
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
        dropped[i]=g.time
        g.sfx('sizzle',.5);g.fx(trayX[i],216,'ジュッ！')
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
        g.note?.({spice})
        const state=seasonState()
        g.next(state===0?100:58,state===0?'盛りつけ名人！':state<0?'あっさり仕上げ':'薬味たっぷり！')
      }
    }
    return {
      guide(){
        if(g.step===0){
          const x=trayX[trays.indexOf(0)]
          return trace('真上の丸まで食材を運ぼう',[x,390],[x,209])
        }
        if(g.step===4)return press('長押しして緑の目盛りで離そう',480,300,(low+high)/2)
        const v=parts.find(a=>a[['','fried','tossed','sauced'][g.step]]==null)
        if(!v)return
        if(g.step===2)return {...trace('下から上へサッと返そう！',[v.x,397],[v.x,174]),seconds:.42}
        return trace(g.step===1?'ヘラを横にすべらせよう':'横になぞってソースをからめよう',[226,v.y],[729,v.y])
      },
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
          spice=Math.min(1.48,spice+dt)
          while(strokes.length<spice*30){
            const dx=held.x-480,dy=held.y-300
            const scale=Math.max(1,Math.hypot(dx/210,dy/89))
            strokes.push({x:480+dx/scale,y:300+dy/scale})
          }
          if(spice>=1.48)letGo()
        }
      },
      draw(c){
        const {step,time:t}=g
        if(step===4)plate(c)
        else iron(c,t)
        if(step===0){
          prep(c,trays,held,t)
          dropped.forEach((time,i)=>sizzle(c,trayX[i],218,t-time,i))
          return ['３つの食材を上の鉄板へドラッグ',trays.filter(Boolean).length/3]
        }
        if(step===1){
          for(const v of parts){
            stir(c,v,t)
            if(v.fried!=null)sizzle(c,v.x,v.y,t-v.fried,v.i)
          }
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
        season(c,spice/1.2,t,0,strokes)
        if(!held){
          target(c,480,300,t,gold,109,67)
          tag(c,480,300,'長押し')
        }else{
          const {x,y}=strokes.at(-1)||held
          const tx=x+52+10*sin(t*27),ty=Math.max(178,y-112)
          for(let j=0;j<29;j++){
            const u=(t*2.5+j*.314)%1
            pose(c,tx-u*(52+91*sin(j*13)),ty+(y-ty+34)*u*u,t*9+j)
            box(c,-5,-2,11,5,j%4?'#519530':'#b5cc48',2)
            c.restore()
          }
          pose(c,tx,ty,.45+.12*sin(t*27),.81)
          box(c,-26,-115,52,111,steel(c,-26,52),10)
          box(c,-29,-70,58,41,'#27603f',6)
          label(c,'青のり',0,-48,17,'#ffefad')
          box(c,-33,-22,66,25,steel(c,-33,66),6)
          ring(c,0,3,33,13,'#665752')
          for(let j=0;j<7;j++)ring(c,(j-3)*8,4+j%2*4,2.8,2.3,'#160e25')
          hand(c,25,-89,-.91,.79)
          c.restore()
        }
        meter(c,480,431,spice/1.48,low/1.48,high/1.48,390)
        const state=seasonState()
        const prompt=description?'薬味は'+description+'！ 長押しして緑で離そう':'長押しで青のりを振って、緑で離そう'
        return [held?state>0?'多いよ、離そう！':state===0?'いま離して！':'動かして好みの場所に振ろう':prompt,clamp(spice/((low+high)/2))]
      },
      serve(c,eaten){
        plate(c)
        for(let i=0;i<eaten;i++){
          const x=311+163*i
          ring(c,x,306,81,108,'#cb51151e')
          crumbs(c,x,261,i+81,'#a95329a8')
          crumbs(c,x,353,i+11,'#a95329a8')
        }
        for(const v of parts)strands(c,v,g.time+1,null,eaten,true)
        season(c,spice/1.2,g.time,eaten,strokes)
        bite(c,g.time,eaten,157+eaten*163,301,()=>{
          for(let j=0;j<7;j++){
            pose(c,34*cos(j*1.9),41,sin(j*3)*.4+PI/2,.72,.72)
            curl(c,j,true)
            c.restore()
          }
          for(let j=0;j<5;j++){
            pose(c,sin(j*2.13)*7,-11+cos(j*2.36)*19,-.18,.75)
            curl(c,j,true);c.restore()
          }
          greens(c,3,true)
        })
        if(eaten<3){
          steam(c,480+eaten*75,320,g.time)
          shine(c,706,178,12);shine(c,576,358,10)
        }
      }
    }
  }
}
