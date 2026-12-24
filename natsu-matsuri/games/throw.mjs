import {ink,gold,white,red,mint,tau,rand,clamp,ease,stamp,grad,side,radial,circle,box,path,line,star,ball,shadow,cache,label,wood,crosshair} from './art.mjs'
import {brass,waves,bloom,glints,screen,lantern,koi,firework,ripple,trail,meter} from './festival-print.mjs?v=12'
import {figure} from './figures.mjs?v=12'

const power=(t,start)=>(1-Math.cos((t-start)*3.65))/2

// A lacquer plaque fits between the two counters. Keep instructions below
// the board so a finger over a target never covers the next action.
function plaque(c,text,col=gold,width=365){
  box(c,480-width/2,12,width,46,23,grad(c,12,58,'#432342','#1b1534'),col,2)
  for(const s of [-1,1])bloom(c,480+s*(width/2-22),35,10,col)
  label(c,text,480,36,Math.min(24,(width-60)/text.length),col)
}

function sparks(c,x,y,u,col,r=112){
  if(u<0||u>=1)return
  c.save();c.globalAlpha=1-u*u
  for(let i=0;i<32;i++){
    const a=tau*i/32,d=r*(.45+i%3*.2)*ease(u)
    const X=x+d*Math.cos(a),Y=y+d*Math.sin(a)+r*(u*u*.69-u*.29)
    const color=i%4===0?white:i%4===1?gold:col
    line(c,X,Y,X-13*Math.cos(a)*(1-u),Y-13*Math.sin(a)*(1-u),color,3.5*(1-u))
    if(i%3===0)star(c,X,Y,9*(1-u),color,a+u)
  }
  c.restore()
}

