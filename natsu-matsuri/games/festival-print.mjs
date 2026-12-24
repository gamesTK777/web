// Painted backdrops and accents. Static detail is drawn once per stall.
import {ink, gold, white, mint, tau, rand, stamp, grad, side, radial, circle, box, path, line, star, label, wood} from './art.mjs'

export const brass=(c,x,w)=>side(c,x-w,x+w,'#a03520','#ffd26f','#fff9d3','#e48a31','#fdca66','#96352a')

export function waves(c,x0,y0,w,h,tint,r=32){
  c.save();c.beginPath();c.rect(x0,y0,w,h);c.clip()
  for(let j=0;j<h/r*2+2;j++){
    const y=y0+j*r/2
    for(let x=x0-(j%2)*r*.65;x<x0+w+r;x+=r*1.3){
      for(let n=0;n<4;n++){
        const rad=r*(.75-n*.18)
        c.beginPath();c.arc(x,y,rad,-2.55,-.59);c.strokeStyle=tint;c.lineWidth=r*.05;c.stroke()
      }
    }
  }
  c.restore()
}

export function bloom(c,x,y,r,color,angle=0){
  stamp(c,x,y,()=>{
    for(let i=0;i<5;i++){
      path(c,[[0,0],[-.78*r,-.7*r,-.21*r,-1.18*r,0,-.85*r],[.21*r,-1.18*r,.78*r,-.7*r,0,0]],color)
      line(c,0,0,0,-r*.43,'#ffb647aa',r*.05)
      circle(c,0,-r*.43,r*.055,gold)
      c.rotate(tau/5)
    }
    circle(c,0,0,.16*r,gold)
  },angle)
}
export function glints(c,t){
  for(let i=0;i<19;i++){
    const x=(i*103+62+7*Math.sin(i+t))%960,y=519-(i*79+t*12)%471
    const s=(1+Math.sin(t*2+i*5))*.5
    c.globalAlpha=.25+.7*s
    star(c,x,y,2+5*s,i%2?white:gold,.22)
  }
  c.globalAlpha=1
}

