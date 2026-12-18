import {drawUnit} from './units.mjs'
import {sfx} from './sound.mjs'

const scenes=new Image(), faces=new Image()
scenes.src='art/scenes.webp'
faces.src='art/heroes.webp'
const clamp=x=>Math.min(1,Math.max(x,0))
const curve=x=>clamp(x)**2*(3-2*clamp(x))
const tau=Math.PI*2
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function ellipse(c,x,y,w,h,color,stroke=0) {
  c.beginPath(); c.ellipse(x,y,w,h,0,0,tau)
  if(stroke){ c.lineWidth=stroke;c.strokeStyle=color;c.stroke() }
  else {c.fillStyle=color;c.fill()}
}
function glow(c,x,y,r,color,alpha) {
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#fffee9');g.addColorStop(.23,color);g.addColorStop(1,color+'00')
  c.save();c.globalAlpha*=clamp(alpha);c.globalCompositeOperation='lighter'
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function title(c,str,x,y,size,color='#ffedb7',font='Flag,serif') {
  c.save();c.textAlign='center';c.font=size+'px '+font;c.strokeStyle='#031126dd';c.lineJoin='round'
  c.lineWidth=7;c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y);c.restore()
}
function star(c,x,y,r,color='#fffddd'){
  c.fillStyle=color;c.beginPath()
  for(let j=0;j<8;j++){
    const a=j*tau/8
    c.lineTo(x+Math.cos(a)*r*(j%2?.18:1),y+Math.sin(a)*r*(j%2?.19:1.42))
  }
  c.closePath();c.fill()
}
function burst(c,x,y,t,col,heal,power) {
  if(t<0||t>1)return
  c.save(); c.globalAlpha=1-curve(t)
  glow(c,x,y,(heal?240:330)*power,col,reduced?.33:1-t)
  if(!heal) {
    const r=(32+150*Math.sqrt(t))*power
    ellipse(c,x,y,r,r,col,7*(1-t)+.5)
    ellipse(c,x,y,r*.8,r*.8,'#fff8c0',3)
  }
  const total=reduced?12:42
  for(let i=0;i<total;i++){
    const a=i*2.399, v=(3+i*37%19)*power
    const dx=Math.cos(a),dy=Math.sin(a),d=v*(1-(1-t)**4)*16
    const px=heal?x+dx*v*6:x+dx*d, py=heal?y+100-(t*300+17*i)%335:y+dy*d+140*t*t
    if(heal||i%4===0)star(c,px,py,4+9*Math.sin(t*Math.PI),i%3?col:'#ffffeb')
    else {
      c.strokeStyle=i%3?'#fff9b3':col;c.lineWidth=3+v/5
      c.beginPath();c.moveTo(px,py);c.lineTo(px-dx*v*2,py-dy*v*2);c.stroke()
    }
  }
  c.restore()
}
function sigil(c,x,y,p,col){
  if(p<=0||p>=1)return
  c.save();c.translate(x,y);c.scale(1,.34);c.rotate(p*1.9);c.globalCompositeOperation='lighter'
  c.globalAlpha=Math.sin(p*Math.PI)*.86
  const r=145+32*curve(p*4)
  ellipse(c,0,0,r,r,col,4);ellipse(c,0,0,r-10,r-10,'#ffe1ab',3)
  for (let i=0;i<8;i++){
    c.rotate(tau/8);star(c,0,r,10);c.strokeStyle=col;c.lineWidth=3
    c.beginPath();c.moveTo(0,r-11);c.lineTo((r-11)*.707,-(r-11)*.707);c.stroke()
  }
  c.restore()
}
function crescent(c,x,y,t,col,f,power){
  if(Math.abs(t)>.25)return
  c.save();c.translate(x,y);c.scale(f*power,power);c.rotate(.52+t*1.8)
  c.globalAlpha=clamp((.23-t)*5)*clamp((t+.24)*6);c.globalCompositeOperation='lighter'
  for(let i=0;i<3;i++) {
    c.fillStyle=i===2?'#fffdee':col;c.globalAlpha*=.85
    c.beginPath();c.moveTo(-325,110+i*7);c.bezierCurveTo(-110,110,67,19,145,-196)
    c.quadraticCurveTo(80+i*15,126+i*8,-325,110+i*7);c.fill()
    c.translate(0,12)
  }
  c.restore()
}
function bar(c,u,left,hp) {
  const x=left?52:890,col=u.side?'#ff907a':'#86dfff'
  title(c,u.name,x+92,73,36,col)
  title(c,Math.ceil(hp)+' / '+u.maxHp,x+292,73,34,'#fffbe0','Georgia,serif')
  c.fillStyle='#021121';c.strokeStyle='#eac77e';c.lineWidth=2;c.fillRect(x,94,378,18);c.strokeRect(x,94,378,18)
  c.fillStyle=col;c.fillRect(x+3,97,372*hp/u.maxHp,12)
}
function cutIn(c,u,p,face,col) {
  if(!faces.naturalWidth||p<=0||p>=1)return
  c.save()
  c.globalAlpha=clamp(p*8)*clamp((1-p)*6)
  c.translate(face===1?0:1320,0);c.scale(face,1)
  c.translate(-280*(1-curve(p*5)),0)
  c.beginPath();c.moveTo(-20,157);c.lineTo(931,157);c.lineTo(605,432);c.lineTo(-20,432);c.closePath()
  c.strokeStyle='#fff0b0';c.lineWidth=9;c.stroke();c.clip()
  const g=c.createLinearGradient(0,0,750,0);g.addColorStop(0,col);g.addColorStop(1,'#0d1735')
  c.fillStyle=g;c.fillRect(0,155,970,300)
  const index=['lena','kai','mira','boss'].indexOf(u.kind)
  const n=faces.naturalWidth/2
  c.drawImage(faces,index%2*n,Math.floor(index/2)*n,n,n,-38,294-[.34,.35,.36,.41][index]*754,754,754)
  const fade=c.createLinearGradient(418,0,690,0);fade.addColorStop(0,'#081f4200');fade.addColorStop(1,'#081f42')
  c.fillStyle=fade;c.fillRect(416,155,570,281)
  c.save()
  c.globalAlpha*=.47;c.fillStyle=col
  for(let i=0;i<48;i++)c.fillRect((i*107+p*450)%950,158+(i*51)%271,28+i*37%160,1+i%2)
  c.restore()
  c.translate(570,0);c.scale(face,1)
  star(c,0,215,20)
  title(c,u.name,0,283,41)
  title(c,u.skill,0,353,53,'#fffcee')
  c.restore()
}
const ranged=u=>['kai','archer','mira'].includes(u.kind)
const noise=u=>u.kind==='mira'?'magic':ranged(u)?'arrow':'slash'