// The same floor projection is used by the reticle, the shadow and the landing test.
function hoop(c,x,y,rx,ry,part=0,a=0){
  stamp(c,x,y,()=>{
    const start=part<0?Math.PI:0,end=part>0?Math.PI:tau
    for(const [dy,w,col] of [[4,15,ink],[3,12,'#b72c2e'],[0,10,'#ff7832'],[-2,4,'#ffdf63']]){
      c.beginPath();c.ellipse(0,dy,rx,ry,0,start,end)
      c.lineWidth=w;c.strokeStyle=col;c.stroke()
    }
    for(let i=start+.07;i<end;i+=tau/24){
      const X=rx*Math.cos(i),Y=ry*Math.sin(i)
      line(c,X-3*Math.cos(i-.5),Y-4*Math.sin(i-.5),X+3*Math.cos(i-.5),Y+4*Math.sin(i-.5),'#ffffdf',3)
    }
  },a)
}
export function ring(g){
  const lv=g.level||0
  const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
  const pegs=Array.from({length:9},(_,i)=>{
    const row=Math.floor(i/3)
    return {id:i,home:480+(i%3-1)*(187+32*row),y:171+134*row,r:76+8*row,
      row,points:[100,80,60][row],color:[gold,'#ff7c63',mint][row],landed:0}
  })
  const center=(p,t)=>p.home+(lv?[31,40,52][p.row]*Math.sin((lv===2?1.65:1.14)*t+p.row*2.2):0)
  const wind=t=>lv===2?Math.sin(t*1.36)*59:0
  const marked=new Set()
  const linesFor=id=>lines.filter(l=>!marked.has(l)&&l.includes(id)&&l.every(i=>i===id||pegs[i].landed))
  const scene=cache(c=>{
    screen(c,false,342,664)
    for(const s of [-1,1]){
      lantern(c,480+s*416,119,.95)
      lantern(c,480+s*337,76,.59)
    }
    const board=[[18,526],[156,108],[804,108],[942,526]]
    path(c,board.map(([x,y])=>[x,y+18]),grad(c,518,547,'#a64b24','#521537'),ink,5)
    path(c,board,grad(c,100,523,'#10506a','#158783','#0b354d'),brass(c,480,460),11)
    c.save();c.clip()
    waves(c,0,109,960,420,'#b5fff72a')
    for(const y of [232,366,492])line(c,0,y,960,y,'#1c254973',3)
    for(let i=0;i<44;i++)bloom(c,rand(50,932),rand(98,544),rand(8,22),'#e3fca634',rand(0,7))
    c.restore()
    path(c,[[31,517],[164,117],[796,117],[929,517]],null,'#ffeb9b9e',2)
    for(const p of pegs)if(lv){
      line(c,p.home-64,p.y,p.home+64,p.y,'#052740',16)
      line(c,p.home-64,p.y-3,p.home+64,p.y-3,'#ffcb70',2)
    }
    for(const s of [-1,1])for(let i=0;i<17;i++){
      const x=480+s*(316+i*8.3),y=123+i*24
      circle(c,x,y,19,radial(c,x,y,19,'#ffe793bc','#eeaa4200'))
      ball(c,x,y,5,'#fff7b5','#b44b14')
    }
    for(const x of [36,924])bloom(c,x,517,20,'#f5925d')
  })
  let left=5,hit=0,perfect=0,start=null,x=480,flight=null,earned=0
  function aim(t){
    const y=452-294*power(t,start)
    const drift=wind(t)*((510-y)/352),X=x+drift
    const dist=p=>Math.hypot(X-center(p,t+.64),(y-p.y)*1.46)
    const peg=pegs.find(p=>dist(p)<51)
    return {x:X,y,drift,peg,perfect:!!peg&&dist(peg)<23}
  }
  return {
    pointer(kind,px,py,t){
      if(!left||flight)return
      if(kind==='cancel'){start=null;return}
      if(kind==='down'){start=t;g.sfx('tap')}
      if(start===null)return
      x=clamp(px,94,866)
      if(kind==='up'){
        flight={...aim(t),t}
        start=null;left--;g.sfx('throw')
      }
    },
    draw(c,t){
      scene(c)
      for(const s of [-1,1]){
        const i=Math.floor(t*8)%17
        star(c,480+s*(316+i*8.3),123+i*24,9,white,t*.61)
      }
      for(const p of pegs){
        p.x=center(p,t)
        const {x,y,r,color,landed}=p
        shadow(c,x+3,y+16,r*1.38,r*.6)
        circle(c,x,y+10,r,'#501e2b',ink,2,r*.47)
        circle(c,x,y+5,r,brass(c,x,r),ink,2,r*.47)
        circle(c,x,y,r,grad(c,y-36,y+45,...(landed?['#d75640','#a42839','#621c43']:['#191335','#283051','#10132c'])),landed?white:color,4,r*.47)
        circle(c,x,y,r*.78,null,color+'75',2,r*.34)
        for(let j=0;j<24;j++){
          const a=tau*j/24
          circle(c,x+Math.sin(a)*r*.86,y+Math.cos(a)*r*.4,2.3,landed?gold:color+'88')
        }
        for(const s of [-1,1])bloom(c,x+s*(r-10),y,13,color)
        if(!landed&&linesFor(p.id).length){
          const r2=r+5+4*Math.sin(5*t)
          circle(c,x,y,r2,null,white,3,r2*.48)
          star(c,x-r,y-15,16,gold,t*2)
        }
      }
      const goal=start!==null?aim(t):null
      const f=flight,dt=f?t-f.t:0
      // Give longer throws enough loft to clear the far-row figures.
      function pathAt(p){
        const target=f||goal
        const loft=660+1.2*(439-target.y)
        return {x:480+(target.x-480)*p-target.drift*p*(1-p),y:503+(target.y-503)*p-loft*p*(1-p)}
      }
      if(f&&dt>=.64&&!f.checked){
        f.checked=true
        if(f.peg){hit++;f.peg.landed++;if(f.perfect)perfect++;g.sfx('bell')}else g.sfx('miss')
        f.bingo=f.peg?linesFor(f.peg.id):[]
        for(const row of f.bingo)marked.add(row)
        const pts=f.peg?Math.min(600-earned,f.peg.points+(f.perfect?20:0)+60*f.bingo.length):0
        earned+=pts
        g.gain(f.x,f.y-18,pts,t,f.bingo.length?'ビンゴ！ +'+pts:f.perfect?'ど真ん中！ +'+pts:null)
        if(!left)g.end(t,hit+' 本成功　ど真ん中 '+perfect+' 本　ビンゴ '+marked.size+' 列')
      }
      for(const row of marked){
        for(let i=0;i<2;i++){
          const a=pegs[row[i]],b=pegs[row[i+1]]
          line(c,a.x,a.y,b.x,b.y,'#ff792baa',14)
          line(c,a.x,a.y,b.x,b.y,gold,5)
          const k=(t*1.6)%1
          star(c,a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k,11,white,t)
        }
      }
      if(goal){
        const ready=goal.peg
        line(c,x,102,x,516,'#b8fff886',3)
        for(let i=1;i<24;i++){
          const a=pathAt(i/24)
          circle(c,a.x,a.y,i%5===0?5:2.7,'#fffbe5c1')
        }
        if(lv)for(const p of pegs){
          const u=center(p,t+.64)
          line(c,p.x,p.y+19,u,p.y+19,'#fff9ce9a',3)
          circle(c,u,p.y+19,7,white,ink,1)
        }
        circle(c,goal.x,goal.y,52,ready?'#77ffc09a':'#fffaca49',white,4,25)
        circle(c,goal.x,goal.y,21,null,gold,3,12)
      }
      // Once the ring descends over a mascot, occlude only its back arc.
      const dropping=f&&f.peg&&!f.checked&&dt>.55
      const h=dt/.64
      function descending(part){
        const {x:X,y:Y}=pathAt(h)
        hoop(c,X,Y,64-15*h,21+11*Math.sin(h*tau*2),part,.22*Math.sin(h*7))
      }
      for(const p of pegs){
        const {x:X,y,color,row}=p,active=goal?.peg===p
        if(f?.bingo?.some(row=>row.includes(p.id)))sparks(c,X,y-52,(dt-.64)/.47,mint)
        if(active){
          circle(c,X,y,92,radial(c,X,y,92,goal.perfect?'#ffbb21':'#68fbb9','#ffda5800'))
          circle(c,X,y,p.r+7,null,goal.perfect?gold:white,5,p.r*.47+4)
        }
        const settle=f?.peg===p&&f.checked?Math.exp(-12*(dt-.64)):0
        function rings(part){
          for(let j=0;j<p.landed;j++){
            const q=j===p.landed-1?settle:0
            hoop(c,X+(q?(f.x-X)*q:0),y-8-j*8-12*q,49,20,part,q*.15*Math.cos(dt*31))
          }
        }
        rings(-1)
        if(dropping&&f.peg===p)descending(-1)
        box(c,X-13,y-70,26,71,9,side(c,X-12,X+12,'#70242d','#ffe78b','#ab551e','#63282b'),ink,2)
        for(let j=0;j<3;j++)line(c,X-12,y-21-10*j,X+12,y-13-10*j,'#b3352b',4)
        circle(c,X,y-45,28,brass(c,X,28),ink,2,9)
        circle(c,X,y-49,28,grad(c,y-56,y-40,color,'#a7472f'),gold,1,8)
        circle(c,X,y-48,19,'#4510287b',null,0,5)
        const bob=settle*.35*Math.sin(dt*29)+(active ? .09 : .025)*Math.sin(t*6+row)
        stamp(c,X,y-45-5*settle,()=>figure(c,[0,3,5][row],61+row*6),bob)
        rings(1)
        if(dropping&&f.peg===p)descending(1)
        const tag=X+62,bonus=active&&goal.perfect
        box(c,tag-33,y-45,66,31,14,bonus?gold:ink,color,2)
        label(c,String(p.points+(bonus?20:0)),tag,y-29,26,bonus?ink:color)
        if(active){
          star(c,X+31,y-81,18,white,t*3)
          star(c,X-32,y-64,10,gold,-t*3)
        }
      }
      if(f&&dt<.64){
        if(!dropping){
          shadow(c,pathAt(h).x,504+(f.y-504)*h,68,23)
          trail(c,Math.max(0,h-.12),h,pathAt,gold)
          descending(0)
        }
      }else if(f&&f.peg){
        ripple(c,f.peg.x,f.peg.y,(dt-.64)/.4,f.perfect?gold:mint,108,.48)
      }else if(f){
        const q=(dt-.64)/.37
        c.globalAlpha=clamp(2-2*q)
        hoop(c,f.x+(f.x<480?-35:35)*q,f.y-76*q+87*q*q,49,19,0,.55*q)
        c.globalAlpha=1
      }else hoop(c,480,498,66,22,0,.035*Math.sin(t*3))
      glints(c,t)
      if(goal)meter(c,power(t,start),true)
      else plaque(c,marked.size?'ビンゴ '+marked.size+' 列　成功 '+hit+' 本':'１列ビンゴで ＋60点')
      if(lv===2){
        const d=wind(t)
        stamp(c,125,280,()=>{
          box(c,-78,-16,156,32,16,ink,gold,1)
          label(c,'風',-54,1,21,white)
          line(c,12,0,12+d,0,mint,5)
          if(Math.abs(d)>9)path(c,[[12+d,0],[12+d-11*Math.sign(d),-8],[12+d-11*Math.sign(d),8]],mint)
        },0,.86)
      }
      if(f&&dt>=1.01)flight=null
      const hint=lv===2?'横風に注意！　白い点は着地したときの棒の位置':lv?'動く棒の先を狙おう　白い点が目印！':'左右に動かして 棒が光ったら離そう'
      return ['残り '+left+' 本',goal?(goal.perfect?'ど真ん中！　今、離そう！':goal.peg?'チャンス！　指を離して投げよう':hint):pegs.some(p=>!p.landed&&linesFor(p.id).length)?'リーチ！　光る台でビンゴを狙おう！':'長押しで奥行きを調整　縦・横・斜めでビンゴ！']
    }
  }
}

// Cylindrical foil labels. The five flavours are recognizable even in a pile.
function can(c,x,y,kind,a=0,s=1){
  const color=['#d62a39','#0188bd','#ef8325','#0e9676','#652472'][kind]
  stamp(c,x,y,()=>{
    const metal=side(c,-38,38,'#68758b','#ffffff','#c4c6d4','#ffffff','#516584')
    box(c,-37,-36,74,72,9,metal,ink,2.5)
    box(c,-37,-31,74,62,5,color)
    for(let h of [-28,25])path(c,[[-36,h],[0,h+9,36,h]],null,gold,2,false)
    for(let k=-3;k<4;k++)line(c,k*10,-21,k*10,24,'#fff9cd33',3)
    circle(c,0,0,24,'#fff7ce','#ffe478',2)
    if(kind===0||kind===4)stamp(c,0,20,()=>figure(c,kind===4?3:0,41),-.09)
    else if(kind===1){
      circle(c,6,-6,12,'#ed3830')
      path(c,[[-22,10],[-4,-14],[2,-14],[21,10]],'#224983')
      path(c,[[-12,-3],[-4,-14],[2,-14],[10,-4],[2,-7],[-4,-1],[-4,-7]],'#afddfe')
      for(let i=0;i<3;i++)line(c,-16+i*4,11+i*3,16-i*4,11+i*3,'#28b5de',2)
    }else if(kind===2){
      circle(c,0,1,17,'#ffb42e','#ffd533',3)
      for(let i=0;i<8;i++){
        const q=i*tau/8
        line(c,0,1,16*Math.sin(q),1+16*Math.cos(q),white,1.8)
      }
      path(c,[[0,-14],[2,-24,15,-19],[12,-11,0,-14]],'#19825d')
    }else label(c,'祭',0,2,36,'#145c61')
    box(c,-37,-31,74,63,6,side(c,-37,37,'#2e093cb0','#fffacd42','#fffac200','#46154400','#12082b8a'))
    for(const h of [-35,34])circle(c,0,h,36,metal,ink,1.4,5)
    circle(c,0,-35,31,'#6b6879',white,1,2.5)
    circle(c,10,-35,7,metal,null,0,2)
    box(c,-27,-29,6,58,3,'#fffeed56')
    line(c,30,-27,30,29,'#fff0dc78',1.1)
  },a,s)
}

