import {ink,white,gold,mint,tau,clamp,stamp,grad,side,radial,circle,box,path,line,star,ball,shadow,cache,label,wood,booth,crosshair} from './art.mjs'

// A rigid toy is a set of local ellipsoids. Its lower front and rear edges
// alternate as the support pivot while it rocks. All distances are scene units.
const {hypot,sin,cos,sign,abs,sqrt,atan2,exp}=Math
const levels=[100,-42,-184],values=[115,85,60]
const paint={
  lacquer:['#ffc590','#f64530','#9f1429','#531430'],
  cobalt:['#b8fdff','#388ae9','#313a99','#301945'],
  pine:['#b9ffb5','#1aa088','#00505b','#09203c'],
  apricot:['#fff3b1','#f9b44d','#b4482e','#602534'],
  amber:['#fff594','#ffca3a','#bf6025','#832f27'],
  pink:['#fff4da','#ff95af','#e14566','#a02756'],
  cream:['#fffef8','#fff3cc','#e7ab83','#aa604d'],
  chestnut:['#f8c486','#bd6942','#803634','#371d34'],
  ebony:['#673441','#341731','#1a1028','#120b1c']
}
function sculpt(kind,suit){
  const pieces=[]
  function add(x,y,z,a,b,d,col,r=0){
    pieces.push({x,y,z,a,b,d,col,r})
  }
  const rabbit=kind===1,bear=kind===2,cat=kind===0
  const fur=bear?'chestnut':'cream'
  add(0,5,0,31,5.6,18,'ebony')
  add(0,9,0,31,5,18,'amber')
  if(kind===3){
    add(0,53,0,44,47,36,suit)
    add(0,64,19,37,29,21,'cream')
    for(const k of [-1,1]){
      add(15*k,65,36,11,10,5,'cream')
      add(14*k,65,40,6,7,3,'ebony')
      add(14*k-1,67,43,1.8,2,1,'#fffff8')
      add(16*k,76,39,15,3,2,'ebony',k*.17)
      add(k*9,55,42,11,3.5,3,'ebony',-k*.29)
      for(let j=0;j<3;j++)add(k*(13+j*7),27+j*2,31-2*j,2.1,7,2,'amber',k*.26)
    }
    add(0,29,32,7,9,3,'amber')
    add(0,51,42,4,1.4,1,'lacquer')
    return pieces
  }
  add(0,34,-1,32,30,26,suit)
  add(0,35,24,11,15,4,'cream')
  for(const k of [-1,1]){
    add(k*18,15,16,13,10,12,fur)
    add(k*29,cat&&k===1?57:33,20,10,16,10,fur,k*.25)
    if(bear){
      add(k*27,85,-6,15,15,9,fur)
      add(k*27,86,-3,9,8,5,'pink')
    }else{
      add(k*21,rabbit?86:84,-8,rabbit?9:11,rabbit?24:17,10,fur,-k*.24)
      add(k*22,rabbit?89:86,-4,rabbit?5:7,rabbit?16:10,4,'pink',-k*.24)
    }
  }
  add(0,46,8,32,7,25,'lacquer')
  add(0,65,2,36,30,29,fur)
  if(cat){
    add(-12,84,22,9,6,4,'apricot',.5)
    for(const k of [-1,1])for(const j of [0,1])add(k*30,62+j*4,22,7,.78,1,'ebony',k*j*.2)
  }
  add(0,57,27,14,9,6,'cream')
  for(const k of [-1,1]){
    add(k*14,68,29,4.3,6,3,'ebony')
    add(k*14-1,70,32,1.6,1.7,1,'#ffffff')
    add(k*22,59,24,5,2.7,2,'pink')
    add(k*3,55,34,3.7,1.1,1,'ebony',k*.31)
  }
  add(0,61,33,4,2.7,2,rabbit?'pink':'ebony')
  add(0,39,34,7.5,7.5,7.5,'amber')
  add(0,37,41,2.2,2.4,1,'ebony')
  return pieces
}

