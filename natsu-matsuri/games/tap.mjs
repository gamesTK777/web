import {ink,gold,white,red,mint,tau,rand,pick,clamp,ease,stamp,grad,side,radial,circle,box,path,line,star,ball,shadow,cache,label,wood,booth,toy} from './art.mjs'

// The sheet has its own alpha and a small gutter around each wind-up toy.
// Keep the games playable even when a browser cannot load or decode it.
const sheet=typeof Image==='undefined'?null:new Image()
if(sheet){
  sheet.fetchPriority='low'
  sheet.src=new URL('./prizes.webp?v=7',import.meta.url).href
}
const sprites=[
  [22,10,368,410],[444,7,352,407],[878,2,343,411],
  [14,452,395,379],[444,421,347,418],[844,434,381,405],
  [9,888,395,342],[425,879,390,351],[846,888,395,344]
]
function figure(c,id,h){
  if(sheet?.naturalWidth){
    const [sx,sy,w,sh]=sprites[id],sw=w*h/sh
    c.drawImage(sheet,sx,sy,w,sh,-sw/2,-h,sw,h)
  }else if(id<6){
    toy(c,[0,0,1,2,0,3][id],0,-h/2,h/113)
  }else{
    const fur=id===7?'#f5aa25':'#a85c38'
    stamp(c,0,-h*.45,()=>{
      circle(c,0,0,50,radial(c,-18,-15,79,'#ffdea1',fur,'#4e2625'),ink,3,47)
      line(c,-40,-25,40,-25,white,11);circle(c,0,-25,5,red)
      for(const s of [-1,1]){
        circle(c,s*18,-4,6,ink,null,0,id===8?2:9)
        circle(c,s*35,30,16,fur,ink,2,12)
      }
      circle(c,0,15,17,'#ffe8c1',null,0,13)
      ball(c,0,8,8,'#ff8985','#982832')
    },0,h/100)
  }
}
function bloom(c,x,y,size,angle=0,petal='#fff2bd'){
  stamp(c,x,y,()=>{
    for(let i=0;i<5;i++){
      c.rotate(tau/5)
      path(c,[[0,0],[-9,-6,-5,-12,-2,-12],[0,-10],[2,-12],[5,-12,9,-6,0,0]],petal)
      if(size>=13){
        path(c,[[-3,-9],[-4,-6,-3,-4,-2,-3]],null,'#ffffff77',1.5,false)
        line(c,0,-6,0,-3,'#cf461e7a',1)
      }
    }
    if(size>=13)ball(c,0,0,4,'#ffbb4b','#ff6e30')
    else circle(c,0,0,3,'#ffa43b')
  },angle,size/12)
}
// Traditional overlapping arcs, drawn only in the cached backdrops.
function waves(c,w,h,color){
  for(let j=0;j<h/19+2;j++){
    for(let i=-1;i<w/66+1;i++){
      for(let r=12;r<=32;r+=5){
        c.beginPath()
        c.arc(i*66+(j%2)*33,19*j,r,3.53,5.89)
        c.strokeStyle=color;c.lineWidth=1.8;c.stroke()
      }
    }
  }
}
function sparks(c,x,y,w,h,t,color,n=11){
  for(let i=0;i<n;i++){
    const a=i*2.4+t*.55,r=.84+.16*Math.cos(i)
    star(c,x+w*r*Math.cos(a),y+h*r*Math.sin(a),3.5*(1.3+Math.sin(i*74+t*5)),color,t+i)
  }
}
function confetti(c,x,y,power){
  if(power>=1)return
  c.save();c.globalAlpha=clamp(4*(1-power))
  for(let i=0;i<40;i++){
    const a=i*2.4,r=(98+83*(i%3))*ease(power*1.5)
    stamp(c,x+Math.cos(a)*r,y+Math.sin(a)*r+134*power**2,()=>{
      box(c,-4,-8,8,15,1,[gold,mint,white,'#ff6882'][i%4])
    },power*9+i,1-.3*Math.cos(power*15+i))
  }
  c.restore()
}
function banner(c,caption){
  stamp(c,480,32,()=>{
    for(const f of [-1,1]){
      path(c,[[f*126,-21],[f*202,-17],[f*183,5],[f*202,30],[f*126,21]],'#a22134',gold,2)
      bloom(c,f*170,5,13)
    }
    box(c,-150,-21,300,52,17,'#6f1635',ink,4)
    box(c,-150,-26,300,52,17,grad(c,-26,26,'#ff7e37','#ef3530','#a4082a'),gold,3)
    box(c,-144,-21,288,42,12,null,'#fffab695',1.5)
    label(c,caption,0,1,29,white,'#8c1029',4)
  })
}