// Layered mountain print with washi fibres and touches of gold leaf.
export function screen(c,day=false,h=385,peak=577){
  const base=h*.41
  box(c,0,0,960,600,0,day
    ?grad(c,0,h,'#681839','#d13532','#ff9962','#ffeab1')
    :grad(c,0,h,'#110f35','#263267','#577baf','#f4ad96'))
  const x=day?480:peak-122,y=base*.82,s=day?159:76
  circle(c,x,y,s*2.5,radial(c,x,y,s*2.5,'#ffefa7d1','#ffda9d00'))
  circle(c,x,y,s,grad(c,y-s,y+s,'#fffde5','#ffcf70','#ff9452'))
  if(day)for(let j=0;j<34;j++){
    const a=tau*j/34
    path(c,[[x+s*Math.cos(a),y+s*Math.sin(a)],[x+900*Math.cos(a),y+900*Math.sin(a)],[x+900*Math.cos(a+.087),y+900*Math.sin(a+.087)],[x+s*Math.cos(a+.087),y+s*Math.sin(a+.087)]],'#f8a95b49')
  }
  for(let i=0;i<22;i++){
    const X=rand(0,960),Y=rand(35,h*.91),r=rand(30,120)
    box(c,X-r,Y,r*2,7,5,'#ffcd8b47')
    line(c,X-r*.9,Y+12,X+r*.3,Y+12,'#ffe68b5a',2)
  }
  for(let i=0;i<95;i++)circle(c,rand(0,960),rand(0,h),rand(.25,1.9),'#fff5c276')
  stamp(c,peak,base,()=>{
    path(c,[[-425,238],[-247,168,-108,71,-39,0],[-22,3,-4,0,8,2],[34,0],[204,149,389,219],[371,373],[-451,360]],grad(c,0,212,day?'#a24850':'#4764a5',day?'#5d1a3c':'#142650'))
    for(let j=-10;j<=10;j++){
      const X=j*22
      path(c,[[j*3,3],[X*.43,78+rand(-18,38)],[X,176],[X*.39-13,88]],j>0?'#14164233':'#e7c6ae35')
    }
    path(c,[[-143,88],[-83,46,-40,0],[-22,3,-4,0,8,2],[34,0],[143,84],[55,43],[70,62],[32,36],[45,72],[5,37],[-20,74],[-16,41],[-70,87],[-45,40],[-95,73],[-71,45]],grad(c,0,90,white,day?'#ffb170':'#87ade3'))
  },0,h/382)
  // Paper-cut pines and receding bands of evening mist under the ridge.
  for(const s of [-1,1]){
    const x=s<0?8:952
    for(let i=0;i<9;i++){
      const X=x-s*i*21,Y=h*(.57+.21*Math.sin(2*i+s)+.08*Math.cos(5*i))
      const tint=day?'#943c48bb':'#2c4072ab'
      line(c,X,Y+9,X,h,tint,4.5)
      for(let j=0;j<3;j++){
        const y=Y+j*16,w=11+j*6
        path(c,[[X,y],[X-w*.5,y+15,X-w,y+23],[X,y+18],[X+w,y+23],[X+w*.5,y+15,X,y]],tint)
      }
    }
  }
  box(c,0,h*.58,960,h*.42,0,grad(c,h*.58,h,day?'#ff975100':'#a4a4d500',day?'#ff9751a6':'#b6c9fbbd'))
  for(let j=0;j<3;j++){
    const color=day?['#87263c','#5d1c39','#361632'][j]:['#273e73','#192f51','#111d3b'][j]
    const pts=[[0,h+100]]
    for(let i=0;i<=49;i++){
      const X=i*20,Y=h*(.86+.065*j-.16*Math.cos(X*.014+j)-.095*Math.sin(i*.72+j*2))+rand(-10,10)
      pts.push([X,Y])
      for(let k=0;k<2;k++)circle(c,X+rand(-14,14),Y+rand(2,11),rand(3,15),color)
    }
    path(c,[...pts,[980,h+120]],color)
  }
  // Sparse procession of windows and lanterns along the village skyline.
  for(let i=0;i<70;i++){
    const X=5+Math.round(i*13.7),Y=h*(.93+.05*Math.sin(i*5.4))
    if((i*7)%9<3)continue
    const r=i%3?7:13
    circle(c,X,Y,r,radial(c,X,Y,r,'#ffae32a3','#ff6f1200'))
    box(c,X-1.6,Y-1.6,3.2,3.1,1,day?'#ffd590':'#fff8c6')
  }
  for(let f=0;f<4200;f++){
    c.fillStyle=f%2?'#ffdfa518':'#180b3511';c.fillRect(rand(0,960),rand(0,h),rand(.4,3),rand(.4,1.4))
  }
  wood(c,0,494,960,106)
}
export function lantern(c,x,y,s,word='祭'){
  stamp(c,x,y,()=>{
    line(c,0,-270,0,-55,'#20122a',4)
    circle(c,0,0,145,radial(c,0,0,145,'#ff9c4ab0','#ff6c3040','#ff4b2400'))
    box(c,-26,-61,52,122,7,brass(c,0,26),ink,2)
    box(c,-29,-56,58,112,5,ink)
    for(let i=-3;i<=3;i++)line(c,0,57,i*3,90+Math.cos(i)*3,i%2?'#d84326':'#ff9528',3)
    circle(c,0,62,6,gold)
    box(c,-43,-48,86,96,33,radial(c,0,-3,58,'#fff7bc','#ffb448','#ff5226','#a41424'),'#7b2227',2)
    for(let i=-10;i<=10;i++){
      const Y=i*4.55,X=43-15*(i/10)**6
      path(c,[[-X,Y],[0,Y+7,X,Y]],null,'#a823295c',1.6,false)
    }
    circle(c,0,2,28,'#ffe09e91','#fff2c47a',2)
    label(c,word,0,4,42,'#631826')
    // Glaze and brushed brass on the cap, rim light on the rice paper.
    box(c,-22,-59,44,3,1,'#fff2cc')
    box(c,-32,-47,64,4,2,'#cb5626')
    box(c,-24,52,48,2,1,'#a9673d')
    for(const X of [-35,34]){
      path(c,[[X*.81,-31],[X*1.21,-20,X*1.2,23,X*.83,31]],null,'#fb9526a8',4,false)
      for(const Y of [-24,-9,6,21])star(c,X,Y,3,'#ffdf84')
    }
    box(c,-29,-30,6,47,3,'#fff2a149')
    path(c,[[-20,-41],[-9,-45,10,-45,21,-40]],null,'#fff9bbb0',2,false)
  },0,s)
}