// Pin-hole projection looking slightly down on the shelves. Projecting the
// ellipsoid basis and diagonalizing its 2D covariance gives a rotated outline.
// Picking uses that exact same outline rather than a toy-sized hit circle.
const F=1500,C=cos(.17),S=sin(.17)
function project(x,y,z){
  const depth=y*S+z*C,scale=F/(F-depth)
  return {x:480+x*scale,y:300-(y*C-z*S)*scale,depth,scale}
}
function pose(o){
  const ct=cos(o.angle),st=sin(o.angle),cy=cos(o.yaw),sy=sin(o.yaw)
  const pivot=o.base*sign(o.angle)
  const roll=sin(o.roll),up=cos(o.roll)
  const transform=(x,y,z)=>{
    const a=x*up-y*roll,b=y*up+x*roll
    const d=z*ct-b*st
    return [a*cy+d*sy,b*ct+z*st,d*cy-a*sy]
  }
  const offset=transform(0,0,pivot)
  const shapes=o.pieces.map(e=>{
    const body=transform(e.x,e.y,e.z)
    const u=o.x+body[0]+offset[0]-pivot*sy
    const v=o.y+body[1]+offset[1]+o.hop
    const w=o.z+body[2]+offset[2]-pivot*cy
    const p=project(u,v,w)
    const k=cos(e.r),s=sin(e.r)
    let xx=0,xy=0,yy=0
    for(const [a,b,c] of [transform(e.a*k,e.a*s,0),transform(-e.b*s,e.b*k,0),transform(0,0,e.d)]){
      const d=(b*S+c*C)/F
      const x=(a+(p.x-480)*d)*p.scale,y=(c*S-b*C+(p.y-300)*d)*p.scale
      xx+=x*x;xy+=x*y;yy+=y*y
    }
    const r=hypot(xx-yy,2*xy)
    return {...p,rx:sqrt((xx+yy+r)/2),ry:sqrt(Math.max(.01,(xx+yy-r)/2)),a:atan2(2*xy,xx-yy)/2,col:e.col}
  })
  return shapes.sort((a,b)=>a.depth-b.depth)
}
function render(c,o){
  for(const p of o.shapes){
    const {x,y,rx,ry,a,col}=p,colors=paint[col]
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau)
    c.fillStyle=colors?radial(c,x-rx*.32,y-ry*.45,rx*1.52,...colors):col
    c.fill()
    if(rx>5){
      c.strokeStyle='#35152488';c.lineWidth=rx>12?1.5:.78;c.stroke()
    }
  }
}
// Keep the expensive lit ellipsoids cached only while their rigid body sleeps.
// An impact discards that pose. A new one is painted once the body settles.
function drawToy(c,o){
  if(o.awake)return render(c,o)
  if(!o.still){
    const image=document.createElement('canvas')
    image.width=148;image.height=152
    const pen=image.getContext('2d'),x=Math.round(o.x+406),y=170-o.y
    pen.translate(-x,-y);render(pen,o)
    o.still={image,x,y}
  }
  c.drawImage(o.still.image,o.still.x,o.still.y)
}
function inside(p,x,y){
  const dx=x-p.x,dy=y-p.y
  if(dx*dx+dy*dy>(p.rx+3)**2)return false
  const u=cos(p.a),v=sin(p.a)
  return ((dx*u+dy*v)/(p.rx+3))**2+((dy*u-dx*v)/(p.ry+3))**2<=1
}
const gravity=1250
function prize(i){
  const row=Math.floor(i/6),kind=[0,3,1,2,3,0,2,0,3,1,0,2,3,2,0,3,1,3][i]
  const body=['pine','lacquer','pink','cobalt','pine','lacquer'][i%6]
  const base=kind===3?19:17,center=kind===3?50:52
  const o={row,x:(i%6-2.5)*119,y:levels[row],z:0,base,center,
    mass:[1.27,1.08,.88][row],inertia:center**2+base**2+815,
    critical:atan2(base,center),pieces:sculpt(kind,body),
    angle:0,omega:0,yaw:0,twist:0,roll:0,sway:0,hop:0,v:0,
    awake:false,tipped:false,dropped:false,hitAt:-10}
  o.shapes=pose(o)
  return o
}
function impulse(o,hit){
  // Cork impulse about the rear edge. A glancing shot also spends energy
  // twisting the prize sideways. The inertia here is per unit mass.
  const side=clamp(hit.dx/41,-1,1)
  const push=119*(1-.18*side**2)/o.mass
  o.omega+=push*Math.max(8,hit.height-hit.slope*(o.base+25))/o.inertia
  // The cork enters obliquely from the middle of the counter. On a low
  // strike that lateral force flexes the figurine without clearing its pivot.
  const lateral=clamp(o.x/240,-1,1)
  o.twist+=(side-.28*lateral)*push*.072
  o.sway-=(side+lateral)*push*.017
  o.v=Math.max(0,o.v)+81/o.mass
  o.awake=true;o.still=null
}
function step(o,h){
  if(o.dropped)return
  if(!o.tipped){
    const dir=sign(o.angle)||sign(o.omega)
    const torque=gravity*(o.center*sin(o.angle)-dir*o.base*cos(o.angle))
    o.omega+=(torque/o.inertia-.36*o.omega)*h
    const next=o.angle+o.omega*h
    if(next*dir<0){
      o.angle=0
      o.omega=abs(o.omega)<.21?0:o.omega*.53
    }else o.angle=next
    if(abs(o.angle)>o.critical+.024)o.tipped=true
    o.twist-=(o.yaw*102+o.twist*6)*h
    o.sway-=(o.roll*172+o.sway*7)*h
    o.z-=o.v*h
    o.v*=exp(-9*h)
  }else{
    o.omega+=sign(o.angle)*h*12
    o.angle+=o.omega*h
    o.z-=h*168
    if(abs(o.angle)>1.54){
      o.v+=gravity*h
      o.hop-=o.v*h
      o.z=Math.min(-82,o.z)
    }
    if(o.hop<-106)o.dropped=true
  }
  o.yaw+=o.twist*h
  o.roll+=o.sway*h
  if(!o.tipped&&!o.omega&&abs(o.yaw)+abs(o.twist)+abs(o.roll)+abs(o.sway)+o.v<.035){
    o.yaw=o.roll=o.twist=o.sway=0;o.awake=false
  }
}
function shelf(c,row){
  const y=levels[row],width=374
  const left=project(-width,y,-75),right=project(width,y,-75)
  const a=project(-width,y,59),b=project(width,y,59),bottom=project(-width,y-23,59)
  path(c,[[a.x,a.y],[left.x,left.y],[right.x,right.y],[b.x,b.y]],grad(c,left.y,a.y,'#a34c31','#ffdc8e'),gold,2)
  for(let i=-5;i<=5;i+=2){
    const p=project(i*59.5,y,-65)
    circle(c,p.x,p.y,43,'#b43f2e97','#f4d58b',1,4)
  }
  wood(c,a.x,a.y,b.x-a.x,bottom.y-a.y)
  line(c,a.x,a.y,b.x,b.y,'#fff0ad',3)
  for(let i=0;i<24;i++){
    const x=a.x+(i+.5)*(b.x-a.x)/24
    circle(c,x,a.y+12,18,radial(c,x,a.y+12,18,'#ffd56688','#ff702600'))
    ball(c,x,a.y+12,4.5,'#ffee91','#bf3b2a')
  }
  box(c,18,a.y-51,78,44,9,'#221332f7',gold,1.8)
  label(c,values[row]+'点',57,a.y-28,23,gold)
}
function gun(c,x,y,q){
  const kick=35*(1-clamp(q*4.8))
  stamp(c,480,678,()=>{
    box(c,-31,-128+kick,62,145,18,side(c,-32,32,'#301527','#e09345','#61212a'),ink,3)
    box(c,-18,-187+kick,36,98,11,side(c,-18,18,'#152038','#cceaff','#484358','#1b1633'),ink,3)
    for(const d of [-192,-176,-116]){
      box(c,-23,d+kick,46,10,4,side(c,-22,22,'#723132',gold,'#9e4f29'),ink,1.5)
    }
    if(q<.12)star(c,0,-198+kick,51*(1-q/.12),gold,0,8)
  },atan2(x-480,740-y))
}
export function shoot(g){
  const room=cache(c=>{
    booth(c,'#3c1b40')
    for(let j=0;j<14;j++){
      const x=117+j*50
      box(c,x,68,48,418,7,side(c,x,x+48,'#562134','#86323e','#65212f'))
      for(let i=0;i<11;i++)star(c,x+24,87+i*37,8,'#ffb57627',.3,5)
    }
    for(let i=0;i<3;i++)shelf(c,i)
  })
  const prizes=Array.from({length:18},(_,i)=>prize(i))
  let x=480,y=290,held=false,fired=-10,shots=6,hits=0,clock=0,shot=null,ended=false
  let hint='',hintAt=-9
  function query(x,y){
    for(const o of prizes){
      if(o.tipped||abs(o.x+480-x)>90)continue
      for(let i=o.shapes.length-1;i>=0;i--){
        const p=o.shapes[i]
        if(!inside(p,x,y))continue
        const height=(300-y)/(p.scale*C)+o.z*S/C-o.y
        return {o,height,dx:(x-480)/p.scale-o.x,slope:(S+(y-300)*C/F)/(C-(y-300)*S/F)}
      }
    }
    return null
  }
  function impact(t){
    const {hit}=shot
    if(!hit){
      g.gain(shot.x,shot.y,0,t,'はずれ')
      g.sfx('miss');return
    }
    const o=hit.o
    if(o.tipped)return
    impulse(o,hit)
    o.hitAt=t
    g.sfx('hit')
  }
  function advance(t){
    if(shot&&!shot.impacted&&t>=fired+.085){
      shot.impacted=true
      impact(t)
    }
    let remaining=clamp(t-clock,0,.1)
    clock=t
    while(remaining>0){
      const h=Math.min(remaining,1/180)
      for(const o of prizes){
        if(!o.awake||o.dropped)continue
        const tipped=o.tipped
        step(o,h)
        if(o.tipped&&!tipped){
          hits++
          g.gain(o.x+480,247-o.y,values[o.row]+(hits===6?30:0),t)
          g.sfx('bell')
        }
        if(!o.awake)o.shapes=pose(o)
      }
      remaining-=h
    }
    for(const o of prizes){
      if(o.awake&&!o.dropped)o.shapes=pose(o)
      if(!o.tipped&&o.hitAt>0&&t-o.hitAt>.22&&o.omega<=0&&o.angle<o.critical){
        g.gain(o.x+480,248-o.y,0,t,'ぐらっ')
        hintAt=t;hint='惜しい！ もっと上を狙おう';o.hitAt=-10
      }
    }
    if(!shots&&!ended&&t-fired>.75&&prizes.every(o=>!o.awake||o.dropped)){
      ended=true;g.end(t,hits===6?'全部倒した！ ボーナス30点':hits+' 個の景品を倒した！',.72)
    }
  }
  return {
    pointer(kind,px,py,t){
      if(kind==='cancel'){held=false;return}
      x=px;y=py
      if(!shots||t-fired<.44)return
      if(kind==='down')held=true
      if(kind!=='up'||!held)return
      held=false;shots--;fired=t;hintAt=-9
      const hit=query(x,y),a=atan2(x-480,740-y)
      shot={x,y,hit,impacted:false,fromX:480+sin(a)*196,fromY:678-cos(a)*196}
      g.sfx('shot')
    },
    draw(c,t){
      advance(t);room(c)
      const focus=query(x,y)
      for(const o of prizes){
        if(o.dropped)continue
        const p=project(o.x,o.y,o.z)
        shadow(c,p.x,p.y,52,10)
        c.save()
        if(o.tipped){
          c.globalAlpha=clamp(1+o.hop/92)
          c.beginPath();c.rect(0,0,960,project(0,o.y,59).y);c.clip()
        }
        if(focus?.o===o&&shots>0)circle(c,p.x,p.y-54,80,radial(c,p.x,p.y-54,80,'#ffe27cca','#ffc65900'))
        drawToy(c,o)
        c.restore()
      }
      const q=t-fired
      gun(c,x,y,q)
      if(shot&&q<.29){
        const {x:X,y:Y,fromX,fromY}=shot,d=clamp(q/.085)
        const u=fromX+(X-fromX)*d,v=fromY+(Y-fromY)*d
        c.save();c.globalAlpha=1-q/.29
        line(c,fromX,fromY,u,v,'#ffe48594',4)
        if(d<1)ball(c,u,v,16-7*d,'#e9ad58','#70292a')
        else{
          const r=(q-.085)*206
          circle(c,X,Y,r,null,'#ffffc5',4)
          star(c,X,Y,34-r*.68,gold,.4,7)
          for(let i=0;i<9;i++)star(c,X+cos(i*tau/9)*r*1.4,Y+sin(i*tau/9)*r*1.4,5,white)
        }
        c.restore()
      }
      if(shot?.hit&&q>.085&&q<.94){
        const v=q-.085
        const dx=(shot.hit.dx*5+shot.hit.o.x*.31)*v
        stamp(c,shot.x+dx,shot.y+v*(806*v-122),()=>{
          box(c,-9,-7,18,14,3,grad(c,-7,7,'#ffdd9d','#bf6a38','#7b371f'),ink,1.5)
          circle(c,8,0,4,'#ffe7ad','#a55a3c',1,7)
        },v*15,1+v*.58)
      }
      box(c,351,10,258,51,16,'#151028ed','#ffdf9977',2)
      for(let i=0;i<6;i++){
        const X=390+i*36
        if(i<shots)ball(c,X,35,11,'#ffc271','#8c4729')
        else circle(c,X,35,10,null,'#fff4aa70',2)
      }
      if(shots>0)crosshair(c,x,y,held?27:22,focus&&focus.height>72?mint:gold)
      const msg=t-hintAt<1.2?hint:held?'狙いを合わせて離すと発射！':'頭を狙って倒そう　上段は重いけど高得点！'
      return ['残り '+shots+' 発',msg]
    }
  }
}