// A plaited shimenawa and paper streamers frame the shelf and the stage.
function garland(c,x,y,w,dip){
  const yAt=u=>y+dip*4*u*(1-u)
  for(let i=0;i<=w/9;i++){
    const u=i*9/w
    stamp(c,x+u*w,yAt(u),()=>{
      circle(c,1,2,7,'#492033',null,0,11)
      circle(c,0,0,6,grad(c,-11,11,'#fffccb','#ffcc53','#ac491c'),null,0,11)
      line(c,-2,-6,-2,5,'#fff5b899',1.5)
    },.64+4*dip*(1-2*u)/w)
  }
  for(let i=1;i<4;i++){
    const u=i/4
    stamp(c,x+u*w,yAt(u),()=>{
      for(let j=0;j<3;j++){
        path(c,[[-10,0],[5,0],[11,15],[-4,15]],grad(c,0,15,'#f5ae73','#fffde5'),ink,1)
        c.translate(-4,13)
      }
      circle(c,0,2,5,red)
    },i%2?.1:-.13)
  }
}
function tassel(c,x,y,t){
  stamp(c,x,y,()=>{
    shadow(c,2,77,33)
    line(c,0,-30,0,21,ink,10);line(c,0,-30,0,21,gold,5)
    for(let i=-4;i<=4;i++){
      line(c,i*1.5,18,i*4,73-i*i*.4,'#7c1539',7)
      line(c,i*1.5,18,i*4,71-i*i*.4,i%2?'#f33132':'#ff8144',4)
    }
    box(c,-12,15,24,10,3,side(c,-12,12,'#c65822',white,gold,'#c65822'),ink,1)
    circle(c,0,0,24,radial(c,-7,-13,32,white,gold,'#c42d23'),ink,2)
    circle(c,0,0,20,'#b91838',white,1.4)
    bloom(c,0,0,17,t*.4,gold)
  },.065*Math.sin(t*3+x))
}
function festivalLights(c,t,a,b,y,n,combo=0){
  for(let i=0;i<n;i++){
    const x=a+(b-a)*(i/(n-1)),lit=(i+Math.floor(t*4))%3!==0||combo>=4
    circle(c,x,y,7,'#62322a',gold,1)
    circle(c,x,y,5,lit?'#fffae1':'#c44d2a')
    if(lit)circle(c,x,y,23,radial(c,x,y,23,'#fff5c3b0',combo>=4?'#ff644277':'#ffdb5977','#ff692900'))
  }
}
function fireflies(c,t){
  for(let i=0;i<18;i++){
    const x=(i%2?904:56)+29*Math.sin(i*29+t*.85),y=503-(36*i+t*24)%358
    const k=1.4+.65*Math.sin(t*3+i)
    circle(c,x,y,7*k,radial(c,x,y,7*k,'#ffef88a0','#ffb32100'))
    star(c,x,y,k*2,'#fff9b4',i+t*.8)
  }
}