function throwBall(c,x,y,r,a){
  stamp(c,x,y,()=>{
    ball(c,0,0,r,'#fff4bf','#e38649')
    for(const s of [-1,1])for(let j=-5;j<=5;j++){
      const k=j/6,dx=s*r*(.34+.4*k*k)
      line(c,dx-3,k*r*.9-2,dx+3,k*r*.9+2,'#bf2436',2)
    }
  },a)
}

// A moving lion mask guards the two lowest rows on the last course. Test
// the same circle at impact time as the translucent forecast on the board.
function lion(c,x,y,t){
  stamp(c,x,y,()=>{
    circle(c,0,7,60,'#390e32ac',null,0,56)
    circle(c,0,0,55,brass(c,0,55),ink,3)
    circle(c,0,0,48,grad(c,-50,50,'#e35a27','#b5102c','#641632'),white,2)
    for(const s of [-1,1])stamp(c,0,0,()=>{
      c.scale(s,1)
      path(c,[[36,-8],[74,-33,48,-48],[24,-37]],red,ink,4)
      circle(c,43,-34,6,gold)
      circle(c,22,-7,15,white,ink,3)
      circle(c,17,-5,8,ink)
      circle(c,19,-8,3,white)
      path(c,[[6,-16],[25,-41,39,-17],[28,-24,11,-10]],gold,ink,2)
      path(c,[[39,4],[45,19,29,18],[25,7,35,9]],null,gold,3,false)
    })
    const open=3+3*Math.sin(t*8)
    box(c,-31,13,62,21+open,11,ink,gold,2)
    for(let j=-2;j<=2;j++){
      box(c,j*10-4,14,9,10,2,white)
      box(c,j*10-4,25+open,9,8,3,white)
    }
    circle(c,0,6,14,ink,gold,2,8)
    bloom(c,0,-32,10,gold,t)
  },.07*Math.cos(t*5))
}
export function cans(g){
  const lv=g.level||0,guard=t=>480+226*Math.sin(t*2.42)
  const scene=cache(c=>{
    screen(c,true,462,372)
    for(const s of [-1,1]){
      lantern(c,480+405*s,124,1.06)
      lantern(c,480+294*s,63,.74)
      const x=480+354*s
      line(c,x,185,x,480,ink,8)
      line(c,x-2,185,x-2,480,'#edb468',3)
      ball(c,x,182,12,'#fff287','#9a3524')
      for(let i=0;i<12;i++)bloom(c,x+rand(-135,140),rand(142,455),rand(7,18),'#fff0d84d',rand(0,7))
    }
    for(let j=0;j<2;j++){
      const y=388+44*j
      path(c,[[0,y],...[0,190,380,570,760].map(x=>[x+83,y-64,x+190,y]),[960,545],[0,545]],j?'#113657':'#224d73','#f0d69b',4)
    }
    waves(c,0,429,960,69,'#fff1ae34')
    shadow(c,480,503,476,56)
    path(c,[[74,488],[155,443],[805,443],[886,488]],grad(c,442,488,'#b94d24','#ffe59a'),ink,3)
    for(let i=0;i<17;i++)line(c,158+40*i,446,85+49*i,486,'#5a261f54',2)
    wood(c,75,487,810,55)
    for(let i=0;i<12;i++){
      const x=91+i*65
      path(c,[[x,498],[x+65,498],[x+65,521],[x+32,548],[x,521]],i%2?'#ffe2a4':'#c32339','#8e1730',1)
      bloom(c,x+32,517,14,i%2?'#da4845':'#ffdfa4')
    }
    line(c,76,496,884,496,gold,4)
    for(let i=0;i<25;i++){
      const x=91+32.5*i
      circle(c,x,491,12,radial(c,x,491,12,'#ffec89ba','#ff9c2f00'))
      ball(c,x,491,4,'#ffeb76','#a54a33')
    }
  })
  const pile=[]
  for(let j=0;j<5;j++)for(let i=0;i<5-j;i++){
    const support=pile.filter(q=>q.j===j-1&&(q.i===i||q.i===i+1))
    const fuse=j===1&&(i===0||i===3),iron=lv&&j===0&&(i===1||i===3)
    pile.push({x:480+(i-2+j*.5)*86,y:428-j*76,j,i,kind:(i+2*j)%5,support,fuse,iron})
  }
  let left=4,broken=0,start=null,flight=null,x=480,y=350,sx=139
  // Pressure falls off radially. A can balancing on just one edge is vulnerable
  // to a second hit. Propagate collapse upwards with the falling supports.
  function impact(x,y,power,t){
    const launch=new Map(),blocked=lv===2&&Math.hypot(x-guard(t+.34),y-401)<68
    const fuse=!blocked&&power>=.86&&pile.find(p=>!p.gone&&p.fuse&&Math.hypot(p.x-x,p.y-y)<39)
    const dent=[]
    if(blocked)return {launch,blocked,dent}
    for(const p of pile){
      if(p.gone)continue
      const d=Math.hypot(p.x-x,p.y-y)
      const blast=fuse&&Math.hypot(p.x-fuse.x,p.y-fuse.y)<158
      const direct=d<50+47*power**2+(p.lean?19:0)||blast
      // A shockwave cracks the iron shell, but only a strong centre hit
      // breaks an untouched shell in one go. A second impact always works.
      if(direct&&p.iron&&!p.dented&&(power<.92||d>45)){dent.push(p);continue}
      const supports=p.support.filter(q=>!q.gone&&!launch.has(q)).length
      if(direct||(p.j&&supports===0)){
        const delay=direct?d*.0009:Math.max(...p.support.map(q=>launch.get(q)?.delay||0))+.074
        launch.set(p,{direct,delay})
      }
    }
    return {launch,fuse,blocked,dent}
  }
  function hit(shot,t){
    const {launch:launched,fuse,blocked,dent}=shot.result
    for(const p of dent){p.dented=true;p.shake=t}
    for(const p of pile){
      if(p.gone||blocked)continue
      const supports=p.support.filter(q=>!q.gone).length
      if(launched.has(p)){
        const {direct,delay}=launched.get(p)
        const sign=p.x===shot.x?(shot.x<480?1:-1):Math.sign(p.x-shot.x)
        p.gone=true;p.start=t+delay
        p.vx=sign*(direct?rand(217,388):rand(104,207))*(.54+shot.power*.61)
        p.vy=direct?-130-shot.power*rand(120,300)-(fuse?75:0):rand(-95,30)
        p.spin=sign*rand(6,12);broken++
      }else if((p.j&&supports===1)||Math.hypot(p.x-shot.x,p.y-shot.y)<135){
        p.shake=t+.035
        p.lean=supports===1?(p.support[0].gone?-1:1):0
      }
    }
    const n=launched.size,pts=n*55+(broken===15&&n?25:0)
    if(fuse)g.sfx('bell')
    if(n)g.sfx('hit');else g.sfx('miss')
    shot.chain=n
    const msg=blocked?'獅子がガード！':!n&&dent.length?'ひびが入った！':n>1?(fuse?'花火！ ':'')+n+' 連鎖 +'+pts:null
    g.gain(shot.x,shot.y,n?pts:0,t,msg)
    if(!left||broken===15)g.end(t,broken===15?'全缶クリア！ ボーナス25点':'15 缶中 '+broken+' 缶 落とした！',1.16)
  }
  return {
    pointer(kind,px,py,t){
      if(!left||flight||broken===15)return
      if(kind==='cancel'){start=null;return}
      if(kind==='down'){start=t;g.sfx('tap')}
      x=px;y=py
      if(x<375)sx=821
      if(x>585)sx=139
      if(kind==='up'&&start!==null){
        flight={x,y,power:power(t,start),t}
        flight.result=impact(x,y,flight.power,t)
        g.sfx('throw');left--;start=null
      }
    },
    draw(c,t){
      scene(c)
      for(const s of [-1,1])for(let i=0;i<2;i++){
        const angle=Math.sin(t*3+i*7+s)*.13
        stamp(c,480+354*s,210+i*64,()=>{
          c.scale(-s,1)
          const size=1.02-.22*i,rot=.11+angle
          koi(c,83*size*Math.cos(rot),83*size*Math.sin(rot),size,rot,i?red:'#1b678d',10*Math.cos(t*4+i*7+s))
        })
      }
      for(let j=0;j<4;j++){
        const i=Math.floor(t*8+j*6.25)%25
        star(c,91+32.5*i,491,6,white,t*.55)
      }
      const f=flight,age=f?t-f.t:0
      if(f&&age>=.34&&!f.checked){f.checked=true;hit(f,t)}
      for(const p of pile){
        const q=p.gone?t-p.start:-1
        if(q>.87)continue
        if(q<0){
          const r=p.shake?t-p.shake:20
          const wobble=r>0 ? .23*Math.sin(r*29)*Math.exp(-r*5) : 0
          const a=wobble+(p.lean||0)*.13
          shadow(c,p.x+2,p.y+37,48)
          stamp(c,p.x+35*a,p.y,()=>{
            can(c,0,0,p.kind)
            if(p.fuse){
              box(c,-35,-31,70,61,6,side(c,-35,35,'#771a31','#f49e1d','#fed951','#ef8925','#862132'),gold,2)
              for(let i=-1;i<=1;i++)for(const s of [-1,1])path(c,[[s*33,i*18-6],[s*20,i*18],[s*33,i*18+6]],red)
              circle(c,0,0,25,'#741638',white,2)
              star(c,0,0,23,gold,t*1.8,7)
              circle(c,0,0,11,'#ffffdc')
              star(c,-28,-28,7+5*Math.sin(t*5),white,t)
            }
            if(p.iron){
              const metal=side(c,-35,35,'#253655','#e3fdff','#596f8f','#b6f0ff','#142239')
              for(const h of [-28,18]){
                box(c,-37,h,74,10,3,metal,ink,2)
                for(const s of [-1,1])ball(c,s*30,h+5,3,white,'#495a89')
              }
              path(c,[[-18,-19],[18,-19],[18,7],[0,23],[-18,7]],metal,ink,2)
              label(c,'鉄',0,-1,23,ink)
              if(p.dented)path(c,[[-14,-30],[3,-12],[-8,0],[13,13],[5,30]],null,ink,4,false)
            }
          },a)
        }else{
          const ground=(Math.sqrt(p.vy*p.vy+4240*(438-p.y))-p.vy)/2120
          const Y=q<ground?p.y+p.vy*q+1060*q*q:438-195*(q-ground)+1080*(q-ground)**2
          if(!p.rang){
            p.rang=true
            if(f&&p.start-f.t>.43&&(!f.clang||t-f.clang>.1)){g.sfx('pop');f.clang=t}
          }
          c.globalAlpha=clamp((.81-q)*3.5)
          const X=p.x+p.vx*q
          if(Y<483)shadow(c,X,470,54,11)
          can(c,X,Y,p.kind,q*p.spin,1-.22*q)
          c.globalAlpha=1
          ripple(c,p.x,p.y,q/.25,'#ffef9a',53)
        }
      }
      if(lv===2){
        shadow(c,guard(t),471,83,16)
        line(c,guard(t),404,guard(t),465,'#612934',13)
        lion(c,guard(t),401,t)
      }
      if(f){
        const u=clamp(age/.34)
        const pos=p=>({x:480+(f.x-480)*p,y:512+(f.y-512)*p-256*p*(1-p)})
        if(u<1){
          const pt=pos(u)
          trail(c,Math.max(0,u-.27),u,pos,gold)
          throwBall(c,pt.x,pt.y,45-18*u,9*u)
        }else{
          const q=age-.34
          if(f.chain||f.result.blocked){
            if(f.result.fuse){
              sparks(c,f.result.fuse.x,f.result.fuse.y,q/.76,'#ff7044',270)
              sparks(c,f.result.fuse.x,f.result.fuse.y,(q-.09)/.57,mint,170)
            }
            ripple(c,f.x,f.y,q/.32,gold,72+63*f.power)
            throwBall(c,f.x+(f.x<480?1:-1)*q*258,f.y-210*q+1150*q*q,27+19*q,-q*10)
          }else if(q<.46){
            c.globalAlpha=clamp(1-q/.46)
            throwBall(c,f.x+(f.x-480)*q*.49,f.y+64*q+1290*q*q,27-24*q,q*11)
            c.globalAlpha=1
          }
        }
        if(f.checked)plaque(c,f.result.blocked?'獅子に弾かれた！':f.chain?'一撃で '+f.chain+' 缶！':'次は中心を狙おう')
        if(age>1.12)flight=null
      }else{
        const charge=start!==null?power(t,start):0
        throwBall(c,480,510,38,t*.5)
        if(start!==null){
          meter(c,charge)
          const r=50+47*charge**2
          circle(c,x,y,r,'#ffca3644',charge>.87?gold:white,3)
          const {launch:preview,blocked,fuse,dent}=impact(x,y,charge,t)
          if(lv===2){
            circle(c,guard(t+.34),401,68,'#ff3b5626',blocked?red:white,4)
            if(blocked)crosshair(c,guard(t+.34),401,31,red)
          }
          if(fuse)circle(c,fuse.x,fuse.y,158,'#ff611938',gold,5)
          for(const p of dent)box(c,p.x-38,p.y-37,76,74,10,null,red,3)
          for(const [p,{direct}] of preview){
            box(c,p.x-38,p.y-37,76,74,10,null,direct?(charge>.87?gold:white):mint,3)
          }
          // An unobscured diagram lets thumbs see the predicted chain.
          box(c,sx-90,292,180,157,22,'#1d1231ec',gold,3)
          for(const p of pile)if(!p.gone){
            const X=sx+(p.x-480)*.31,Y=397-p.j*21
            box(c,X-11,Y-9,22,18,4,preview.has(p)?(preview.get(p).direct?gold:mint):dent.includes(p)?red:'#736883')
          }
          label(c,blocked?'ガード！':preview.size?(fuse?'花火 ':'予想 ')+preview.size+' 缶':dent.length?'鉄は強打！':'ねらって！',sx,427,24,preview.size?gold:white)
        }else plaque(c,lv===2?'獅子の隙を狙おう':lv?'鉄缶は強打か２回！':'星の缶が花火玉！')
        crosshair(c,x,y,29,charge>.87?gold:mint)
      }
      glints(c,t)
      const starCan=pile.some(p=>p.fuse&&!p.gone)
      const hasIron=pile.some(p=>p.iron&&!p.gone&&!p.dented)
      const hint=lv===2&&start!==null?'狙いが獅子の丸に重なると防がれるよ！':starCan?'星の缶の中心を長押し　満タンで離すと花火！':hasIron?'鉄は中心を強打！　ひびが入ったらあと１回！':'土台を狙って長押し　満タンで離そう！'
      return ['残り '+left+' 球　'+broken+'/15',hint]
    }
  }
}

