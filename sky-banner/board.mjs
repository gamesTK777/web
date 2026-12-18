import { drawUnit } from './units.mjs'

const TAU=Math.PI*2
const clamp=v=>Math.max(0,Math.min(1,v))
const mix=(a,b,t)=>a+(b-a)*t
const teams=[
  {deep:'#172956',plate:'#102240',body:'#176bea',light:'#57ecff',shine:'#cdffff'},
  {deep:'#49172c',plate:'#381229',body:'#cc2740',light:'#ff7955',shine:'#ffe1a9'}
]
const spent={deep:'#222638',plate:'#252433',body:'#556876',light:'#b3c5ce',shine:'#f4ecdf'}
const gold='#ffd76d', ivory='#fff9da', mint='#67ffbf', coral='#ff7756'
const neighbours=[[0,-1],[1,0],[0,1],[-1,0]]

function path(c,points,close=false) {
  c.beginPath()
  c.moveTo(points[0].x,points[0].y)
  for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y)
  if(close)c.closePath()
}
function stroke(c,color,w=1) {
  c.lineWidth=w
  c.strokeStyle=color
  c.stroke()
}
function fill(c,color) {
  c.fillStyle=color
  c.fill()
}
function tint(c,color,alpha) {
  const save=c.globalAlpha
  c.globalAlpha*=alpha
  fill(c,color)
  c.globalAlpha=save
}
function oval(c,x,y,rx,ry,color) {
  c.beginPath()
  c.ellipse(x,y,rx,ry,0,0,TAU)
  if(color)fill(c,color)
}
function gleam(c,x,y,r,color) {
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color)
  g.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=g
  c.fillRect(x-r,y-r,r*2,r*2)
}
function line(c,x,y,xx,yy,color,w=1) {
  c.beginPath()
  c.moveTo(x,y)
  c.lineTo(xx,yy)
  stroke(c,color,w)
}
function jewel(c,x,y,w,h,color,outline) {
  c.beginPath()
  c.moveTo(x,y-h)
  c.lineTo(x+w,y)
  c.lineTo(x,y+h)
  c.lineTo(x-w,y)
  c.closePath()
  fill(c,color)
  if(outline)stroke(c,outline,1.5)
}
function corners(terrain,x,y,d=.5) {
  return [terrain.point(x-d,y-d),terrain.point(x+d,y-d),
          terrain.point(x+d,y+d),terrain.point(x-d,y+d)]
}

// Shared edges stay dim; only the outside of a connected area gets a bright rim.
function movement(c,terrain,moves,palette,time) {
  const legal=new Set(moves.map(({x,y})=>y*16+x))
  const edges=[]
  for(const {x,y} of moves) {
    const face=corners(terrain,x,y,.476)
    path(c,face,true)
    const shade=c.createLinearGradient(face[0].x,face[0].y,face[3].x,face[3].y)
    shade.addColorStop(0,palette.deep+'69')
    shade.addColorStop(.82,palette.body+'83')
    shade.addColorStop(1,palette.light+'94')
    fill(c,shade)
    stroke(c,palette.light+'bd',1.55)
    const boundary=corners(terrain,x,y)
    neighbours.forEach(([dx,dy],i)=>{
      if(!legal.has((y+dy)*16+x+dx))edges.push([boundary[i],boundary[(i+1)%4]])
    })
  }
  c.beginPath()
  for(const [a,b] of edges){
    c.moveTo(a.x,a.y); c.lineTo(b.x,b.y)
  }
  stroke(c,palette.deep+'91',6)
  stroke(c,palette.light,3.7)
  c.save()
  c.globalAlpha*=.57+Math.sin(time*4)*.34
  stroke(c,palette.shine,2.5)
  c.restore()
}

function frame(c,terrain,cell,color,time,strong) {
  const pulse=Math.sin(time*5)
  const face=corners(terrain,cell.x,cell.y,strong ? .45+pulse*.018 : .475)
  path(c,face,true)
  tint(c,color,(strong ? .19 : .13)+pulse*.04)
  stroke(c,color+'cc',1.6)
  c.beginPath()
  for(let i=0;i<4;i++) {
    const a=face[i],b=face[(i+1)%4],d=face[(i+3)%4]
    c.moveTo(mix(a.x,b.x,.21),mix(a.y,b.y,.21))
    c.lineTo(a.x,a.y)
    c.lineTo(mix(a.x,d.x,.24),mix(a.y,d.y,.24))
  }
  stroke(c,'#322032b0',strong?8:5)
  stroke(c,color,strong?5:3)
  if(strong)stroke(c,ivory,1.8)
}

