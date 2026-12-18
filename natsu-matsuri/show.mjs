import {beat,performanceMode,syncDance} from './sound.mjs'

export const shows={
  bon:{how:'金の輪が太鼓と重なる拍で、画面をタップして踊ろう。',max:300,duration:16.8},
  fire:{how:'花火を眺めよう。夜空の好きな場所をタップして5発追加！',max:400,duration:21}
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
function fireworks({sfx,finish}){
  const sky=surface(),water=surface(960,436),trails=surface(960,437),haze=surface(192,88),rnd=seeded(386)
  const light=colors.map(starSprite)
  const flights=[],particles=[],puffs=[]
  let completed=false,last=0,bonus=0,lastTap=-2
  backdrop(sky)
  // Launch time, burst position, radius, primary colour and pattern.
  const program=[
    [0,478,174,173,0,0],
    [1.66,258,221,125,1,1],[2.04,674,183,145,2,1],
    [3.63,390,168,153,3,2],[4.26,625,213,121,4,0],
    [5.88,204,262,102,5,3],[6.18,746,262,102,5,3],[6.5,474,149,162,0,4],
    [8.62,310,195,137,7,2],[9.03,639,199,126,1,2],
    [10.35,485,172,178,6,1],[11.57,168,243,123,4,0],[11.85,806,244,125,3,0],
    [12.9,345,194,146,1,3],[13.2,620,208,127,2,3],
    [14.37,484,153,138,0,4],
    [15.82,132,213,125,1,2],[16.05,798,194,141,1,2],
    [16.43,306,201,122,3,0],[16.6,656,202,122,3,0],
    [17,452,192,190,4,1],[17.4,213,228,135,0,4],[17.6,733,209,144,0,4],
    [17.99,480,138,178,6,4]
  ]
  function launch(t,x,y,r,k,pattern,extra=false){
    const dx=x+(rnd()-.5)*102
    const flight=.7+(353-y)*.0019
    flights.push({t,x,y,r,k,pattern,dx,flight,extra})
    sfx('launch',r/200,(x-480)/710)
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
      const d=r*(.96+.08*rnd())*(shell===0?1:shell===1?.61:.3)
      const ring=pattern===2 && shell===0
      const dx=(ring?1:radius)*d*Math.cos(a),dy=(ring?.68:radius)*d*Math.sin(a)+(ring?dx*.32:0)
      let hue=shell===0?k:shell===1?(k===0?1:k===1?4:6):0
      if(pattern===3&&shell===0)hue=(i%2===0)?k:6
      if(willow)hue=shell===0?k:0
      particles.push({x,y,t:now,age:0,dx,dy,hue,pattern,
        gravity:(willow?30:18)+rnd()*9,life:(willow?1.8:1.06)+rnd()*.76,
        spin:rnd()*tau,size:rnd()*6+11,px:x,py:y})
    }
    for(let j=0;j<15;j++)puffs.push({x:x+(rnd()-.5)*r*1.3,y:y+(rnd()-.5)*r,t:now,r:32+r*rnd()*.46,k})
    if(f.extra)puffs.push({x,y,t:now,earned:true})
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
      if(p.earned){
        if(age>.72)puffs.splice(i,1)
        continue
      }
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
  return {
    pointer(kind,x,y,t){
      if(kind!=='down'||completed||bonus>=5||t-lastTap<.38||t>18.85||y>459)return
      lastTap=t
      launch(t,clamp(x,59,901),clamp(y,93,335),91+22*rnd(),[1,2,4,3,5][bonus],bonus,true)
      bonus++
    },
    draw(c,t){
      if(completed)return
      const dt=Math.max(0,t-last)
      last=t
      while(program.length&&program[0][0]<=t)launch(...program.shift())
      c.save()
      c.drawImage(sky.canvas,0,0)
      drawStars(c,t,dt)
      drawWater(c,t)
      for(const p of puffs)if(p.earned){
        const age=t-p.t
        c.save()
        c.globalAlpha=clamp((.72-age)*5)
        c.shadowBlur=6;c.shadowColor='#180624'
        text(c,p.x,p.y+41-age*104,'＋40',31,'#fff6bc')
        c.restore()
      }
      hud(c,'自分の花火 '+bonus+' / 5',Math.ceil(Math.max(0,21-t))+' 秒',t>18.85?'フィナーレ　しだれ柳':bonus===5?'特等席で眺めよう':'空をタップして花火を打ち上げよう')
      c.restore()
      if(t>=21){
        completed=true
        finish(200+40*bonus,'花火を鑑賞　追加 '+bonus+' 発')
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
function drummer(c,t){
  c.save()
  const ph=t/beat*tau
  const y=156-2*Math.cos(ph)
  rect(c,513,y+19,32,48,'#123861')
  oval(c,529,y+7,14,16,'#ee9c62');oval(c,529,y-2,15,11,'#18121d')
  rect(c,513,y-2,32,5,'#fff0bd')
  for(let i=0;i<2;i++){
    const x=501+i*6,yy=y+17+i*9+Math.sin(ph+i*2.2)*9
    line(c,'#194876',14,518+17*i,y+26,x,yy)
    line(c,'#ffca88',7,x,yy,x-4,yy)
    line(c,'#ffde9e',4,x-4,yy,x-32,yy+4-23*Math.sin(ph+i*2.2))
  }
  taiko(c,467,181,38)
  c.restore()
}
function dancer(c,x,y,scale,phase,idx,back){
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
  oval(c,0,-79,12,14,'#ffc48a')
  oval(c,0,-85,13,10,'#1f1623')
  if(female){
    oval(c,-4,-94,8,7,'#1a1420')
    oval(c,-11,-89,5,4,'#fc714c')
    oval(c,-10,-89,2,2,'#ffef88')
  }
  if(back)oval(c,0,-77,12.5,11,'#1d1521')
  else{
    line(c,'#211422',2,-6,-79,-4,-79);line(c,'#211422',2,3,-79,5,-79)
    line(c,'#bb4933',1.3,-2,-72,1,-71,3,-72)
    oval(c,7,-75,2,1,'#de8961')
    arm(-1);arm(1)
  }
  c.restore()
}
function dance({sfx,finish}){
  const square=surface()
  yagura(square)
  const notes=Array.from({length:12},(_,i)=>({t:beat*(4+i*2),points:0}))
  let done=false,points=60,lastHit=-1,call='',lastTouch=-1
  return {
    pointer(kind,x,y,t){
      if(done||kind!=='down'||t-lastTouch<.15)return
      lastTouch=t
      const n=notes.find(note=>Math.abs(note.t-t)<=.28)
      if(!n||n.points)return
      const exact=Math.abs(n.t-t)<.125
      n.points=exact?20:10
      points+=n.points
      call=exact?'あっぱれ！ ＋20':'いいね！ ＋10'
      lastHit=t
      sfx('clap')
    },
    draw(c,t){
      if(done)return
      syncDance(t)
      c.save();c.drawImage(square.canvas,0,0)
      c.lineCap='round';drummer(c,t)
      const people=[]
      for(let i=0;i<20;i++){
        const a=i*tau/20+t*.133
        const x=480+371*Math.cos(a),y=392+65*Math.sin(a)
        if(y<352&&Math.abs(x-480)<146)continue
        people.push({x,y,i})
      }
      people.sort((a,b)=>a.y-b.y)
      for(const {x,y,i} of people)dancer(c,x,y,.72+(y-327)*.0047,t/beat+i*.008,i,y>373)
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
        rect(c,323,287-35*e,314,56,'#220f2dc4')
        text(c,480,326-35*e,call,31,'#ffdc74')
        c.globalAlpha=1
      }
      const caption=t<1.7?'太鼓と輪が重なったらタップ':t<15.97?'音頭に合わせて手拍子！':'ご参加ありがとう！'
      hud(c,'成功 '+count+' / 12',points+' pt',caption)
      c.restore()
      if(t>=shows.bon.duration){
        done=true
        finish(points,'手拍子 '+count+' / 12 回成功')
      }
    }
  }
}
export function createShow(id,api){
  const show=id==='bon'?dance(api):fireworks(api)
  performanceMode(id)
  return {...show,dispose(){performanceMode('')}}
}
