import {ink,white,gold,mint,tau,clamp,stamp,grad,side,radial,circle,box,path,line,star,ball,shadow,cache,label,wood,booth,crosshair} from './art.mjs'
import {waves,lantern,bloom,glints,brass} from './festival-print.mjs?v=12'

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
  lime:['#e4ff8b','#7bcb42','#1f9166','#0f4453'],
  violet:['#efcdff','#af61e5','#64248c','#331138'],
  ebony:['#673441','#341731','#1a1028','#120b1c']
}
function sculpt(kind,suit){
  const pieces=[]
  function add(x,y,z,a,b,d,col,r=0){
    pieces.push({x,y,z,a,b,d,col,r})
  }
  const rabbit=kind===1,bear=kind===2,cat=kind===0
  const frog=kind===4,fox=kind===5,tanuki=kind===6,owl=kind===7
  const fur=bear?'chestnut':frog?'lime':tanuki?'apricot':'cream'
  function eye(x,y,z,w,h){
    add(x,y,z,w,h,3,'ebony')
    add(x+.04*w,y-.32*h,z+1,.68*w,.58*h,1,'#8c443a')
    add(x,y+.09*h,z+1.8,.74*w,.71*h,1,'#261423')
    add(x-.26*w,y+.4*h,z+3,.37*w,.29*h,1,'#fffef4')
    add(x+.4*w,y-.42*h,z+3,.18*w,.17*h,.5,'#ffd893')
  }
  function bell(x,y,z,r){
    add(x,y,z,r,r,r,'amber')
    add(x,y+r*.2,z+r,r,.83,.8,'#fffab4')
    add(x,y-r*.24,z+r,r*.26,r*.26,1,'ebony')
    add(x,y-r*.66,z+r,.8,r*.31,1,'ebony')
  }
  function petal(x,y,z,r){
    for(let i=0;i<5;i++){
      const a=i*tau/5
      add(x+cos(a)*r,y+sin(a)*r,z,r*1.2,r*.76,2,'pink',a)
    }
    add(x,y,z+3,.68*r,.68*r,1,'amber')
  }
  add(0,5,0,31,5.6,18,'ebony')
  add(0,9,0,31,5,18,'amber')
  if(owl){
    add(0,50,0,43,45,31,suit)
    add(0,41,16,29,32,18,'cream')
    for(const k of [-1,1]){
      add(k*14,13,16,12,8,9,'amber')
      add(32*k,48,13,12,26,10,suit,k*.27)
      add(25*k,85,-5,12,17,9,suit,-k*.72)
      for(let i=0;i<3;i++){
        const x=k*(6+7*i),z=37-i*2
        add(x,29+i*2,z,3,4,2,suit,k*.42)
        add(x,19+i*2,z-1,2.6,3,2,'amber',k*.41)
      }
    }
    add(0,66,2,40,31,28,suit)
    for(const k of [-1,1]){
      add(k*16,65,25,20,22,8,'cream')
      add(k*16,66,32,14.4,14.4,5,'amber')
      eye(k*16,66,37,10,11)
      add(k*14,84,28,15,3.4,3,suit,k*.28)
    }
    add(0,51,38,5,8,4,'apricot')
    return pieces
  }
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
    add(0,29,32,8,10,3,'amber')
    add(0,29,36,4,6,2,'lacquer')
    for(const k of [-1,1]){
      add(k*24,51,39,9,2,2,'ebony',k*.51)
      add(k*9,49,38,5,1.3,2,'ebony',-k*.28)
      add(k*12,89,25,11,2,2,'amber',-k*.22)
    }
    add(0,51,42,4,1.4,1,'lacquer')
    return pieces
  }
  add(0,34,-1,32,30,26,suit)
  add(0,35,24,11,15,4,'cream')
  for(const k of [-1,1]){
    add(k*18,15,16,13,10,12,fur)
    add(k*29,cat&&k===1?57:33,20,10,16,10,fur,k*.25)
    if(bear||tanuki){
      add(k*27,85,-6,15,15,9,fur)
      add(k*27,86,-3,9,8,5,'pink')
    }else if(fox){
      add(k*26,84,-5,12,21,9,'cream',-k*.42)
      add(k*28,88,1,7,13,5,'lacquer',-k*.42)
    }else if(!frog){
      add(k*21,rabbit?86:84,-8,rabbit?9:11,rabbit?24:17,10,fur,-k*.24)
      add(k*22,rabbit?89:86,-4,rabbit?5:7,rabbit?16:10,4,'pink',-k*.24)
    }
  }
  add(0,43,8,31,6,24,frog?'cobalt':'lacquer')
  for(const k of [-1,1])for(let i=0;i<3;i++){
    const x=k*(17+i*2),y=19+i*5
    add(x,y,26,3.2,1,.7,'amber',-.52*k)
  }
  for(const k of [-1,1])for(let j=0;j<3;j++)add(k*17+(j-1)*5,14,28,1.35,2.4,1,'#62274088')
  if(frog){
    add(0,65,1,42,26,25,fur)
    add(0,55,17,37,15,12,'cream')
    for(const k of [-1,1]){
      add(k*21,83,1,18,18,13,fur)
      add(k*21,83,14,14,14,7,'cream')
      eye(k*21,83,21,8,10)
      add(k*30,61,23,6,4,1,'pink')
      add(k*11,59,31,12,1.6,1,'ebony',k*.18)
      add(k*5,68,27,1.2,2,1,'pine')
      for(let i=0;i<3;i++)add(k*24+i*4,26,30,3,3,3,'lime')
    }
    bell(0,36,30,8)
    return pieces
  }
  add(0,65,2,36,30,29,fur)
  if(tanuki){
    for(const k of [-1,1]){
      add(k*16,68,25,16,11,6,'chestnut',-k*.25)
      add(k*14,69,30,7,8.8,3,'cream')
      add(k*26,58,26,6,3.1,2,'cream',k*.43)
    }
    add(6,94,13,13,6,5,'lime',.37)
    add(1,92,19,14,1,1,'pine',.37)
  }
  if(fox){
    for(const k of [-1,1]){
      add(k*20,80,24,14,2.3,3,'lacquer',k*.48)
      add(k*14,78,25,9,1.9,3,'lacquer',k*.43)
      add(k*25,57,25,11,2.5,2,'lacquer',k*.38)
      add(k*24,52,24,8,1.5,2,'lacquer',k*.32)
      add(k*2,85,26,2.3,6,2,'lacquer',k*.39)
      add(k*21,71,31,7,1.5,1,'ebony',k*.29)
    }
    petal(-28,86,24,5.2)
  }
  if(cat){
    add(-13,84,22,10,6,4,'apricot',.5)
    add(17,86,20,8,4,4,'ebony',-.36)
    for(let i=0;i<3;i++)add(25+i*4,61,31,1,3,1,'#74303480')
    add(-17,31,29,8,14,4,'amber',-.31)
    for(let i=0;i<4;i++)add(-19+i*1.35,24+i*4,34,4,.95,1,'apricot',-.31)
    for(const k of [-1,1])for(const j of [0,1])add(k*30,62+j*4,22,7,.78,1,'ebony',k*j*.2)
  }
  add(0,57,27,14,9,6,'cream')
  for(const k of [-1,1]){
    eye(k*14,68,tanuki?34:29,fox?4:5.4,fox?5.1:6.8)
    if(!fox)add(k*22,59,27,5,2.7,2,'pink')
    add(k*3,55,34,3.7,1.1,1,'ebony',k*.31)
  }
  add(0,61,33,4,2.7,2,rabbit?'pink':'ebony')
  if(rabbit)petal(-22,88,13,5.2)
  if(bear){
    for(const k of [-1,1])add(k*9,38,30,11,7,4,'lacquer',k*.17)
  }
  bell(0,37,34,7.5)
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
      c.strokeStyle='#35152488';c.lineWidth=rx>12?1.3:.78;c.stroke()
    }
    if(ry>8&&colors){
      // A key light catches glossy lacquer. Correct for the projected ellipse angle.
      c.beginPath();c.ellipse(x,y,rx*.91,ry*.91,a,-2.35-a,-1.81-a)
      c.strokeStyle='#fffadc82';c.lineWidth=1.8;c.stroke()
    }
  }
}
// Keep the expensive lit ellipsoids cached only while their rigid body sleeps.
// An impact discards that pose. A new one is painted once the body settles.
function restingPose(o){
  if(!o.still){
    const image=document.createElement('canvas')
    image.width=148;image.height=152
    const pen=image.getContext('2d'),x=Math.round(o.x+406),y=170-o.y
    pen.translate(-x,-y);render(pen,o)
    o.still={image,x,y}
  }
  return o.still
}
function drawToy(c,o){
  if(o.awake)return render(c,o)
  const {image,x,y}=restingPose(o)
  c.drawImage(image,x,y)
}
function inside(p,x,y){
  const dx=x-p.x,dy=y-p.y
  if(dx*dx+dy*dy>(p.rx+3)**2)return false
  const u=cos(p.a),v=sin(p.a)
  return ((dx*u+dy*v)/(p.rx+3))**2+((dy*u-dx*v)/(p.ry+3))**2<=1
}
const gravity=1250
function prize(i,design){
  const row=Math.floor(i/6),kind=[0,3,5,7,4,6,2,1,4,3,0,5,7,6,0,5,1,3][design]
  const body=['pine','lacquer','violet','cobalt','pink','lacquer','cobalt','pink','pine','amber','lacquer','pine','violet','pine','amber','cobalt','violet','lacquer'][design]
  const base=kind===3?19:17,center=kind===3?50:52
  const o={row,slide:0,x:(i%6-2.5)*119,y:levels[row],z:0,base,center,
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
  const push=119*hit.power*(1-.18*side**2)/o.mass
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
function shelf(c,row,moving){
  const y=levels[row],width=374
  const left=project(-width,y,-75),right=project(width,y,-75)
  const a=project(-width,y,59),b=project(width,y,59),bottom=project(-width,y-23,59)
  path(c,[[a.x,a.y],[left.x,left.y],[right.x,right.y],[b.x,b.y]],grad(c,left.y,a.y,'#a34c31','#ffdc8e'),gold,2)
  for(let i=-5;i<=5;i+=2){
    const p=project(i*59.5,y,-65)
    circle(c,p.x,p.y,43,'#b43f2e97','#f4d58b',1,4)
  }
  if(moving){
    for(const d of [-13,-5]){
      line(c,111,a.y+d,849,a.y+d,ink,6)
      line(c,111,a.y+d-1,849,a.y+d-1,'#d89b72',2)
    }
  }
  wood(c,a.x,a.y,b.x-a.x,bottom.y-a.y)
  line(c,a.x,a.y,b.x,b.y,'#fff0ad',3)
  for(let i=0;i<24;i++){
    const x=a.x+(i+.5)*(b.x-a.x)/24
    circle(c,x,a.y+12,18,radial(c,x,a.y+12,18,'#ffd56688','#ff702600'))
    ball(c,x,a.y+12,4.5,'#ffee91','#bf3b2a')
  }
  box(c,15,a.y-84,83,70,9,grad(c,a.y-84,a.y-14,'#b94928','#681c32','#33142d'),gold,1.8)
  box(c,19,a.y-80,75,62,7,null,'#ffe4ad91',1)
  label(c,['特等','一等','二等'][row],57,a.y-61,19,white)
  label(c,values[row]+'点',57,a.y-35,22,gold)
}
// Preview the same torque and inertia as an actual shot. No screen-space
// threshold can account for the extra momentum of a second hit while rocking.
function predictsFall(hit){
  if(!hit)return false
  const body={...hit.o}
  impulse(body,hit)
  for(let i=0;i<240&&body.awake;i++){
    step(body,1/180)
    if(body.tipped)return true
  }
  return false
}

function scope(c,x,y,focus,active,canTip,prizes,side,charge){
  const X=clamp(x+side*164,91,869),Y=clamp(y-51,158,415)
  const col=focus?(canTip?mint:'#ff9571'):gold
  line(c,x,y,X,Y,'#291931a6',4)
  line(c,x,y,X,Y,col,1.8)
  shadow(c,X+4,Y+17,92,73)
  circle(c,X,Y,88,radial(c,X-32,Y-33,134,white,gold,'#98533a','#ffdfaf'),ink,3)
  circle(c,X,Y,80,null,ink,12)
  c.beginPath();c.arc(X,Y,80,2.35,2.35+4.71*charge)
  c.lineWidth=8;c.strokeStyle=charge>.8?mint:gold;c.stroke()
  for(let k=0;k<=10;k++){
    const a=2.35+k*.471
    line(c,X+cos(a)*80,Y+sin(a)*80,X+cos(a)*84,Y+sin(a)*84,ink,1.5)
  }
  circle(c,X,Y,70,radial(c,X,Y,82,'#5f3768','#21152f','#090819'),ink,3)
  c.save();c.clip()
  c.save()
  c.translate(X,Y);c.scale(1.92,1.92)
  c.translate(-x,-y)
  for(const o of prizes){
    if(o.tipped||abs(o.x+o.slide+480-x)>94||abs(250-o.y-y)>100)continue
    c.save();c.translate(o.slide,0);render(c,o);c.restore()
  }
  c.restore()
  circle(c,X,Y,69,radial(c,X,Y,70,'#18265100','#1b283800','#28102855'))
  path(c,[[X-68,Y],[X-57,Y-77,X+11,Y-83,X+57,Y-32],[X-2,Y-54,X-53,Y+17,X-68,Y]],'#eaffff2d')
  for(let i=0;i<32;i++){
    const a=tau*i/32,r=i%4?63:58
    line(c,X+cos(a)*68,Y+sin(a)*68,X+cos(a)*r,Y+sin(a)*r,white,i%4?1:3)
  }
  c.restore()
  crosshair(c,X,Y,30,col)
  box(c,X-73,Y+56,146,38,14,'#150d26f5',col,2.5)
  const text=!focus?'景品を狙う':canTip?(values[focus.o.row]+(active?30:0))+' 点！':charge<.8?'タメよう':'もっと上！'
  label(c,text,X,Y+76,24,col)
}
function spotlight(c,p,t,remaining){
  const x=p.x,y=p.y
  const s=.5+.5*sin(t*6)
  circle(c,x,y-55,87,radial(c,x,y-55,87,'#fff5bd','#ffb636c4','#ff822400'))
  path(c,[[x-31,y-114],[x+31,y-114],[x+57,y],[x-57,y]],grad(c,y-114,y,'#fff5b45c','#ffe07824','#ffe0785e'))
  circle(c,x,y-1,54,null,gold,3,8)
  for(let i=0;i<12;i++){
    const a=t*1.8+tau*i/12
    star(c,x+cos(a)*52,y-55+sin(a)*51,6+4*cos(t*6+i),i%2?white:gold,a)
  }
  box(c,x-36,y-125,72,25,12,'#ad2638',s>.5?gold:white,2)
  label(c,'＋30',x,y-112,20,white)
  // This small wick empties exactly when the bonus moves to another prize.
  box(c,x-29,y-100,58,5,2,ink)
  box(c,x-29,y-100,58*remaining,5,2,remaining<.2?'#ff745a':gold)
  star(c,x-29+58*remaining,y-97.5,5,white,t*2)
}
function fireworks(c,p,t){
  for(let i=0;i<2;i++){
    const x=p.x+i*43-17,y=p.y-68-i*22
    const q=t-i*.14
    if(q<0||q>.75)continue
    c.save();c.globalAlpha=clamp(1.45-q*1.9)
    for(let k=0;k<24;k++){
      const a=k*tau/24,r=(1-exp(-5*q))*(k%2?87:54)
      const u=x+r*cos(a),v=y+r*sin(a)+80*q*q
      const col=[gold,'#ff8885',white,mint][k%4]
      line(c,u-cos(a)*19,v-sin(a)*19-10*q,u,v,col,2.4)
      star(c,u,v,5,col,a)
    }
    c.restore()
  }
}
function noren(c){
  for(let j=0;j<6;j++){
    const x=108+j*124
    c.save()
    box(c,x,64,124,431,6,side(c,x,x+124,'#130a27','#28183a','#282659','#1e1c43','#100c25'))
    c.clip()
    waves(c,x,63,124,452,'#98dbff33',22)
    for(const h of [95,235,373])bloom(c,x+18,h,13,'#e3836c87',j)
    for(let y=89;y<510;y+=142){
      circle(c,x+62,y+52,65,radial(c,x+62,y+40,73,'#ffb67994','#ff778533','#ff973600'))
    }
    c.restore()
    for(const d of [6,119])line(c,x+d,68,x+d,482,'#ffd68640',2)
  }
  for(const x of [56,904]){
    box(c,x-51,66,101,437,0,side(c,x-51,x+51,'#1b1128','#802438','#250d2f'))
    waves(c,x-48,65,95,427,'#ffebc029',28)
    for(const d of [-46,46])box(c,x+d-4,65,8,434,1,brass(c,x+d,4))
    lantern(c,x,97,.56,'祭')
  }
  for(const x of [51,909]){
    for(const y of [340,423]){
      stamp(c,x,y,()=>{
        for(let k=0;k<5;k++){
          stamp(c,0,0,()=>{
            path(c,[[0,0],[-9,-3,-14,-14,-4,-18],[0,-15],[4,-18],[15,-14,8,-3,0,0]],'#ffad7765','#ffef9d88',.95)
          },k*tau/5)
        }
        circle(c,0,0,3,'#ffe390')
      },y,.75)
    }
  }
  for(let j=0;j<6;j++){
    const x=108+j*124
    path(c,[[x,59],[x+124,59],[x+124,69],[x+85,93,x+41,93,x,69]],grad(c,62,86,'#682331','#e24735','#78243b'),gold,1.9)
    for(let k=-2;k<=2;k++)bloom(c,x+62+k*21,74-k*k*1.3,k?4.3:7.6,k?'#fff1a8c7':white,.28)
  }
  for(let i=0;i<=6;i++){
    const x=108+124*i
    for(let j=-2;j<=2;j++)line(c,x,76,x+j*2,94+cos(j)*2,'#e63427',2)
    ball(c,x,73,6,gold,'#942325')
  }
}
function gun(c,x,y,q,held,charge){
  const kick=35*(1-clamp(q*4.8))
  stamp(c,480,678,()=>{
    box(c,-31,-128+kick,62,145,18,side(c,-32,32,'#301527','#e09345','#61212a'),ink,3)
    box(c,-18,-187+kick,36,98,11,side(c,-18,18,'#152038','#cceaff','#484358','#1b1633'),ink,3)
    for(const d of [-192,-176,-116]){
      box(c,-23,d+kick,46,10,4,side(c,-22,22,'#723132',gold,'#9e4f29'),ink,1.5)
    }
    for(let j=0;j<6;j++)line(c,-25,-79+kick+j*8,25,-79+kick+j*8,'#511c2d87',2)
    box(c,-5,-198+kick,10,11,2,gold,ink,2)
    for(const d of [-164,-158,-137,-131])line(c,-17,d+kick,17,d+kick,'#51253291',2)
    line(c,-12,-164+kick,-12,-119+kick,'#fffac8a3',3)
    if(held){
      const glow=charge>.8?mint:gold
      for(let i=0;i<7;i++){
        const d=-117+kick-i*9
        box(c,-7,d,14,6,2,(i+.2)/7<charge?glow:ink,ink,1)
      }
      circle(c,0,-193,31,radial(c,0,-193,31,glow+'9e',glow+'00'))
    }
    if(q<.12)star(c,0,-198+kick,51*(1-q/.12),gold,0,8)
  },atan2(x-480,740-y))
}
// Show each actual prize in its own wooden cubby. Freeze the portrait before
// the hit so a tumbling figurine isn't re-rendered a second time at full size.
function cubbies(c,won,t){
  box(c,873,191,76,334,7,side(c,873,949,'#904028','#ffaa65','#6b2a22'),gold,2)
  label(c,'景品',911,210,22,white,ink)
  for(let i=0;i<6;i++){
    const y=245+i*48,item=won[i]
    box(c,879,y-22,64,44,5,grad(c,y-22,y+22,'#12091f','#3b1c37',item?'#bc7328':'#69312e'),'#ffd178b3',1.5)
    if(!item){circle(c,911,y,11,null,'#fff0bd3f',1.3);continue}
    const q=clamp((t-item.tippedAt-.24)/.53)
    if(!q)continue
    const u=1-(1-q)**2
    const x=911+(item.x+item.slide-431)*(1-u),h=y+(246-item.y-y)*(1-u)-68*sin(Math.PI*q)
    const size=.87-.49*q
    c.save();c.translate(x,h);c.scale(size,size);c.rotate(sin(q*tau)*.28)
    c.drawImage(item.portrait,-74,-76)
    c.restore()
    if(q<1)star(c,x+18,h-16,10,white,t*7)
    else if(t-item.tippedAt<1.25){
      const progress=clamp((t-item.tippedAt-.77)/.48)
      box(c,879,y-22,64,44,5,null,item.bonus?mint:gold,3.5*(1-progress))
      for(const s of [-1,1])star(c,911+s*25,y+(progress-.5)*35*s,11*(1-progress),white,t*6)
    }
  }
}
function windSock(c,t,value){
  const x=911,y=146,dx=32*value
  box(c,873,128,76,58,10,'#1d1534e6',gold,1.6)
  line(c,x,y-10,x,y+12,white,2)
  ball(c,x,y-10,4,gold,'#7f2522')
  const flap=j=>y-1+2*sin(t*15+j)+j*(1-Math.abs(value))*3
  for(let i=0;i<4;i++){
    const a=x+i*dx*.25,b=x+(i+1)*dx*.25,h=flap(i),k=flap(i+1)
    path(c,[[a,h-7+i],[b,k-6+i],[b,k+6-i],[a,h+7-i]],i%2?'#ff6333':white)
  }
  label(c,abs(value)<.14?'微風':value>0?'風 →':'← 風',x,172,18,white)
}
function cork(c,x,y,spin,size){
  stamp(c,x,y,()=>{
    box(c,-10,-7,20,14,3,grad(c,-7,7,'#ffdf93','#bd6b36','#7d3419'),ink,1.5)
    for(let i=0;i<9;i++){
      line(c,-7+i*1.5,5*sin(i*4),-5+i*1.5,5*sin(i*4),i%2?'#7f3228':'#ffe199',1)
    }
    line(c,-6,-6,-6,6,'#9d3042',3)
    circle(c,8,0,4,'#ffe7ad','#a55a3c',1,7)
  },spin,size)
}
// One pressure cycle is one squeeze and release of the spring. Easy mode
// deliberately keeps its original snap-shot impulse even without a hold.
function pressure(age,level){
  const climb=clamp((age-.08)/.58)
  if(!level||age<.66)return climb
  return .5+.5*cos((age-.66)*(level===1?3.5:4.4))
}
function breeze(t){
  return .78*sin(1.49*t+.65)+.22*sin(2.27*t+.13)
}
export function shoot(g){
  const level=g.level||0,won=[]
  const room=cache(c=>{
    booth(c,'#3c1b40')
    noren(c)
    for(let i=0;i<3;i++)shelf(c,i,i===0||level&&i===1)
  })
  // Rotate the two lower displays on each visit. Every level keeps six
  // heavy top prizes and a full shot at the 720-point perfect round.
  const offsets=[0,Math.floor(Math.random()*6),Math.floor(Math.random()*6)]
  const prizes=Array.from({length:18},(_,i)=>{
    const row=Math.floor(i/6)
    return prize(i,6*row+(i+offsets[row])%6)
  })
  let x=480,y=290,held=false,fired=-10,shots=6,hits=0,clock=0,shot=null,ended=false
  let hint='',hintAt=-9,bonusHits=0,lensSide=1,pressed=-1,paintedAt=-1
  // Move to another prize every few seconds. Freeze the award on the last
  // rendered frame before release, even if the cork lands after the change.
  let bonusPrizes=[]
  const spotlightTime=2.6-level*.4
  function pickLights(t){
    const slot=Math.floor(t/spotlightTime)
    bonusPrizes=[]
    for(const row of [1,2]){
      for(let i=0;i<6;i++){
        const o=prizes[6*row+((row===1?slot:5-slot%6)+i)%6]
        if(!o.tipped){
          bonusPrizes.push(o)
          break
        }
      }
    }
  }
  function query(x,y){
    for(const o of prizes){
      const localX=x-o.slide
      if(o.tipped||abs(o.x+480-localX)>90)continue
      for(let i=o.shapes.length-1;i>=0;i--){
        const p=o.shapes[i]
        if(!inside(p,localX,y))continue
        const height=(300-y)/(p.scale*C)+o.z*S/C-o.y
        return {o,height,dx:(localX-480)/p.scale-o.x,slope:(S+(y-300)*C/F)/(C-(y-300)*S/F)}
      }
    }
    return null
  }
  function aim(t){
    const charge=held?pressure(t-pressed,level):0
    const power=1-level*.11+charge*(.37+level*.07)
    const wind=level===2?breeze(t):0
    const distance=clamp((590-y)/400,.35,1.28)
    const drift=wind*36*distance/(power*power),drop=level===2?7*distance*distance/(power*power):0
    const X=x+drift,Y=y+drop
    const hit=query(X,Y)
    if(hit)hit.power=power
    return {X,Y,hit,charge,wind}
  }
  function impact(t){
    const {hit}=shot
    if(!hit){
      g.gain(shot.x,shot.y,0,t,'はずれ')
      g.sfx('miss');return
    }
    const o=hit.o
    if(o.tipped)return
    if(!o.portrait)o.portrait=restingPose(o).image
    impulse(o,hit)
    o.hitAt=t;o.bonus=shot.bonus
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
          hits++;won.push(o)
          const reward=values[o.row]+(hits===6?30:0)+(o.bonus?30:0)
          o.tippedAt=t
          if(o.bonus)bonusHits++
          g.gain(o.x+o.slide+480,247-o.y,reward,t,o.bonus?'大当り +'+reward:null)
          g.sfx('bell')
        }
        if(!o.awake)o.shapes=pose(o)
      }
      remaining-=h
    }
    for(const o of prizes){
      if(o.awake&&!o.dropped)o.shapes=pose(o)
      if(!o.tipped&&o.hitAt>0&&t-o.hitAt>.22&&o.omega<=0&&o.angle<o.critical){
        g.gain(o.x+o.slide+480,248-o.y,0,t,'ぐらっ')
        hintAt=t;hint='惜しい！ もっと上を狙おう';o.hitAt=-10
      }
    }
    if(!shots&&!ended&&t-fired>.75&&prizes.every(o=>!o.awake||o.dropped)){
      ended=true
      const text=hits===6?'全部倒した！ +30点':hits+' 個の景品を倒した！'
      g.end(t,text+(bonusHits?'　大当り ×'+bonusHits:''),.72)
    }
  }
  return {
    pointer(kind,px,py,t){
      if(kind==='cancel'){held=false;return}
      x=px;y=py
      if(!shots)return
      if(kind==='down'&&!held){held=true;pressed=t;lensSide=x>480?-1:1}
      if(kind!=='up'||!held)return
      // A green sight must correspond to the trajectory at release, even
      // on a slow display. If tapped between frames use the actual tap time.
      const {X,Y,hit,charge}=aim(paintedAt<=pressed?t:paintedAt)
      held=false
      if(t-fired<.44){
        hintAt=t;hint='次のコルクを準備中！';return
      }
      shots--;fired=t;hintAt=-9
      const a=atan2(x-480,740-y)
      shot={x:X,y:Y,drift:X-x,drop:Y-y,charge,hit,bonus:hit&&bonusPrizes.includes(hit.o),impacted:false,fromX:480+sin(a)*196,fromY:678-cos(a)*196}
      g.sfx('shot')
    },
    draw(c,t){
      advance(t);room(c);paintedAt=t
      glints(c,t)
      // Each shelf has a row of bulbs. A fallen prize lights them out
      // toward the collector's cabinet instead of flashing the whole scene.
      const recent=won.at(-1)
      if(recent){
        const q=clamp((t-recent.tippedAt)/.79)
        if(q<1){
          const a=project(-374,levels[recent.row],59)
          const gap=(960-2*a.x)/24
          for(let i=0;i<24;i++){
            const k=clamp(1-Math.abs(i-27*q)/3)
            if(k<=0)continue
            const x=a.x+(i+.5)*gap,y=a.y+12
            circle(c,x,y,23*k,radial(c,x,y,23*k,'#ffe2a2','#ffb23300'))
            star(c,x,y,11*k,white,q)
          }
        }
      }
      if(shots){
        pickLights(t)
        // A single motor carries the heavy prizes. One screen-space transform
        // moves the cached toy, gun sight, hit geometry and lens together.
        const slide=Math.round((16+6*level)*sin(t*(1.62+.65*level)))
        const middle=level?Math.round(-25*sin(t*(1.36+.51*level)+.55)):0
        for(const o of prizes)if(!o.tipped)o.slide=[slide,middle,0][o.row]
      }
      const {X,Y,hit:focus,charge,wind}=aim(t)
      const reloading=t-fired<.44
      const canTip=!reloading&&focus&&shots&&predictsFall(focus)
      for(const o of prizes){
        if(o.dropped)continue
        const p=project(o.x,o.y,o.z)
        c.save()
        c.translate(o.slide,0)
        shadow(c,p.x,p.y,52,10)
        if((o.row===0||level&&o.row===1)&&!o.tipped){
          circle(c,p.x,p.y+2,46,'#502537','#190d2a',2,7)
          circle(c,p.x,p.y,45,grad(c,p.y-7,p.y+7,'#e4644c','#9a1e31'),gold,1.25,6)
          for(const d of [-1,1])ball(c,p.x+d*27,p.y+6,4,'#f5cc59','#874124')
        }
        if(o.tipped){
          c.globalAlpha=clamp(1+o.hop/92)
          c.beginPath();c.rect(0,0,960,project(0,o.y,59).y);c.clip()
        }
        if(!o.tipped&&bonusPrizes.includes(o)&&shots)spotlight(c,p,t,1-t/spotlightTime%1)
        if(focus?.o===o&&shots>0){
          circle(c,p.x,p.y-54,74,radial(c,p.x,p.y-54,74,canTip?'#adfff3e6':'#ffc575c2','#ffc65900'))
          circle(c,p.x,p.y,45,null,canTip?mint:gold,3,7)
        }
        drawToy(c,o)
        c.restore()
      }
      for(const o of prizes)if(o.tipped&&t-o.tippedAt<1){
        const p=project(o.x,o.y,0)
        p.x+=o.slide
        fireworks(c,p,t-o.tippedAt)
      }
      const q=t-fired
      cubbies(c,won,t)
      if(level===2)windSock(c,t,wind)
      gun(c,x,y,q,held,charge)
      if(shot&&q<.29){
        const {x:X,y:Y,fromX,fromY}=shot,d=clamp(q/.085)
        const u=fromX+(X-fromX)*d-shot.drift*d*(1-d),v=fromY+(Y-fromY)*d-shot.drop*d*(1-d)
        c.save();c.globalAlpha=1-q/.29
        path(c,[[fromX,fromY],[(fromX+u-shot.drift*d*d)/2,(fromY+v-shot.drop*d*d)/2,u,v]],null,shot.charge>.8?'#acfff3b5':'#ffe48594',3+shot.charge*4,false)
        if(d<1)cork(c,u,v,atan2(Y-fromY,X-fromX),1.65-d*.77)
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
        cork(c,shot.x+dx,shot.y+v*(806*v-122),v*15,1+v*.58)
      }
      if(shot&&q<.5){
        c.save()
        for(let i=0;i<5;i++){
          const u=shot.fromX+sin(2*i)*q*86,v=shot.fromY-q*(100+i*32),r=5+q*(28+4*i)
          c.globalAlpha=.76*clamp(1-2*q)
          circle(c,u,v,r,radial(c,u,v,r,'#fcf7df90','#ffffff00'))
        }
        c.restore()
      }
      box(c,267,10,426,51,15,grad(c,10,61,'#3e233a','#17142bef'),'#f8ce81',2)
      for(let i=0;i<6;i++){
        const X=301+i*36
        if(i<shots)stamp(c,X,35,()=>{
          box(c,-10,-11,20,23,4,side(c,-10,10,'#8c4936','#fff2b5','#eba455','#9c4829'),ink,2)
          circle(c,0,-10,10,'#ffd88c','#7d452b',1,4)
          line(c,-7,4,7,4,'#a4512980',2)
          for(let j=0;j<5;j++)circle(c,5*cos(3*j),6*sin(j),1.1,'#9c48299a')
        },.18)
        else circle(c,X,35,10,null,'#fff4aa70',2)
      }
      line(c,515,23,515,49,'#fbd58580',2)
      label(c,hits+' 個 獲得',606,37,25,gold)
      if(shots>0){
        if(held&&!reloading){
          if(X>706)lensSide=-1
          if(X<254)lensSide=1
          scope(c,X,Y,focus,bonusPrizes.includes(focus?.o),canTip,prizes,lensSide,charge)
        }
        if(level===2){
          c.save();c.setLineDash([3,5]);line(c,x,y,X,Y,white,2);c.restore()
          circle(c,x,y,7,'#29122aa1',white,1.8)
        }
        if(reloading){
          c.beginPath();c.arc(X,Y,24,-tau/4,tau*(q/.44-.25))
          c.strokeStyle=gold;c.lineWidth=3;c.stroke()
        }else crosshair(c,X,Y,held?27:22,canTip?mint:gold)
      }
      const msg=held&&reloading?'コルクを装填中！':
        held?(!focus?'十字を景品の頭へ合わせよう':canTip?'いま離して発射！':charge<.8?'長押しで威力アップ！':'もう少し上を狙おう！'):
        t-hintAt<1.2?hint:level===2&&t%8<3?'風向きに注意！ 十字が着弾点だよ':
        level&&t%8<5?'動く景品は、行く先で待とう！':
        hits&&t%8>4?'動く上段は115点！ 頭の中央を狙おう':'長押しで威力アップ！ 緑の照準で離そう'
      return ['残り '+shots+' 発',msg]
    }
  }
}
