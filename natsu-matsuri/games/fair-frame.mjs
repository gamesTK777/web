// The game board occupies y=65…536. Keep the emblems and prompts outside it.
import {ink,gold,white,mint,tau,clamp,ease,stamp,grad,side,radial,circle,box,path,line,star,label,ball} from './art.mjs'
import {bloom,waves} from './festival-print.mjs?v=12'

const colors={
  goldfish:'#0f878d',shoot:'#b0253d',lottery:'#c53230',mole:'#327b60',
  ring:'#196e87',cans:'#c3402c',pong:'#10778c',smart:'#704189'
}

// Small enamel emblems. The left counter is time in the pond and
// attempts in the other games, so use the actual object the player holds.
function emblem(c,id){
  if(id==='goldfish'){
    box(c,-3,-18,6,5,1,gold)
    circle(c,0,2,13,ink,white,2)
    path(c,[[0,-8],[0,2],[7,5]],null,gold,3,false)
    circle(c,0,2,2.5,white)
  }else if(id==='shoot'){
    stamp(c,0,0,()=>{
      box(c,-10,-10,20,23,4,side(c,-10,10,'#d38242','#ffefad','#c17136'),ink,1.4)
      for(const v of [-2,4,7])line(c,-9,v,-5,v,'#a849205e',2)
      circle(c,0,-8,10,'#b36933','#fff2c7',2,5)
      circle(c,-3,-9,1.5,'#6c311f')
    },.47)
  }else if(id==='lottery'){
    stamp(c,0,0,()=>{
      path(c,[[-11,14],[-11,-6],[0,-14],[11,-6],[11,14]],'#dd293e',white,2)
      circle(c,0,-7,2,gold)
      star(c,0,4,8,gold,0,5)
    },.28)
  }else if(id==='ring'){
    stamp(c,0,0,()=>{
      circle(c,0,2,15,null,ink,6,9)
      circle(c,0,0,15,null,'#ff823a',5,9)
      for(let j=0;j<12;j++){
        const u=tau*j/12
        circle(c,15*Math.cos(u),9*Math.sin(u),2,white)
      }
    },-.39)
  }else if(id==='mole'){
    stamp(c,0,-3,()=>{
      box(c,-3,1,6,18,2,gold,ink,1)
      box(c,-14,-10,28,16,4,grad(c,-10,8,'#ffde7d','#ed4734','#8e1033'),white,1.5)
      for(const x of [-9,9])line(c,x,-9,x,5,gold,2.5)
      star(c,0,-2,6,white,0,5)
    },-.59)
  }else{
    ball(c,0,0,14,id==='smart'?'#c6fcff':'#fff5c4',id==='smart'?'#3779b0':'#ed9443')
    if(id==='cans')for(const s of [-1,1]){
      path(c,[[9*s,-10],[1*s,0,9*s,10]],null,'#c3303a',2,false)
      for(const y of [-4,0,4])line(c,s*4,y,s*7,y-1,'#c3303a',1.6)
    }
  }
}

function lacquer(c,x,y,w,h,col,r=16){
  box(c,x,y+3,w,h,r,'#200e27b8',ink,2)
  const edge=grad(c,y,y+h,'#fffde5','#ffd480','#c36b31','#ffda85')
  box(c,x,y,w,h,r,grad(c,y,y+h,'#442440','#1c152f','#130f25'),edge,3)
  c.save();c.clip()
  box(c,x,y,100,h,0,side(c,x,x+100,col,col+'00'))
  box(c,x+w-100,y,100,h,0,side(c,x+w-100,x+w,col+'00',col))
  waves(c,x,y,81,h,'#fff7be24',19)
  waves(c,x+w-81,y,81,h,'#fff7be24',19)
  box(c,x+3,y+3,w-6,h-6,r-3,null,'#ffcc7966',1)
  c.restore()
}

// Standalone small backing store. Expensive gold-leaf detail is painted
// once and the middle status strip remains entirely game-specific.
export function counters(id){
  const sheet=document.createElement('canvas')
  sheet.width=960;sheet.height=67
  const c=sheet.getContext('2d')
  c.lineCap='round'
  const col=colors[id]
  lacquer(c,12,9,220,51,col)
  lacquer(c,736,9,212,51,col)
  circle(c,42,35,21,grad(c,14,56,col,ink),gold,1.5)
  stamp(c,42,35,()=>emblem(c,id))
  circle(c,764,34,19,'#49162d','#ffb246',2)
  bloom(c,764,34,17,'#ff6752',.19)
  star(c,764,34,9,white)
  return (ctx,t,count,score,goal,pulse)=>{
    ctx.drawImage(sheet,0,0)
    const clear=score>=goal,accent=clear?mint:gold
    const w=158*clamp(score/goal)
    box(ctx,777,51,158,8,4,'#070825','#ffeea784',1)
    if(w){
      box(ctx,777,51,w,8,4,side(ctx,777,777+w,clear?'#21b799':'#f6712e',accent))
      line(ctx,778,53,776+w,53,'#ffffed9c',1.5)
      circle(ctx,777+w,55,3.6,white)
      if(pulse>.01)star(ctx,777+w,55,pulse*12,white,t*3)
    }
    if(clear){
      circle(ctx,764,34,18,'#12564d',mint,2)
      path(ctx,[[755,34],[762,41],[773,27]],null,mint,5,false)
    }
    label(ctx,count,147,36,fit(ctx,count,27,151).size,white)
    label(ctx,String(score),820,33,30+pulse*5,pulse>.5?white:gold)
    label(ctx,clear?'達成！':'/ '+goal,899,33,23,clear?mint:white)
  }
}

