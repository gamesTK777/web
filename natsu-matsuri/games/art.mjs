export const ink='#231332',gold='#ffdc76',white='#fffadf',mint='#79eed7',red='#ef3847',tau=Math.PI*2
export const rand=(a,b)=>a+Math.random()*(b-a)
export const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(n,max))
export const ease=n=>1-(1-clamp(n))**3
export const pick=a=>a[Math.floor(Math.random()*a.length)]
export function stamp(c,x,y,fn,angle=0,s=1){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);fn();c.restore()
}
function stops(g,colors){
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
export const grad=(c,y0,y1,...colors)=>stops(c.createLinearGradient(0,y0,0,y1),colors)
export const side=(c,x0,x1,...colors)=>stops(c.createLinearGradient(x0,0,x1,0),colors)
export const radial=(c,x,y,r,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,r),colors)
export function label(c,text,x,y,size,col=white,stroke=null,width=4){
  c.textAlign='center';c.textBaseline='middle'
  c.font='900 '+size+'px "Yu Gothic UI","Hiragino Kaku Gothic ProN",sans-serif'
  if(stroke){c.lineJoin='round';c.strokeStyle=stroke;c.lineWidth=width;c.strokeText(text,x,y)}
  c.fillStyle=col;c.fillText(text,x,y)
}
export function paint(c,fill,stroke,width=2){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
export function circle(c,x,y,r,fill,stroke,width,ry=r){
  c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);paint(c,fill,stroke,width)
}
export function box(c,x,y,w,h,r,fill,stroke,width){
  c.beginPath();c.roundRect(x,y,w,h,r);paint(c,fill,stroke,width)
}
export function path(c,points,fill,stroke,width,closed=true){
  c.beginPath()
  for(const p of points){
    if(p.length===6)c.bezierCurveTo(...p)
    else if(p.length===4)c.quadraticCurveTo(...p)
    else c.lineTo(...p)
  }
  if(closed)c.closePath()
  paint(c,fill,stroke,width)
}
export const line=(c,x,y,X,Y,col,width=2)=>path(c,[[x,y],[X,Y]],null,col,width,false)
export function star(c,x,y,r,col=gold,a=0,n=4){
  const points=[]
  for(let i=0;i<n*2;i++){
    const v=i*tau/(n*2)+a,radius=(i%2?.36:1)*r
    points.push([x+Math.sin(v)*radius,y-Math.cos(v)*radius])
  }
  path(c,points,col)
}
export function ball(c,x,y,r,col1,col2){
  circle(c,x,y,r,radial(c,x-r*.3,y-r*.44,r*1.58,white,col1,col2,ink),'#fff6c184',1.1)
  circle(c,x-r*.3,y-r*.51,r*.18,'#ffffffad',null,0,r*.11)
}
export function shadow(c,x,y,r,h=r*.25) {
  c.save();c.translate(x,y);c.scale(1,h/r)
  circle(c,0,0,r,radial(c,0,0,r,'#1d0e25a3','#160d2077','#17042e00'));c.restore()
}
export function cache(draw){
  const sheet=document.createElement('canvas')
  sheet.width=960;sheet.height=600
  const c=sheet.getContext('2d')
  c.lineCap='round';draw(c)
  return ctx=>{ctx.lineCap='round';ctx.drawImage(sheet,0,0)}
}
export function wood(c,x,y,w,h){
  c.save();box(c,x,y,w,h,3,grad(c,y,y+h,'#ffd590','#c9844b','#b46940','#9a4a2e','#5a2727'));c.clip()
  for(let i=0;i<h*.76;i++){
    const k=y+rand(0,h),a=rand(x-200,x+w)
    path(c,[[a,k],[a+42,k+rand(-7,7),a+181,k],[a+239,k-2,a+340,k+1]],null,pick(['#44162242','#fffdb332']),rand(.6,2.3),false)
  }
  c.restore()
}
function lantern(c,x,y,r){
  const s=r/32
  stamp(c,x,y,()=>{
    circle(c,0,0,113,radial(c,0,0,113,'#ffd773cb','#ff6b2b55','#ee471300'))
    box(c,-19,-44,38,88,5,'#2a1830')
    box(c,-32,-37,64,74,25,radial(c,-3,0,45,'#fffab0','#ff9f3f','#d32927'))
    for(let j=-30;j<=30;j+=6){
      const h=32-11*(j/32)**2
      path(c,[[-h,j],[0,j+4,h,j]],null,'#8a1d324d',1.5,false)
    }
    label(c,'祭',0,1,30,'#6b1d23')
  },0,s)
}
export function booth(c,base='#70182a'){
  box(c,0,0,960,600,0,grad(c,0,500,'#1a132f',base,'#170d29'))
  for(let i=0;i<70;i++){
    const x=rand(0,960),y=rand(0,380),r=rand(3,28)
    circle(c,x,y,r,radial(c,x,y,r,'#ffc56844','#ffba6500'))
  }
  for(let i=0;i<12;i++){
    const x=40+i*80,y=30-57*Math.sin(i*.86)
    line(c,x,0,x,y,'#241023',3)
    lantern(c,x,y,30)
  }
  for(const x of [5,934]){
    box(c,x,0,21,600,1,side(c,x,x+21,'#4a1827','#f8ac66','#a1472d','#391834'))
    for(let j=0;j<3;j++)line(c,x,64+j*5,x+21,67+j*5,'#fcd190',4)
  }
  for(const x of [6,954]){
    circle(c,x,205,201,radial(c,x,205,201,'#fdb25148','#f77c2500'))
    lantern(c,x+(x>480?-56:56),143,45)
    lantern(c,x+(x>480?-31:31),247,27)
  }
  wood(c,0,490,960,110)
}
export function badge(c,x,y,msg,col=gold){
  box(c,x-53,y-18,106,36,12,'#26152cef',col,2);label(c,msg,x,y+1,23,col)
}
function face(c,col,eye=-6,cheek='#f29676'){
  for(const f of [-1,1]){
    circle(c,f*17,eye,5,ink,null,0,7.5)
    circle(c,f*17-1,eye-3,2,'white')
    circle(c,f*23,eye+10,6,cheek,null,0,3)
  }
  path(c,[[-8,eye+9],[0,eye+19,8,eye+9]],null,col,3,false)
}
function toyAnimal(c,bear){
  const fur=grad(c,-35,43,bear?'#ffe090':'#fffcea',bear?'#ca7942':'#f7dcaf',bear?'#7c3e39':'#e09972')
  circle(c,0,26,37,fur,ink,3,28)
  for(const f of [-1,1]){
    if(bear){
      circle(c,f*30,-36,15,fur,ink,3);circle(c,f*30,-36,9,'#a85539')
    }else path(c,[[f*40,-3],[f*45,-59,f*37,-55],[f*8,-34]],fur,ink,3)
    circle(c,f*23,44,14,fur,ink,2,11)
  }
  box(c,-32,16,64,11,5,red,ink,2)
  circle(c,0,-10,43,fur,ink,3,35)
  if(!bear){
    path(c,[[-37,-23],[-25,-45,-9,-43],[-3,-21,-37,-23]],'#e88034')
    circle(c,-34,17,13,fur,ink,2,22)
    line(c,-42,12,-41,18,'#a3573f',2);line(c,-35,10,-34,16,'#a3573f',2)
  }
  if(bear)circle(c,0,1,16,'#ffddaa',null,0,12)
  circle(c,0,-1,6,'#411b30',null,0,4);face(c,ink,-11)
  ball(c,0,31,11,'#ffcd50','#cb6c21')
}
function robot(c){
  const metal=grad(c,-39,35,'#bbfafc','#44bbdd','#1462b6')
  for(const s of [-1,1]){
    box(c,s*17-10,23,20,22,3,'#fbd083',ink,2)
    box(c,s*19-14,36,28,15,5,metal,ink,3)
    box(c,s*38-9,-4,18,23,5,metal,ink,3)
    circle(c,s*38,20,10,red,ink,3)
  }
  box(c,-29,-15,58,47,6,metal,ink,3)
  star(c,0,10,17,gold,0,5)
  line(c,0,-49,0,-60,'#fff',4);ball(c,0,-60,7,'#ffcc44','#f74346')
  box(c,-35,-46,70,41,8,metal,ink,3)
  box(c,-27,-38,54,25,7,ink)
  for(const s of [-1,1])circle(c,s*13,-26,6,gold)
}
function daruma(c){
  circle(c,0,1,49,radial(c,-14,-21,74,'#ffad68','#ff3d3b','#7e1431'),ink,3,53)
  circle(c,0,-12,40,'#ffe9b0','#ac2535',2,30)
  for(const s of [-1,1]){
    circle(c,s*16,-11,12,white,ink,2);circle(c,s*15,-11,7,ink)
    path(c,[[s*4,-18],[s*13,-33,s*31,-28]],null,ink,5,false)
    path(c,[[s*6,5],[s*19,14,s*29,2]],null,ink,4,false)
  }
  label(c,'福',0,34,26,gold)
}
export function toy(c,type,x,y,s=1,a=0){
  stamp(c,x,y,()=>{
    if(type===0)toyAnimal(c,false)
    if(type===1)robot(c)
    if(type===2)daruma(c)
    if(type===3)toyAnimal(c,true)
  },a,s)
}
export function crosshair(c,x,y,r=32,col=gold){
  circle(c,x,y,r,null,ink,6);circle(c,x,y,r,null,col,3)
  for(let i=0;i<4;i++){
    const sx=Math.cos(i*tau/4),sy=Math.sin(i*tau/4)
    line(c,x+sx*r*.65,y+sy*r*.65,x+sx*(r+9),y+sy*(r+9),ink,6)
    line(c,x+sx*r*.65,y+sy*r*.65,x+sx*(r+9),y+sy*(r+9),col,3)
  }
  circle(c,x,y,3,'white',ink,1)
}
