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
function rack(turn){
  const items=shuffled([0,1,2,3,pick([4,5])])
  const cords=items.map((id,i)=>({id,start:loc(i),end:i,path:[[loc(i),228]]}))
  const levels=2+turn,dy=164/levels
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
function displayPrize(c,item,t,hot){
  const x=item.start,cat=item.id===0
  if(cat||hot){
    circle(c,x,146,123,radial(c,x,146,123,'#fff6b8','#ffb12988','#ff452100'))
    sparks(c,x,141,89,88,t,white)
  }
  shadow(c,x,198,78)
  stamp(c,x,201+Math.sin(t*3+x)*3,()=>{
    figure(c,item.id,cat?137:129)
  },.043*Math.sin(t*2+x))
  stamp(c,x,215,()=>{
    box(c,-66,-20,132,41,17,'#561632',ink,3)
    circle(c,0,20,10,'#8c491c',gold,2)
    line(c,0,19,0,28,'#ffe881',6)
    box(c,-66,-24,132,40,17,cat?grad(c,-24,15,'#fffcd0',gold,'#ffb238'):grad(c,-24,15,'#9a2d4b','#681331'),gold,2)
    label(c,values[item.id]+'点',0,-3,27,cat?'#8f162b':white)
    if(cat)for(const f of [-1,1])star(c,f*52,-4,9,'#d42b32')
  })
}
function showPrize(c,collected,t,d){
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
  label(c,prizeNames[id],480,475,46,white,ink,10)
  c.restore()
}
export function lottery(g){
  const scene=cache(c=>{
    booth(c,'#451748')
    box(c,81,40,798,507,28,grad(c,39,544,'#7b203d','#300e36','#181237','#391742'),gold,5)
    c.save();c.clip();waves(c,960,560,'#ffaa641e')
    wood(c,81,184,798,43)
    line(c,81,184,879,184,'#fff5c4',3)
    for(let i=0;i<5;i++){
      const x=loc(i)
      box(c,x-75,59,150,126,60,grad(c,60,181,'#ffc26d62','#ffa94603'),'#ffdf995c',2)
    }
    c.restore()
    banner(c,'招き猫をねらえ！')
    for(const x of [43,917])for(let i=0;i<4;i++){
      bloom(c,x+(i%2)*16-8,305+i*61,i%2?14:23,i*1.3,i%2?gold:'#ff958e')
    }
  })
  const collected=[]
  let board=rack(0),chosen=null,hover=-1,start=0,since=0,awarded=false,trail=null
  return {
    pointer(kind,x,y,t){
      if(chosen||collected.length===3)return
      const index=Math.round((x-loc(0))/165)
      hover=(index>=0&&index<=4&&y>=392&&y<=535&&kind!=='cancel')?index:-1
      if(kind==='cancel'){trail=null;return}
      // A direct tap pulls immediately. Tracing from the shelf only commits
      // on release over a tag, so a short or interrupted drag costs nothing.
      if(kind==='down'&&hover<0){
        trail=y>=59&&y<392&&x>=73&&x<=887?[[x,y]]:null
        return
      }
      if(kind==='move'&&trail){
        const [a,b]=trail.at(-1)
        if(Math.hypot(x-a,y-b)>6)trail.push([x,y])
        if(trail.length>52)trail.shift()
      }
      if(kind==='up'&&trail)trail=null
      else if(kind!=='down')return
      if(hover<0)return
      trail=null
      chosen=board.tags[hover]
      start=t;awarded=false;g.sfx('tap')
    },
    draw(c,t){
      const elapsed=t-start
      if(chosen&&elapsed>=.46&&!awarded){
        awarded=true;collected.push(chosen.id)
        g.gain(667,226,values[chosen.id],t)
        g.sfx(chosen.id===0?'win':'bell')
        if(collected.length===3)g.end(t,collected.every(id=>id===0)?'３回とも特賞！　お見事！':'おもちゃを3つ手に入れた！',1.35)
      }
      if(chosen&&collected.length<3&&elapsed>=1.65){
        board=rack(collected.length);since=t;chosen=null;hover=-1
      }
      scene(c)
      const hint=t-since-4.8
      const lit=chosen||(hint>0?board.cords.find(o=>o.id===0):null)
      for(const o of board.cords)braid(c,o)
      if(lit){
        c.save()
        box(c,83,228,794,209,0,'#0c0b2d70')
        const reach=chosen?ease(elapsed*2.8):clamp(hint*.65)
        box(c,83,chosen?432-207*reach:226,794,209*reach,0,null)
        c.clip();braid(c,lit,true)
        c.restore()
      }
      if(trail){
        const [x,y]=trail.at(-1)
        path(c,trail,null,'#4c155aca',10,false)
        path(c,trail,null,'#82f6e5',5,false)
        circle(c,x,y,18,'#82f6e564',white,3)
      }
      for(const item of board.cords){
        const i=item.end,x=loc(i),marked=item===lit&&(!!chosen||hint>1.53)
        displayPrize(c,item,t,item===lit)
        const y=475+(chosen===item?25*ease(elapsed*4):0)
        if(marked)sparks(c,x,y,78,68,t,white)
        tag(c,i,x,y,t,marked||i===hover,marked)
      }
      if(chosen&&awarded)showPrize(c,collected,t,elapsed-.46)
      const tip=chosen?(awarded?'景品を手に入れたよ！':'ひもを引いているよ…'):
        trail?'下の番号札の上で はなしてね':hint>0?'光ったひもを たどってみよう！':'ひもをたどって 番号札をタップ！'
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
    for(let i=0;i<44;i++){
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
      shadow(c,a,b-5,111,37)
      circle(c,a,b-14,96,'#104541',null,0,34)
      circle(c,a,b-19,96,grad(c,b-54,b+15,'#fff6ac','#59b97a','#c6e891'),null,0,34)
      circle(c,a,b-19,87,grad(c,b-50,b+10,'#2d102e','#6a3440','#995641'),null,0,30)
      circle(c,a,b-12,82,grad(c,b-31,b+12,'#110c1d','#29142c'),null,0,22)
      for(const s of [-1,1]){
        for(let k=0;k<3;k++){
          circle(c,a+s*(77+k*6),b+7-k*5,3+k,'#a4e27f','#418752',1,2+k)
        }
      }
    }
    for(const f of [-1,1])shrub(c,f<0?x+6:954-x,y+109,1+j*.09,f>0)
  }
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
function hammer(c,x,y,age,hit){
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
  },sideSign*(-.4+ease(age*6)*.86),clamp(1.7-age*5.5))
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
  const scene=cache(playingField)
  let round=-1,slot=-1,land=-1,next=.15,began=0,period=0
  let streak=0,best=0,hits=0,up=false,popped=false,pose=null,smack=null
  function advance(t){
    if(round>=0&&!smack?.hit)streak=0
    if(++round===15){
      g.end(t,hits+' 匹たたいた！　最高 '+best+' 連続',.87)
      return
    }
    if(round%5===0)streak=0
    slot=(land+1+Math.floor(rand(0,8)))%9
    if(round===7||round===11||round===13){
      slot=pick([3,4,5,6,7,8].filter(i=>i!==land))
      land=slot+(slot%3===0?1:slot%3===2?-1:pick([-1,1]))
    }else land=slot
    const group=Math.floor(round/5)
    began=t+.25
    period=1.03-group*.13+(round%5===4?.17:0)+(land===slot?0:.23)
    next=began+period
    popped=false;up=true;smack=null;pose=null
  }
  return {
    pointer(kind,x,y,t){
      if(kind!=='down'||!up||!pose||t>next+.08||smack&&t-smack.t<.16)return
      const hit=((x-pose.x)/100)**2+((y-pose.y+48)/86)**2<=1
      smack={x,y,t,hit}
      if(!hit){streak=0;g.sfx('miss');return}
      hits++;up=false
      const golden=round%5===4
      const points=(golden?90:40)+5*streak
      streak++;best=Math.max(best,streak)
      next=t+(golden?.79:.38)
      g.sfx(golden?'win':'hit')
      g.gain(pose.x+(pose.x>650?-98:98),pose.y-51,points,t)
    },
    draw(c,t){
      scene(c)
      if(round<15&&t>=next)advance(t)
      const current=clamp(round,0,14)
      streakPanel(c,current,streak,t)
      const age=t-began,golden=current%5===4
      const since=smack?t-smack.t:Infinity
      if(round>=0&&round<15){
        const {x,y}=hole(slot)
        if(age<0)warning(c,x,y,golden,age)
        else if(up||smack?.hit&&since<.33){
          if(!popped){popped=true;g.sfx('pop')}
          const hop=land===slot?0:clamp((age-.19)/.5)
          const jumping=hop>0&&hop<1
          if(land!==slot&&hop<.75&&up)warning(c,hole(land).x,y,false,age)
          const px=x+(hole(land).x-x)*hop
          const rise=ease(age*6)*clamp((next-t)*8)
          if(up)pose=rise>.055?{x:px,y:y-59*Math.sin(hop*Math.PI),jumping}:null
          const h=smack?.hit?clamp(1-since*3.1):rise
          const turn=.056*Math.sin(6*t+round)+(jumping?.18*Math.sin(hop*tau):0)
          const target=pose||{x:px,y}
          shadow(c,target.x,y+3,89,15)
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
            figure(c,smack?.hit?8:golden?7:6,135)
          },turn)
          c.restore()
          if(up)timeRing(c,hop>=.5?hole(land).x:x,y,clamp(1-age/period),golden)
        }
      }
      if(since<.31)hammer(c,smack.x,smack.y,since,smack.hit)
      return ['残り '+(round===15?0:15-current-(smack?.hit?1:0))+' 匹',
        streak===5?'５匹連続！　お見事！':golden?'金のモグラは 90点以上！':
          land!==slot?'とびはねるよ！ 空中でもタップ！':'顔が出たらタップ！ 連続で点数アップ']
    }
  }
}
