import {press,trace,wind as twirl} from './coach.mjs?v=11'
import {hand,bananaPath} from './tools.mjs?v=8'
import {ink,gold,white,mint,tau,clamp,stamp,grad,side,radial,circle,box,path,line,star,shadow,label} from '../games/art.mjs'
import {waves,bloom} from '../games/festival-print.mjs?v=7'

const {PI,sin,cos,abs,hypot}=Math
const noise=n=>.5+sin(n*513.77+5.452)*.5
const flavors=[
  ['いちご','#ffc2df','#ff91be','#da376c'],
  ['ソーダ','#bdf2ff','#67ddfa','#368acd'],
  ['レモン','#fff3b4','#ffda6a','#f29633']
]
function bamboo(c,x,y,X,Y,w=15){
  line(c,x,y,X,Y,'#884526',w+3)
  line(c,x,y,X,Y,'#ffcc74',w)
  line(c,x-w*.23,y,X-w*.23,Y,'#fff3b6',w*.36)
}
function glisten(c,t){
  for(let j=0;j<17;j++){
    const a=3.88*j+t*.08,r=152+noise(j)*86
    star(c,480+r*cos(a),307+r*.74*sin(a),5+5*sin(j*7+t*4),j%2?white:gold,.15)
  }
}
function embers(c,x,y,t,col){
  for(let j=0;j<9;j++){
    const u=(t*1.7+j*.138)%1
    star(c,x+sin(j*7)*(6+u*70),y-u*(35+noise(j)*65),7*sin(PI*u),col,.25)
  }
}
function spiral(c,x,y,r,h,a,b,col,w){
  c.beginPath();c.ellipse(x,y,r,h,0,a,b)
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function metal(c,x,w){
  return side(c,x,x+w,'#342036','#aa98a4','#fff4e3','#8d8ba7','#5a5877','#ddd3d0','#fff6e2','#866570','#2f253e')
}
function kettle(c,x,y,w,h,shade){
  shadow(c,x,y+103,w*1.05,h)
  c.save();c.translate(x,y)
  path(c,[[-w,0],[-w*.88,81],[-w*.75,90+h,w*.75,90+h,w*.88,81],[w,0]],metal(c,-w,w*2),ink,4)
  circle(c,0,0,w,metal(c,-w,w*2),ink,4,h)
  circle(c,0,0,w-5,null,'#fff5d9',4,h-5)
  circle(c,0,0,w-16,shade,'#392b40',3,h-14)
  spiral(c,0,0,w-5,h+2,.23,1.15,white,2)
  spiral(c,0,0,w-6,h+1,1.66,2.85,white,2)
  c.restore()
}
function arrow(c,x,y,angle,t){
  stamp(c,x,y,()=>{
    const u=4*sin(t*5)
    for(const [color,n] of [[ink,16],[gold,10]]){
      path(c,[[-12+u,-18],[9+u,0],[-12+u,18]],null,color,n,false)
    }
  },angle)
}
function caption(c,x,y,title,color=gold,width=172){
  box(c,x-width/2,y-22,width,44,21,'#211a30f1',color,2)
  label(c,title,x,y+2,26,color)
}
function button(c,x,y,w,title,on,enabled=true){
  const stroke=on?gold:enabled?'#765c5b':'#543f4c'
  box(c,x-w/2,y-38,w,86,20,'#361228a0')
  box(c,x-w/2,y-42,w,84,20,on?grad(c,y-42,y+42,'#fd733a','#b32028'):enabled?'#fef1cc':'#4c3541',stroke,3)
  label(c,title,x,y+1,28,on?white:enabled?ink:'#c0a89f')
}
function scoop(c,x,y,name,col,active,kind){
  const [light,mid,dark]=col
  box(c,x-116,y-48,232,110,20,'#30102395')
  box(c,x-116,y-55,232,110,20,active?grad(c,y-55,y+50,'#fff9cd','#ffd686'):'#2c1c34ee',active?gold:'#ffdeafba',3)
  const gx=x-59
  if(kind==='sugar'){
    box(c,gx-37,y-31,74,73,13,side(c,gx-37,gx+37,dark,mid,light,mid,dark),ink,2)
    waves(c,gx-33,y-14,66,49,'#ffffff60',15)
    circle(c,gx,y-28,37,light,ink,2,14)
    for(let i=0;i<37;i++)box(c,gx-3+26*sin(i*92),y-30-noise(i)*16,7,7,2,[mid,white,light][i%3])
    bloom(c,gx,y+8,17,'#fffaf1')
  }else{
    for(let j=-1;j<=1;j++)for(let k=0;k<2;k++){
      const u=gx+j*25,v=y+k*36-18
      box(c,u-12,v-15,24,36,4,dark,ink,2)
      box(c,u-12,v-18,23,33,4,grad(c,v-18,v+8,light,mid,dark))
      box(c,u-8,v-13,15,22,3,mid,dark,2)
      line(c,u-7,v-14,u+6,v-14,'#fff7d4a6',2)
    }
  }
  label(c,name,x+46,y+3,27,active?ink:white)
}
function choice(x,y){
  const row=Math.round((y-166)/135)
  return x>30&&x<289&&row>=0&&row<3&&abs(y-166-row*135)<=62?row:-1
}
function target(c,x,y,w,u,lo,hi){
  box(c,x-3,y-15,w+6,30,15,'#241331','#ffe2a3',2)
  box(c,x+2,y-10,w-4,20,10,'#874653')
  box(c,x+lo*w,y-10,w*(hi-lo),20,5,mint)
  for(let j=1;j<10;j++)line(c,x+j*w/10,y-10,x+j*w/10,y-4,'#170a3659',2)
  const px=x+w*clamp(u)
  box(c,px-6,y-22,12,44,6,white,ink,3)
  path(c,[[px,y-23],[px-12,y-41],[px+12,y-41]],gold,ink,3)
}
function quality(x,threshold){
  return Math.round(100-60*clamp((abs(x)-threshold)*1.8))
}
function machine(c,x,y,w,h,t,shade,power){
  box(c,x-w*.67,y+52,w*1.34,139,29,side(c,x-w*.67,x+w*.67,'#743045','#ff717b','#ff878a','#e54153','#871330'),ink,3)
  circle(c,x+w*.52,y+153,18,metal(c,x+w*.47,40))
  circle(c,x+w*.52,y+153,12,power?mint:'#d72b26')
  for(let i=0;i<5;i++)line(c,x-w*.52+i*11,y+147,x-w*.52+i*11,y+170,'#551735',5)
  kettle(c,x,y,w,h,grad(c,-h,h,'#513450','#ad91a3','#dcc7d2','#95435f'))
  for(let i=0;i<8;i++)circle(c,x,y,w*(.91-.06*i),null,i%2?'#fff4f961':'#410f2d58',2,h*(.8-.056*i))
  box(c,x-67,y,134,47,15,metal(c,x-67,134))
  circle(c,x,y+6,68,radial(c,x-22,y-8,80,'#a1bbc3','#363343','#24192b'),white,2,36)
  circle(c,x,y+5,48,shade||'#873950',null,0,22)
  for(let i=0;i<19;i++){
    const a=i*tau/19+13*t
    circle(c,x+cos(a)*57,y+5+sin(a)*28,5,white,null,0,2)
  }
}

// Draw a detailed, deterministic mass of sugar once. The spinner moves the
// whole layer, with fresh strands drawn from the bowl to the skewer.
function cloud(colors){
  const [light,mid,dark]=colors
  const sheet=document.createElement('canvas');sheet.width=sheet.height=400
  const c=sheet.getContext('2d')
  c.translate(200,200)
  circle(c,0,0,162,radial(c,-52,-71,238,'#fff9f3',light,mid,dark))
  for(let i=0;i<75;i++){
    const a=i*2.4,r=60+79*noise(i*2.19),x=cos(a)*r,y=sin(a)*r,w=40+17*noise(i)
    circle(c,x,y,w,radial(c,x,y,w,'#ffffff66',light+'86',mid+'52',dark+'00'))
  }
  for(let i=0;i<290;i++){
    const a=noise(i*3)*tau,d=95+80*noise(i*17),h=d*(.07+.39*noise(i))
    c.save();c.rotate(a)
    spiral(c,cos(a)*9,20*sin(i),d,h,i,i+3.9,i%3?'#fffaff3d':mid+'7d',.8+1.4*noise(i+3))
    c.restore()
  }
  for(let i=0;i<450;i++){
    const angle=i*5.4,r=174*Math.sqrt(noise(i))
    circle(c,r*sin(angle),r*cos(angle),1+noise(i+18),'#ffffff88')
  }
  return sheet
}
function puff(c,image,x,y,rx,ry=rx){
  c.drawImage(image,x-rx,y-ry,2*rx,2*ry)
}
const earX=[388,572]
const animals=['くま','ねこ','うさぎ']
function animalPick(c,animal,y,on,color){
  button(c,144,y,224,'',on)
  const [light,mid,dark]=color
  stamp(c,90,y+3,()=>{
    for(const d of [-1,1]){
      if(animal===1)path(c,[[d*30,-5],[d*27,-32],[d*6,-14]],light,dark,2)
      else circle(c,d*18,-16,animal?8:13,mid,dark,2,animal?22:13)
    }
    circle(c,0,0,30,grad(c,-14,22,light,mid),dark,2,22)
    for(const d of [-1,1])circle(c,d*11,-2,3,ink,null,0,4)
    circle(c,0,4,3,dark,null,0,2)
  })
  label(c,animals[animal],187,y+2,28,on?white:ink)
}
function ribbon(c,x,y,shade){
  stamp(c,x,y,()=>{
    for(const d of [-1,1]){
      path(c,[[0,0],[d*14,6],[d*44,36],[d*24,33],[d*19,47]],grad(c,3,48,shade,'#ad2547'),'#85274a',2)
      path(c,[[0,0],[d*32,-29,d*49,-26,d*42,5],[d*49,34,d*19,15,0,0]],grad(c,-17,18,'#fff0b5',shade,'#9b2143'),'#92224f',2)
      path(c,[[d*12,1],[d*33,-8,d*27,5]],null,'#85224588',4,false)
    }
    circle(c,0,0,14,radial(c,-5,-7,23,white,gold,'#b75733'),ink,2)
    star(c,-5,-6,8,white)
  },-.1)
}
function face(c,y,smile,animal){
  for(const d of [-1,1]){
    const x=480+d*57
    if(animal===1)for(let i=0;i<3;i++)line(c,x+d*38,y+i*10,x+d*80,y-9+i*18,'#5a2737',3.5)
    circle(c,x+d*11,y+30,30,radial(c,x+d*11,y+29,30,'#ff4962bb','#ff899800'),null,0,18)
    if(smile){
      path(c,[[x-14,y+5],[x,y-16,x+14,y+4]],null,'#401b30',7,false)
    }else{
      circle(c,x,y,12,'#361530',null,0,16)
      circle(c,x-3,y-6,4,white)
      circle(c,x+5,y+6,2.8,white)
    }
    for(let i=0;i<3;i++)line(c,x+d*11+i*8-4,y+27,x+d*11+i*8-8,y+35,'#eb537d',2)
  }
  if(animal===0)circle(c,480,y+20,40,'#fff6d9b9',null,0,27)
  circle(c,480,y+13,8,animal?'#d34667':'#5a2336',null,0,5)
  for(const d of [-1,1])path(c,[[480,y+13],[480+d*9,y+34,480+d*21,y+18]],null,'#4a1629',4,false)
}
export const cotton={
  steps:['ざらめ','巻き取り','耳づくり'],
  how:'味を長押しで選んで、釜のふちを2周しよう。くま・ねこ・うさぎから好きな形を選んで、左右の耳を仕上げよう！',
  make(g){
    let flavor=0,dose=0,presstime=null,cloudImage
    let last=null,angle=PI*1.25,turn=0,effort=0,outside=-1,lap=0
    const ears=[0,0]
    let ear=-1,animal=0
    const seconds=()=>g.time-presstime
    function wind(x,y){
      const dx=(x-480)/300,dy=(y-304)/126
      const a=Math.atan2(dy,dx),r=hypot(dx,dy)
      if(r<.42||r>1.75){last=null;outside=g.time;return}
      angle=a
      if(last!==null){
        const diff=Math.atan2(sin(a-last),cos(a-last))
        // Discontinuous jumps are not a winding motion. Permit either
        // direction, but backtracking unwinds the loose thread.
        if(abs(diff)<1.48){
          turn+=diff
          effort+=abs(diff)*(1+.65*Math.max(0,abs(r-1)-.18))
        }
      }
      last=a
      if(abs(turn)>=tau&&lap===0){
        lap++;g.sfx('bell',.7);g.fx(480,282,'あと１周')
      }
      if(abs(turn)>2*tau-.085){
        const q=Math.round(100*clamp(abs(turn)/effort))
        last=null;held=false
        g.next(q,q>79?'ふわふわの雲！':'糸がまとまった！')
      }
    }
    let held=false
    function pointer(kind,x,y){
      if(kind==='cancel'){held=false;last=null;ear=-1;presstime=null;return}
      if(kind==='down'){
        if(g.step===0){
          const i=choice(x,y)
          if(i<0)return
          flavor=i;presstime=g.time;g.sfx('tap')
        }else if(g.step===1){
          held=true;last=null;wind(x,y);g.sfx('cook',.45)
        }else{
          if(x>=25&&x<=265){
            const selected=choice(x,y)
            if(selected>=0){animal=selected;g.sfx('tap')}
            return
          }
          ear=earX.findIndex((ax,i)=>!ears[i]&&hypot(x-ax,y-177)<91)
          if(ear>=0){presstime=g.time;g.sfx('tap')}
        }
      }else if(g.step===1&&held){
        wind(x,y)
        if(kind==='up'){held=false;last=null}
      }else if(kind==='up'&&presstime!==null){
        const dt=seconds()
        presstime=null
        if(g.step===0){
          if(dt<.21){g.fx(490,250,'長押しだよ');return}
          dose=clamp(dt/1.6);cloudImage=cloud(flavors[flavor].slice(1))
          const q=quality(dose-.69,.10)
          g.next(q,q===100?'ぴったり計量！':dose>.7?'甘さたっぷり！':'ほんのり甘め！')
        }else if(ear>=0){
          if(dt<.16){g.fx(earX[ear],166,'長押しだよ');ear=-1;return}
          ears[ear]=clamp(dt/1.36)
          if(ears.every(Boolean)){
            const score=(quality(ears[0]-.7,.13)+quality(ears[1]-.7,.13))/2
            g.note?.({flavor,animal})
            g.next(Math.round(score),score>80?'お耳がそろった！':'かわいくできた！')
          }else{g.sfx('pop');g.fx(earX[ear],165,'ふわっ')}
          ear=-1
        }
      }
    }
    function pour(c){
      const t=g.time,[name,pale,mid,dark]=flavors[flavor],u=presstime===null?dose:clamp(seconds()/1.6)
      machine(c,600,299,295,95,t,u?mid:null,!!u)
      for(let i=0;i<3;i++)scoop(c,160,166+i*135,flavors[i][0],flavors[i].slice(1),flavor===i,'sugar')
      for(let i=0;i<66*u;i++){
        const a=i*5.05+t*5
        box(c,600+cos(a)*(12+noise(i)*35),300+sin(a)*18-14*u,6,6,2,[pale,mid,dark,white][i%4])
      }
      const tilted=presstime!==null
      if(tilted&&u<1){
        for(let j=0;j<60;j++){
          const m=(t*3.5+j*.62)%1,dx=15*sin(j*5.1)
          box(c,600+dx+20*(1-m),184+112*m*m,6,6,2,j%2?mid:white)
        }
      }
      stamp(c,622,174,()=>{
        bamboo(c,31,0,290,0,27)
        box(c,-7,-47,111,94,18,metal(c,-7,111),ink,2)
        circle(c,-5,0,18,pale,'#fff8de',3,44)
        for(let j=0;j<60*(1-u);j++)circle(c,-6+10*sin(j*3.7),35*cos(j*6),4,j%2?mid:dark)
        hand(c,161,1,.2,.79)
      },tilted?-.44:.17)
      caption(c,435,143,name,mint,170)
      target(c,417,455,368,u,.59,.79)
      const tip=tilted?(u<.59?'緑までそのまま！':u<=.79?'今、指を離そう！':'もう十分。指を離そう'):'好きな袋を長押し。緑で離そう'
      return [tip,u]
    }
    function wrapping(c){
      const t=g.time,p=clamp(abs(turn)/(2*tau)),dir=turn<0?-1:1
      const [,pale,mid]=flavors[flavor]
      machine(c,480,304,385,154,t,mid,true)
      for(let i=0;i<83;i++){
        const a=t*5+i*2.4,r=219+95*noise(i*7.8)
        spiral(c,480,304,r,r*.39,a-.84,a+.63,i%3?'#fff7ea98':pale+'d6',.9+noise(i))
      }
      circle(c,480,304,300,null,'#24102da9',15,126)
      c.setLineDash([11,17]);circle(c,480,304,300,null,white,6,126);c.setLineDash([])
      const rad=abs(turn)%tau
      if(rad>.015){
        const start=angle-rad*dir
        spiral(c,480,304,300,126,Math.min(angle,start),Math.max(angle,start),mint,8)
      }
      for(let j=0;j<3;j++){
        const a=j*tau/3+angle+dir*(.79+.20*sin(t*3))
        arrow(c,480+300*cos(a),304+126*sin(a),Math.atan2(126*dir*cos(a),-300*dir*sin(a)),t)
      }
      const x=480+300*cos(angle),y=304+126*sin(angle)
      for(let j=0;j<12;j++){
        const z=angle-dir*(.77+.6*noise(j))
        path(c,[[480+295*cos(z),304+123*sin(z)],[x-75*dir,y-27*sin(j*3+t*4),x,y]],null,pale+'a9',1.5,false)
      }
      const d=x>480?1:-1
      bamboo(c,x,y-20,x+d*136,y+210)
      if(held)hand(c,x+d*90,y+133,d<0?PI-.39:.39,.79,d<0)
      const radius=(24+86*p)*(.87+.2*dose)
      puff(c,cloudImage,x,y,radius)
      if(held)embers(c,x,y,t,white)
      caption(c,480,139,(p>=1?2:p>=.5?1:0)+' / 2 周',p>=.5?mint:gold)
      caption(c,480,459,Math.floor(100*p)+' ％',white,146)
      return [held&&t-outside<.42?'点線に沿って動かそう':p>.5?'同じ向きでもう１周！':'点線の上をぐるぐる２周しよう',p]
    }
    function cottonArt(c,eaten,active){
      const t=g.time,fluff=.91+dose*.12,shade=flavors[flavor][3]
      const colors=flavors[flavor].slice(1)
      shadow(c,478,468,161,27)
      bamboo(c,480,305,480,476,16)
      if(active&&ear<0)for(let i=0;i<3;i++)animalPick(c,i,166+i*135,i===animal,colors)
      if(!active)ribbon(c,480,440,flavors[(flavor+1)%3][2])
      if(eaten===3)return
      if(!active&&eaten===0)glisten(c,t)
      c.save()
      if(eaten){
        const level=144+eaten*100
        c.beginPath();c.moveTo(180,level)
        for(let x=180;x<=780;x+=46)c.quadraticCurveTo(x+22,level+28,x+46,level)
        c.lineTo(800,499);c.lineTo(185,499);c.clip()
      }
      const current=ear>=0?clamp(seconds()/1.36):0
      for(let j=0;j<2;j++){
        const u=j===ear?current:ears[j],x=earX[j],y=201
        if(u){
          const h=29+64*u,d=j?1:-1
          if(animal===1){
            stamp(c,x,y+10,()=>{
              path(c,[[-68,68],[-44,6,-24,-h+8,7,-h-20],[15,-h-30,27,-h-26,30,-h+4],[48,16,40,55,32,75]],
                grad(c,-h,58,colors[0],colors[1],shade),colors[1],4)
              path(c,[[-30,26],[13,-h,25,-h-4,20,25]],grad(c,-h,34,'#ff8999','#ffddca'))
              for(let k=0;k<65;k++)circle(c,15+noise(k+7)*18-k*.65,-h+1.4*k,noise(k)*2.7,'#ffffff6b')
            },d*.16)
          }else if(animal===2){
            stamp(c,x+d*4,y,()=>{
              puff(c,cloudImage,0,0,54,h+33)
              circle(c,0,0,22,'#ff9ba8cc',null,0,h*.83)
              circle(c,-7,-16,6,'#fff6',null,0,h*.38)
            },d*.32)
          }else{
            puff(c,cloudImage,x,y,76,h)
            circle(c,x,y,29,shade+'77',null,0,h*.52)
          }
        }
      }
      puff(c,cloudImage,480,316,170*fluff,148*fluff)
      face(c,316,eaten||ears.every(Boolean),animal)
      bloom(c,579,260,25,shade,.33)
      bloom(c,553,239,13,white,.74)
      c.restore()
      if(active){
        earX.forEach((x,j)=>{
          if(ears[j])return
          if(ear<0){
            circle(c,x,177,59,'#36233caf',white,3)
            circle(c,x,177,65+sin(t*6)*3,null,gold,4)
            label(c,'長押し',x,179,26,white)
          }else if(ear===j){
            circle(c,x,177,72,null,ink,7)
            spiral(c,x,177,72,72,-PI/2,-PI/2+tau*current,current>=.57&&current<=.83?mint:gold,7)
          }
        })
        if(ear>=0){
          const x=ear?102:643
          target(c,x,321,220,current,.57,.83)
          caption(c,x+110,238,current<.57?'そのまま':current>.83?'大きめ！':'離そう！',current>.57?mint:gold)
        }else{
          caption(c,792,220,'耳のかたち',white,185)
          caption(c,792,285,animals[animal],gold,171)
          for(const j of [0,1])if(!ears[j])arrow(c,j?677:285,174,PI*j,t)
        }
      }
    }
    return {
      pointer,update(){},
      guide(){
        const request=g.order?.level
        if(g.step===0){
          const pick=request==null?flavor:[1,0,2][request]
          return press('長押しして緑の目盛りで離そう',160,166+135*pick,1.1)
        }
        if(g.step===1)return twirl('指で点線をぐるっと１周しよう',480,304,300,126,angle,turn)
        if(request!=null&&animal!==request)return press(animals[request]+'の形を選ぼう',160,166+135*request)
        return press('耳を長押し。緑で離すよ',earX[ears[0]?1:0],177,.96)
      },
      draw(c){
        if(g.step===0)return pour(c)
        if(g.step===1)return wrapping(c)
        cottonArt(c,0,true)
        return [ear<0?'動物を選んで左右の耳を１つずつ長押し！':seconds()>.77?'指を離して耳をつけよう！':'緑までそのまま！',ears.filter(Boolean).length/2]
      },
      serve(c,eaten){cottonArt(c,eaten,false)}
    }
  }
}

const chocolate=[
  ['ミルク','#eaa573','#7d341e','#300f1d'],
  ['いちご','#ffcee2','#fa6584','#b23a58'],
  ['ホワイト','#fffdec','#ffe4ae','#c58045']
]
const paints=['ミルク線','ハート','つぶチョコ']
const bits=['#22d9ca','#ffdc25','#fc4176','#fcfcff','#80bbff','#bb70fc']

function sprinkle(c,x,y,i){
  stamp(c,x,y,()=>{
    box(c,-9,-1,18,9,4,'#370f316b')
    box(c,-9,-5,18,9,4,bits[i%6],ink,1)
    line(c,-6,-3,4,-3,'#ffffffb9',1.7)
  },i*7.95)
}
function heart(c,x,y){
  stamp(c,x,y,()=>{
    path(c,[[0,16],[-33,-7,-11,-22,0,-10],[11,-22,33,-7,0,16]],grad(c,-14,16,'#ffb9cb','#ff295e','#a01e40'),'#fff6dc',2)
    circle(c,-9,-8,3.4,white)
  },-.15)
}
function biscuit(c,color,dip,art){
  // All decoration coordinates stay in the local fruit space even when
  // the banana is inverted, plated or bitten.
  c.save()
  bananaPath(c);c.fillStyle=side(c,-60,87,'#b86d2c','#ffd775','#fffac9','#ffe590','#e99f3b')
  c.fill();c.strokeStyle='#a76129';c.lineWidth=3;c.stroke();c.clip()
  path(c,[[0,176],[-42,0,62,-131]],null,'#fffce7ad',14,false)
  if(dip>0){
    const [,shine,mid,dark]=chocolate[color],edge=-150+339*dip
    c.save();c.beginPath()
    c.moveTo(-80,-173);c.lineTo(-80,edge)
    for(let x=-80;x<117;x+=20)c.quadraticCurveTo(x+9,edge-14*noise(x),x+20,edge)
    c.lineTo(131,-173);c.clip()
    box(c,-90,-190,230,420,0,side(c,-56,96,dark,mid,mid,dark,mid,dark))
    path(c,[[-22,165],[-49,58,-41,-66,63,-142]],null,shine+'85',19,false)
    path(c,[[-23,94],[-48,-28,51,-132]],null,'#ffebc48c',6,false)
    path(c,[[14,156],[3,37,34,-46,85,-107]],null,shine+'57',9,false)
    for(let i=0;i<15;i++)circle(c,cos(i*4.32)*23,158-i*20,2.2*noise(i),shine+'bb')
    for(let i=0;i<2;i++)stamp(c,43-i*20,-113+i*25,()=>circle(c,0,0,12-i*4,'#fff4cc95',null,0,5),-.94)
    c.restore()
    if(art)c.drawImage(art,-100,-170)
  }
  c.restore()
}
function skin(c,s,u){
  const y=-153+325*u,x=69-50*u
  c.save();c.beginPath();c.rect(-100,y,231,357);c.clip()
  bananaPath(c);c.clip()
  path(c,[[16,197],[-55,-75,85,-163],[176*s,-172],[200*s,201]],side(c,-62,96,'#b46519','#ffbf0e','#ffe956','#f89a18','#e47a18'))
  c.clip()
  path(c,[[20,162],[-48,-20,82,-154]],null,'#fff69b',10,false)
  for(let j=0;j<49;j++)circle(c,-55+154*noise(j),-138+322*noise(j+67),1.2+1.8*noise(j+71),'#79300f80')
  c.restore()
  if(u>.01){
    const end=x+s*(38+178*u)
    const middle=(x+end)/2,Y=y+93*u
    path(c,[[x,y],[middle,y-72,end-52*s,Y+5,end,Y],
      [end+s*19,Y-19,end+s*42,Y+10],[end+s*12,Y+47,end-s*34,Y+57],
      [middle,Y+36,middle,y-14,x+s*6,y+40],[x,y]],grad(c,y-15,Y+48,'#fff8bd','#ffe172','#ffce19','#e39307'),'#98411f',3)
    path(c,[[x+10*s,y],[middle,y-30,end-27*s,Y+53,end+s*22,Y+9]],null,'#fff7bd',7,false)
  }
}
function platter(c){
  shadow(c,480,327,306,209)
  stamp(c,480,300,()=>{
    box(c,-197,-181,394,362,14,grad(c,-174,174,'#102547','#205879','#143355'),gold,4)
    waves(c,-191,-175,382,350,'#faf2c047',30)
  },.21)
  box(c,281,105,398,394,64,grad(c,105,500,'#fffff8','#dfbc89','#ffa969'),ink,5)
  box(c,293,118,374,367,55,'#fff0be','#be7645',3)
  box(c,299,124,362,355,53,'#fff7da','#d39e6d',2)
  box(c,316,138,328,327,43,radial(c,444,239,240,'#fffef3','#fff8e5','#fff2d4','#f2dcb1'),'#f5d7a3',2)
  for(let i=0;i<4;i++){
    const x=i<2?348:612,y=i%2?430:174
    bloom(c,x,y,23,'#ffa9a0',i)
    bloom(c,x+(i<2?32:-32),y-14,11,'#ffc382',i)
    bloom(c,x+7,y+(i%2?-38:38),14,'#ffc7af',i)
  }
}
export const banana={
  steps:['皮むき','竹ぐし','ひたす','飾り'],
  how:'皮をむいて、串を刺そう。好きなチョコに深くひたし、ペンで描いたりハートを散らしたりして自由にデコ！',
  make(g){
    let strips=0,progress=0,accuracy=100,start=null,offset=0,insert=0
    let flavor=0,dip=0,depth=0,pen=0,brush=null
    const sheet=document.createElement('canvas')
    sheet.width=230;sheet.height=400
    const paint=sheet.getContext('2d')
    paint.translate(100,170);paint.lineCap='round'
    const mask=document.createElement('canvas').getContext('2d')
    mask.translate(100,170);bananaPath(mask)
    const painted=new Set(),options=new Set()
    // Keep a short stroke history, never a bitmap for every pointer move.
    const history=[]
    let dirty=false
    function remember(){
      if(history.length===6)history.shift()
      const image=document.createElement('canvas')
      image.width=sheet.width;image.height=sheet.height
      image.getContext('2d').drawImage(sheet,0,0)
      history.push({image,marks:[...painted],pens:[...options]})
    }
    function undo(){
      const last=history.pop()
      if(!last)return
      clear()
      paint.drawImage(last.image,-100,-170)
      for(const n of last.marks)painted.add(n)
      for(const n of last.pens)options.add(n)
    }
    const clear=()=>{
      paint.clearRect(-100,-170,230,400)
      painted.clear();options.clear();brush=null
    }
    function decorate(x,y){
      const v=(y-270)/1.075,u=(x-480)/1.075
      const centre=.00151*(v-58)**2-4
      if(v< -164||v>195||abs(u-centre)>98){brush=null;return}
      const dx=brush?u-brush.x:0,dy=brush?v-brush.y:0
      const distance=hypot(dx,dy),spacing=[4,26,8][pen]
      if(brush&&distance<spacing)return
      if(!dirty){remember();dirty=true}
      const count=1+Math.floor(distance/spacing)
      for(let i=0;i<count;i++){
        const ax=u-dx*i/count,ay=v-dy*i/count
        if(pen===0){
          const col=flavor===2?'#7d341e':'#fff9dd'
          circle(paint,ax,ay+2,7,'#7b212b2d')
          circle(paint,ax,ay,6,col)
          circle(paint,ax,ay-3,1.3,white)
        }else if(pen===1)heart(paint,ax,ay)
        else for(let j=0;j<4;j++){
          const n=Math.floor(ax+ay)+i+j*15
          sprinkle(paint,ax+25*sin(n*4),ay+17*cos(n*11),abs(n))
        }
        const zone=Math.floor((ay+145)/56)
        if(zone>=0&&zone<6&&mask.isPointInPath(ax+100,ay+170)){
          painted.add(zone);options.add(pen)
        }
      }
      brush={x:u,y:v}
    }
    const artistry=()=>Math.min(100,painted.size*15+options.size*10)
    function pointer(kind,x,y){
      if(kind==='cancel'){
        if(!start)return
        start=brush=null
        if(g.step===0)progress=0
        if(g.step===1)insert=0
        if(g.step===2)dip=depth=0
        return
      }
      if(kind==='down'){
        if(g.step===0){
          if(x<257||x>696||y<90||y>326){g.fx(505,180,'上から！');return}
          start={x,y};g.sfx('tap')
        }else if(g.step===1){
          if(x<308||x>690||y<339){g.fx(488,431,'下から！');return}
          start={x,y};offset=clamp(x-480,-88,88);g.sfx('tap')
        }else if(g.step===2){
          const i=choice(x,y)
          if(i>=0){flavor=i;g.sfx('tap');return}
          if(x<328||x>774||y>361)return
          start={x,y};g.sfx('water',.5)
        }else{
          const i=choice(x,y)
          if(i>=0){pen=i;g.sfx('tap');return}
          if(x>=690&&x<=915&&abs(y-434)<51){
            if(!painted.size){g.fx(484,253,'先に飾ろう');return}
            g.note?.({flavor,pens:options.size})
            g.next(artistry(),artistry()>=80?'デコの名人！':'おいしくできた！')
            return
          }
          if(x>=690&&x<=915&&abs(y-321)<50){undo();g.sfx('tap');return}
          if(x>=690&&x<=915&&abs(y-207)<44){
            if(painted.size){remember();clear();g.sfx('tap')}
            return
          }
          if(x<303||x>665)return
          start={x,y};brush=null;dirty=false;decorate(x,y);g.sfx('pop',.65)
        }
      }else if(start){
        const up=kind==='up'
        if(g.step===0){
          progress=clamp((y-start.y)/228)
          if(up){
            if(progress>.53){
              accuracy-=Math.max(0,1-progress)*52
              strips++;g.sfx('pop')
              if(strips===2)g.next(Math.round(accuracy),'つるんとむけた！')
              else g.fx(463,292,'あと１枚')
            }else g.fx(480,288,'もっと下へ')
            progress=0
          }
        }else if(g.step===1){
          insert=clamp((start.y-y)/155)
          offset=clamp(x-480,-88,88)
          if(up){
            if(insert>.54&&abs(offset)<55){
              const q=100-Math.round(Math.max(0,abs(offset)-10)+Math.max(0,.94-insert)*34)
              insert=1;offset=clamp(offset,-23,23)
              g.next(q,q>80?'真ん中に通った！':'串が通った！')
            }else{g.fx(480,314,abs(offset)>=55?'中央をねらおう':'もっと上へ');insert=0}
          }
        }else if(g.step===2){
          const amount=clamp((y-start.y)/237)
          depth=amount
          dip=Math.max(dip,amount)
          if(up){
            if(dip<.39){dip=0;g.fx(558,290,'もう少し深く')}
            else{
              const q=quality(dip-.87,.08)
              g.next(q,dip>.95?'たっぷり仕上げ！':q===100?'つやつや大成功！':'ひと味アクセント')
            }
          }
        }else{decorate(x,y);if(up)brush=null}
        if(up)start=null
      }
    }
    function prep(c){
      platter(c)
      const t=g.time,peeling=g.step===0
      shadow(c,472,380,92,48)
      if(!peeling){
        bamboo(c,480+offset,405-insert*129,480+offset,608-insert*129,18)
      }
      stamp(c,463,258,()=>{
        biscuit(c,0,0)
        if(peeling){
          if(strips<2)skin(c,1,strips===1?progress:0)
          if(!strips)skin(c,-1,progress)
        }
      },0,.85)
      if(peeling){
        caption(c,168,174,strips+' / 2 枚')
        if(strips<2){
          const u=progress||(.5+.5*sin(t*4))
          const x=strips?640:318
          line(c,x,180,x,383,ink,18)
          line(c,x,180,x,383,'#fff3a5',7)
          arrow(c,x,181+204*u,PI/2,t)
          if(start){
            const d=strips?1:-1
            hand(c,507+d*175*progress,143+319*progress,d<0?PI-.26:.26,.82,d<0)
          }
          else{
            circle(c,512,164,43+sin(t*6)*4,'#4b203049',gold,4)
            hand(c,511,156,.19,.84)
          }
        }
        return [strips?'もう１枚、上から下にむこう':'先の皮をつかんで下に引こう',(strips+progress)/2]
      }
      const correct=abs(offset)<36
      circle(c,480,384,35+3*sin(t*6),'#26203e60',correct?mint:gold,4)
      line(c,480,361,480,391,white,3);line(c,465,376,495,376,white,3)
      caption(c,170,294,abs(offset)>=55?'中心へ':insert>.54?'離そう！':'下から上へ',correct?mint:gold)
      hand(c,480+offset,458-122*insert,.39,.86)
      arrow(c,632,412-75*sin(t*2)**2,-PI/2,t)
      return ['竹ぐしを中央に合わせて上へ刺そう',insert]
    }
    function glazing(c){
      const t=g.time,[name,shine,mid,dark]=chocolate[flavor],submerged=!!start
      for(let i=0;i<3;i++)scoop(c,160,166+i*135,chocolate[i][0],chocolate[i].slice(1),i===flavor,'choc')
      const Y=341,x=553,r=235,u=submerged?depth:0
      kettle(c,x,Y,r,85,radial(c,-43,-30,255,shine,mid,dark))
      spiral(c,x,Y,202,56,0,6.2,shine+'b3',4)
      for(let j=0;j<28;j++){
        const dy=(noise(j)-.5)*109
        const dx=sin(j*11+t*.48)*Math.sqrt(1-(dy/56)**2)*183
        const v=(t*.9+noise(j+21))%1
        circle(c,x+dx,Y+dy,1+v*7,dark+'88',shine+'90',1,1+v*3)
      }
      c.save()
      c.beginPath();c.rect(300,0,620,Y);c.clip()
      stamp(c,x,214+239*u,()=>{
        bamboo(c,20+offset,164,20+offset,339,19)
        biscuit(c,flavor,dip)
      },PI,.71)
      if(u>.27)hand(c,x-22,65+u*206,-.28,.9)
      c.restore()
      if(u>.08){
        for(let j=0;j<16;j++){
          const k=(t*2+noise(j))%1
          const h=89*u*noise(j+15)
          circle(c,x+(j%2?1:-1)*(30+k*(60+noise(j+26)*39)),Y-4*h*k*(1-k),2+5*noise(j+9),mid,shine,1.3)
        }
        for(let j=0;j<3;j++){
          const p=(t*1.4+j*.33)%1
          c.globalAlpha=1-p
          spiral(c,x,Y,71+p*71,8+p*28,0,PI,shine,4)
        }
        c.globalAlpha=1
      }
      caption(c,792,144,name)
      arrow(c,728,215+31*sin(3*t),PI/2,t)
      target(c,397,463,342,dip,.79,.95)
      return [!start?'チョコを選び、バナナを下へ':dip<.79?'緑をねらって深くひたそう':'指を離して引き上げよう',dip]
    }
    function finalArt(c,eaten,editing){
      const t=g.time
      if(!editing){
        platter(c)
        if(!eaten)glisten(c,t)
      }
      shadow(c,478,468,134,25)
      bamboo(c,480+offset,430,480+offset,483,18)
      if(!editing){
        for(let j=0;j<22;j++){
          const dir=j%2?1:-1,x=480+dir*(82+noise(j+3)*43),y=201+noise(j+21)*207
          if(options.has(2))sprinkle(c,x,y,j)
          else circle(c,x,y,noise(j)*4+2,chocolate[flavor][2],chocolate[flavor][1],1)
        }
      }
      if(eaten===3)return
      // Follow the bend of the fruit with a soft contact shadow.
      c.save();c.globalAlpha=.55
      for(let j=0;j<24;j++){
        if(j<eaten*8)continue
        const y=143+j*13.4
        shadow(c,495+.0017*(y-331)**2,y,75,34)
      }
      c.restore()
      stamp(c,480,270,()=>{
        if(eaten){
          const edge=-148+eaten*116
          c.beginPath();c.moveTo(-110,edge)
          for(let x=-110;x<115;x+=33)c.quadraticCurveTo(x+17,edge+19,x+33,edge)
          c.lineTo(132,198);c.lineTo(-112,198);c.clip()
        }
        biscuit(c,flavor,dip,sheet)
      },0,1.075)
    }
    function garnish(c){
      platter(c)
      finalArt(c,0,true)
      const flavorPen=flavor===2?'チョコ線':paints[0]
      for(let i=0;i<3;i++){
        const y=166+i*135
        button(c,160,y,240,'',pen===i)
        label(c,i?paints[i]:flavorPen,195,y+2,26,pen===i?white:ink)
        if(i===0){
          const col=flavor===2?'#8b311e':'#fffefa'
          const d=[[72,y-28],[126,y-20,58,y+12,109,y+21]]
          path(c,d,null,'#f2b77e',16,false)
          path(c,d,null,col,10,false)
        }else if(i===1)heart(c,96,y)
        else for(let j=0;j<12;j++)sprinkle(c,89+14*cos(j*7.67),y+25*sin(j*4.23),j)
      }
      for(let i=0;i<6;i++){
        star(c,694+i*42,121,21,ink)
        star(c,694+i*42,121,16,painted.has(i)?gold:'#886c60')
      }
      button(c,797,207,205,'全て消す',false,painted.size>0)
      button(c,797,326,205,'１つ戻す',false,history.length>0)
      button(c,797,434,205,'できあがり',painted.size>0,painted.size>0)
      if(brush){
        const x=480+brush.x*1.075,y=270+brush.y*1.075
        embers(c,x,y,g.time,white)
        if(pen===0){
          const sauce=flavor===2?'#7d341e':'#fff9dd'
          stamp(c,x,y,()=>{
            path(c,[[0,0],[-32,-100],[31,-100]],side(c,-30,30,'#ac6c52',sauce,'#febe97'),ink,2)
            box(c,-36,-115,72,19,7,'#e74949',ink,2)
            path(c,[[-4,-26],[0,-9],[4,-26]],null,white,3)
          },y<205?2.18:.81,.79)
        }
      }
      return [painted.size?'色を変えて飾ろう。できたら右下へ！':'左で飾りを選び、上から下まで描こう',artistry()/100]
    }
    return {
      pointer,update(){},
      guide(){
        const request=g.order?.level
        if(g.step===0)return trace('上の皮をつかんで下まで引こう',[515,149],[475,412])
        if(g.step===1)return trace('串の先を上に押しこもう',[480,458],[480,282])
        if(g.step===2){
          if(request!=null&&flavor!==request)return press('注文のチョコを選ぼう',160,166+135*request)
          return trace('下にひたして緑で離そう',[526,180],[526,388])
        }
        if(request>0&&options.size<=request&&options.has(pen)){
          return press('次の飾りを選ぼう',160,166+135*[0,1,2].find(i=>!options.has(i)))
        }
        if(options.size<=(request||0)||artistry()<90)
          return trace('てっぺんから下までなぞってね',[534,150],[487,241],[469,314],[482,451])
        return press('できたらここをタップ！',797,434)
      },
      draw(c){
        if(g.step<2)return prep(c)
        if(g.step===2)return glazing(c)
        return garnish(c)
      },
      serve(c,eaten){finalArt(c,eaten,false)}
    }
  }
}