function place(u,view) {
  const walk=view.walk
  if(walk?.id===u.id && walk.path.length===1)return walk.path[0]
  if(walk?.id===u.id && walk.path.length>1) {
    const p=clamp(walk.progress)*(walk.path.length-1)
    const n=Math.min(Math.floor(p),walk.path.length-2)
    const a=walk.path[n],b=walk.path[n+1]
    return {x:mix(a.x,b.x,p-n),y:mix(a.y,b.y,p-n),walking:true,
      dx:b.x-a.x,dy:b.y-a.y}
  }
  if(view.selected===u.id && view.dest) return view.dest
  return u
}

function banner(c,x,y,active) {
  c.save()
  c.translate(x,y)
  c.beginPath()
  c.moveTo(-12,-6); c.lineTo(-5,-2); c.lineTo(0,-10);c.lineTo(5,-2)
  c.lineTo(12,-6);c.lineTo(9,6);c.lineTo(-9,6);c.closePath()
  stroke(c,'#301524',4)
  fill(c,active?gold:spent.light)
  line(c,-8,3,8,3,active?'#aa5513':'#596879',2)
  jewel(c,0,-2,2.7,3.8,active?'#f3492b':'#7d939c')
  line(c,-8,5,8,5,ivory,1.5)
  c.restore()
}

function status(c,x,y,guard) {
  if(guard) {
    c.beginPath()
    c.moveTo(x,y-11);c.lineTo(x+10,y-7);c.lineTo(x+8,y+5)
    c.lineTo(x,y+12);c.lineTo(x-8,y+5);c.lineTo(x-10,y-7)
    c.closePath()
    stroke(c,'#14213b',5)
    fill(c,'#2672b7')
    stroke(c,ivory,2.3)
    line(c,x,y-8,x,y+8,ivory,2)
  } else {
    oval(c,x,y,10,10,'#132238')
    stroke(c,'#e4e1d7',2)
    c.beginPath();c.moveTo(x-5,y);c.lineTo(x-1,y+4);c.lineTo(x+6,y-4)
    stroke(c,ivory,3.5)
  }
}

function health(c,u,px,py,done) {
  const palette=done?spent:teams[u.side], fraction=u.hp/u.maxHp
  const x=Math.round(px),y=Math.round(py+23)
  c.save()
  c.translate(x,y)
  c.beginPath()
  c.moveTo(-36,-7); c.lineTo(6,-7);c.lineTo(10,-10); c.lineTo(33,-10)
  c.lineTo(38,-5);c.lineTo(38,5);c.lineTo(33,10);c.lineTo(10,10)
  c.lineTo(6,7);c.lineTo(-36,7);c.lineTo(-40,0);c.closePath()
  fill(c,palette.plate)
  stroke(c,'#141123',3)
  stroke(c,palette.light,1.6)
  c.fillStyle='#101523'
  c.fillRect(-34,-4,40,8)
  const bar= Math.max(2,Math.round(fraction*40))
  c.fillStyle=fraction<.25?'#ff7619':palette.body
  c.fillRect(-34,-4,bar,8)
  c.fillStyle=fraction<.25?'#ffcd61':palette.light
  c.fillRect(-34,-4,bar,4)
  c.fillStyle='#ffffff70'
  c.fillRect(-33,-4,bar-1,1)
  c.fillStyle=ivory
  c.font='bold 20px Arial, sans-serif'
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillText(String(u.hp),22,.8)
  c.restore()
}

function trail(c,time,position,place,scale) {
  const {dx,dy}=place
  for(let i=0;i<10;i++){
    const phase=(time*2.5+i*.1)%1
    const rx=Math.cos(i*23)*16,ry=Math.sin(i*23)*7
    const x=position.x+rx-dx*phase*47
    const y=position.y+ry+13-dy*phase*36-5*phase
    oval(c,x,y,(1-phase)*6*scale,(1-phase)*3*scale,'#f7dfad82')
  }
}