function fan(c,x,angle){
  stamp(c,x,580,()=>{
    line(c,0,-5,0,6,gold,3)
    const a=i=>[23*Math.sin(i),-23*Math.cos(i)]
    for(let i=-4;i<4;i++){
      const u=i*.266
      path(c,[[0,0],a(u),a(u+.266)],i%2?'#f95035':'#ffb655','#ffcf6e',1)
      const [X,Y]=a(u)
      line(c,.47*X,.47*Y,.52*X,.52*Y,white,2)
    }
    circle(c,0,0,3.4,gold,ink,1.2)
  },angle,1.16)
}

function fit(c,text,base,limit){
  c.font='900 '+base+'px "Yu Gothic UI","Hiragino Kaku Gothic ProN",sans-serif'
  const w=c.measureText(text)?.width||base*text.length
  return {size:Math.min(base,base*limit/Math.max(1,w)),width:Math.min(limit,w)}
}

export function guide(id){
  const sheet=document.createElement('canvas')
  sheet.width=960;sheet.height=64
  const c=sheet.getContext('2d')
  c.translate(0,-536)
  let last,wasDone
  return (ctx,text,done)=>{
    if(text!==last||done!==wasDone){
      last=text;wasDone=done
      const {size,width}=fit(c,text,27,816)
      const w=130+width
      c.clearRect(0,536,960,64)
      lacquer(c,480-w/2,539,w,52,done?'#c23135':colors[id],24)
      for(const s of [-1,1])fan(c,480+s*(w/2-38),s*.3)
      label(c,text,480,566,size,done?gold:white,ink,3)
    }
    ctx.drawImage(sheet,0,536)
  }
}

// Woven reward streamer and a shower of turning gold paper. Travel is
// based on elapsed time, not frames, so re-entry and slower devices agree.
export function award(c,x,y,age,n,word,bits,motion){
  c.save()
  c.globalAlpha=clamp(3-3.5*age)
  if(n&&motion){
    for(const [vx,vy,a] of bits){
      const X=x+age*vx,Y=y+age*vy+260*age*age
      const color=[gold,white,'#ff826b',mint][Math.floor(a)%4]
      if(a>5)star(c,X,Y,8,color,a+age*3)
      else stamp(c,X,Y,()=>{
        c.fillStyle=color
        c.fillRect(-5,-2,10,1+5*Math.abs(Math.cos(age*13+a)))
      },a+age*6)
    }
    if(age>.12&&age<.68){
      for(let j=5;j>=0;j--){
        const u=clamp((age-.12-j*.021)/.46)
        const X=x+(764-x)*u,Y=y+(34-y)*u-180*u*(1-u)
        if(!j)circle(c,X,Y,24,radial(c,X,Y,24,'#ffdf78e0','#ff9b4200'))
        star(c,X,Y,(6-j)*2.3,j?gold:white,age*6)
      }
    }
  }
  const text=word||(n?'+'+n:'おしい！')
  const {size,width}=fit(c,text,38,323)
  const w=Math.max(78,width)+39
  const safe=w*.56+21
  const X=clamp(x,safe,960-safe),Y=Math.max(99,y-39-(motion?53*Math.sin(2*age):0))
  const big=n>=100
  stamp(c,X,Y,()=>{
    if(n){
      for(const s of [-1,1]){
        const start=s*(w/2-9),end=s*(w/2+18)
        path(c,[[start,-10],[end,-17],[end-9*s,4],[end,24],[start,18]],'#aa2334',gold,2)
      }
      box(c,-w/2,-23,w,50,15,ink)
      box(c,-w/2,-26,w,50,15,grad(c,-26,25,...(big?['#ff8c46','#e32b30','#870d36']:['#178c8b','#116777','#173454'])),gold,2.5)
      for(const s of [-1,1])star(c,s*(w/2-11),-1,6,white)
    }
    label(c,text,0,1,size,n&&big?gold:white,n?ink:'#372336',n?4:7)
  },0,motion?1+.11*Math.sin(clamp(age*4)*Math.PI):1)
  c.restore()
}

// Light the sides of the stand when the target is met. The flying paper
// stays out of the middle so the player can still take the next shot.
export function celebrate(c,u){
  c.save();c.globalAlpha=1-u*u
  for(const s of [-1,1]){
    const x=s<0?0:960
    const y=515-380*ease(u)
    circle(c,x,y,117,radial(c,x,y,117,'#ffea8db4','#ff852300'))
    for(let i=0;i<18;i++){
      const a=i*2.4,d=7+103*(1-.2*(i%3))*ease(u*1.4)
      const X=x-s*(13+Math.abs(Math.sin(a))*d),Y=523-(400+99*Math.cos(a))*Math.sin(u*2.33)
      if(i%3)star(c,X,Y,6+i%5,i%2?white:gold,a+u*4)
      else bloom(c,X,Y,10+i%7,i%2?'#ff745b':mint,a+u*3)
    }
  }
  c.restore()
}
