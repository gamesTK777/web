import {ink,gold,white,mint,tau,rand,clamp,stamp,grad,side,radial,circle,box,path,line,star,shadow,cache,label,wood} from './art.mjs'

const palettes=[
  ['#fffac9','#ff6a23','#ef1f25','#771039','#ffc39a'],
  ['#adffff','#4963a1','#242849','#0b0e2b','#ad96f4'],
  ['#fffdec','#fff36f','#ffab0f','#d55409','#fff6af']
]
// One lobe of a double tail. The tips lag behind the peduncle.
function fin(c,col,v,w,len,depth){
  const edge=side(c,-len,0,col[4],col[1],col[2],col[3])
  path(c,[[0,0],[-len*.38,v+2,-len*.57,w+depth,-len,w+depth*.84],
    [-len*.72,w+depth*.29,-len*.9,w+5,-len*.64,w+1],
    [-len*.43,v+1,-len*.43,v+3,0,0]],edge,col[0],.85)
  for(let j=0;j<5;j++){
    const d=j/5
    path(c,[[-3,0],[-len*.59,v+1+d*2,-len*.53,w+depth*d,-len*(.67+d*.32),w+(depth-4)*d+2]],null,col[0]+'9c',.77,false)
  }
}
function fish(c,x,y,a,type,t,s,pattern=0){
  const col=palettes[type],beat=sin(t*7),v=4*beat,w=12*sin(t*7-1.1)
  const black=type===1
  stamp(c,x+9,y+17,()=>shadow(c,-5,0,48,20),a,s)
  stamp(c,x,y,()=>{
    c.save()
    c.globalAlpha*=.93
    for(const f of [-1,1]){
      c.save()
      c.translate(-15,v-3*f);c.scale(1,f)
      fin(c,col,v*f,w*f,45+3*beat,30+beat*4)
      c.restore()
      c.save()
      c.translate(10,10*f);c.rotate(-f*(.48+.17*sin(t*10)))
      c.scale(1,f);fin(c,col,1,5,26,13);c.restore()
    }
    c.restore()
    stamp(c,-21,v,()=>fin(c,col,0,-4,34,11),-.02*v,.84)
    const waist=black?12:17
    const curve=[[29,0],[25,-22,-5,-25,-waist,v-8],[-20,v-4,-27,v-5,-28,v],
      [-26,v+5,-23,v+3,-waist,v+8],[-1,26,26,19,29,0]]
    path(c,curve,radial(c,7,-6,27,col[0],col[1],col[2],col[3]),col[3],1.3)
    c.save();c.clip()
    if(!type){
      if(pattern===0)path(c,[[4,-19],[-4,-7,8,-2,-9,4],[-12,9,-3,17,6,22],[12,13,4,6,10,3],[15,-4,12,-16,15,-18]],grad(c,-18,19,'#fff','#fff5d8','#ffbf96'))
      if(pattern===1){
        path(c,[[-18,-14],[-8,-24,13,-15,8,-11],[1,-3,-7,-4,-18,10]],'#fff4cf')
        path(c,[[19,1],[1,1,-1,5,3,11],[14,29,32,15,30,6]],'#fff6d9')
      }
      circle(c,6*pattern,-3,3.2,'#ff421e')
    }
    if(type===2){
      path(c,[[-19,-11],[-7,-7,-12,-3,-7,8],[-5,12,10,16,13,20],[-7,26,-30,1,-19,-11]],'#ff882a')
      for(let j=0;j<3;j++)circle(c,16+j*3,-1-2*j,2,'#fffdd0')
    }else if(black){
      path(c,[[8,-20],[-8,-11,-4,-9,-13,-5],[-2,-2,12,-5,20,-14]],'#81b3ff77')
    }
    // Interlocking rows of scales follow the back.
    for(let i=-3;i<2;i++)for(let j=-2;j<=2;j++){
      const X=i*4+2*(j&1),Y=j*4-i*v*.12
      path(c,[[X,Y-2],[X-4,Y,X,Y+2]],null,j<=0?'#fff9c897':'#ffa88388',.83,false)
    }
    for(const sign of [-1,1]){
      const dx=sin(t*7)*.8
      path(c,[[14,sign*15],[6+dx,sign*12,7+dx,sign*6,10,sign*4]],null,col[3]+'ad',1.35,false)
      path(c,[[12,sign*15],[5+dx,sign*12,6+dx,sign*6,9,sign*4]],null,col[0]+'bc',.78,false)
    }
    circle(c,-1,-10,19,radial(c,0,-12,17,'#ffffe79f','#ffffee00'),null,0,8)
    c.restore()
    path(c,[[4,0],[-4,-2+v,-15,-7+v,-23,v],[-7,-2+v,-2,3,4,0]],col[1],col[0],.75)
    for(const f of [-1,1]){
      const u=18,d=f*(black?13:10),r=black?6.4:3.64
      circle(c,u,d,r+1.3,col[2],col[3],.8)
      circle(c,u,d,r,radial(c,u,d-2,r,ink,ink,col[3],col[0]),white,1)
      circle(c,u+1,d-1.4,r*.35,'#fff')
      circle(c,u-2,d+2,.8,col[4])
    }
    circle(c,28,0,1+sin(t*5)*.6,col[3],col[1],1,2.6)
    circle(c,14,-3,4,'#fffff0c4',null,0,1.8)
    circle(c,11,-6,1,'white')
    if(type===2){
      const glint=.5+.5*cos(t*5)
      star(c,10-18*glint,-8,3+glint*4,white,t)
    }
  },a,s)
}

