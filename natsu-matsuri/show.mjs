import {beat,performanceMode,syncDance} from './sound.mjs?v=5'

export const shows={
  bon:{how:'「宵まつり音頭」に合わせ、金の輪が太鼓と重なったらタップ！',max:300,duration:28*beat},
  fire:{how:'縮む金の輪が花に重なる瞬間、花の中心をタップ。全8発、3連続で追い花火！',max:400,duration:22}
}
const tau=Math.PI*2, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
function seeded(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
}
function surface(w=960,h=600){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  return el.getContext('2d')
}
function gradient(c,x1,y1,x2,y2,...colors){
  const g=c.createLinearGradient(x1,y1,x2,y2)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
}
function rect(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(x,y,w,h)
}
function line(c,color,width,...points){
  c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function poly(c,color,...points){
  c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fillStyle=color;c.fill()
}
function oval(c,x,y,w,h,color,sw=0){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau)
  if(sw){c.strokeStyle=color;c.lineWidth=sw;c.stroke()}
  else {c.fillStyle=color;c.fill()}
}
function glow(c,x,y,r,color,a=1) {
  if(a<=0)return
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color)
  g.addColorStop(.25,color+'89')
  g.addColorStop(.52,color+'36')
  g.addColorStop(1,color+'00')
  const old=c.globalAlpha
  c.globalAlpha*=clamp(a)
  rect(c,x-r,y-r,2*r,2*r,g)
  c.globalAlpha=old
}
function text(c,x,y,what,size,color='#fffbe4',font='"Yu Gothic UI","Hiragino Sans",sans-serif',align='center'){
  c.font='bold '+size+'px '+font;c.textAlign=align
  c.fillStyle=color;c.fillText(what,x,y)
}
function hud(c,left,right,caption){
  c.save()
  rect(c,0,520,960,80,gradient(c,0,520,0,570,'#040d1b00','#040d1bf4'))
  text(c,24,580,left,25,'#ffe399',undefined,'left')
  text(c,938,580,right,25,'#ffe399',undefined,'right')
  text(c,480,580,caption,24)
  c.restore()
}
function backdrop(c,dance=false) {
  const rng=seeded(873391)
  rect(c,0,0,960,600,gradient(c,0,0,0,437,'#010310','#06122c','#102951',dance?'#88536c':'#81546a'))
  for(let i=0;i<1400;i++){
    const x=rng()*960,y=rng()*355,r=rng()
    rect(c,x,y,r*1.4,r*1.3,i%11===0?'#fffbe7aa':'#c0ddff71')
  }
  c.save()
  c.scale(1,.18)
  for(let i=0;i<120;i++){
    const x=rng()*1160-100,y=(221+Math.sin(x*.01)*32+rng()*145)/.18
    glow(c,x,y,66+rng()*153,'#9083bd',rng()*.12)
  }
  c.restore()
  for(let j=0;j<3;j++){
    const points=[0,460]
    const hue=['#242640','#171930','#0a1022'][j]
    let noise=0
    for(let x=0;x<=960;x+=2){
      noise=.93*noise+2.7*(rng()-.5)
      const profile=85*(Math.abs(x-490)/490)**1.8
      const y=364+j*24-profile+noise+18*Math.sin(x*.028+j)+17*Math.sin(x*.019-j)+7*Math.sin(x*.07+j)
      points.push(x,y)
    }
    poly(c,hue,...points,960,460)
  }
  const lamps=['#e57d48','#ffd688','#f6f1d1','#ffe7a5','#9dc9fa']
  for(let i=0;i<700;i++){
    const x=rng()*960,y=391+rng()*43-Math.pow(Math.abs(x-500)/500,3)*48
    rect(c,x,y,.9+rng()*2,1,lamps[i%5]+'ad')
  }
  for(let i=0;i<3;i++){
    for(let x=-4;x<969;){
      const w=5+Math.floor(rng()*13),h=6+rng()**5*29,y=418+i*9-h
      rect(c,x,y,w,h+5,['#131b2e','#0d1122','#060c19'][i])
      if(w>11&&h>10)rect(c,x+2,y-2,w-7,3,'#0b1427')
      for(let yy=y+3;yy<y+h-1;yy+=4){
        for(let xx=x+2;xx<x+w-1;xx+=3){
          if(rng()>.44)rect(c,xx,yy,1.8,1.25,lamps[Math.floor(5*rng())])
        }
      }
      x+=w
    }
  }
  // A red observation tower and low riverside bridge frame the launch barges.
  for(let y=0;y<87;y+=6) {
    const w=1+(y/84)**2*11,b=324+y
    for(const dir of [-1,1])line(c,'#fe5830',1.35,803+dir*w,b,803+dir*(w+1),b+6,803-dir*w,b)
  }
  rect(c,795,370,16,5,'#211831');rect(c,796,371,14,2,'#ffecc0')
  line(c,'#ffb282',1,803,324,803,306);glow(c,803,306,7,'#ff4220')
  for(let i=0;i<6;i++){
    const x=i*65
    c.beginPath();c.ellipse(x+32.5,440,32,22,0,Math.PI,tau);c.strokeStyle='#090d17';c.lineWidth=4;c.stroke()
    rect(c,x-2,423,5,20,'#080d19')
  }
  rect(c,0,420,400,4,'#060b16')
  for(let x=0;x<410;x+=9)rect(c,x,419,1,1,'#ffd698')
  rect(c,0,437,960,163,'#050b19')
  for(let i=0;i<82;i++){
    const x=rng()*960,y=427+rng()*9
    const hue=lamps[Math.floor(rng()*5)]
    glow(c,x,y,6+14*rng(),hue,.44)
    rect(c,x-1,y-1,2,2,'#fff2c5')
    for(let k=1;k<145;k+=1+rng()*3) {
      const w=2+k*.105
      rect(c,x+(rng()-.5)*w-w/2,437+k,rng()*w,.4+rng(),hue+(k<28?'a8':k<85?'58':'2d'))
    }
  }
}
const colors=['#ffb650','#ff2042','#13d8ff','#d785ff','#52ff87','#ff8aba','#ffecba','#619aff']
function starSprite(hex){
  const c=surface(40,40)
  glow(c,20,20,20,hex,.65)
  glow(c,20,20,10,hex,.86)
  glow(c,20,20,5,hex)
  oval(c,20,20,2.4,2.4,'#fffdf1')
  return c.canvas
}
function fireworks({sfx,finish,hint}){
  const sky=surface(),water=surface(960,436),trails=surface(960,437),haze=surface(192,88),rnd=seeded(386)
  const light=colors.map(starSprite)
  const flights=[],particles=[],puffs=[]
  let completed=false,last=0,shot=0,points=20,chain=0,best=0,perfect=0,finale=false
  const results=[]
  backdrop(sky)
  // Hit time, centre, colour, shell type, and optional lateral drift.
  const cues=[
    [1.90,480,202,1,0],[4.45,248,196,2,2],[6.86,702,224,5,5],
    [9.12,375,159,4,1],[11.45,654,174,3,0,38],[13.60,228,238,1,3,-48],
    [15.70,722,189,2,2,58],[17.82,478,180,0,4,-65]
  ].map(([at,x,y,k,pattern,drift=0],i)=>({at,x,y,k,pattern,drift,open:i?at-1.30:0}))
  const position=(cue,t)=>[cue.x+cue.drift*Math.sin(1.8*(t-cue.at)),cue.y]
  const program=[[0,157,235,102,2,1],[.13,816,254,90,1,0]]
  function launch(t,x,y,r,k,pattern,fast=false){
    const dx=x+(rnd()-.5)*102
    const flight=fast?.49:.68+(353-y)*.0012
    flights.push({t,x,y,r,k,pattern,dx,flight})
    sfx('launch',r/200,(x-480)/710)
  }
  function fire(t,x,y,idle=false){
    const cue=cues[shot++]
    const [cx,cy]=position(cue,t)
    const d=Math.hypot(x-cx,y-cy),error=t-cue.at
    const timing=Math.abs(error)
    const rank=idle?0:d<=55&&timing<=.19?3:d<=90&&timing<=.44?2:1
    chain=rank>=2?chain+1:0
    best=Math.max(chain,best)
    if(rank===3)perfect++
    const add=[0,5,25,40][rank]+(chain>=3?10:0)
    points+=add
    const caption=idle?'次は空の花をタップ':rank===3?'大輪！':rank===2?'お見事！':d>90?'花の中心をねらおう':error<0?'少し早い！':'少し遅い！'
    x=idle?cue.x:clamp(x,38,922);y=idle?cue.y:clamp(y,74,352)
    results.push({t,x,y,rank,caption,add})
    if(!idle)sfx(rank===3?'bell':rank===2?'pop':'tap')
    const radius=[69,91,142,183][rank]
    launch(t,x,y,radius,cue.k,cue.pattern,true)
    if(chain>=3){
      // Fan the secondary shells away from the shot, even near the borders.
      const centre=clamp(x,280,680)
      for(const side of [-1,1])program.push([t+.24,centre+side*190,y+58,83,side>0?6:cue.k,3,true])
    }
  }
  function step(t){
    while(shot<cues.length&&t>cues[shot].at+.60)fire(cues[shot].at+.60,0,0,true)
    if(!finale&&shot===cues.length&&t>=18.85){
      finale=true
      for(const side of [-1,1]){
        if(best>=3)program.push([18.85,480+side*336,249,126,3,2])
        program.push([19.02,480+side*193,210,126,best>=3?5:1,1])
        if(best>=5)program.push([19.20,480+side*303,216,108,2,3])
      }
      program.push([19.38,480,162,best>=5?208:176,0,4])
      program.sort((a,b)=>a[0]-b[0])
    }
    while(program.length&&program[0][0]<=t)launch(...program.shift())
  }
  function flower(f,now){
    const {x,y,r,k,pattern}=f
    const n=Math.floor(1.45*r)
    const willow=pattern===4
    // A Fibonacci sphere for the chrysanthemum, one or two staggered inner pistils.
    for(let i=0;i<n;i++){
      const shell=i<.70*n?0:i<.91*n?1:2
      const z=shell===0?2*(i+.5)/Math.ceil(n*.70)-1:rnd()*2-1
      const radius=Math.sqrt(1-z*z)
      const a=i*2.39996323+rnd()*.034
      const petal=pattern===5&&shell===0
      const d=r*(.96+.08*rnd())*(shell===0?1:shell===1?.61:.3)*(petal?.79+.23*Math.sin(5*a):1)
      const ring=pattern===2&&shell===0
      const dx=(ring||petal?1:radius)*d*Math.cos(a),dy=(ring?.68:petal?1:radius)*d*Math.sin(a)+(ring?dx*.32:0)
      let hue=shell===0?k:shell===1?(k===0?1:k===1?4:6):0
      if(pattern===3&&shell===0)hue=(i%2===0)?k:6
      if(willow)hue=shell===0?k:0
      particles.push({x,y,t:now,age:0,dx,dy,hue,pattern,
        gravity:(willow?30:18)+rnd()*9,life:(willow?1.8:1.06)+rnd()*.76,
        spin:rnd()*tau,size:rnd()*6+11,px:x,py:y})
    }
    for(let j=0;j<15;j++)puffs.push({x:x+(rnd()-.5)*r*1.3,y:y+(rnd()-.5)*r,t:now,r:32+r*rnd()*.46,k})
  }
  function drawStars(c,t,dt){
    const a=trails
    a.globalCompositeOperation='destination-out'
    rect(a,0,0,960,437,'rgba(0,0,0,'+(1-Math.exp(-dt*5.8))+')')
    a.globalCompositeOperation='lighter'
    c.globalCompositeOperation='lighter'
    for(let i=flights.length-1;i>=0;i--){
      const f=flights[i],q=(t-f.t)/f.flight,k=f.k
      if(q<1){
        const x=f.dx+(f.x-f.dx)*q+2*Math.sin(q*16)
        const y=429+(f.y-429)*(1-(1-q)**1.46)
        if(f.px!=null)line(a,'#ffc582c0',1,f.px,f.py,x,y)
        f.px=x;f.py=y
        for(let j=0;j<7;j++)rect(a,x+4*rnd()-2,y+rnd()*27,1.2,1.2,'#ffd983af')
        c.drawImage(light[6],x-10,y-10,20,20)
        continue
      }
      const age=t-f.t-f.flight
      if(!f.burst){f.burst=true;flower(f,t)}
      if(age>.085&&!f.sound){
        sfx('boom',f.r/178,(f.x-480)/750);f.sound=true
        if(f.pattern===3||f.pattern===4||f.pattern===1)sfx('crackle',.8)
      }
      if(age<.82){
        glow(c,f.x,f.y,f.r*1.65,colors[k],.37*(1-age/.82)**2)
        glow(c,f.x,f.y,66,'#ffe2c4',clamp(1-age*3.4))
        glow(c,f.x,421,130,colors[k],.096*(1-age/.82))
      }else flights.splice(i,1)
    }
    for(let i=puffs.length-1;i>=0;i--){
      const p=puffs[i],age=t-p.t
      if(age>2.7){puffs.splice(i,1);continue}
      glow(c,p.x-19*age,p.y+3*age,p.r+12*age,colors[p.k],.072*(1-age/2.7))
    }
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i],age=t-p.t,life=age/p.life
      if(life>=1){
        particles[i]=particles[particles.length-1];particles.pop()
        continue
      }
      const willow=p.pattern===4
      const expansion=1-Math.exp(-age*(willow?2.24:2.83))
      const x=p.x+expansion*p.dx-age*age*5
      const y=p.y+expansion*p.dy+p.gravity*age*age
      const blink=Math.sin(34*age+p.spin)
      const final=p.pattern===1&&life>.59?6:p.hue
      const fade=clamp((1-life)*3.35)*((p.pattern===3||life>.68)&&blink<-.11?.19:1)
      const flare=p.size*(1+.16*blink)*(1.25-.57*life)
      if(p.pattern!==1||life<.2){
        a.globalAlpha=fade*(willow?.82:p.pattern===3?.39:.61)
        line(a,colors[age<.092?0:final],willow?1.02:.77,p.px,p.py,x,y)
        if(willow||p.pattern===3){
          a.globalAlpha=fade
          rect(a,x+rnd()*3-1.5,y+5*rnd(),1.29,1.32,'#ffedb9')
        }
      }
      p.px=x;p.py=y
      c.globalAlpha=fade
      c.drawImage(light[final],x-flare/2,y-flare/2,flare,flare)
    }
    a.globalAlpha=1;c.globalAlpha=1
    c.drawImage(a.canvas,0,0)
    // Soft bloom pass, limited to the trails rather than the entire shoreline.
    haze.globalCompositeOperation='copy'
    haze.drawImage(a.canvas,0,0,192,88)
    c.globalAlpha=.66;c.drawImage(haze.canvas,0,0,960,437)
    c.globalCompositeOperation='source-over';c.globalAlpha=1
  }
  function drawWater(c,t) {
    // Reflect only the sky and trails. Shallow ripples split the light into
    // broken strips, becoming wider and faster toward the front of the river.
    water.globalCompositeOperation='copy'
    water.drawImage(c.canvas,0,0,c.canvas.width,c.canvas.height*.72667,0,0,960,436)
    c.save();c.globalCompositeOperation='lighter'
    for(let y=0;y<161;y++){
      const dx=(Math.sin(y*11+t*2.6)+Math.cos(y*1.6-t*4)+Math.cos(.06*y+t))*y*.138
      const sy=clamp(433-y*2.46+Math.sin(y*24.2+t*2.4)*y*.22,0,431)
      c.globalAlpha=.33+Math.cos(y*7+t*3)*.23
      c.drawImage(water.canvas,0,sy,960,3,dx-20,y+437,1000,1)
    }
    c.restore()
    for(let i=0;i<3;i++){
      const x=[193,655,836][i]-t*(.55+i),y=474+i*22+Math.sin(t*2+i)*.73
      poly(c,'#040711',x-38,y-2,x+42,y-2,x+33,y+5,x-32,y+5)
      rect(c,x-24,y-12,47,12,'#060d1d')
      rect(c,x-27,y-15,52,3,'#020612')
      for(let j=0;j<7;j++){
        glow(c,x+6*j-20,y-8,6,'#ff6016',.69)
        rect(c,x+6*j-21,y-10,3,4,'#ffb359')
        rect(c,x+6*j-21,y+9,4,1,'#ff8f4d8a')
      }
    }
  }
  function aim(c,cue,t) {
    const [x,y]=position(cue,t)
    const diff=cue.at-t,ready=Math.abs(diff)<=.19
    const r=55+diff*(diff>0?69:57)
    const glowColor=ready?'#ffad37':'#f34d2a'
    c.save();c.translate(x,y)
    c.globalAlpha=clamp((t-cue.open)*8+.12)
    glow(c,0,0,126,glowColor,ready?.85:.38)
    oval(c,0,0,54,54,ready?'#ad3829d9':'#09182adb')
    oval(c,0,0,55,55,'#140e20',8);oval(c,0,0,55,55,'#fffbec',3)
    // Five heart-shaped petals, the fixed reticle and an approaching gold ring.
    c.save()
    c.rotate(t*.45)
    for(let i=0;i<5;i++){
      c.rotate(tau/5)
      c.beginPath();c.moveTo(0,-6)
      c.bezierCurveTo(-26,-33,-11,-47,-4,-45)
      c.lineTo(0,-39);c.lineTo(4,-45)
      c.bezierCurveTo(11,-47,26,-33,0,-6)
      c.fillStyle=gradient(c,0,-45,0,0,ready?'#ffed9d':'#fff5e9','#ff7a7d','#f31d4a')
      c.fill()
      line(c,'#fff4a6',2,0,-6,0,-18)
      oval(c,0,-19,2,2,'#ffdd65')
    }
    c.restore()
    oval(c,0,0,8,8,'#ffdb70');oval(c,0,0,4,4,'#fffdfb')
    oval(c,0,0,r,r,'#15112a',10);oval(c,0,0,r,r,'#ffc43e',6)
    oval(c,0,0,r-2,r-2,'#fff4bd',2)
    for(let i=0;i<4;i++){
      c.rotate(Math.PI/2)
      poly(c,'#ffe780',0,r+1,-6,r+11,0,r+21,6,r+11)
    }
    if(ready){
      c.shadowColor='#190b19';c.shadowBlur=6
      text(c,0,110,'今！',36,'#ffe57e')
    }
    c.restore()
  }
  function indicators(c,t) {
    const cue=cues[shot]
    const current=cue&&t>=cue.open
    const prev=results[results.length-1]
    let message='金の輪が重なったら花をタップ'
    let hue='#fffde8'
    if(current){
      aim(c,cue,t)
      if(cue.at-t<=.19&&cue.at-t>=-.19){message='今だ！　花の中心をタップ';hue='#ffe26d'}
    }else if(prev&&t-prev.t<1.4){
      const p=clamp((t-prev.t)*2.5)
      if(prev.rank&&p<1){
        c.save();c.globalAlpha=1-p
        oval(c,prev.x,prev.y,25+60*p,25+60*p,'#ffe885',6-4*p)
        c.restore()
      }
      const suffix=prev.add?'　＋'+prev.add:''
      message=prev.caption+suffix
      hue=prev.rank>=2?'#ffda6d':'#ffdad3'
    }else if(!cue){
      message=best>=5?'錦冠の大連発！':'フィナーレ　しだれ柳';hue='#ffde75'
    }
    rect(c,0,502,960,98,gradient(c,0,502,0,558,'#040d1b00','#040b20f2'))
    // Each pip is a shell in this round. Bright gold marks a precise shot.
    for(let i=0;i<cues.length;i++){
      const x=480+(i-3.5)*30,y=529
      const rank=results[i]?.rank,color=['#9c8b9a','#ff9187','#91e9f3','#ffd35f'][rank]
      const active=i===shot&&current
      if(active)glow(c,x,y,22,'#f7ba30')
      oval(c,x,y,7,7,color||'#112443')
      oval(c,x,y,8,8,active?'#ffe88e':'#fff7d49a',active?3:1)
      if(!rank&&i<shot)line(c,'#331d33',2,x-4,y+4,x+4,y-4)
    }
    if(chain>=2||finale){
      c.save()
      c.shadowBlur=5;c.shadowColor='#000015'
      const score=finale?'大輪 '+perfect+' 発':chain+' 連続'+(chain>=3?'　追い花火！':'')
      text(c,24,535,score,26,'#ffdc89',undefined,'left')
      c.restore()
    }
    text(c,24,578,(current?shot+1:shot)+' 発目 / 全8発',28,'#ffe6b3',undefined,'left')
    text(c,936,578,points+' pt',32,'#ffe4a1',undefined,'right')
    text(c,480,578,message,30,hue)
    hint?.(message,'大輪 '+perfect+' / 8 発　'+points+' pt')
  }
  return {
    pointer(kind,x,y,t){
      if(completed||kind!=='down'||y>438)return
      step(t)
      if(shot<cues.length&&t>=cues[shot].open)fire(t,x,y)
    },
    draw(c,t){
      if(completed)return
      const dt=Math.max(0,t-last)
      last=t
      step(t)
      c.save()
      c.drawImage(sky.canvas,0,0)
      drawStars(c,t,dt)
      drawWater(c,t)
      indicators(c,t)
      c.restore()
      if(t>=shows.fire.duration){
        completed=true
        finish(points,'大輪 '+perfect+' / 8 発　最高 '+best+' 連続')
      }
    }
  }
}