const cupX=i=>146+i*167
const sweep=t=>480+378*Math.sin(1.86*t-.9)
const landingAt=1.23

// Small brocade carp swim just below the surface. Keep the wake and
// refraction in the two outer lanes, away from the bounce marker.
function carp(c,x,y,t,dir){
  stamp(c,x,y,()=>{
    c.scale(dir,1)
    const wave=12*Math.sin(4*t)
    shadow(c,1,11,94,30)
    shadow(c,49,wave+12,55,17)
    path(c,[[38,1],[73,wave-1,96,2*wave-17],[87,2*wave,99,wave*2+23],[78,wave+15,38,9]],'#ffca779f','#ffebb57a',2)
    for(const s of [-1,1]){
      const fin=14*Math.sin(t*3+s)
      path(c,[[-30,13*s],[-24,(36+fin*.2)*s,-2,(40+fin*.42)*s],[4,30*s,0,12*s]],'#ffdbc0ad','#fffdcff4',1)
      path(c,[[20,4*s],[36,25*s,55,wave+19*s],[48,wave+3*s]],'#ffc58aaa')
    }
    const body=[[-68,0],[-62,-27,-10,-36,38,wave*.4-9],[52,wave-4,67,wave-3],[67,wave+4],[49,wave+5,38,wave*.4+9],[-10,36,-62,27,-68,0]]
    c.save()
    path(c,body,grad(c,-25,25,'#88c6d1','#fffce4','#fce4c0','#449aaf'),'#d8ffffbc',1.4)
    c.clip()
    for(const [dx,dy,r] of [[-44,-5,14],[-24,16,11],[-8,-3,15],[6,-14,14],[23,6,12],[51,wave-6,8]]){
      circle(c,dx,dy,r,dir>0?'#e34928':'#ee8a23')
    }
    for(let j=0;j<9;j++){
      const X=j*9-24,Y=wave*(j/9)**3
      for(let s=-1;s<=1;s++){
        const a=Y+s*9
        path(c,[[X,a-5],[X+8,a,X,a+5]],null,'#fff7d56e',1.3,false)
      }
    }
    path(c,[[-50,-6],[-4,-10,49,wave]],null,'#fcffeb76',4,false)
    c.restore()
    for(const s of [-1,1]){
      circle(c,-52,s*13,3.8,ink,gold,1)
      circle(c,-52,s*13-1,1.2,white)
      path(c,[[-63,6*s],[-69,6*s,-75,14*s]],null,'#f6e4b7',1,false)
      path(c,[[-82,4*s],[-71,39*s,-38,37*s]],null,'#cfffff7b',1.7,false)
    }
    for(let j=-2;j<=2;j++){
      const a=20*Math.sin(t*1.7+j*4)
      line(c,a-46,7*j,a+38,7*j,'#60f3f332',2.3)
    }
  },-.35*dir+.13*Math.sin(t*1.8))
}