function base(c,u,p,scale,done,selected,time) {
  const pal=teams[u.side]
  c.save()
  c.translate(p.x,p.y+12)
  c.scale(scale,scale*.347)
  oval(c,5,7,35,31,'#0a0d2370')
  if(selected){
    gleam(c,0,0,64,gold+'df')
    const r=40+Math.sin(time*6)*2
    oval(c,0,0,r,r)
    stroke(c,ivory,2.6)
    c.save()
    c.rotate(time*1.4)
    for(let j=0;j<4;j++){
      c.rotate(TAU/4)
      jewel(c,0,r,5,10,gold)
    }
    c.restore()
  }
  oval(c,0,3,32,32,pal.deep)
  stroke(c,'#0f162d',3)
  oval(c,0,0,32,32,done?spent.plate:pal.body)
  stroke(c,selected?gold:pal.light,3)
  oval(c,0,0,26,26,pal.deep+'da')
  stroke(c,done?pal.light:pal.shine,1.5)
  c.restore()
}

function ring(c,x,y,color,time,strong,crowded) {
  const r=(strong?41:35)+Math.sin(time*5)*2
  c.save()
  c.translate(x,y-(crowded?14:17))
  if(crowded)c.scale(1,.76)
  for(let i=0;i<4;i++) {
    c.rotate(Math.PI/2)
    c.beginPath(); c.arc(0,0,r,.47,1.1)
    stroke(c,'#35142dbc',5)
    stroke(c,color,3)
    if(i===1 || (i===3 && crowded))continue
    c.beginPath()
    c.moveTo(-6,-r-7);c.lineTo(6,-r-7);c.lineTo(0,-r+1);c.closePath()
    stroke(c,'#191125',3)
    fill(c,color)
  }
  c.restore()
}

function pointer(c,x,y,time) {
  y+=Math.sin(time*5)*3
  gleam(c,x,y,20,gold+'c8')
  c.beginPath()
  c.moveTo(x-12,y-9);c.lineTo(x,y+4);c.lineTo(x+12,y-9)
  c.lineTo(x,y-5);c.closePath()
  stroke(c,'#3d2140',4); fill(c,gold);stroke(c,ivory,1.5)
}

function connection(c,a,b,color,time) {
  const dx=b.x-a.x,dy=b.y-a.y
  const r=Math.hypot(dx,dy)
  if(r<2)return
  const curve=Math.min(68,24+r*.17)
  const mid={x:mix(a.x,b.x,.5)+dy/r*curve,y:mix(a.y,b.y,.5)-Math.abs(dx)/r*curve}
  c.save()
  c.translate(0,-12)
  c.beginPath()
  c.moveTo(a.x,a.y)
  c.quadraticCurveTo(mid.x,mid.y,b.x,b.y)
  stroke(c,'#15234594',6)
  stroke(c,color,3)
  c.setLineDash([6,12]); c.lineDashOffset=-time*30
  stroke(c,ivory,2)
  c.restore()
}

function burst(c,p,progress,death,healing) {
  const color=healing?mint:death?gold:coral
  const q=1-(1-progress)**2, x=p.x,y=p.y-16
  c.save()
  c.globalAlpha=1-progress
  const size=death?82:54
  gleam(c,x,y,size,color+'ce')
  oval(c,x,y,size*q,size*q*.8)
  stroke(c,ivory,1+(1-q)*4)
  if(!healing) {
    c.save()
    c.translate(x,y)
    c.rotate(-.82)
    oval(c,0,0,54*(1-q)+.2,4*(1-q)+.2,ivory)
    c.restore()
  }
  for(let i=0;i<(death?25:12);i++){
    const a=i*2.404, d=q*size*(.58+.55*Math.cos(i*7)**2)
    const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d+(healing?-56*q:36*q*q)
    const w=(1-.66*progress)*(2+i%4)
    if(healing && i%3===0){
      line(c,px-w,py,px+w,py,mint,3)
      line(c,px,py-w,px,py+w,mint,3)
    }else jewel(c,px,py,w*.64,w*1.43,i%2?color:ivory)
  }
  c.restore()
}