export function koi(c,x,y,size,angle,color,flutter=0){
  stamp(c,x,y,()=>{
    // The pole stays put while ripples travel from mouth to tail.
    const w=flutter
    const body=[[-83,-10],[-39,-29,-5,-18+w*.32,45,-6+w],[80,-24+w*1.5],[68,w*1.35],[80,21+w*1.5],[43,6+w],[0,14+w*.32,-38,27,-83,10]]
    path(c,body,grad(c,-18,18,color,'#fff3cb',color),white,2.8)
    path(c,body,color+'e8')
    path(c,body,grad(c,-21,24,'#0d183986','#fff8c351','#fff8c300','#87173d66'))
    for(let s=-1;s<=1;s++){
      const yy=s*8
      path(c,[[48,w+yy*.5],[70,1.4*w+yy*1.8]],null,'#ffdf9aad',1.6,false)
      path(c,[[-74,yy*1.36],[-71,0,-73,-yy*1.36]],null,gold,3,false)
    }
    path(c,[[-38,-14],[-34,-33,8,-23],[18,-12]],color,white,2)
    for(let i=0;i<6;i++)for(let j=-1;j<=1;j++){
      const X=i*14-32+Math.abs(j)*4,Y=j*(11-i*1.6)+w*(i/6)**2
      c.beginPath();c.arc(X,Y,8-i*.9,-1.38,1.38)
      c.strokeStyle='#fff1cfbd';c.lineWidth=1.9;c.stroke()
      circle(c,X+5-i*.7,Y,1.2,gold)
    }
    path(c,[[-37,6],[-56,30,-21,25],[-12,9]],color,white,2)
    circle(c,-59,-2,11,white);circle(c,-57,-1,7,ink);circle(c,-60,-4,2,white)
    circle(c,-83,0,3.5,ink,white,2,10)
    path(c,[[-59,10],[-53,14,-43,7,-42,-5]],null,'#fff4bfc7',1.8,false)
  },angle,size)
}
export function firework(c,x,y,r,col){
  circle(c,x,y,r*1.24,radial(c,x,y,r*1.24,col+'b0',col+'33',col+'00'))
  for(let i=0;i<47;i++){
    const a=i*tau/47,s=r*(i%2?.69:1)*(.93+.07*Math.sin(i*9))
    const point=l=>[x+Math.cos(a)*l,y+Math.sin(a)*l+l*l/r*.25]
    path(c,[point(.1*s),[...point(.58*s),...point(s)]],null,col+'9c',.85,false)
    for(let j=2;j<=8;j++){
      const l=j*s/8
      circle(c,...point(l),j*.29,j===8?white:col)
    }
    if(i%3===0){
      const [X,Y]=point(s)
      circle(c,X,Y,9,radial(c,X,Y,9,col+'c4',col+'00'))
      star(c,X,Y,5.6,white,a)
    }
  }
  circle(c,x,y,r*.25,radial(c,x,y,r*.25,'#fffec3',col+'00'))
}

export function ripple(c,x,y,u,col=gold,r=82,sy=1){
  if(u<0||u>=1)return
  c.save();c.globalAlpha=1-u
  const a=r*(.22+.78*Math.sqrt(u))
  circle(c,x,y,a,null,col,6*(1-u),a*sy)
  for(let i=0;i<12;i++){
    const v=tau*i/12
    star(c,x+Math.sin(v)*a*1.14,y+Math.cos(v)*a*1.14*sy,12*(1-u),i%2?white:col,v+u)
  }
  c.restore()
}

export function trail(c,start,end,position,col){
  if(end<=start)return
  c.save()
  let last=position(start)
  for(let i=1;i<=9;i++){
    const p=position(start+(end-start)*i/9)
    c.globalAlpha=.035+i*.019
    line(c,last.x,last.y,p.x,p.y,col,4+2.4*i)
    c.globalAlpha=.093+i*.067
    line(c,last.x,last.y,p.x,p.y,white,1+.44*i)
    if(i%3===1)star(c,p.x,p.y+(i===4?12:-9),3+i*.5,col,i)
    last=p
  }
  c.restore()
}
export function meter(c,value,depth=false){
  box(c,285,12,390,46,23,'#160d2eee',gold,2.5)
  const x=301,length=358
  if(depth){
    for(const [n,w,col] of [[0,58,mint],[137,84,'#ff7760'],[300,58,gold]])
      box(c,x+n,23,w,24,8,col)
  }else{
    box(c,x,23,length*value,24,10,side(c,x,x+length,mint,'#b4f059','#ffdb42','#ff5426'))
    for(let i=1;i<15;i++)line(c,x+length*i/15,25,x+length*i/15,45,'#21103268',2)
    if(value>.87)star(c,x+length-7,35,18,white)
  }
  box(c,x+length*value-5,17,10,36,5,white,ink,2)
}