const limit=30,capacity=6,points=[50,65,80]
const {sin,cos,hypot,atan2}=Math
function lily(c,x,y,r,bloom=false){
  shadow(c,x+5,y+10,r*1.34,r*.82)
  stamp(c,x,y,()=>{
    const a=rand(-2,2)
    c.scale(1,.78);c.rotate(a)
    c.beginPath();c.moveTo(-2,1);c.arc(0,0,r,.31,6.18);c.closePath()
    c.fillStyle=radial(c,4,-6,r*1.1,'#d2ef85','#31a76e','#045366')
    c.fill();c.strokeStyle='#78d4a9';c.lineWidth=1.3;c.stroke()
    for(let k=.38;k<6;k+=.43){
      const R=r*rand(.75,.98)
      line(c,0,0,R*cos(k),R*sin(k),'#104d564d',1.3)
    }
    for(let i=1;i<5;i++){
      const X=.58*r*sin(i*2),Y=.59*r*cos(i*4)
      circle(c,X,Y,i,'#0749659c','#dbffcf',.62)
      circle(c,X-i*.4,Y-i*.4,i*.36,white)
    }
    if(!bloom)return
    c.rotate(-a)
    for(let j=0;j<2;j++)for(let i=0;i<9;i++){
      stamp(c,0,0,()=>{
        path(c,[[0,3],[-9,-7,-12,-15,0,-27],[10,-17,10,-5,0,3]],grad(c,-27,1,'#fffde7','#ffb5cd','#dc3371'),'#fffde4',.8)
      },(i+j*.48)*tau/9,1-j*.33)
    }
    circle(c,0,0,7,radial(c,0,0,8,'#fffccc','#ffc040','#ff6617'))
    for(let k=0;k<11;k++)circle(c,7*cos(k*.57),7*sin(k*.57),1.5,white)
  })
}
function pond(c){
  wood(c,0,0,960,600)
  for(const x of [24,936]){
    const y=573
    circle(c,x,y,11,radial(c,x-4,y-6,17,white,gold,'#914628',ink),ink,1)
    line(c,x-3,y+3,x+3,y-3,'#763428',2)
  }
  box(c,18,38,924,515,56,grad(c,42,523,'#073669','#9cdcff','#235987'),gold,4)
  box(c,31,52,898,484,48,radial(c,447,269,523,'#36e1cf','#008eb8','#034377','#071632'),'#022840',9)
  c.clip()
  for(let i=0;i<13;i++){
    const x=-72+i*88
    path(c,[[x,46],[x+12+46*(1+cos(i*3)),46],[x+246,476],[x+156,402]],
      grad(c,43,430,'#ffdb8d42','#98f5ff13','#caffff00'))
  }
  for(let i=0;i<540;i++){
    const x=rand(25,937),y=rand(43,546)
    circle(c,x,y,rand(2,5),i%2?'#fffbd31f':'#062e6033',null,0,rand(1,4))
  }
  for(let i=0;i<250;i++){
    const x=i%2?rand(20,102):rand(858,936),y=rand(75,543),r=rand(4,18)
    const color=['#536eac','#0d7295','#159c9c','#549fb5','#154373'][i%5]
    circle(c,x+3,y+5,r,'#000e3840',null,0,r*.62)
    circle(c,x,y,r,radial(c,x-r*.32,y-r*.36,r*1.5,'#9adfd28c',color,'#031f61'),null,0,r*.62)
  }
  for(let i=0;i<17;i++){
    const x=i%2?rand(12,81):rand(882,940),y=rand(94,562)
    for(let j=0;j<9;j++){
      const k=rand(-45,45),r=rand(36,103)
      path(c,[[x,y],[x+k*1.4,y-r*.33,x+k*.65,y-r],[x+k*.82,y-r*.56,x,y]],grad(c,y-r,y,'#73efd2a3','#0eb382','#073266'),'#70eaaba2',.91)
    }
  }
  for(let i=0;i<101;i++){
    const x=rand(36,927),y=rand(70,529),r=rand(2,7)
    circle(c,x,y,r,'#b0fbff0d','#c7fdff73',1)
    circle(c,x-r*.33,y-r*.4,r*.28,'#e0ffffad')
  }
  for(const [x,y,r,bloom] of [[58,120,41],[104,73,25],[43,70,47,true],[909,360,34],[884,326,26],[911,310,42,true],[866,510,22],[901,517,31],[57,490,44],[96,507,23],[45,450,33,true]]){
    lily(c,x,y,r,bloom)
  }
  for(let i=0;i<8;i++){
    const x=25+130*i
    circle(c,x,54,107,radial(c,x,54,107,'#fffcb795','#ff9e595c','#f3652100'))
  }
}
// Shallow water caustics. An offset hex lattice shares all vertices so the
// refracted edges never tear apart. Limit animation to the luminous lines.
function caustics(c,t){
  c.save()
  box(c,32,53,896,481,48,null);c.clip()
  c.beginPath()
  for(let i=0;i<14;i++)for(let j=0;j<17;j++){
    const u=i*3+j*.65,v=j*4-i*.7
    const x=i*75+37.5*(j%2)+11*sin(u+t*.85)+9*sin(v+t)
    const y=41+j*32+8*sin(v+t*.91)+5*cos(u+t*.78)
    c.moveTo(x,y)
    const X=x+25+7*sin(u+t*.65),Y=y+9*cos(v+t*.55)
    c.quadraticCurveTo(x+7,y+sin(v+t)*7,X,Y)
    for(const d of [-1,1]){
      const U=u+3*(j%2)+d*.65,V=v+d*4-.7*(j%2)
      const a=i*75+37.5+37.5*(j%2)+11*sin(U+t*.85)+9*sin(V+t)
      const b=41+(j+d)*32+8*sin(V+t*.91)+5*cos(U+t*.78)
      c.moveTo(X,Y);c.quadraticCurveTo((X+a)/2+5*cos(u+t*.86),(Y+b)/2+6*sin(v+t*.7),a,b)
    }
  }
  c.lineWidth=7;c.strokeStyle='#bcffff0e';c.stroke()
  c.lineWidth=1.65;c.strokeStyle='#adffff2f';c.stroke()
  c.restore()
}
function waterlight(c,t){
  c.save()
  box(c,32,53,896,481,48,null);c.clip()
  for(let i=0;i<98;i++){
    const u=t*2+i*3.03
    const x=54+(i*623)%861+sin(u)*8,y=68+(i*79)%462
    c.globalAlpha=.19+.15*sin(i+t*3)
    if(i%3)line(c,x,y,x+10*sin(u)+20,y+2*sin(u*3),white,2+i%4)
    else star(c,x,y,9+4*cos(u),white)
  }
  // lantern ribbons split into fragments by wavelets
  for(let i=0;i<8;i++){
    for(let k=0;k<13;k++){
      const x=i*130+25+sin(k*7+i+t*3)*9,y=54+k*9
      c.globalAlpha=.57-k*.043
      circle(c,x,y,14+11*cos(i+k*.4+t*2),k%4<2?'#ffb355':'#fff6be',null,0,3.5)
    }
  }
  c.restore()
}
function paper(c,durability,immersed,ready){
  const color=ready?mint:durability<25?'#ff6654':'#ff9a70'
  shadow(c,9,17,77,62)
  line(c,35,35,167,169,ink,21)
  line(c,35,35,167,169,'#a11230',17)
  line(c,35,34,167,166,'#ff5e5c',10)
  line(c,36,34,167,166,'#ffbb95',3)
  for(let i=0;i<5;i++)line(c,123+i*8,135+i*8,135+i*8,123+i*8,'#b92532',4)
  for(const d of [60,69,111,151,157]){
    line(c,d-5,d+6,d+6,d-5,'#8c1e21',6)
    line(c,d-5,d+6,d+6,d-5,gold,3)
  }
  for(const d of [79,91,103])star(c,d,d,5,white)
  c.beginPath()
  c.ellipse(0,0,60,52,0,0,tau)
  const holes=durability>0?[[9,24,17,72],[-29,-11,21,51],[29,-17,17,29]]:[[0,0,52,12]]
  for(const [x,y,r,at] of holes){
    if(durability>=at)continue
    for(let i=0;i<39;i++){
      const a=tau*i/39,R=r*(.23+.77*(1-durability/at))*(.78+.22*sin(i*21.4))
      if(i)c.lineTo(x+cos(a)*R,y+sin(a)*R)
      else c.moveTo(x+R,y)
    }
    c.closePath()
  }
  c.fillStyle=radial(c,-21,-36,92,immersed?'#ccfff566':'#fffdfae6',immersed?'#ddfff92e':'#fffee381',immersed?'#a4edff8a':'#fffed3d6')
  c.fill('evenodd')
  c.lineWidth=1.8;c.strokeStyle='#eeffffc7';c.stroke()
  c.save();c.clip('evenodd')
  for(let i=-16;i<=16;i++){
    line(c,i*5-27,-52,i*5+27,52,'#fffde434',.7)
    line(c,i*5+27,-52,i*5-27,52,'#fffcee34',.7)
  }
  c.restore()
  circle(c,0,0,61,null,'#811934',10,53)
  circle(c,0,-2,61,null,'#f74950',6,53)
  circle(c,0,-4,60,null,color,2,53)
  for(let j=0;j<4;j++){
    c.beginPath();c.ellipse(0,-3,61,53,0,j*tau/4-.28,j*tau/4+.16)
    c.strokeStyle='#ffefadc7';c.lineWidth=3;c.stroke()
  }
  if(immersed)circle(c,0,0,49,null,'#fffde493',1.5,43)
}
function status(c,hp,spares,hits,colors){
  box(c,244,10,480,51,15,grad(c,10,61,'#3e233a','#17142bef'),'#f8ce81',2)
  label(c,'ポイ '+spares+'枚',310,37,24,white)
  // Tick marks match the three sizes of tears in the paper mesh.
  box(c,371,26,128,21,10,'#332742',hp<25?'#ff896d':'#f5ddaa',1.5)
  if(hp>0){
    const value=128*hp/100,col=hp<25?'#ff6168':hp<52?gold:mint
    box(c,371,26,value,21,10,grad(c,26,47,white,col,col,'#165572'))
    if(value>12)line(c,376,30,366+value,30,'#ffffff7d',2)
  }
  for(const at of [29,51,72]){
    const x=371+at*1.28
    line(c,x,28,x,45,'#231432a1',2)
    path(c,[[x-3,23],[x,28],[x+3,23]],hp<at?'#ff8365':white)
  }
  for(let k=0;k<3;k++){
    const x=528+k*31,p=palettes[k],lit=colors[k]>0,outline=['#ff9470','#abbcf6',gold][k]
    circle(c,x,36,13,lit?radial(c,x-4,30,21,...p):'#151329',lit?white:outline,2)
    label(c,lit?(colors[k]>1?colors[k]:'✓'):['赤','黒','金'][k],x,37,17,lit?white:outline,lit?ink:null,2)
  }
  label(c,hits+' / 6匹',661,37,24,gold)
}
const smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u)
const current=(y,t)=>sin(1.16*t+.009*y)
const bowlX=71,baitX=894,rimY=470
const rank=(f,t,x,y)=>{
  const p=swim(f,t)
  return {f,p,d:hypot((p.x-x)/49,(p.y-y)/43)}
}
function swim(f,t){
  // Preserve a continuous trajectory even through a sudden burst of speed.
  const p=f.phase+t*f.rate+.14*sin(f.phase)*sin(t*1.75)
    +f.offset+f.burst*(1-Math.exp(-4*Math.max(0,t-f.start)))
  let x=f.x+83*sin(p),y=f.y+37*cos(1.5*p)
  let a=atan2(-55.5*sin(1.5*p),83*cos(p)),depth=0
  if(f.level){
    x-=20*cos(1.16*t+.009*f.y)
    y+=9*sin(t*1.8+x*.016)
    if(f.level===2&&f.type)depth=smooth((sin(t*1.55+f.phase*3)+.02)*2.1)
  }
  // Approach and leave a pellet continuously. Dispersal shortens only the
  // remaining attraction, never teleports a fish to its original swim lane.
  const b=f.bait
  if(b){
    const q=t-b.t,weight=smooth(q/b.travel)*smooth((b.until-t)/.8)
    const hx=b.x+b.sign*(29+2*cos(7*q)),hy=b.y+b.sign*(7+4*sin(5*q))
    const angle=atan2(hy-y,hx-x)
    const turn=b.sign===1?Math.PI+.28:.28
    const aim=angle+atan2(sin(turn-angle),cos(turn-angle))*smooth((weight-.5)*2)
    const da=aim-a
    a+=atan2(sin(da),cos(da))*weight
    x+=(hx-x)*weight;y+=(hy-y)*weight
    depth*=1-weight
  }
  return {x,y,a,depth}
}
function flow(c,t){
  c.save()
  box(c,32,53,896,481,48,null);c.clip()
  for(let i=0;i<58;i++){
    const y=73+(i*137)%443,dx=current(y,t)
    const x=59+(i*331)%850-65*cos(1.16*t+.009*y)
    const len=dx*(34+13*sin(i*5))
    c.globalAlpha=.32*Math.abs(dx)
    path(c,[[x-len,y],[x-len*.5,y+4,x,y]],null,white,2,false)
    path(c,[[x-len*.25,y-4],[x,y],[x-len*.25,y+5]],null,white,2,false)
  }
  c.restore()
}
function pellet(c,x,y,r){
  circle(c,x+1,y+3,r+1,'#300e204d',null,0,r*.72)
  circle(c,x,y,r,radial(c,x-1.4,y-1.8,r*1.4,'#ffe292','#d58432','#7a3125'),'#783921',.85,r*.73)
}
function dish(c,x,y,r,food){
  shadow(c,x+3,y+19,r*1.28,r*.95)
  circle(c,x,y+5,r,grad(c,y-r,y+r,'#491428','#911c36','#4f0a29'),ink,3,r*.91)
  circle(c,x,y,r,side(c,x-r,x+r,'#9c2531','#fa554b','#991332','#d53c2b'),gold,2,r*.91)
  circle(c,x,y,r-6,radial(c,x+6,y+9,r,...(food?['#9d3322','#50112d','#290f26']:['#adf9ef','#1fabbc','#182e58'])),'#fff8ac',1.4,r*.91-6)
  for(let i=0;i<12;i++){
    const a=i*tau/12
    star(c,x+(r-3)*cos(a),y+(r*.91-3)*sin(a),2.8,white)
  }
}
function catchBowl(c,t,kept){
  dish(c,bowlX,rimY,56,false)
  c.save();circle(c,bowlX,rimY,49,null,null,0,44);c.clip()
  for(let i=0;i<kept.length;i++){
    const f=kept[i]
    if(t-f.t<.52)continue
    const a=i*2.4+t*(i%2 ? .97 : .74),r=i%2?28:18
    fish(c,bowlX+r*cos(a),rimY+r*.9*sin(a),a+1.58,f.type,t+i,.36,f.pattern)
  }
  circle(c,bowlX-14,rimY-19,22,'#e1ffff3a',null,0,9)
  c.restore()
  if(!kept.length)label(c,'おわん',bowlX,rimY,20,white,ink)
  else{
    // The splash follows the end of the scoop arc, even for a double catch.
    const u=(t-kept.at(-1).t-.52)/.39
    if(u<0||u>=1)return
    const col=kept.at(-1).type===2?gold:mint
    c.save();c.globalAlpha=1-u*u
    circle(c,bowlX,rimY,42+34*u,null,col,3.5-3*u,35+30*u)
    for(let i=0;i<10;i++){
      const a=i*tau/10,r=32+32*u,y=rimY+r*.7*sin(a)-(108+27*cos(i*21))*u*(1-u)
      const x=bowlX+r*cos(a)
      if(i%2)star(c,x,y,8*(1-u),white,a+u)
      else circle(c,x,y,2.8,col,white,1,5)
    }
    c.restore()
  }
}
function foodButton(c,count,active,cooling){
  dish(c,baitX,rimY,51,true)
  if(count)for(let i=0;i<32;i++){
    const a=i*2.4,r=Math.sqrt(i)*6
    pellet(c,baitX+r*cos(a),rimY-8+r*.74*sin(a),6)
  }
  if(active)circle(c,baitX,rimY,52,null,mint,4,47)
  label(c,cooling?'集合中':'エサ×'+count,baitX,rimY+17,22,count?gold:white,ink,5)
}
function feed(c,b,t,drag){
  const {x,y}=b
  if(drag){
    c.save();c.setLineDash([4,9])
    line(c,baitX,rimY,x,y,gold,3)
    for(const v of b.school){
      const p=swim(v,t)
      line(c,p.x,p.y,x,y,white,2)
      circle(c,p.x,p.y,42,null,mint,3,38)
    }
    c.restore()
  }
  const q=t-b.t
  const life=drag?1:clamp((b.until-t)/.8)
  c.save();c.globalAlpha=life
  circle(c,x,y,84,radial(c,x,y,84,'#fff7bcad','#ffeb7600'))
  for(let i=0;i<2;i++){
    const r=(q+.5*i)%1
    c.globalAlpha=life*(1-r)
    circle(c,x,y,26+68*r,null,white,2,20+53*r)
  }
  c.globalAlpha=life
  for(let i=0;i<16;i++){
    const a=i*2.4+t*.25,r=Math.sqrt(i)*(drag?6:3+8*clamp(1-q*.36))
    pellet(c,x+r*cos(a),y+r*.86*sin(a),3.5+sin(i))
  }
  if(drag)circle(c,x,y,61,null,b.school.length===2?mint:gold,4,53)
  c.restore()
}
export function goldfish(g){
  const water=cache(pond),colors=[0,0,0],level=g.level||0,kept=[]
  const school=Array.from({length:16},(_,i)=>({
    level,pattern:i%3,start:-3,burst:0,offset:0,phase:rand(0,tau),rate:rand(.41,.66)+(i%8===0 ? .21 : 0)+level*.073,type:i%8===0?2:i%3===0?1:0,
    y:136+i%4*105,x:i===3?249:i===15?717:170+Math.floor(i/4)*207,hidden:0
  }))
  let x=480,y=308,hp=100,spares=2,hits=0,down=false,entered=-9,wetAt=0,movedAt=0,readyAt=0
  let trios=0,pairs=0,raised=-9,caught=[],rip=-9,fast=-9,swipe=0,tip='',done=false
  let feedLeft=2,drag=null,feeding=null,armed=false,newsAt=-9
  function bait(px,py,t){
    const x=clamp(px,156,804),y=clamp(py,123,453)
    const nearest=school.filter(f=>f.hidden<=t).map(f=>rank(f,t,x,y))
      .sort((a,b)=>a.d-b.d).filter(r=>r.d<=5.9).slice(0,2)
    nearest.sort((a,b)=>a.p.x-b.p.x)
    return {t,x,y,until:t+3.35,school:nearest.map(r=>r.f)}
  }
  function cast(b,t){
    feeding=b;feedLeft--;g.sfx('water')
    for(let i=0;i<b.school.length;i++){
      const f=b.school[i],p=swim(f,t)
      f.bait={x:b.x,y:b.y,t,until:b.until,sign:b.school.length===1?0:i*2-1,travel:.4+hypot(p.x-b.x,p.y-b.y)/405}
    }
  }
  function end(t){
    if(done)return
    done=true;down=armed=false;drag=null
    const why=hits===capacity?'6匹達成！ +20点':(spares?'時間切れ':'ポイが破れた！')+'　'+hits+'匹すくえた！'
    g.end(t,why+(trios?'　三色 ×'+trios:'')+(pairs?'　二匹すくい ×'+pairs:''),1.15)
  }
  function damage(amount,t){
    hp=Math.max(0,hp-amount)
    if(hp>0)return
    down=false;spares--;rip=t;readyAt=t+1.05
    g.sfx('miss');g.gain(x,y,0,t,'ビリッ！')
    if(!spares)end(t)
  }
  // Integrate soak over elapsed contact, even if input samples or frames are sparse.
  function soak(t){
    if(!down||t<=wetAt)return
    const loss=s=>(13+level*4)*s+20*Math.max(0,s-.68)**1.25
    damage(loss(t-entered)-loss(wetAt-entered),t)
    wetAt=t
  }
  // A fast sweep frightens nearby fish but a steady follow does not.
  function scatter(t){
    for(const f of school){
      if(f.hidden>t||t-f.start<1.25)continue
      const p=swim(f,t)
      if(hypot(p.x-x,p.y-y)>116)continue
      f.offset+=f.burst*(1-Math.exp(-4*(t-f.start)))
      f.burst=f.type===2 ? .85 : .67;f.start=t
      if(f.bait)f.bait.until=Math.min(f.bait.until,t+.8)
    }
  }
  function target(t){
    const near=[]
    for(const f of school){
      if(f.hidden>t)continue
      const r=rank(f,t,x,y)
      if(r.d<1&&r.p.depth<.3)near.push(r)
    }
    return near.sort((a,b)=>a.d-b.d).slice(0,Math.min(2,capacity-hits))
  }
  function progress(t,near){
    const hold=near.length===2 ? .4 : [.21,.26,.31][near[0]?.f.type||0]
    return down?clamp((t-entered)/hold):0
  }
  function ideal(t,near){
    if(near.length===2)return t-entered<.81&&near[1].d<.8
    return t-entered<.68&&near[0]?.d<.56
  }
  function release(t){
    const near=target(t)
    // If a second fish enters the circle just before release the first
    // catch is still valid, even if the heavier lift isn't ready yet.
    if(near.length===2&&progress(t,near)<1)near.pop()
    const ready=progress(t,near)>=1
    down=false;raised=t;readyAt=t+.52;caught=[];newsAt=t
    if(near.length&&ready){
      const clean=ideal(t,near),pair=near.length===2
      let trio=false,reward=0,wear=0
      if(pair)pairs++
      for(const {f} of near){
        caught.push(f);kept.push({t,type:f.type,pattern:f.pattern})
        f.hidden=t+2.6;f.bait=null;hits++
        colors[f.type]++
        if(colors.every(n=>n>0)){
          trios++;trio=true;reward+=30
          for(let i=0;i<3;i++)colors[i]--
        }
        reward+=points[f.type]
        wear+=[8,10,13][f.type]
      }
      if(feeding?.school.every(f=>f.hidden>t))feeding.until=t
      if(hits===capacity)reward+=20
      g.gain(x,y,reward,t,pair?'二匹！ +'+reward:trio?'三色！ +'+reward:null)
      g.sfx('bell')
      tip=trio?'赤・黒・金がそろった！ ボーナス30点':clean?'お見事！ 紙の傷み半分':pair?'二匹すくい！':['赤い金魚！','黒出目金！','黄金の金魚！'][caught[0].type]
      damage(wear*(clean ? .5 : 1),t)
      if(hits===capacity)end(t)
    }else{
      scatter(t)
      tip=ready?'水面の魚を輪の中心へ':'もう少し長押し！'
      g.gain(x,y,0,t,ready?'するり…':'早い！')
      damage(5,t)
    }
  }
  return {
    pointer(kind,px,py,t){
      if(done||t>=limit||t<readyAt)return
      if(kind==='cancel'){down=armed=false;drag=null;return}
      if(kind==='down'){
        if(down||drag||px<31||px>951||py<59||py>536)return
        const button=hypot(px-baitX,py-rimY)<57
        if(armed&&button){armed=false;return}
        if(button||armed){
          if(!feedLeft||feeding?.until>t)return
          drag=bait(px,py,t);armed=false;return
        }
        if(px>929||hypot(px-bowlX,py-rimY)<57)return
        if(!hp)hp=100
        down=true;swipe=0;entered=wetAt=movedAt=t;x=px;y=py;g.sfx('water')
        return
      }
      if(drag){
        drag=bait(px,py,t)
        if(kind==='up'){
          if(hypot(px-baitX,py-rimY)<57)armed=true
          else if(drag.school.length)cast(drag,t)
          drag=null
        }
        return
      }
      const nx=clamp(px,39,921),ny=clamp(py,64,524)
      if(!down){
        if(kind==='move'&&!armed&&hypot(nx-baitX,ny-rimY)>64&&hypot(nx-bowlX,ny-rimY)>64&&t-raised>.54&&t-rip>1){x=nx;y=ny}
        return
      }
      const d=hypot(nx-x,ny-y),speed=d/Math.max(1/90,t-movedAt)
      movedAt=t
      soak(t)
      if(!down)return
      const strain=level?1-.45*current(y,t)*Math.sign(nx-x):1
      x=nx;y=ny
      if(d>0){
        if(speed>450){
          swipe=t-fast<.16?swipe+d:d
          fast=t
          if(swipe>34)scatter(t)
        }
        damage(d*(.043+.19*clamp((speed-260)/820))*strain,t)
      }
      if(down&&kind==='up')release(t)
    },
    draw(c,t){
      if(!done){
        if(t>=limit)end(t)
        else if(!hp&&t>=readyAt)hp=100
        else soak(t)
      }
      water(c);caustics(c,t)
      if(level)flow(c,t)
      const near=target(t),p=progress(t,near),ready=down&&near.length>0&&p===1,pair=near.length===2
      if(feeding?.until>t)feed(c,feeding,t,false)
      const lift=clamp((t-raised)/.52),broken=t-rip<1.05
      if(down)stamp(c,x,y,()=>paper(c,hp,true,ready))
      c.save()
      box(c,32,53,896,481,48,null);c.clip()
      for(const item of school)if(t>=item.hidden){
        const pos=swim(item,t)
        // A tiny wake trails the nose. Gold scales sparkle even under a reflection.
        if(pos.depth<.3)stamp(c,pos.x,pos.y,()=>{
          for(let i=0;i<2;i++){
            const q=(t*1.34+i*.5+item.phase)%1
            c.globalAlpha*=1-q
            c.beginPath();c.ellipse(-q*18+4,0,29+q*10,16+q*11,0,-1.37,1.37)
            c.strokeStyle='#e5ffff7b';c.lineWidth=1.55;c.stroke()
            c.globalAlpha=1
          }
        },pos.a)
        if(ready&&near.some(v=>v.f===item))circle(c,pos.x,pos.y,46,radial(c,pos.x,pos.y,46,'#eaff96b0','#6fffc200'))
        const dart=1-Math.exp(-4*(t-item.start))
        c.save();c.globalAlpha=1-pos.depth*.64
        fish(c,pos.x,pos.y,pos.a,item.type,t+item.phase+item.burst*dart,(item.type===2?1.08:1.19)*(1-pos.depth*.29),item.pattern)
        c.restore()
        const bubble=(t+item.phase)%3.17
        if(bubble<.92){
          const origin=swim(item,t-bubble)
          const bx=origin.x+37*cos(origin.a)+sin(bubble*8)*7,by=origin.y+37*sin(origin.a)-50*bubble
          c.save();c.globalAlpha=clamp(2-2.2*bubble)
          circle(c,bx,by,2+5*bubble,'#7bffff45','#e2ffffa5',1.2)
          circle(c,bx-1.8,by-2,1.65,white)
          c.restore()
        }
        if(pos.depth>=.3){
          for(let i=0;i<3;i++){
            const a=(t+i*.33)%1
            circle(c,pos.x+9*sin(i*4+a),pos.y-9-a*26,3+a*4,'#54d6ff45','#d5f7ffb0',1.2)
          }
        }
      }
      c.restore()
      waterlight(c,t)
      catchBowl(c,t,kept)
      foodButton(c,feedLeft,drag||armed,feeding?.until>t)
      const q=t-Math.max(raised,entered,rip)
      if(q<.96){
        c.save();c.globalAlpha=.75*clamp(1-q)
        for(let i=0;i<3;i++)circle(c,x,y,53+q*88+i*16,null,'#b8fbff',3,42+q*63+i*13)
        if(q<.55)for(let i=0;i<14;i++){
          const a=i*tau/14,speed=112+54*cos(i*31),z=q*(1-q/.55)
          const X=x+cos(a)*(48+q*speed),Y=y+sin(a)*(40+.75*q*speed)-z*(127+70*sin(i*82))
          circle(c,X,Y,2.8+cos(i*4),'#86fdff9c',white,1.5,6)
        }
        c.restore()
      }
      if(drag)feed(c,drag,t,true)
      else if(armed){
        circle(c,baitX,rimY,55+4*sin(t*7),null,gold,4)
      }else if(down){
        if(ready){
          if(ideal(t,near)){
            for(const k of [-1,1]){
              star(c,x+k*95,y-9,17,gold,t)
              star(c,x+k*108,y+8,7,white,t)
            }
          }
          circle(c,x,y,70,null,'#35ffc07c',12,62)
          for(let i=0;i<8;i++)star(c,x+cos(i*tau/8+t)*76,y+sin(i*tau/8+t)*71,8+sin(t*7)*3,white)
        }
        if(p<1){
          circle(c,x,y,68,null,'#10213ca1',7,60)
          const a=p*tau-tau/4
          circle(c,x+68*cos(a),y+60*sin(a),5,white,ink,1)
        }
        c.beginPath();c.ellipse(x,y,68,60,0,-tau/4,p*tau-tau/4)
        c.strokeStyle=ready?mint:near.length?gold:white;c.lineWidth=6;c.stroke()
        const cueY=y<154?y+86:y-87,cueX=clamp(x,123,834)
        if(near.length){
          const pts=near.reduce((v,r)=>points[r.f.type]+v,0)
          const col=ready?mint:gold
          box(c,cueX-69,cueY-18,138,36,18,'#10203aea',col,2)
          label(c,(pair?'2匹 ':'')+pts+'点'+(ready?'！':''),cueX,cueY+1,22,col)
        }
      }else{
        const yNet=y-sin(lift*Math.PI)*41
        stamp(c,x,yNet,()=>{
          if(lift>=1&&!broken)c.globalAlpha=.73
          paper(c,hp,false,false)
        },broken?(t-rip)*-.63:0)
        if(lift<1)for(let i=0;i<caught.length;i++){
          const f=caught[i],fly=smooth((lift-.32)/.68),off=caught.length===1?0:i*32-16
          const dx=(bowlX-x)*fly,dy=(rimY-yNet)*fly-65*sin(fly*Math.PI)
          fish(c,x+dx,yNet+dy+off,-.3+fly*3,f.type,t*2,1-.66*fly,f.pattern)
        }
        if(broken)for(let i=0;i<7;i++){
          const u=t-rip,a=i*tau/7
          stamp(c,x+cos(a)*107*u,y+sin(a)*94*u+126*u*u,()=>{
            c.globalAlpha=clamp(1-u)
            path(c,[[-7,-5],[-3,-2],[4,-6],[9,2],[0,4],[-3,9]],'#fffeecc4')
          },u*17+i)
        }
      }
      status(c,hp,spares,hits,colors)
      const msg=broken?'新しいポイに交換中…':
        drag||armed?'魚を集めたい場所にエサを落とそう':
        t-newsAt<1.12&&!down?tip:
        ready?pair?'いま離すと二匹すくい！':'いま離そう！':
        t-fast<.5?'魚が逃げるよ！ ゆっくり動かそう':
        down?'金魚を中央に入れて 緑を待とう':
        hp<25?'紙が薄い！ 短めにすくおう':
        feeding?.until>t?'集まった2匹の間を長押し！':
        level===2&&t%10>7?'潜った魚はエサで水面へ！':
        level&&t%10>5?'水流に沿うと紙が長持ち！':
        feedLeft&&t%8>2?'右のエサを池へ引いて 二匹すくい！':
        hits?'赤50・黒65・金80点　3色で＋30点！':
        '金魚を長押し → 緑で離す　3色で＋30点'
      return ['残り '+Math.max(0,Math.ceil(limit-t))+' 秒',msg]
    }
  }
}