// Bon odori square. Foreground and background walkers orbit the scaffold;
// body sway, sleeve, knee and hand positions follow the same beat as the tune.
function lantern(c,x,y,r,white=false){
  c.save();c.translate(x,y);c.scale(r/14,r/14)
  c.globalCompositeOperation='lighter'
  glow(c,0,0,56,white?'#ffd477':'#ff5319',.32)
  c.globalCompositeOperation='source-over'
  const g=gradient(c,-14,0,14,0,...(white?['#ea922f','#fff0a3','#fffbd2','#f9e08b','#da7620']:['#990e0c','#ff3830','#ff9651','#ff4224','#ad1614']))
  oval(c,0,0,14,18,g)
  rect(c,-8,-20,16,3.7,'#3c1b1b')
  rect(c,-8,17,16,3,'#31171c')
  for(let i=-14;i<16;i+=3){
    const w=13*Math.sqrt(1-(i/18)**2)
    line(c,'#5b141b68',.7,-w,i,w,i)
  }
  oval(c,-4,-2,5,13,'#ffef9d40')
  c.restore()
}
function yagura(c) {
  const rng=seeded(406)
  backdrop(c,true)
  rect(c,0,328,960,275,gradient(c,0,328,0,583,'#884333','#472430','#130f25'))
  c.save();c.scale(1,.32)
  glow(c,480,1150,560,'#ffad43',.75)
  c.restore()
  for(let i=0;i<2200;i++){
    rect(c,960*rng(),328+230*rng(),rng()*3,1,rng()>.5?'#25102033':'#ffd8aa1a')
  }
  // Treeline and stalls behind the dance circle.
  for(let i=0;i<100;i++){
    const x=960*rng(), y=268+rng()*49
    rect(c,x-2,y,4,325-y,'#151025')
    for(let j=0;j<6;j++)oval(c,x+rng()*58-29,y-36*rng(),8+rng()*25,15+rng()*29,'#0b1526')
  }
  for(let i=0;i<8;i++){
    const x=124*i-16
    const red=i%3
    rect(c,x,261,120,64,'#431925')
    rect(c,x+4,273,112,43,gradient(c,x,273,x,316,'#ffe996','#e77d3e','#fff5ba'))
    poly(c,red?'#bc322c':'#344b68',x-3,261,x+16,238,x+105,238,x+123,261)
    rect(c,x-3,261,126,20,red?'#fa4c3b':'#31537d')
    for(let j=0;j<7;j++){
      rect(c,x-3+18*j,269,17,10,'#ffe7c833')
      rect(c,x-3+18*j,276,1,6,'#681f32')
    }
    rect(c,x,316,120,13,'#4f1a24')
    glow(c,x+60,300,80,'#ffb73d',.43)
    for(let j=0;j<6;j++){
      const xx=x+14+j*18,yy=302+rng()*12
      oval(c,xx,yy,5,6,'#291629')
      rect(c,xx-6,yy+5,12,325-yy,'#261829')
    }
  }
  for(const x of [360,600]){
    rect(c,x-6,91,13,297,gradient(c,x-6,0,x+7,0,'#352228','#a4512a','#562a24'))
    rect(c,x-4,105,2,259,'#ffe78074')
  }
  for(let i=0;i<16;i++){
    rect(c,356+i*15.5,230,16,149,i%2===0?'#d6372b':'#fff1c3')
    rect(c,356+i*15.5,230,16,149,gradient(c,357+i*15.5,230,374+i*15.5,230,'#340f255e','#ffbf450d','#4f112688'))
  }
  rect(c,356,230,248,149,gradient(c,0,230,0,379,'#471725bf','#ffd07800','#200c24a6'))
  rect(c,336,222,288,15,gradient(c,0,222,0,237,'#ffcc69','#833324','#260f19'))
  rect(c,337,238,286,5,'#a1462c')
  for(let i=0;i<9;i++)rect(c,348+i*32,181,6,42,'#b2442a')
  rect(c,341,180,277,6,'#e46738')
  rect(c,425,103,107,117,'#3e211d')
  for(let i=0;i<9;i++)rect(c,430+11*i,107,10,109,i%2?'#971f14':'#ad3418')
  glow(c,479,114,170,'#ffae33',.59)
  for(let j=0;j<3;j++){
    const y=70+j*10
    poly(c,['#41141f','#9a1e19','#d63a1d'][j],319,y,355,51,605,51,641,y,630,y+6,330,y+6)
    rect(c,320,y,320,3,'#ffcf77')
  }
  for(let i=0;i<11;i++)lantern(c,341+i*28,109,10,i%2)
  for(const side of [-1,1])for(let j=0;j<3;j++){
    const head=480+side*(j?111:135),sag=[38,71,143][j],lift=[-128,-76,20][j]
    const curve=q=>[head+side*415*q,78+lift*q-47*q*q+sag*Math.sin(q*Math.PI)]
    for(let i=0;i<40;i++)line(c,'#100e1d',2,...curve(i/40),...curve((i+1)/40))
    for(let i=1;i<12;i++){
      const [x,y]=curve(i*.086)
      lantern(c,x,y+14+j*2,8+j*1.9,i%2===0)
    }
  }
  for(let j=0;j<7;j++)lantern(c,350+43*j,243,13,j%2)
  for(let j=0;j<80;j++){
    const x=960*rng(),y=322+9*rng()
    if(x>336&&x<624)continue
    oval(c,x,y-14,6,7,'#1b1626')
    rect(c,x-7,y-8,14,19,'#221429')
  }
}
function taiko(c,x,y,r){
  c.save();c.translate(x,y);c.scale(r/40,r/40)
  oval(c,0,0,41,41,'#361421')
  oval(c,0,0,38,38,'#d19558')
  oval(c,0,0,35,35,gradient(c,0,-35,0,35,'#fffcd4','#f8c483','#9e4b30'))
  for(let j=0;j<22;j++){
    oval(c,0,32,1.7,1.7,'#672824')
    c.rotate(tau/22)
  }
  for(let j=0;j<3;j++){
    c.rotate(tau/3)
    oval(c,0,-12,7.5,7.5,'#aa3329')
    c.beginPath();c.moveTo(-7,-12);c.quadraticCurveTo(8,-30,20,-2);c.quadraticCurveTo(11,-13,2,-5);c.fill()
  }
  c.restore()
}
// Tiny cel-shaded portraits are drawn once at high resolution. Separate
// front / back views let the nearest line turn toward the audience on beat.
function portrait(style,back) {
  const c=surface(240,240),woman=style!==2&&style!==4,band=style===5
  const skin='#ffe3bf',shade='#df916d',outline='#351829'
  const [dark,hair,shine,eyes]=[
    ['#4d1522','#af352a','#ff8245','#139997'],
    ['#100e2a','#262646','#6b6994','#6f6db3'],
    ['#362132','#663844','#be7260','#ac5628'],
    ['#351b3b','#572f5a','#bd708c','#4e5bb8'],
    ['#0b1126','#172b4b','#526486','#3384ac'],
    ['#321927','#762935','#d56943','#398b9f']
  ][style]
  c.translate(120,140);c.scale(5.5,5.5)
  c.lineCap='round';c.lineJoin='round'
  const patch=(data,fill,stroke,width=1)=>{
    const s=new Path2D(data)
    if(fill){c.fillStyle=fill;c.fill(s)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(s)}
  }
  if(woman){
    oval(c,6,-14,8.8,8.5,dark)
    oval(c,5,-15,8.2,7.1,hair)
    patch('M-2 -17 Q1 -24 10 -20 Q4 -20 0 -16 Z',shine)
    if(style!==1){
      patch('M10 -16 Q21 -17 18 -3 T21 7 Q13 8 12 1 Q11 5 15 8 Q5 7 8 -12Z',dark)
      patch('M9 -16 Q20 -15 17 -5 T18 6 Q13 3 14 -3 T9 -16',hair)
      patch('M11 -15 Q17 -14 16 -6 Q15 -12 11 -13Z',shine)
    }
  }
  oval(c,0,-1,13.8,15.3,dark)
  oval(c,-.7,-2,12.95,14,hair)
  patch('M-12 -5 Q-9 -18 5 -15 Q-7 -13 -12 -5',shine)
  if(!back){
    for(const dir of [-1,1])oval(c,dir*11,3,2.5,3.5,shade)
    patch('M-11 -4 Q-4 -16 10 -7 Q14 10 0 15 Q-12 11 -11 -4',gradient(c,0,-8,0,13,shade,skin,'#fff2d5'),outline,.6)
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1)
      oval(c,5.45,2.55,3.9,3.55,'#ffffed')
      oval(c,5.39,2.51,2.93,3.67,outline)
      oval(c,5.39,2.88,2.35,2.83,eyes)
      oval(c,5.35,1.74,1.34,2,outline)
      oval(c,4.38,1,1.17,1.17,'#ffffff')
      oval(c,6.1,4.74,.8,.45,'#fff7d3')
      patch('M1.8 1 Q4 -2.5 9 -1 L10.7 -2 L9.3 1 Q6 -1 1.8 2Z',outline)
      patch('M2 -2.7 Q6 -5 8 -3',null,dark,.7)
      oval(c,7.5,6.86,2.18,1.03,'#f7908075')
      c.restore()
    }
    patch('M-2.8 9 Q0 10 2.8 9 Q0 14 -2.8 9','#b4494e')
    patch('M-12 6 Q-16 -13 -3 -14 Q0 -14 1 -10 Q-3 -8 -6 -2 L-5 -6 Q-10 -4 -10 7 Z',hair)
    patch('M-2 -12 Q11 -17 13 -3 L10 9 Q11 0 5 -3 Q1 -5 0 -8 L0 -4 Q-7 -1 -9 -1 Q-2 -6 -2 -12',hair)
    patch('M-12 -8 Q-9 -12 -4 -12 Q-8 -10 -11 -5 M1 -11 Q6 -11 11 -6 Q5 -8 1 -11',shine)
    patch('M-11 -3 Q-8 2 -11 7 Q-12 9 -9 10 Q-13 11 -13 6Z M10 -6 Q14 -1 12 4 T10 11 Q12 5 10 -1 Z',dark)
  }else{
    patch('M-11 7 Q-2 14 10 7 Q5 16 -6 13Z',dark)
    patch('M-10 -5 Q-2 -12 9 -6 L4 -7 L4 -5 Q-2 -8 -10 -5',shine)
  }
  if(band)patch('M-14 -7 Q0 -11 14 -7 L14 -3 Q0 -6 -14 -3Z','#fff4de','#eeab70',.4)
  if(woman){
    c.translate(11,-10)
    const flower=style===1?'#fff3ed':style===0?'#ffac57':'#ff72a1'
    for(let i=0;i<5;i++){c.rotate(tau/5);oval(c,0,3,2.48,3,flower)}
    oval(c,0,0,2.15,2.15,'#a53129');oval(c,0,0,1.55,1.55,'#fff89a')
    line(c,'#ffd174',.6,1,4,1,12)
    oval(c,1,12,1.04,1.49,'#ffd174')
  }
  return c.canvas
}
function drummer(c,t,head){
  c.save()
  const ph=t/beat*tau
  const y=156-2*Math.cos(ph)
  rect(c,513,y+19,32,48,'#123861')
  c.drawImage(head,506,y-20,47,47)
  for(let i=0;i<2;i++){
    const x=501+i*6,yy=y+17+i*9+Math.sin(ph+i*2.2)*9
    line(c,'#194876',14,518+17*i,y+26,x,yy)
    line(c,'#ffca88',7,x,yy,x-4,yy)
    line(c,'#ffde9e',4,x-4,yy,x-32,yy+4-23*Math.sin(ph+i*2.2))
  }
  taiko(c,467,181,38)
  c.restore()
}
function dancer(c,x,y,scale,phase,idx,back,heads){
  const style=idx%5
  const cloth=['#d8394f','#56cfe8','#eee4cb','#6261a2','#24508d'][style]
  const trim=['#a61f38','#1e6885','#ae8179','#46346f','#132044'][style]
  const flower=['#ffd695','#f0fff5','#6280a4','#ecbfff','#e2edff'][style]
  const obi=['#ffc456','#e43d49','#a62135','#f2b055','#e2bf80'][style]
  const female=style!==4&&style!==2
  c.save()
  c.translate(x,y);c.scale(scale,scale)
  oval(c,0,1,28,6,'#28132487')
  const step=Math.sin(phase*Math.PI)
  const bob=Math.abs(step)*3
  for(let i=-1;i<=1;i+=2){
    const fx=i*(7+step*7),fy=Math.min(0,i*step)*9
    line(c,'#eed1b1',6,i*6,-21,fx,fy-3)
    rect(c,fx-5,fy-4,13,4,'#1a1421')
    rect(c,fx-5,fy-6,12,2,'#f9d98c')
  }
  c.translate(step*4,bob-3)
  c.rotate(step*.054)
  const clap=clamp(1-Math.abs((phase+.5)%2-.5)*2.6)
  const reach=Math.sin(phase*Math.PI/2)
  function arm(dir){
    const dr=dir*(23+8*step)
    const ex=dr*(1-.4*clap),ey=-57-dir*reach*16-clap*8
    const hx=(1-clap)*(dr+dir*10+reach*8)+dir*clap*2,hy=ey-18-7*reach*dir
    poly(c,trim,dir*9,-65,ex+dir*3,ey-7,ex+dir*3,ey+23,dir*8,-41)
    poly(c,cloth,dir*9,-65,ex+dir*6,ey-7,ex+dir*3,ey+18,dir*8,-47)
    oval(c,ex,ey+5,2,2,flower)
    line(c,'#f2ae6d',6,ex,ey,hx,hy)
    oval(c,hx,hy,3.75,5.5,'#ffc983')
  }
  if(back){arm(-1);arm(1)}
  poly(c,trim,-14,-63,11,-65,15,-8,-15,-7)
  poly(c,cloth,-12,-63,11,-65,12,-8,-12,-8)
  for(let j=0;j<7;j++){
    const fx=(j*7%17)-9,fy=-56+j*7
    for(let k=0;k<4;k++){
      oval(c,fx+1.4*Math.cos(k*1.57),fy+1.4*Math.sin(k*1.57),1,1,flower+'c4')
    }
  }
  line(c,flower,3,-7,-65,5,-46);line(c,trim,4,9,-65,-7,-46)
  rect(c,-13,-46,26,10,obi)
  rect(c,-13,-40,26,2,'#8026429c')
  if(back&&female){
    poly(c,obi,-15,-50,13,-32,15,-49,-14,-33)
    rect(c,-5,-45,10,10,'#9d293e')
  }
  rect(c,-5,-72,10,9,'#dc915e')
  c.drawImage(heads[style][back?1:0],-22,-106,44,44)
  if(!back){arm(-1);arm(1)}
  c.restore()
}
function dance({sfx,finish,hint,liveStage=false}){
  const square=liveStage?null:surface()
  if(square)yagura(square)
  const heads=liveStage?null:Array.from({length:5},(_,i)=>[portrait(i,false),portrait(i,true)])
  const drummerFace=liveStage?null:portrait(5,false)
  function drawSquare(c,t){
    c.drawImage(square.canvas,0,0)
    c.lineCap='round';drummer(c,t,drummerFace)
    const people=[]
    for(let i=0;i<20;i++){
      const a=i*tau/20+t*.133
      const x=480+371*Math.cos(a),y=392+65*Math.sin(a)
      if(y<352&&Math.abs(x-480)<146)continue
      people.push({x,y,i})
    }
    people.sort((a,b)=>a.y-b.y)
    for(const {x,y,i} of people){
      const phase=t/beat+i*.008
      // Dancers pivot together for four beats, then turn back to the tower.
      const turn=Math.cos(phase*tau/8)
      const near=y>373
      const width=near?.29+.71*clamp(Math.abs(turn)*4):1
      c.save();c.translate(x,y);c.scale(width,1)
      dancer(c,0,0,.76+(y-327)*.005,phase,i,near&&turn<0,heads)
      c.restore()
    }
  }
  const notes=Array.from({length:12},(_,i)=>({t:beat*(4+i*2),points:0}))
  let done=false,points=60,lastHit=-1,call='',lastTouch=-1,streak=0,high=0,previous=-2
  return {
    pointer(kind,x,y,t){
      if(done||kind!=='down'||t-lastTouch<.15)return
      lastTouch=t
      const n=notes.find(note=>Math.abs(note.t-t)<=.28)
      if(!n||n.points)return
      const exact=Math.abs(n.t-t)<.125
      n.points=exact?20:10
      const hitIndex=notes.indexOf(n)
      streak=previous===hitIndex-1?streak+1:1
      previous=hitIndex;high=Math.max(high,streak)
      points+=n.points
      call=exact?'あっぱれ！ ＋20':'いいね！ ＋10'
      lastHit=t
      sfx('clap')
    },
    draw(c,t){
      if(done)return
      syncDance(t)
      c.save()
      if(liveStage)c.clearRect(0,0,960,600)
      else drawSquare(c,t)
      const count=notes.filter(n=>n.points>0).length
      const pulse=(t/beat)%1
      rect(c,0,462,960,138,gradient(c,0,462,0,560,'#13092600','#0a0b27fc'))
      line(c,'#fff5b273',1,63,507,897,507)
      for(let j=0;j<8;j++){
        const dx=(j+pulse)*54
        for(const sign of [-1,1])oval(c,480+dx*sign,507,2.3,2.3,'#ffdaa3')
      }
      const next=notes.find(n=>n.t>t-.28&&!n.points)
      taiko(c,480,507,37+(1-pulse)**4*5)
      if(next){
        const diff=clamp(next.t-t,0,1.2)
        const r=40+58*diff
        oval(c,480,507,r,r,'#351628',8)
        oval(c,480,507,r,r,'#ffdf6b',5)
        if(diff<.18)glow(c,480,507,66,'#ffce3b',.58)
      }
      for(const n of notes){
        const off=n.t-t
        if(off<-.28||off>3.3||n.points)continue
        for(const sign of [-1,1]){
          const dx=sign*(40+clamp(off,0,3.3)*118)
          oval(c,480+dx,507,13,13,'#ffd874')
          oval(c,480+dx,507,8,8,'#e64428')
        }
      }
      if(t-lastHit<.62){
        const e=(t-lastHit)/.62
        c.globalAlpha=clamp((1-e)*3)
        glow(c,480,507,133,'#ffd348',.5*(1-e))
        for(let j=0;j<21;j++){
          const a=tau*j/21
          rect(c,480+Math.cos(a)*(40+103*e),507+Math.sin(a)*(40+103*e),4,5,'#ffda61')
        }
        const y=(liveStage?91:287)-35*e
        c.beginPath()
        if(c.roundRect)c.roundRect(323,y,314,56,28)
        else c.rect(323,y,314,56)
        c.fillStyle='#190c28df';c.fill()
        c.strokeStyle='#ffdc74af';c.lineWidth=1.6;c.stroke()
        text(c,480,y+39,call,31,'#ffdc74')
        c.globalAlpha=1
      }
      // A pair of small paper streamers for every third consecutive clap.
      // Bounded to a single beat and away from the concentric timing cue.
      const life=t-lastHit
      if(streak&&streak%3===0&&life<1.1){
        c.save()
        c.globalAlpha=clamp(2-life*1.86)
        for(let j=0;j<48;j++){
          const s=j%2?1:-1,u=life*(.78+(j%7)*.05),a=j*2.4
          c.save()
          c.translate(480+s*(413-u*(78+155*Math.cos(a))),350-u*(720+151*Math.sin(a))+770*u*u)
          c.rotate(a+u*7)
          rect(c,0,0,12*Math.cos(a+u*4),6,['#ff808b','#ffa75b','#ffe686','#8cfff2'][j%4])
          c.restore()
        }
        text(c,480,60,streak+' 連続！',31,'#ffdf89')
        c.restore()
      }
      const caption=t<1.7?'太鼓と輪が重なったらタップ':t<15.97?'音頭に合わせて手拍子！':'ご参加ありがとう！'
      hint?.(life<.58?call:caption,'手拍子 '+count+' / 12 回　'+points+' pt')
      hud(c,'成功 '+count+' / 12',points+' pt',caption)
      c.restore()
      if(t>=shows.bon.duration){
        done=true
        finish(points,'手拍子 '+count+' / 12 回成功　最高 '+high+' 連続')
      }
    }
  }
}
export function createShow(id,api){
  const show=id==='bon'?dance(api):fireworks(api)
  performanceMode(id)
  return {...show,dispose(){performanceMode('')}}
}