// The same forecast that resolves the order drives every impact and HP gauge.
export function encounter(s,order,result) {
  const find=id=>s.units.find(u=>u.id===id)
  const a=find(order.id),special=order.type==='skill',heal=special&&a.kind==='mira'
  const impacts=result.effects.filter(e=>!e.counter&&(heal?e.delta>0:e.delta<0))
  const b=find(impacts.find(e=>e.id===order.target)?.id||impacts[0].id)
  const self=a===b
  const counter=result.effects.find(e=>e.counter)
  const first=special?1.25:.83,second=first+.94
  const duration=1000*((counter?second:first)+.78)
  const members=[a,b],facing=a.side?-1:1
  const color=heal?'#56ffb2':a.kind==='kai'?'#77ffcb':a.side?'#ff5a3b':'#44bcff'
  const cues=[[special?.03:.27,special?'magic':noise(a)],[first,heal?'heal':b.hp+impacts[0].delta<=0?'kill':'hit']]
  if(special&&!heal)cues.push([first-.22,noise(a)])
  if(counter)cues.push([second-.32,noise(b)],[second,'hit'])
  let prev=-1
  function render(c,t) {
    for(const [at,id] of cues)if(prev<at&&t>=at)sfx(id)
    prev=t
    const hit=counter&&t>first+.47?second:first,rev=hit===second,source=rev?b:a
    const dt=t-hit,dir=rev?-facing:facing,ink=rev?(b.side?'#ff6d43':'#52d9ff'):color
    const from=self?660:660-dir*358,to=self?660:660+dir*358,ground=612,impact=ground-105
    const power=special?1.28:1
    const shake=reduced||heal?0:Math.sin(dt*118)*clamp(1-dt*5)*(dt>0?10:0)
    c.save();c.fillStyle='#071122';c.fillRect(0,0,1320,840)
    c.translate(shake,0)
    if(scenes.naturalWidth){
      const h=scenes.naturalHeight/3
      c.drawImage(scenes,0,s.stage*h+2,scenes.naturalWidth,h-4,-12,140,1344,568)
    }
    c.fillStyle=special?'#030d285c':'#0b0a2117';c.fillRect(-12,140,1344,570)
    c.fillStyle='#ffe3a5';c.fillRect(-12,138,1344,2);c.fillRect(-12,708,1344,2)
    for(let i=0;i<48;i++){
      const x=(i*97+t*44)%1360,y=695-(i*79+t*21)%534
      glow(c,x,y,6+i%6,'#ffcd62',.7)
    }
    const rangedHit=ranged(source)
    const lunge=rangedHit?0:curve((dt+.51)/.43)*(1-curve((dt-.065)/.37))
    const sx=from+dir*505*lunge
    const emit=dt+(rangedHit?.26:0)
    if(special){sigil(c,from,ground,t/1.64,ink);if(heal)sigil(c,to,ground,(t-.62)/1.34,ink)}
    for(const i of [rev?0:1,rev?1:0]){
      if(i===1&&self)continue
      const actor=members[i],striking=rev?i===1:i===0
      const p=clamp((emit+.32)/.6)
      const hurt=!striking&&!heal&&dt>=0&&dt<.38
      const x=striking?sx:to+(hurt?dir*39*Math.sin(dt/.38*Math.PI):0)
      const change=i?(impacts.find(e=>e.id===b.id)?.delta||0):(counter?.delta||0)
      const elapsed=t-(i?first:second)
      const drop=actor.hp+change<=0?curve((elapsed-.1)/.36):0
      let action=hurt?'hurt':'idle'
      if(striking&&p>0&&p<1)action=source.kind==='mira'?'cast':'attack'
      else if(striking&&lunge>.02)action='walk'
      c.save();c.globalAlpha=1-drop
      // Rank-and-file units fight as a formation. Each extra soldier represents
      // one further third of HP, and peels away at the actual point of impact.
      if(actor.leader){
        const f=i?-facing:facing
        for(let rank=2;rank>0;rank--){
          const before=actor.hp>actor.maxHp*rank/3?1:0,after=actor.hp+change>actor.maxHp*rank/3?1:0
          const amount=before+(after-before)*curve((elapsed-.08)/.36)
          const fx=x-f*(rank*96+(1-amount)*43),fy=ground-(rank===2?41:62)
          c.save();c.globalAlpha*=amount
          ellipse(c,fx,fy,77,15,'#040c2466')
          drawUnit(c,actor,fx,fy,164,t+rank*.23,{face:f,action,progress:clamp(p-rank*.034)})
          c.restore()
        }
      }
      ellipse(c,x,ground-3,128,20,'#08111f75');ellipse(c,x,ground,90,14,'#040a1f91')
      drawUnit(c,actor,x,ground,218,t,{face:i?-facing:facing,action,progress:hurt?clamp(dt/.38):p})
      c.restore()
    }
    if(rangedHit&&!self&&dt>=-.31&&dt<0) {
      const p=clamp((dt+.31)/.31)
      for(let j=special&&!heal?-2:0;j<=(special&&!heal?2:0);j++){
        const x=from+dir*(110+606*p),y=impact+(j*31-42)*Math.sin(Math.PI*p)-(source.kind==='mira'?90*(1-p):0)
        c.save();c.translate(x,y);c.scale(dir,1);c.rotate((j*31-42)*.005*Math.cos(p*Math.PI))
        const g=c.createLinearGradient(-210,0,0,0);g.addColorStop(0,ink+'00');g.addColorStop(1,ink)
        c.fillStyle=g;c.fillRect(-210,-7,210,14)
        glow(c,0,0,source.kind==='mira'?88:34,ink,1)
        if(source.kind!=='mira'){
          c.fillStyle='#fffbdd';c.fillRect(-99,-2,99,4);c.beginPath();c.moveTo(15,0);c.lineTo(-14,-10);c.lineTo(-14,10);c.fill()
        }else star(c,0,0,26)
        c.restore()
      }
    }
    if(!rangedHit)crescent(c,to,impact,dt,ink,dir,power)
    burst(c,to,impact,dt/.72,ink,heal,power)
    if(dt>=0) {
      const delta=rev?counter.delta:impacts.find(e=>e.id===b.id).delta
      const y=362-80*curve(dt/.5)
      title(c,(delta>0?'+':'−')+Math.abs(delta),to,y,86,heal?'#93ffad':'#fff0a1','Georgia,serif')
    }
    if(special)cutIn(c,a,t/.72,facing,ink)
    c.restore()
    if(!self)bar(c,a,!a.side,a.hp+(counter?.delta||0)*curve((t-second)*6))
    else title(c,'回復',210,90,40,'#abffd4')
    bar(c,b,!!a.side,b.hp+impacts.find(e=>e.id===b.id).delta*curve((t-first)*6))
    title(c,rev?'反撃':special?a.skill:'攻撃',660,90,49,rev?ink:'#ffdf91')
    const list=rev?[counter]:impacts
    title(c,list.map(e=>find(e.id).name+' '+(e.delta>0?'+':'−')+Math.abs(e.delta)).join('　／　'),660,786,list.length>3?25:33,heal?'#a1ffcb':'#ffefce')
  }
  return {duration,render}
}