function bowl(c,x,high,i,wobble){
  const rim=high?'#fff5ae':'#ffe7af'
  const color=high?'#ffb21f':i%2?'#0babad':'#db2c4a'
  const base=high?'#973317':i%2?'#133052':'#771334'
  shadow(c,x,284,95,30)
  stamp(c,x,284,()=>{
    circle(c,0,-6,48,base,ink,3,12)
    circle(c,0,-9,46,null,rim,3,10)
    path(c,[[-68,-106],[-65,-52,-50,-18,-40,-13],[0,1,40,-13],[50,-18,65,-52,68,-106]],grad(c,-106,0,color,color,base),ink,3)
    for(let j=-2;j<=2;j++){
      const X=j*23,Y=-30-j*j*4
      bloom(c,X,Y,9,'#ffe1a9e0',j*.26)
      for(const s of [-1,1])circle(c,X+s*6,Y-7,1.4,white)
    }
    for(let j=0;j<12;j++){
      const u=j/12*tau
      circle(c,51*Math.cos(u),-71+13*Math.sin(u),1.6,'#fff3c983')
    }
    for(const j of [-36,-83])path(c,[[-55,j-9],[0,j+14,55,j-9]],null,rim,2,false)
    path(c,[[-68,-106],[-65,-52,-50,-18,-40,-13],[0,1,40,-13],[50,-18,65,-52,68,-106]],side(c,-66,66,'#1104228f','#fffbc657','#ffd89105','#41062283','#ffe78844'))
    box(c,-52,-74,7,24,4,'#fff9c281')
    circle(c,0,-106,68,grad(c,-132,-77,ink,base,color),ink,9,26)
    circle(c,0,-106,68,null,rim,6,26)
    circle(c,0,-103,61,null,'#fffbe856',1.5,21)
    path(c,[[-42,-85],[-5,-76,21,-81]],null,white,3,false)
    label(c,high?'110':'80',0,-54,30,white,ink,4)
  },wobble)
}
export function pong(g){
  const lv=g.level||0
  const rack=t=>lv?(lv===1?28:43)*Math.sin(t*(lv===1?1.53:2.24)):0
  const cup=(i,t)=>cupX(i)+rack(t)
  const closest=(x,t)=>clamp(Math.round((x-cup(0,t))/167),0,4)
  const beatWindow=[.165,.147,.128][lv]
  const nextBeat=()=>lv===2?[.45,.64,.54,.42,.68][5-left]:.56
  const scene=cache(c=>{
    screen(c,false,302,481)
    firework(c,240,99,102,'#ff9473')
    firework(c,725,116,107,'#a6ffde')
    firework(c,624,56,53,gold)
    lantern(c,43,124,.69);lantern(c,917,124,.69)
    box(c,0,233,960,340,1,grad(c,233,554,'#111738','#066881','#28a2a2','#0e3a62'))
    for(let i=0;i<400;i++){
      const x=rand(0,960),y=rand(241,536),w=rand(5,58)
      line(c,x,y,x+w,y,'#b1f4f421',rand(1,4))
    }
    for(const x of [102,858]){
      circle(c,x,427,100,null,'#cbfffc63',2,33)
      circle(c,x,427,85,null,'#cbfffc52',4,26)
    }
    for(let i=0;i<55;i++)bloom(c,rand(10,950),rand(345,543),rand(4,15),'#ffd9b581',rand(0,6))
    path(c,[[38,289],[92,255],[868,255],[922,289]],grad(c,255,289,'#ffbe6c','#9d4122'),gold,2)
    wood(c,38,289,884,22)
    for(let j=0;j<30;j++){
      const x=58+j*29
      circle(c,x,299,13,radial(c,x,299,13,'#ffc37abe','#ffb34500'))
      ball(c,x,299,4.8,'#ffef99','#ba461b')
    }
    line(c,40,309,920,309,'#542036',5)
    wood(c,0,519,960,65)
    for(let j=0;j<18;j++)line(c,55*j,520,55*j-10,558,'#7a251c82',3)
  })
  let left=5,golden=2,flight=null,hits=0,curves=0
  return {
    pointer(kind,x,y,t){
      if(kind!=='down')return
      if(flight){
        // A second tap, on the bounce beat, puts backspin on the ball.
        const elapsed=t-flight.t
        if(!flight.second&&elapsed>.18&&elapsed<landingAt){
          flight.second=true
          const {bounceAt}=flight
          if(Math.abs(elapsed-bounceAt)<=beatWindow){
            flight.soft=true;flight.spin=Math.max(bounceAt,elapsed)
            // Tap a particular bowl at the bounce to curve across the
            // gap. A tap anywhere else retains the forgiving straight shot.
            if(y>=115&&y<=294){
              const j=closest(x,t)
              if(Math.abs(cup(j,t)-x)<84&&Math.abs(cup(j,flight.t+landingAt)-flight.x)<=139){
                flight.directed=true
                flight.index=j
              }
            }
            g.sfx('tap')
          }else{
            flight.early=elapsed<bounceAt
          }
        }
        return
      }
      if(!left)return
      const target=sweep(t)
      flight={x:target,t,index:closest(target,t+landingAt),bounceAt:nextBeat()}
      left--;g.sfx('throw')
    },
    draw(c,t){
      scene(c)
      // Lamp reflections break into narrow ribbons at the waterline.
      for(let j=0;j<5;j++){
        const X=cup(j,t),col=j===golden?'#ffdb5f':j%2?'#71ffea':'#ff7b5b'
        for(let n=0;n<19;n++){
          const wave=t*2.6+n*4.1+j
          const x=X+12*Math.sin(wave),y=314+n*7+2*Math.cos(wave*2)
          const width=(23+17*Math.sin(wave*2.1))*(1-.035*n)
          line(c,x-width,y,x+width,y,col+(n<6?'4d':'26'),2+n%3)
        }
      }
      for(const s of [-1,1])carp(c,480+s*(352+19*Math.sin(t+s)),418+21*Math.cos(t*1.6+s),t+s,s)
      const f=flight,dt=f?t-f.t:0,X=f?f.x:sweep(t)
      const impactTime=(f?.t??t)+landingAt
      const bounceAt=f?f.bounceAt:nextBeat()
      const i=f?f.index:closest(X,impactTime)
      const dx=X-cup(i,impactTime),sink=Math.abs(dx)<=(f?.directed?139:f?.soft?72:47)
      const bounceX=480+(X-480)*bounceAt/landingAt
      const q=dt-landingAt
      const beat=dt-bounceAt
      const steer=f&&!f.second&&beat<beatWindow
      if(lv)for(const s of [-1,1]){
        const x=480+s*387
        path(c,[[x,283],[x+Math.sign(Math.cos(t*(lv===1?1.53:2.24)))*18,291],[x,299]],white)
      }
      for(let j=0;j<5;j++){
        const x=cup(j,t),high=j===golden
        if(high){
          circle(c,x,203,112,radial(c,x,203,112,'#ffc229b5','#f4cd6700'))
          for(let k=0;k<6;k++)star(c,x+78*Math.cos(t+k*tau/6),196+87*Math.sin(t+k*tau/6),8,gold)
        }
        const wobble=f&&i===j&&Math.abs(dx)<82&&q>=0?Math.sin(q*28)*Math.exp(-q*7)*.11*Math.sign(dx):0
        bowl(c,x,high,j,wobble)
        if(steer&&Math.abs(cup(j,impactTime)-X)<=139){
          circle(c,x,178,71,Math.abs(beat)<=beatWindow?'#5effcf98':'#6effcf29',mint,4,28)
          const dy=Math.sin(t*14)*4
          path(c,[[x-16,113+dy],[x,128+dy],[x+16,113+dy]],null,ink,11,false)
          path(c,[[x-16,113+dy],[x,128+dy],[x+16,113+dy]],null,mint,7,false)
          label(c,'タップ',x,178,23,white,ink,5)
        }else if(lv&&!f){
          circle(c,cup(j,impactTime),178,6,white,ink,2)
        }
      }
      function pos(age){
        const p=clamp(age/landingAt),first=age<=bounceAt
        const u=first?age/bounceAt:(age-bounceAt)/(landingAt-bounceAt)
        const base=first?502-127*u:375-197*u
        // A timed tap bleeds off speed and visibly bends a near miss onto the rim.
        const v=f?.soft&&sink?clamp((age-f.spin)/(landingAt-f.spin)):0
        const curve=v*v*(3-2*v)
        return {x:480+(X-480)*p-dx*curve*(f?.directed ? .92 : .62),y:base-(first?350:515+68*curve)*u*(1-u),base}
      }
      if(!f){
        plaque(c,lv===2?(bounceAt<.5?'早いバウンド':bounceAt>.6?'遅いバウンド':'ふつうのバウンド'):lv?'白い点は着地時の器':'弾むときに器をタップ！')
        for(let k=0;k<26;k++){
          const pt=pos(k/26*landingAt)
          if(pt.y<195||pt.y>259)circle(c,pt.x,pt.y,k%3===0?3.8:2,'#fffbddb9')
        }
        circle(c,bounceX,395,41,null,'#fffae17b',4,16)
        if(sink)circle(c,cup(i,t),178,68,null,mint,5,26)
        crosshair(c,X,178,26,sink?mint:gold)
        shadow(c,480,524,43,11)
        ball(c,480,502,24,'#fffadf','#f2862e')
      }else{
        if(beat<beatWindow&&!f.second)plaque(c,Math.abs(beat)<beatWindow?'今！ 器をタップ！':'緑の輪がかさなったら…',Math.abs(beat)<beatWindow?mint:gold)
        else if(f.second)plaque(c,f.soft?(f.directed?'カーブ成功！':'やわらかい球！'):f.early?'少し早い！':'少し遅い！',f.soft?mint:gold)
        if(beat<.29){
          const r=40+Math.abs(beat)*108
          circle(c,bounceX,395,r,Math.abs(beat)<beatWindow?'#9bff9090':'#ffedbf2d',Math.abs(beat)<beatWindow?mint:white,5,r*.4)
          circle(c,bounceX,395,42,null,gold,3,16)
        }
        if(beat>=0&&!f.bounce){f.bounce=true;g.sfx('pop')}
        ripple(c,bounceX,395,beat/.42,f.soft?mint:white,105,.4)
        if(beat>=0&&beat<.35)for(let k=0;k<12;k++){
          const p=beat/.35
          circle(c,bounceX+(k-5.5)*p*21,394-(165+k%3*65)*p*(1-p),5*(1-p),white,null,0,9*(1-p))
        }
        if(f.soft&&beat<.48)label(c,'ぴったり！',bounceX,434,30,mint,ink,6)
        if(q<0){
          const b=pos(dt)
          shadow(c,b.x,Math.max(292,b.base+20),35)
          trail(c,Math.max(0,dt-.085),dt,pos,f.soft?mint:white)
          ball(c,b.x,b.y,24-8*dt/landingAt,'#fff5da','#f48a29')
        }else{
          if(sink){
            if(q<.21){
              c.save()
              const cx=cup(i,t)
              path(c,[[cx-90,120],[cx+90,120],[cx+69,178],[cx,230,cx-69,178]],null)
              c.clip()
              ball(c,cx+dx*(f.directed ? .08 : f.soft ? .38 : 1)*(1-ease(q/.17)),178+240*q,16,'#fff5da','#f48a29')
              c.restore()
            }
            ripple(c,cup(i,t),178,q/.43,gold,96,.48)
            if(f.directed||i===golden)sparks(c,cup(i,t),178,q/.46,mint,123)
          }else{
            const x=X+Math.sign(dx)*q*210
            ball(c,x,178-236*q+1920*q*q,16+q*11,'#fff5da','#f48a29')
          }
          if(!f.checked){
            f.checked=true
            if(sink){hits++;if(f.directed)curves++;g.sfx('bell')}else g.sfx('miss')
            const pts=(i===golden?110:80)+(f.soft?20:0)
            g.gain(cup(i,t),170,sink?pts:0,t,sink&&f.soft?'技あり！ +'+pts:null)
            if(!left)g.end(t,hits+' 球 カップイン！　カーブ '+curves+' 本')
          }
          if(q>.47){
            golden=(golden+1+Math.floor(Math.random()*4))%5
            flight=null
          }
        }
      }
      glints(c,t)
      return ['残り '+left+' 球',!f?'照準が重なったらタップ　金の器を狙おう！':
        f.second?(f.soft?'やわらかい球で入れば＋20点！':'水面の輪が緑になる瞬間を狙おう'):'跳ねる瞬間に 光る器をタップでカーブ！']
    }
  }
}