const prizeNames=['招き猫','おきつね様','星のロボット','だるま','ゆかたうさぎ','お祭りたぬき']
const values=[100,75,50,30,50,30]
const loc=i=>150+i*165
function shuffled(values){
  const a=values.slice()
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(rand(0,i+1))
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
// Exchange disjoint pairs on each level, so there are no ambiguous triple
// crossings. Every prize has exactly one numbered tag, even at the last draw.
function rack(turn,level){
  const items=shuffled([0,1,2,3,pick([4,5])])
  const cords=items.map((id,i)=>({id,start:loc(i),end:i,knots:[],path:[[loc(i),228]]}))
  const levels=2+turn+(level?1:0),dy=164/levels
  let row=cords.slice()
  let previous=[]
  for(let r=0;r<levels;r++){
    const y=244+r*dy
    const next=row.slice(),used=[]
    const priority=row.findIndex(o=>o.id===0)
    const pairs=shuffled([0,1,2,3]).filter(i=>!previous.includes(i))
    if(!r)pairs.sort((a,b)=>Number(touches(b))-Number(touches(a)))
    function touches(x){return x===priority||x===priority-1}
    for(const i of pairs){
      if(used.some(j=>Math.abs(i-j)<=1))continue
      next[i]=row[i+1];next[i+1]=row[i];used.push(i)
    }
    next.forEach((item,i)=>{
      const x=loc(i)
      item.path.push([loc(item.end),y],[loc(item.end),y+dy*.33,x,y+dy*.67,x,y+dy])
      item.knots.push([x,y+dy])
      item.end=i
    })
    row=next;previous=used
  }
  for(const o of cords)o.path.push([loc(o.end),430])
  return {cords,tags:row}
}
function braid(c,item,lit=false){
  path(c,item.path,null,'#180e2c',18,false)
  path(c,item.path,null,lit?'#fbc837':'#b7581d',13,false)
  path(c,item.path,null,lit?'#fff5a6':'#ffc251',10,false)
  c.save()
  c.setLineDash([6,7]);c.lineCap='butt'
  path(c,item.path,null,lit?'#ffffff':'#fff3b2',9,false)
  c.restore()
}
function tag(c,i,x,y,t,hot,lit){
  stamp(c,x,y,()=>{
    shadow(c,5,56,76)
    const shape=[[-52,-32],[-21,-56],[21,-56],[52,-32],[52,50],[-52,50]]
    path(c,shape,'#872932','#3c1224',7)
    c.translate(0,-5)
    path(c,shape,grad(c,-52,50,white,'#f6b96a','#d88236'),lit?white:gold,3)
    const rim=lit||hot
    path(c,[[-44,-28],[-17,-48],[17,-48],[44,-28],[44,42],[-44,42]],
      grad(c,-45,43,rim?'#ffbd33':'#f4534c',rim?'#f94815':'#c31939','#8c1235'),white,1.6)
    circle(c,0,-37,10,ink,gold,3)
    line(c,0,-59,0,-37,gold,8)
    for(const s of [-1,1]){
      bloom(c,s*31,29,8,1,gold);star(c,s*30,-15,5,gold)
    }
    label(c,String(i+1),0,8,59,white,'#7f1027',6)
  },Math.sin(t*2+i)*.036,hot?1.055:1)
}
// A glint travels up the plait as the selected toy pops off the shelf.
function tug(c,item,p){
  if(p>=1)return
  const knots=[[item.start,228],...item.knots,[loc(item.end),430]]
  const n=(1-p)*(knots.length-1)
  const i=Math.min(knots.length-2,Math.floor(n))
  const [a,b]=knots[i],[u,v]=knots[i+1]
  const k=n-i,x=a+(u-a)*k*k*(3-2*k),y=b+(v-b)*k
  circle(c,x,y,61,radial(c,x,y,61,white,'#ffd2448a','#ffb92100'))
  star(c,x,y,32,white,p*5,6)
  sparks(c,x,y,46,27,p*3,gold,7)
}
function displayPrize(c,item,t,hot,lift=0){
  const x=item.start,cat=item.id===0
  if(cat||hot){
    circle(c,x,146,123,radial(c,x,146,123,'#fff6b8','#ffb12988','#ff452100'))
    sparks(c,x,141,89,88,t,white)
  }
  shadow(c,x,198,78)
  stamp(c,x,201+Math.sin(t*3+x)*3-lift*12,()=>{
    figure(c,item.id,cat?137:129)
  },.043*Math.sin(t*2+x)+lift*.09,1+lift*.09)
  stamp(c,x,215,()=>{
    box(c,-66,-20,132,41,17,'#561632',ink,3)
    circle(c,0,20,10,'#8c491c',gold,2)
    line(c,0,19,0,28,'#ffe881',6)
    box(c,-66,-24,132,40,17,cat?grad(c,-24,15,'#fffcd0',gold,'#ffb238'):grad(c,-24,15,'#9a2d4b','#681331'),gold,2)
    label(c,values[item.id]+'点',0,-3,27,cat?'#8f162b':white)
    if(cat)for(const f of [-1,1])star(c,f*52,-4,9,'#d42b32')
  })
}
function showPrize(c,collected,t,d,blessed){
  const id=collected.at(-1)
  const rare=id===0
  const q=ease(d*4)
  c.save();c.globalAlpha=q
  box(c,0,0,960,600,0,'#140834b9')
  circle(c,480,278,372,radial(c,480,278,372,'#ffffff',rare?'#ffbb2d':'#ff7852','#ff521600'))
  stamp(c,480,274,()=>{
    for(let i=0;i<24;i++){
      c.rotate(tau/24)
      path(c,[[0,0],[-15,301],[15,301]],grad(c,0,301,'#fff6bfaa','#fff6bf00'))
    }
  },t*.32)
  if(rare||collected.length===3)confetti(c,480,260,d*.79)
  if(collected.length===3){
    for(let i=0;i<2;i++){
      const x=i?783:177
      shadow(c,x,411,126)
      stamp(c,x,411,()=>figure(c,collected[i],221),.098*Math.sin(d*8+i*2),ease((d-.09)*3))
    }
  }
  shadow(c,480,418,169)
  sparks(c,480,260,279,197,t,gold,32)
  stamp(c,480,415-6*Math.sin(d*8),()=>{
    figure(c,id,322)
  },.078*Math.sin(d*10),q+.1*Math.sin(q*Math.PI))
  banner(c,collected.length===3?'３つそろった！':rare?'大当たり！':'おめでとう！')
  if(blessed){
    stamp(c,749,149,()=>{
      for(let i=0;i<18;i++){
        c.rotate(tau/18)
        path(c,[[-21,-53],[0,-82],[21,-53]],'#f44728',gold,1.5)
      }
      circle(c,0,0,62,grad(c,-62,62,'#ff833a','#c60d32'),gold,4)
      label(c,'福鈴',0,-17,30,white,ink,3)
      label(c,rare?'満点':'＋20',0,19,34,gold,ink,3)
    },.21,ease((d-.03)*6))
  }
  label(c,prizeNames[id],480,475,46,white,ink,10)
  c.restore()
}
// A checkpoint sits on each bend. The marker for the next bend pulses
// only after touching a prize. The same coordinates drive the hit test.
function bell(c,x,y,t,active,done){
  stamp(c,x,y,()=>{
    if(active||done){
      circle(c,0,0,39,radial(c,0,0,39,done?'#28ffe5bb':'#fff998cd','#fdf95300'))
      if(active)circle(c,0,0,23+3*Math.cos(6*t),null,white,2)
    }
    circle(c,0,-13,5,null,ink,4)
    circle(c,0,-13,5,null,gold,2)
    circle(c,0,0,14,radial(c,-5,-8,23,white,done?mint:'#ffdf4d',done?'#15958d':'#dc681d','#742033'),ink,2)
    line(c,-14,1,14,1,ink,5);line(c,-14,0,14,0,white,2.5)
    circle(c,0,8,3,ink);line(c,0,8,0,14,ink,2)
    if(active)star(c,12,-9,8,white,t)
  },active?Math.sin(9*t)*.24:0,active?1.12:done?.92:.68)
}
function passingMist(c,t){
  // Two patterned clouds periodically pass over different turns. Neither
  // the numbered tags nor the touch checkpoints can be hidden by the clouds.
  for(let i=0;i<2;i++){
    const x=480+467*Math.sin(t*.98+Math.PI*i),y=291+i*71
    stamp(c,x,y,()=>{
      const cloud=[[-144,18],[-167,11,-149,-5,-127,-4],[-69,-4],[-84,-31,-40,-29,-24,-22],
        [-18,-53,41,-42,42,-18],[90,-25,90,-5],[118,-5],[143,1,133,18,113,18]]
      path(c,cloud,grad(c,-60,18,'#c5b3f2','#79459e','#3c205d'),gold,2)
      for(let j=0;j<2;j++){
        path(c,[[-83+j*41,11-j*17],[-27+j*41,11-j*17],[-6+j*41,11-j*17,-8+j*41,-5-j*17,-19+j*41,-3-j*17]],null,'#f0d2e5',2,false)
      }
      bloom(c,77,3,11,0,gold)
    })
  }
}
function tracesPoint(a,b,x,y,ax,ay){
  // Sweep the entire pointer segment, including sparse touch events.
  const dx=(x-a)/ax,dy=(y-b)/ay,dd=dx*dx+dy*dy
  const u=dd?clamp(((-a/ax)*dx+(-b/ay)*dy)/dd):0
  return (a/ax+dx*u)**2+(b/ay+dy*u)**2<=1
}
export function lottery(g){
  const level=g.level||0
  const scene=cache(c=>{
    booth(c,'#451748')
    box(c,81,40,798,507,28,grad(c,39,544,'#7b203d','#300e36','#181237','#391742'),gold,5)
    c.save();c.clip();waves(c,960,560,'#ffaa641e')
    wood(c,81,184,798,43)
    line(c,81,184,879,184,'#fff5c4',3)
    for(let i=0;i<5;i++){
      const x=loc(i)
      box(c,x-75,59,150,126,60,grad(c,60,181,'#ffc26d62','#ffa94603'),'#ffdf995c',2)
      box(c,x-65,63,130,123,55,null,'#ffe9774f',2)
      for(const f of [-1,1]){
        bloom(c,x+f*67,147,14,f,'#ffae76')
        bloom(c,x+f*57,164,9,f,white)
      }
      circle(c,x,184,71,grad(c,177,193,'#ff968b','#e81b3a','#5e142b'),gold,2,11)
    }
    for(const x of [80,673])garland(c,x,32,211,22)
    c.restore()
    wood(c,81,523,798,18)
    line(c,81,524,879,524,gold,3)
    for(const x of [45,915]){
      bloom(c,x,302,18,0,gold)
      bloom(c,x,503,22,1.3,'#ff958e')
    }
  })
  const collected=[]
  let board=rack(0,level),chosen=null,hover=-1,start=0,since=0,awarded=false
  let trail=null,from=null,bells=0,blessed=false,perfect=0,lastBell=-1,missed=null
  function resetTrace(){trail=null;from=null;bells=0;lastBell=-1;missed=null}
  function trace(x,y,t){
    const [a,b]=trail.at(-1)
    if(from&&!missed){
      while(bells<from.knots.length){
        const [u,v]=from.knots[bells]
        if(!tracesPoint(a-u,b-v,x-u,y-v,47,23)){
          // Experts have to choose between five bells. Give the player
          // room to leave the preceding turn before registering a miss.
          if(level&&y>=v-5&&Math.abs(x-u)>103){
            missed=[loc(clamp(Math.round((x-loc(0))/165),0,4)),v]
            g.sfx('miss')
          }
          break
        }
        bells++;lastBell=t
        g.sfx(bells===from.knots.length?'bell':'tap')
      }
    }
    if(Math.hypot(x-a,y-b)>5)trail.push([x,y])
    if(trail.length>90)trail.shift()
  }
  return {
    pointer(kind,x,y,t){
      if(chosen||collected.length===3)return
      const index=Math.round((x-loc(0))/165)
      hover=(index>=0&&index<=4&&y>=392&&y<=535&&kind!=='cancel')?index:-1
      if(kind==='cancel'){resetTrace();return}
      // Direct tap, or collect all bells along one string and release on
      // its own tag. A release above the tags never costs a draw.
      if(kind==='down'){
        resetTrace()
        if(hover<0){
          if(y>=59&&y<392&&x>=73&&x<=887){
            trail=[[x,y]]
            if(y<=244)from=board.cords[index]
          }
          return
        }
      }else if(kind==='move'&&trail){trace(x,y,t);return}
      else if(kind==='up'&&trail)trace(x,y,t)
      else return
      if(hover<0||kind==='up'&&y<414){resetTrace();return}
      chosen=board.tags[hover]
      blessed=chosen===from&&bells===from.knots.length
      if(blessed)perfect++
      resetTrace()
      start=t;awarded=false;g.sfx('tap')
    },
    draw(c,t){
      const elapsed=t-start
      if(chosen&&elapsed>=.46&&!awarded){
        awarded=true;collected.push(chosen.id)
        g.gain(205,236,Math.min(100,values[chosen.id]+(blessed?20:0)),t)
        g.sfx(chosen.id===0?'win':'bell')
        if(collected.length===3)g.end(t,collected.every(id=>id===0)?'３回とも特賞！　お見事！':'おもちゃ３個！　福鈴そろい '+perfect+' 回',1.35)
      }
      if(chosen&&collected.length<3&&elapsed>=1.65){
        board=rack(collected.length,level);since=t;chosen=null;hover=-1;blessed=false
      }
      scene(c)
      festivalLights(c,t,108,852,532,29,blessed?5:0)
      for(const x of [45,915])tassel(c,x,373,t)
      fireflies(c,t)
      const hint=level||trail?-1:t-since-4.8
      const complete=from&&bells===from.knots.length
      const lit=chosen||(complete?from:hint>0?board.cords.find(o=>o.id===0):null)
      banner(c,from?'福鈴　'+bells+' / '+from.knots.length:'招き猫をねらえ！')
      for(const o of board.cords)braid(c,o)
      if(level===2&&!chosen){
        c.save();box(c,84,232,792,178,0,null);c.clip();passingMist(c,t);c.restore()
      }
      if(lit){
        c.save()
        box(c,83,228,794,209,0,'#0c0b2d70')
        const reach=chosen?ease(elapsed*2.8):complete?1:clamp(hint*.65)
        box(c,83,chosen?432-207*reach:226,794,209*reach,0,null)
        c.clip();braid(c,lit,true)
        c.restore()
      }
      if(trail){
        const [x,y]=trail.at(-1)
        path(c,trail,null,'#4c155aca',12,false)
        path(c,trail,null,mint,7,false)
        path(c,trail,null,white,2,false)
        circle(c,x,y,18,'#82f6e564',white,3)
      }
      for(const item of board.cords){
        const i=item.end,x=loc(i),marked=item===lit&&(!!chosen||complete||hint>1.53)
        displayPrize(c,item,t,item===lit||item===from,chosen===item?ease((elapsed-.29)*8):0)
        const y=475+(chosen===item?25*ease(elapsed*4):0)
        if(marked)sparks(c,x,y,78,68,t,white)
        tag(c,i,x,y,t,marked||i===hover,marked)
      }
      if(chosen&&!awarded)tug(c,chosen,clamp(elapsed/.38))
      if(from){
        for(const [i,[x,y]] of from.knots.entries()){
          if(i>bells)break
          if(i===bells&&level){
            for(let j=0;j<5;j++)bell(c,loc(j),y,t,!missed,false)
          }else bell(c,x,y,t,i===bells,i<bells)
          if(i===bells-1&&t-lastBell<.4)sparks(c,x,y,33,31,t*2,white,7)
        }
        if(missed)label(c,'×',...missed,43,'#ff6a64',ink,6)
      }
      if(chosen&&awarded)showPrize(c,collected,t,elapsed-.46,blessed)
      const tip=chosen?(awarded?'景品を手に入れたよ！':'ひもを引いているよ…'):
        missed?'別のひもだ！ 札より上で離して再挑戦':
        complete?'光った番号札で はなそう！':from?'ひもの先の鈴を通って 番号札へ！':
        trail?'下の番号札の上で はなしてね':hint>0?'光ったひもを たどってみよう！':'景品から鈴をなぞるか 番号札をタップ！'
      return ['残り '+(3-collected.length-(chosen&&!awarded?1:0))+' 回',tip]
    }
  }
}

// Moles sit just above the front lip of the aperture. A hop is both drawn
// and hit-tested using the same pose from the last frame the player saw.
function hole(i){
  const row=Math.floor(i/3)
  return {x:480+((i%3)-1)*(223+row*14),y:204+row*144}
}
function shrub(c,x,y,s,flip){
  stamp(c,x,y,()=>{
    if(flip)c.scale(-1,1)
    shadow(c,0,11,50)
    for(let i=0;i<6;i++){
      stamp(c,0,8,()=>{
        const h=i%2?41:32
        path(c,[[0,0],[-20,-17,-4,-h+4,0,-h],[14,-h+11,16,-14,0,0]],
          grad(c,-h,0,i%2?'#d0fc70':'#8ef88a','#249870','#0f4744'),'#165344',2)
        line(c,0,-4,0,-h+8,'#dbff876d',2)
      },(i-2.4)*.51)
    }
    for(let i=0;i<3;i++){
      const x=i*20-20,y=[-11,-20,-4][i]
      circle(c,x,y+2,14,'#603257')
      bloom(c,x,y,i===1?18:15,i*1.8,['#eaa2ff','#fffad5','#ff7099'][i])
    }
  },0,s)
}
function kabuto(c,x,y,t,shatter=false){
  stamp(c,x,y,()=>{
    const navy=grad(c,-31,8,'#5878ab','#302e62','#190f2b')
    path(c,[[-49,5],[-46,-45,46,-45,49,5]],navy,ink,3)
    for(const s of [-1,1]){
      path(c,[[s*10,-30],[s*29,-23,s*31,6]],null,'#b3b0da',2,false)
      for(let i=0;i<3;i++){
        const a=36+2*i,b=i*7
        path(c,[[s*a,b],[s*(a+17),b-2],[s*(a+24),b+7],[s*(a+9),b+8]],
          grad(c,b,b+8,'#ff6b36','#8d142b'),ink,2)
        circle(c,s*(a+13),b+3,2,gold)
      }
    }
    box(c,-53,-3,106,12,6,grad(c,-3,9,'#ffc64a','#c7302b','#771334'),ink,2)
    path(c,[[0,3],[-35,-4,-41,-25,-43,-41],[-23,-17,23,-17,43,-41],[41,-25,35,-4,0,3]],
      grad(c,-40,5,white,gold,'#d36f1c'),ink,2)
    circle(c,0,-10,13,'#aa202d',gold,2)
    star(c,0,-10,10,gold,.2,5)
  },shatter?-t*8:0,shatter?1-t*.9:1)
}
function dud(c,x,y,t,burst=false){
  if(burst){
    const r=ease(t*3.5)
    c.save();c.globalAlpha=clamp(1.7-2*t)
    star(c,x,y,142*r,ink,t,15)
    star(c,x,y,114*r,red,t,14)
    star(c,x,y,78*r,gold,t,9)
    label(c,'ドカン！',x,y,33,white,ink,7)
    c.restore()
    return
  }
  stamp(c,x,y,()=>{
    shadow(c,0,47,74)
    const fuse=[[12,-43],[23,-78,45,-42,50,-68]]
    path(c,fuse,null,ink,10,false);path(c,fuse,null,gold,6,false)
    box(c,3,-50,24,14,4,'#df8938',ink,3)
    star(c,50,-68,14+6*Math.sin(t*24),gold,t*3,7)
    star(c,50,-68,10,white,-t*3,5)
    circle(c,0,0,48,radial(c,-21,-27,77,'#8f7799','#332845','#150e2b'),ink,4)
    circle(c,-20,-30,12,'#fff4d654',null,0,5)
    for(const sign of [-1,1]){
      line(c,sign*15,15,-sign*15,-15,ink,16)
      line(c,sign*15,15,-sign*15,-15,red,11)
      line(c,sign*15,15,-sign*15,-15,'#ffb38b',3)
    }
  },Math.sin(t*8)*.086)
}
function readySwing(c,x,y,p,t){
  c.save()
  c.beginPath();c.arc(x,y,68,-Math.PI/2,tau*p-Math.PI/2)
  c.strokeStyle=ink;c.lineWidth=13;c.stroke()
  c.strokeStyle=p<1?mint:gold;c.lineWidth=8;c.stroke()
  c.restore()
  if(p>=1)sparks(c,x,y,84,80,t*2,gold)
  stamp(c,x,y-40,()=>{
    path(c,[[-13,-23],[19,-23],[3,-4],[21,-4],[-22,36],[-7,7],[-22,7]],
      grad(c,-23,36,white,gold,'#f47524'),ink,3)
  },-.1,.84+p*.3)
}
function shock(c,x,y,t){
  const k=ease(t*2.5)
  if(k===1)return
  c.save();c.globalAlpha=clamp((1-k)*3.5)
  const r=64+108*k
  circle(c,x,y,r,radial(c,x,y,r,'#fff9a221','#ff9d5442','#ffe283b0'),gold,6)
  for(let i=0;i<15;i++){
    const a=i*2.4
    stamp(c,x,y,()=>{
      path(c,[[-4,r*.5],[0,r+20*(i%3)],[5,r*.5]],i%2?white:gold)
      star(c,0,r+6,10,white,t*11)
    },a)
  }
  c.restore()
}
// Small spectators watch the play and jump when the mallet lands.
function audience(c,t,since,combo){
  for(const f of [-1,1]){
    const x=480+f*420
    const hop=clamp(1-since*2)*21+3*Math.sin(t*5+f)
    shadow(c,x,399,53)
    stamp(c,x,396-hop,()=>figure(c,f===1?1:4,99),-.09*f+.08*Math.sin(t*3+f))
    if(hop>6)sparks(c,x,322-hop,46,41,t,white,6)
    if(combo===5)star(c,x,273,18,gold,Math.sin(t*5)*.4,5)
  }
}
function turf(c,x,y){
  for(const f of [-1,1]){
    stamp(c,x+f*84,y-7,()=>{
      c.scale(f,1)
      for(let i=0;i<5;i++){
        const h=rand(8,24)
        stamp(c,6*i,3-i*4,()=>{
          path(c,[[-4,0],[-6,-h*.64,1,-h],[6,-h*.53,3,0]],
            grad(c,-h,0,'#f5fd9d','#91d642','#12633f'),'#18573b',1.3)
        },rand(-.4,.7))
      }
      for(let i=0;i<8;i++){
        const px=i*7-18,py=11-1.6*i
        circle(c,px,py,rand(3,7),grad(c,py-4,py+4,'#ffea8e','#c5702b'),'#552d31',1,rand(3,5))
      }
      bloom(c,26,-13,10,.4,'#ff9981')
    })
  }
}
function playingField(c){
  booth(c,'#152957')
  // Three successively wider tiers on a lacquered festival stall.
  for(let j=0;j<3;j++){
    const y=84+j*144,x=129-24*j,w=960-2*x
    box(c,x-4,y+4,w+8,167,35,grad(c,y+118,y+175,'#a82535','#411535','#180f28'),ink,3)
    box(c,x-4,y-7,w+8,153,35,grad(c,y,y+146,'#ffd790','#b65725','#ffde69','#ba5a28'),gold,2)
    box(c,x+4,y,w-8,140,28,grad(c,y,y+140,'#134b56','#218677','#35b08b','#278366'),'#753520',3)
    c.save();c.clip()
    waves(c,960,548,'#a2ffb925')
    box(c,x,y,w,145,0,side(c,x,x+w,'#001d37b8','#08244300','#fdfba622','#08244300','#001d37b8'))
    for(let i=0;i<78;i++){
      const a=rand(x+12,948-x),b=rand(y,y+139)
      bloom(c,a,b,rand(3,9),rand(0,tau),'#bff49d46')
    }
    c.restore()
    for(const f of [-1,1]){
      const post=f===-1?x+22:938-x
      for(let n=0;n<3;n++)ball(c,post+f*7*n,y+20+n*12,5,'#ffd566','#bf5928')
    }
    for(let i=0;i<3;i++){
      const {x:a,y:b}=hole(j*3+i)
      circle(c,a,b-45,115,radial(c,a,b-45,115,'#ebffa547','#ebffa500'))
      for(let p=0;p<18;p++){
        const u=a+rand(-86,86),v=b-rand(54,102)
        line(c,u,v,u+rand(-5,5),v+rand(3,6),'#d2ffac54',1.5)
      }
      shadow(c,a,b-5,111,37)
      circle(c,a,b-14,96,'#104541',null,0,34)
      circle(c,a,b-19,96,grad(c,b-54,b+15,'#fff6ac','#59b97a','#c6e891'),null,0,34)
      circle(c,a,b-19,87,grad(c,b-50,b+10,'#2d102e','#6a3440','#995641'),null,0,30)
      circle(c,a,b-12,82,grad(c,b-31,b+12,'#110c1d','#29142c'),null,0,22)
      turf(c,a,b)
      for(const s of [-1,1]){
        for(let k=0;k<3;k++){
          circle(c,a+s*(77+k*6),b+7-k*5,3+k,'#a4e27f','#418752',1,2+k)
        }
      }
    }
    for(const f of [-1,1])shrub(c,f<0?x+6:954-x,y+109,1+j*.09,f>0)
  }
  for(const x of [52,732])garland(c,x,45,176,21)
  for(const f of [-1,1]){
    shrub(c,480+f*420,478,1.31,f===1)
    shrub(c,480+f*420,420,1,f===1)
  }
  wood(c,90,514,780,18)
  line(c,90,515,870,515,gold,2)
  box(c,260,4,440,67,26,grad(c,4,71,'#9b3651','#6e123a','#390e31'),gold,3)
  for(const f of [-1,1])bloom(c,480+f*235,38,15,0,gold)
}
function streakPanel(c,round,streak,t){
  label(c,'第 '+(1+Math.floor(round/5))+' 組',321,39,25,white,ink,3)
  for(let i=0;i<5;i++){
    const active=i<streak,bonus=i===4
    stamp(c,399+42*i,37+(active?1.4*Math.sin(t*7+i):0),()=>{
      box(c,-10,-24,20,48,3,ink)
      box(c,-17,-19,34,38,13,active?radial(c,0,0,24,'#fffac1','#ffc144','#ee5123'):'#351333',active||bonus?gold:'#c55d59',2)
      if(active||bonus)star(c,0,0,11,active?'#dc3f23':gold,0,5)
      else circle(c,0,0,5,'#b96050')
    })
  }
  label(c,streak+' 連続',634,39,25,streak?gold:white,ink,3)
}
function hammer(c,x,y,age,hit,power){
  const sideSign=x>755?-1:1
  stamp(c,x,y,()=>{
    c.scale(sideSign,1)
    shadow(c,6,26,74)
    line(c,0,0,99,105,ink,28)
    line(c,0,0,99,105,'#fbcb69',22)
    line(c,3,0,103,105,'#b06444',6)
    for(let i=0;i<5;i++)line(c,60+i*8,81+i*8,75+i*8,68+i*8,'#d62236',8)
    stamp(c,0,0,()=>{
      box(c,-58,-41,113,82,20,grad(c,-41,41,'#ff9a79','#f6283d','#b50933','#660e32'),ink,3)
      for(let i=0;i<7;i++)circle(c,-50+i*13,0,14,side(c,-64+i*13,-36+i*13,'#9e1436','#ff5e48','#e91329','#8f1234'),ink,1,41)
      for(let i=0;i<7;i++)circle(c,-54+i*13,-19,2.4,'#fffac791',null,0,10)
      circle(c,42,0,27,grad(c,-43,41,'#fff5ad','#ffae41','#bc4820'),ink,2,44)
      circle(c,44,0,22,grad(c,-32,33,'#fd6748','#c21939'),white,2,36)
      c.scale(.65,1);bloom(c,67,0,26,0,white)
    },-.73)
  },sideSign*(-.4+ease(age*6)*.86),clamp(1.7-age*5.5)*(power?1.3:1))
  if(hit){
    const q=ease(age*3)
    circle(c,x,y,29+68*q,null,'#fffababc',1+6*(1-q))
    for(let i=0;i<8;i++){
      const a=i*tau/8
      star(c,x+(47+55*q)*Math.sin(a),y+(47+55*q)*Math.cos(a),15*(1-age*3),i%2?white:gold,tau*q,5)
    }
  }
}
function warning(c,x,y,golden,age){
  const col=golden?gold:mint
  circle(c,x,y-13,92,null,col,5,33)
  sparks(c,x,y-27,103,47,age*4,col,13)
  for(const s of [-1,1]){
    const u=x+s*70
    line(c,u,y-57,u+s*12,y-76,ink,11)
    line(c,u,y-57,u+s*12,y-76,white,6)
  }
}
function timeRing(c,x,y,left,golden){
  c.save()
  c.translate(x,y-17);c.scale(1,.343)
  c.beginPath();c.arc(0,0,92,Math.PI*(1-left)*.5,Math.PI*(1+left)*.5)
  c.strokeStyle='#391633';c.lineWidth=16;c.stroke()
  c.strokeStyle=left<.25?'#ff7568':golden?gold:mint;c.lineWidth=10;c.stroke()
  c.restore()
}
// Five targets make a set. Each hit adds 5 to the next hit until a miss.
// A perfect set awards 40 + 45 + 50 + 55 + 110 = 300 points.
export function mole(g){
  const scene=cache(playingField),level=g.level||0
  let round=-1,slot=-1,land=-1,next=.15,began=0,period=0
  let streak=0,best=0,hits=0,up=false,popped=false,pose=null,smack=null
  let helm=false,broken=null,bomb=-1,hold=null,charged=0,shield=false
  function miss(){
    if(shield)shield=false
    else streak=0
  }
  function advance(t){
    if(round>=0&&up)miss()
    hold=null
    if(++round===15){
      g.end(t,hits+' 匹！　最高 '+best+' 連続　大槌 '+charged+' 回',.87)
      return
    }
    if(round%5===0){streak=0;shield=false}
    slot=(land+1+Math.floor(rand(0,8)))%9
    if([7,11,13].includes(round)||level&&[3,6,9,12].includes(round)){
      slot=pick([3,4,5,6,7,8].filter(i=>i!==land))
      land=slot+(slot%3===0?1:slot%3===2?-1:pick([-1,1]))
    }else land=slot
    helm=level>0&&[1,4,5,8,10,14].includes(round)
    broken=null
    bomb=level===2&&round>0?pick([0,1,2,3,4,5,6,7,8].filter(i=>i!==slot&&i!==land)):-1
    const group=Math.floor(round/5)
    began=t+.47-level*.06
    period=1.03-group*.13+(round%5===4?.17:0)+(land===slot?0:.23)-level*.086+(helm?.29:0)
    next=began+period
    popped=false;up=true;smack=null;pose=null
  }
  function near(id,x,y){
    const a=hole(id)
    return ((x-a.x)/104)**2+((y-a.y+37)/84)**2<=1
  }
  function strike(x,y,t,power){
    const hit=pose&&((x-pose.x)/100)**2+((y-pose.y+(helm?68:48))/(helm?99:86))**2<=1
    if(!hit){
      const boom=bomb>=0&&near(bomb,x,y)
      smack={x,y,t,hit:false,boom}
      miss();g.sfx('miss')
      if(boom){up=false;next=t+.64}
      return
    }
    if(helm){
      helm=false
      broken={x:pose.x,y:pose.y-105,t}
      if(!power){
        g.sfx('tap');smack={x,y,t,hit:false}
        return
      }
    }
    if(power){charged++;shield=true}
    smack={x,y,t,hit:true,power}
    hits++;up=false
    const golden=round%5===4
    const points=(golden?90:40)+5*streak
    streak++;best=Math.max(best,streak)
    next=t+(golden?.79:power?.49:.38)
    g.sfx(golden?'win':'hit')
    g.gain(pose.x+(pose.x>650?-98:98),pose.y-51,points,t)
  }
  return {
    pointer(kind,x,y,t){
      if(kind==='cancel'||kind==='up'){hold=null;return}
      if(kind==='move'){
        if(hold&&!near(slot,x,y))hold=null
        return
      }
      if(kind!=='down'||!up||t>next+.08||smack&&t-smack.t<.105)return
      if(!pose){
        if(!popped&&near(slot,x,y))hold={start:t}
        else if(bomb>=0&&near(bomb,x,y))strike(x,y,t,false)
        return
      }
      hold=null;strike(x,y,t,false)
    },
    draw(c,t){
      scene(c)
      if(round<15&&t>=next)advance(t)
      const current=clamp(round,0,14)
      streakPanel(c,current,streak,t)
      const age=t-began,golden=current%5===4
      const since=smack?t-smack.t:Infinity
      fireflies(c,t)
      festivalLights(c,t,104,856,523,28,streak)
      audience(c,t,smack?.hit?since:Infinity,streak)
      if(shield){
        stamp(c,708,39,()=>{
          path(c,[[0,-23],[19,-15],[17,5],[0,24],[-17,5],[-19,-15]],
            grad(c,-24,24,'#65f7e8','#205c82'),gold,2)
          label(c,'守',0,-1,19,white,ink,3)
        })
      }
      if(round>=0&&round<15){
        const {x,y}=hole(slot)
        if(bomb>=0&&(up||smack?.boom)){
          const a=hole(bomb)
          dud(c,a.x,a.y-47,smack?.boom?since:t,smack?.boom)
        }
        if(age<0&&up){
          warning(c,x,y,golden,age)
          if(helm)kabuto(c,x,y-85,t)
          if(hold)readySwing(c,x,y-40,clamp((t-hold.start)/.18),t)
        }else if(up||smack?.hit&&since<.33){
          if(!popped){popped=true;g.sfx('pop')}
          const hop=land===slot?0:clamp((age-.19)/.5)
          const jumping=hop>0&&hop<1
          if(land!==slot&&hop<.75&&up&&!hold)warning(c,hole(land).x,y,false,age)
          const px=x+(hole(land).x-x)*hop
          const rise=ease(age*6)*clamp((next-t)*8)
          if(up)pose=rise>.055?{x:px,y:y-59*Math.sin(hop*Math.PI),jumping}:null
          const h=smack?.hit?clamp(1-since*3.1):rise
          const turn=.056*Math.sin(6*t+round)+(jumping?.18*Math.sin(hop*tau):0)
          const target=pose||{x:px,y}
          shadow(c,target.x,y+3,89,15)
          if(jumping&&up)for(let i=1;i<=7;i++){
            const f=hop-.048*i
            if(f>0)star(c,x+f*(hole(land).x-x),y-57-59*Math.sin(Math.PI*f)+8*Math.sin(i*43),12-i,mint,t*7,5)
          }
          if(golden){
            circle(c,target.x,y-54,133,radial(c,target.x,y-54,133,'#fff1a2','#ffc22191','#ffd22400'))
            sparks(c,target.x,y-60,112,80,t*2,gold,19)
            if(smack?.hit)confetti(c,target.x,y-61,since*1.8)
          }
          c.save()
          if(!target.jumping){
            const a=target.x
            path(c,[[a-99,y-181],[a+99,y-181],[a+99,y-9],[a+72,y+19,a-72,y+19,a-99,y-9]])
            c.clip()
          }
          if(target.jumping)c.globalAlpha=h
          stamp(c,target.x,target.y+6+(target.jumping?0:128*(1-h)),()=>{
            if(smack?.hit)c.scale(1+since*.55,1-since*1.8)
            else if(!jumping){
              const spring=Math.sin(age*21)*Math.exp(-age*4)*.087
              c.scale(1-spring,1+spring)
            }
            figure(c,smack?.hit?8:golden?7:6,135)
            if(helm)kabuto(c,0,-108,t)
          },turn)
          c.restore()
          if(up)timeRing(c,hop>=.5?hole(land).x:x,y,clamp(1-age/period),golden)
          // A charge belongs only to this warning and cannot carry into
          // another target. Resolve once the mole is visibly above the rim.
          if(up&&hold&&pose){
            const charge=clamp((t-hold.start)/.18)
            readySwing(c,x,y-40,charge,t)
            if(charge===1&&age>=.11){
              hold=null
              strike(pose.x,pose.y-51,t,true)
            }
          }
        }
      }
      if(broken&&t-broken.t<.42){
        const d=t-broken.t
        kabuto(c,broken.x+(broken.x>480?-1:1)*306*d,broken.y-58*Math.sin(d*9),d,true)
      }
      if(smack?.power&&since<.4)shock(c,smack.x,smack.y,since)
      if(since<.31&&!smack?.boom)hammer(c,smack.x,smack.y,since,smack.hit,smack.power)
      const tip=smack?.boom?'爆弾に注意！ ×には触らないで！':
        streak===5?'５匹連続！　お見事！':hold?'そのまま長押し！':
        smack?.power?'大槌！ この組で一度だけ連続を守るよ':
        helm?'かぶとは２回タップ！ 長押しなら一撃':
        broken&&!smack?.hit?'もう一度タップ！':
        age<0?'光る穴で長押し！ 大槌でたたこう':
        golden?'金のモグラは 90点以上！':
        land!==slot?'とびはねるよ！ 空中でもタップ！':
        bomb>=0?'顔をタップ！ 爆弾はよけよう！':'顔が出たらタップ！ 連続で点数アップ'
      return ['残り '+(round===15?0:15-current-(smack?.hit||smack?.boom?1:0))+' 匹',tip]
    }
  }
}