function amount(c,p,effect,progress,offset) {
  const text=(effect.delta>0?'+':'−')+Math.abs(effect.delta)
  const rise=1-(1-progress)**3
  c.save()
  c.translate(p.x,p.y-25-44*rise+offset*30)
  const size=1+.19*Math.sin(Math.min(1,progress*2.4)*Math.PI)
  c.scale(size,size)
  c.globalAlpha=clamp((1-progress)*5)
  c.textAlign='center';c.textBaseline='middle'
  c.font='900 36px Arial, sans-serif'
  c.strokeStyle='#201328';c.lineWidth=7
  c.strokeText(text,0,0)
  c.strokeStyle=effect.delta>0?'#106c5c':'#ac2738'
  c.lineWidth=4;c.strokeText(text,0,0)
  c.fillStyle=effect.delta>0?'#a6ffdc':effect.counter?'#ffd08d':'#fff7d5'
  c.fillText(text,0,0)
  c.restore()
}

// The board never commits a move or changes hit points. A prospective order
// only moves the sprite, so cancelling it restores the board immediately.
export function paint(c,terrain,state,time,view={}) {
  c.save()
  c.lineJoin='round';c.lineCap='round'
  terrain.draw(c,time,state.units)
  const targets=view.targets||[]
  const effects=view.result?.effects||[], progress=clamp(view.result?.progress||0)
  const pieces=[]
  for(const u of state.units) {
    const hits=effects.filter(e=>e.id===u.id)
    if(u.hp<=0 && !hits.length)continue
    const cell=place(u,view), p=terrain.point(cell.x,cell.y)
    const selected=u.id===view.selected
    const marked=u.id===view.target, possible=marked||targets.includes(u.id)
    pieces.push({u,cell,p,hits,selected,possible,marked})
  }
  pieces.sort((a,b)=>(a.cell.walking?1:0)-(b.cell.walking?1:0)||a.p.y-b.p.y)
  const src=pieces.find(piece=>piece.selected)
  const target=pieces.find(piece=>piece.marked)
  const hue=view.healing?mint:coral
  if(src && view.moves?.length)movement(c,terrain,view.moves,teams[src.u.side],time)
  if(view.hover)frame(c,terrain,view.hover,ivory,time,false)
  if(src)frame(c,terrain,src.cell,gold,time,true)
  for(const piece of pieces) {
    if(piece.possible)frame(c,terrain,piece.cell,hue,time,piece.marked)
  }
  if(src && target)connection(c,src.p,target.p,hue,time)
  for(const piece of pieces) {
    const {u,cell,p,hits,selected,possible,marked}=piece
    const scale=.94+.014*cell.y
    const moving=cell.walking, death=u.hp<=0
    const done=u.done && u.side===state.side && !moving
    const hurt=hits.some(hit=>hit.delta<0)
    const hitOffset=hurt?Math.sin(progress*22)*(1-progress)*7:0
    const opponent=selected ? target : marked && !view.healing ? src : null
    const face=moving ? Math.sign(cell.dx) : opponent ? Math.sign(opponent.p.x-p.x) : 0
    const opts={face,action:moving?'walk':hurt?'hurt':'idle',progress}
    // Ease the sprite under a neighbouring HP plate instead of snapping sizes
    // when a walking unit crosses a file.
    let overlap=0
    for(const other of pieces) {
      const dx=other.cell.x-cell.x, dy=other.cell.y-cell.y+1
      overlap=Math.max(overlap,1-Math.hypot(dx,dy)*1.7)
    }
    const crowded=overlap>.42
    const size=mix(u.kind==='boss'?75:u.leader?65:70,58,overlap)*scale
    c.save()
    if(death)c.globalAlpha=clamp(1.16-progress*1.69)
    if(moving)trail(c,time,p,cell,scale)
    base(c,u,p,scale,done,selected,time)
    c.save()
    if(done)c.globalAlpha*=.65
    drawUnit(c,u,p.x+hitOffset,p.y+12,size,time+u.x*.31+u.y*.23,opts)
    c.restore()
    if(possible)ring(c,p.x,p.y,hue,time,marked,crowded)
    if(!u.leader)banner(c,p.x-31,p.y-(crowded?34:42), !done)
    if(done||u.guard)status(c,p.x+31,p.y-34,u.guard)
    if(selected && !possible && !done)pointer(c,p.x+(crowded?32:0),p.y-(crowded?33:65),time)
    if(!death)health(c,u,p.x,p.y,done)
    c.restore()
  }
  for(const {p,u,hits} of pieces) {
    if(hits.length){
      burst(c,p,progress,u.hp<=0,hits.every(e=>e.delta>0))
      hits.forEach((e,i)=>amount(c,p,e,progress,i))
    }
  }
  c.restore()
}