// Marble, bumper and rail collisions use the same geometry as the painted board.
// Step size limits motion to < 6 logical pixels even at maximum launch speed.
export function smart(g){
  const lv=g.level||0
  const scores=[40,90,65,160,65,90,40],X=i=>195+95*i,pegs=[]
  const leftEdge=X(0)-47.5,rightEdge=X(6)+47.5,r=14,step=1/180
  const jackpot=t=>lv===2?[3,2,1,2,3,4,5,4][Math.floor(t/1.7)%8]:3
  const scoreAt=(i,t)=>i===jackpot(t)?160:i===3?scores[jackpot(t)]:scores[i]
  const shift=(p,t)=>lv&&p.drum?(p.home<480?-1:1)*24*Math.sin(t*3.1):0
  const drums=[]
  for(let row=0;row<5;row++)for(let i=0;i<(row%2?6:7);i++){
    const drum=row===2&&(i===1||i===5)
    const home=X(i)+(row%2?47.5:0)
    const p={x:home,home,y:151+56*row,r:drum?18:10,drum,blink:-1}
    if(drum)drums.push(p)
    pegs.push(p)
  }
  for(let i=0;i<6;i++)pegs.push({x:X(i)+47.5,y:418,r:4,rail:true,blink:-1})
  const scene=cache(c=>{
    screen(c,true)
    wood(c,82,29,827,511)
    box(c,91,36,805,498,31,grad(c,20,550,'#ff7841','#991934','#760d28','#ee452a'),ink,5)
    box(c,98,42,790,488,29,null,gold,3)
    box(c,117,59,759,463,22,grad(c,59,522,'#7a1d39','#4d1021'),ink,3)
    c.save()
    box(c,leftEdge,71,665,442,18,grad(c,70,510,'#18123c','#0c3360','#0b7579','#052149'),ink,8)
    c.clip()
    c.globalAlpha=.58
    firework(c,289,177,93,'#e6ae3b')
    firework(c,677,197,119,'#f0764a')
    circle(c,480,213,106,grad(c,98,320,'#f3da98','#fc7053','#d03738'))
    c.globalAlpha=1
    path(c,[[104,411],[274,359,441,200],[462,204,479,196,501,203],[519,200],[670,342,864,412]],
      grad(c,202,394,'#615485','#102451'))
    for(let i=-4;i<=4;i++)path(c,[[480+i*9,213],[480+i*34,332],[468+i*61,390],[480+i*29,337]],'#ffffff17')
    path(c,[[361,270],[440,199],[475,204,502,197,519,199],[596,265],[514,229],[527,251],[480,227],[448,264],[452,235]],'#ffdda4be')
    waves(c,126,313,730,172,'#85efed36',38)
    for(let i=0;i<31;i++)bloom(c,rand(143,809),rand(101,418),rand(6,15),'#fffab03a',rand(0,7))
    c.restore()
    box(c,leftEdge,71,665,442,18,null,'#ffe58c',3)
    // Narrow reflected skylights on the glass. Keep them beneath the ball.
    c.save();c.clip()
    for(const [x,w] of [[184,37],[235,12],[685,80],[785,28]]){
      path(c,[[x,68],[x+w,68],[x+w-236,514],[x-236,514]],grad(c,70,514,'#ffffff1c','#fff2ab00','#fff6ab18'))
    }
    c.restore()
    box(c,824,95,49,416,23,side(c,824,873,'#190e30','#523150','#160e27'),gold,3)
    path(c,[[848,148],[848,96,788,96]],null,'#ffda85',45,false)
    path(c,[[848,148],[848,96,788,96]],null,'#281635',39,false)
    for(let i=0;i<5;i++)path(c,[[838,200+i*32],[848,192+i*32],[858,200+i*32]],null,'#ffe3ad87',4,false)
    scores.forEach((n,i)=>{
      const x=X(i)
      box(c,x-46,419,92,91,11,grad(c,416,508,'#161333','#0b5577'), '#73d3df8a',2)
      circle(c,x,446,32,ink,brass(c,x,32),5,22)
      circle(c,x,446,29,grad(c,427,470,'#0f0d23','#2a1d45'),null,0,19)
    })
    for(const p of pegs){
      if(p.rail){box(c,p.x-4,p.y,8,54,4,brass(c,p.x,5));ball(c,p.x,p.y,4,gold,red);continue}
      if(p.drum){
        if(lv){
          line(c,p.x-24,p.y,p.x+24,p.y,ink,10)
          line(c,p.x-24,p.y,p.x+24,p.y,gold,3)
        }
      }else{
        shadow(c,p.x+5,p.y+8,p.r*1.86,p.r*1.18)
        circle(c,p.x,p.y+2,12,'#b1582d',ink,2)
        ball(c,p.x,p.y,p.r,'#fff4a8','#b6623c')
      }
    }
    for(let i=0;i<10;i++){
      const y=92+45*i
      circle(c,123,y,19,radial(c,123,y,19,'#ffb436ae','#ff9b2600'))
      ball(c,123,y,7,'#ffe3a5','#b4342b')
    }
    for(const s of [-1,1]){
      const x=s>0?940:43
      lantern(c,x,132,.64)
      bloom(c,x,430,17,'#ffbc56')
    }
  })
  let left=3,b=null,start=null,tail=[],last=-1,drumHits=0
  const launch=force=>({x:788,y:96,vx:-138-740*force,vy:-25})
  function move(p){
    p.vy+=980*step;p.x+=p.vx*step;p.y+=p.vy*step
    if(p.x<leftEdge+r||p.x>rightEdge-r){
      p.x=clamp(p.x,leftEdge+r,rightEdge-r);p.vx*=-.72
    }
    if(p.y<71+r){p.y=71+r;p.vy=Math.abs(p.vy)*.65}
  }
  function physics(t){
    move(b)
    for(const p of pegs){
      // Moving drums transfer their own lateral speed to the marble. Use
      // the simulation tick, not frame time, for phase and pocket value.
      const offset=shift(p,t)
      const dx=b.x-p.x-offset,dy=p.rail&&b.y>p.y?0:b.y-p.y,d=Math.hypot(dx,dy)
      if(d>=r+p.r||d===0)continue
      const speed=p.drum?(offset-shift(p,t-step))/step:0
      const nx=dx/d,ny=dy/d,v=(b.vx-speed)*nx+b.vy*ny
      b.x+=nx*(r+p.r-d);b.y+=ny*(r+p.r-d)
      if(v<0){
        const kick=p.drum?1.92:1.54
        b.vx-=kick*v*nx;b.vy-=kick*v*ny
        if(Math.abs(b.vx)<16)b.vx=dx<0?-32:32
        p.blink=t
        if(p.drum&&!b.touched.has(p)){
          b.touched.add(p);drumHits++
          b.bonusTime=t
        }
        if(t-last>.08){g.sfx(p.drum?'hit':'pop');last=t}
      }
    }
  }
  // Advance to the pointer's timestamp, so a given launch and nudge always
  // take the same path regardless of how often the screen is drawn.
  function advance(t){
    const elapsed=t-b.launch-.38
    const ticks=Math.min(1080,Math.floor(elapsed/step))
    while(b.ticks<ticks&&!b.scored){
      b.ticks++
      const tick=b.launch+.38+b.ticks*step
      physics(tick)
      if(b.ticks%3===0){tail.push([b.x,b.y]);if(tail.length>9)tail.shift()}
      if(b.y>=446||b.ticks===1080){
        b.scored=t;b.bin=clamp(Math.round((b.x-X(0))/95),0,6)
        b.capture=tick
        const points=Math.min(160,scoreAt(b.bin,tick)+30*b.touched.size)
        g.gain(X(b.bin),425,points,t,b.touched.size?'太鼓込み ＋'+points:null)
        g.sfx('bell')
        if(!left)g.end(t,'3 球 入った！　太鼓 '+drumHits+' 回')
      }
    }
  }
  return {
    pointer(kind,x,y,t){
      if(b){
        if(kind==='down')advance(t)
        if(kind==='down'&&b.charges&&t-b.launch>=.38&&!b.scored&&b.y<411&&t-b.pulse>.14){
          b.dir=x<480?-1:1;b.pulse=t;b.charges--;b.px=b.x;b.py=b.y
          b.vx=clamp(.48*b.vx+350*b.dir,-640,640)
          b.vy=Math.min(b.vy,77)-110
          g.sfx('tap')
        }
        return
      }
      if(!left)return
      if(kind==='down'){start=t;g.sfx('tap')}
      if(kind==='cancel')start=null
      if(kind==='up'&&start!==null){
        const force=power(t,start)
        b={...launch(force),ticks:0,launch:t,force,charges:2,pulse:-1,touched:new Set()}
        left--;g.sfx('throw');start=null
      }
    },
    draw(c,t){
      scene(c)
      if(b&&!b.scored)advance(t)
      for(const i of [0,5]){
        const y=92+45*((Math.floor(t*5)+i)%10)
        star(c,123,y,12,white,t)
      }
      const now=b?.capture??t
      for(let i=0;i<7;i++){
        const x=X(i),hot=jackpot(now)===i
        if(hot){
          box(c,x-45,419,90,91,11,grad(c,416,508,'#ff8824','#c11232','#871635'),gold,3)
          circle(c,x,446,32,grad(c,424,470,'#100f29','#4a0a2a'),brass(c,x,32),5,22)
          for(const s of [-1,1])star(c,x+s*37,463+3*Math.cos(t*6),8,white,t)
          if(lv===2)line(c,x-37,504,x-37+74*(1-now%1.7/1.7),504,mint,4)
        }
        label(c,String(scoreAt(i,now)),x,489,29,hot?gold:white,ink,3)
      }
      for(let i=0;i<19;i++){
        const x=151+38*i,col=(i+Math.floor(t*6))%3?gold:white
        ball(c,x,52,7,col,'#d54c26')
        if(col===white)star(c,x,52,10,white)
      }
      for(const p of pegs){
        const x=p.x+shift(p,t),y=p.y
        if(p.drum){
          const hit=b?.touched.has(p)
          shadow(c,x+3,y+6,39,25)
          circle(c,x,y,40,radial(c,x,y,40,hit?'#9cffafaa':'#ff695899','#ffa55000'))
          circle(c,x,y+4,19,'#911933',ink,3)
          circle(c,x,y,19,grad(c,y-18,y+20,hit?mint:'#ff9735',hit?'#085a4e':red),gold,3)
          for(let j=0;j<8;j++){
            const a=t*2+j*tau/8
            circle(c,x+16*Math.cos(a),y+16*Math.sin(a),1.7,white)
          }
          bloom(c,x,y,13,white,t*.65)
          box(c,x-23,y-48,46,23,11,ink,hit?mint:gold,1.5)
          label(c,hit?'済':'+30',x,y-36,19,hit?mint:gold)
          if(hit)sparks(c,x,y,(t-p.blink)/.38,mint,78)
        }
        ripple(c,x,y,(t-p.blink)/.24,p.drum?gold:mint,p.drum?48:24)
      }
      const force=start===null?0:power(t,start)
      const age=b?t-b.launch:Infinity
      const y=369+66*(age<.12?b.force*(1-age/.12):force)
      for(let i=0;i<13;i++){
        const y0=y+22+(475-y-22)*i/13
        line(c,833,y0,863,y0+5,'#7c8099',5)
        line(c,833,y0-1,863,y0+4,'#fffacd',2)
      }
      box(c,830,y+14,37,11,3,grad(c,y+14,y+25,gold,'#ff5332'))
      box(c,831,478,35,22,5,grad(c,478,500,'#fbb467',red))
      if(start!==null){
        meter(c,force)
        // Show the first impact, using the same integrator as the actual shot.
        const preview=launch(force)
        for(let n=0;n<100;n++){
          move(preview)
          if(n%4===0)circle(c,preview.x,preview.y,3.4,gold)
          if(pegs.some(p=>Math.hypot(p.x+shift(p,t+.38+step*(n+1))-preview.x,p.y-preview.y)<p.r+r))break
        }
        circle(c,preview.x,preview.y,r,'#fffed047',gold,2)
      }
      if(!b){
        if(start===null)plaque(c,lv===2?'160の穴が移動！':'赤い太鼓で ＋30点')
        ball(c,848,y,r,'#d3ffff','#5794c7')
      }else if(age<.38){
        const q=clamp((age-.28)*10)
        const x=848-60*q*q,Y=148+(369+b.force*66-148)*(1-clamp(age/.28))-52*q*(2-q)
        line(c,x,Y,x+19*q,Y+31*(1-q),'#b8fffb65',14)
        ball(c,x,Y,r,'#d3ffff','#5794c7')
      }else{
        const progress=b.scored?clamp((t-b.scored)/.39):0
        const x=b.x+(X(b.bin??0)-b.x)*progress,y=b.y+(446-b.y)*progress
        tail.forEach(([px,py],j)=>circle(c,px,py,(3+j)*(1-progress),'#a2eafa4a'))
        ripple(c,b.px,b.py,(t-b.pulse)/.26,mint,57)
        if(b.scored){
          ripple(c,X(b.bin),446,progress,gold,60,.75)
          sparks(c,X(b.bin),446,progress,mint)
        }
        circle(c,x,y,36,radial(c,x,y,36,'#7effffd4','#1277ff00'))
        circle(c,x,y,r+1-13*progress,null,white,2)
        ball(c,x,y,r-13*progress,'#dcffff','#2f9fff')
        if(!b.scored){
          const n=b.charges
          plaque(c,'押す '+n+' 回　太鼓 ＋'+30*b.touched.size,t-b.bonusTime<.45?gold:mint)
          for(const s of [-1,1])stamp(c,s<0?47:931,285,()=>{
            const active=b.dir===s&&t-b.pulse<.24
            c.scale(s,1)
            circle(c,0,0,28,active?red:ink,n?mint:gold,3)
            path(c,[[-11,-13],[9,0],[-11,13]],null,n||active?white:'#846978',7,false)
          })
        }
        if(progress===1){tail=[];b=null}
      }
      return ['残り '+left+' 球',b&&age>=.38&&!b.scored?
        (b.charges?'画面の左か右をタップで球を押そう！':'太鼓の点を合わせて １球最大160点！'):'長押しで強さを調整　離して発射！']
    }
  }
}
