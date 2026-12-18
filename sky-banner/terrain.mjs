// A single seed per battlefield keeps each blade of grass stable as the party moves.
// The terrain is painted once on a low-res surface, then lit and animated at display scale.
const tau = 2 * Math.PI
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v))
const smooth = t => t * t * (3 - 2*t)
const mix = (a, b, t) => a + (b-a)*t

function hash(x, y) {
  let n = Math.imul(x, 0x1bf2a347) + Math.imul(y, 0xdef9183)
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d)
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y)
  const u = smooth(x-i), v = smooth(y-j)
  return mix(mix(hash(i,j), hash(i+1,j), u), mix(hash(i,j+1), hash(i+1,j+1), u), v)
}

function generator(seed) {
  let n = seed | 0
  return () => ((n = (Math.imul(1664525,n) + 1013904223) | 0) >>> 0) / 4294967296
}

function surface(w,h) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  return c.getContext('2d')
}

function gradient(c,y,amount,colors) {
  const g = c.createLinearGradient(0,y,0,y+amount)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1), color))
  return g
}

function rect(c,color,x,y,w=1,h=1) {
  c.fillStyle = color
  c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}

function glow(c,x,y,r,color) {
  const g = c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color)
  g.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle = g
  c.fillRect(x-r,y-r,2*r,2*r)
}

function oval(c,color,x,y,rx,ry) {
  c.beginPath()
  c.fillStyle = color
  c.ellipse(x,y,rx,ry,0,0,tau)
  c.fill()
}

function stroke(c,color,x1,y1,x2,y2,w=1) {
  c.beginPath()
  c.lineWidth = w
  c.strokeStyle = color
  c.moveTo(x1,y1)
  c.lineTo(x2,y2)
  c.stroke()
}

const WIDTH=1320, HEIGHT=840
const zToY = v => 100 + v*(76+v)
const yToZ = py => Math.sqrt(py + 1344) - 38
const span = v => 98 + 2.25*v

function point(x,y) {
  const v = y + .5
  return {x: WIDTH*.5 + (x-5) * span(v), y:zToY(v)}
}
function pick(px,py) {
  const v = yToZ(py), u = (px-WIDTH*.5)/span(v) + 5.5
  return v>=0 && v<8 && u>=0 && u<11 ? {x:Math.floor(u), y:Math.floor(v)} : null
}
function tile(c,x,y) {
  c.beginPath()
  const a=point(x-.5,y-.5), b=point(x+.5,y-.5), d=point(x+.5,y+.5), e=point(x-.5,y+.5)
  c.moveTo(a.x,a.y); c.lineTo(b.x,b.y); c.lineTo(d.x,d.y); c.lineTo(e.x,e.y)
  c.closePath()
}

export function createTerrain(map, stage=0) {
  const base=surface(WIDTH/2,HEIGHT/2), p=sets[stage]
  const details=paint(base,map,stage,p)
  return {point,pick,tile,draw(c,time=0,units=[]) {
    c.save()
    c.imageSmoothingEnabled=false
    c.drawImage(base.canvas,0,0,WIDTH,HEIGHT)
    c.scale(2,2)
    animate(c,time,p,details,stage,units)
    c.restore()
  }}
}

function paint(c,map,stage,p) {
  const rnd=generator(stage*174+957)
  const details={lamps:[],leaves:[],ripples:[],fall:[],shrines:[],flags:[],dust:[]}
  skyline(c,p,stage,rnd)
  const fields=drawFloor(c,map,stage,p)
  bankDetails(c,map,stage,p,rnd,fields,details)
  cliff(c,map,p,rnd,details)
  if(stage===2) battlements(c,p,details)
  grid(c)
  for(let j=0;j<8;j++)for(let i=0;i<11;i++) {
    const center=point(i,j)
    const x=Math.round(center.x/2),y=Math.round(center.y/2)
    switch(map[j][i]){
      case 'b':bridge(c,x,y,span(j+.5)*.5,p,rnd,details);break
      case 't':fort(c,p,x,y,rnd,details);break
      case 'h':shrine(c,p,x,y,details);break
      case 'm':peaks(c,p,x,y,rnd,details);break
      case 'f':grove(c,p,x,y,rnd,details);break
    }
  }
  atmosphere(c,p,stage,rnd)
  for(let n=0;n<72;n++) details.dust.push([rnd()*660,rnd()*420,.35+rnd(),rnd()*tau])
  return details
}

// Palettes ordered from shade to sunlight, for day, sunset and moonlight.
const sets = [
  {
    sky:   '3f87c8 84c5ec ffeab5',
    mist:  'a4ddf8 508ab3 25597d 153555',
    back:  'a1c7d6 7ca2bd 638bab 32657e',
    grass: '254d49 306957 458451 5f994f 70ae51 83ba54 99c554 b0d060 cfe578 eef6af',
    earth: '55433b 6b5447 80694c 96805a aa8d5d bd9e6a cfaf76 e3c990 f3d99d fff1be',
    water: '163c60 0e5578 07678c 0885a4 1a9cbb 29b5cf 48d4df 77eeee b4fcfb f9ffff',
    leaves:'0f3640 155043 136749 288341 469644 77b142 98cb45 b7df5d dfee79 f4ffb7',
    rock:  '223444 314553 424e58 58605d 767664 9c977a b6ad89 d4c497 efe4bf fffad2',
    wall:  '253041 373c4a 4a515a 59676c 748485 9caaa1 bbc6ad d0d0b7 e3e2c9 fafbe0',
    light:'#fff4b7',dust:'#fffdd7',moon:'#ffffdf'
  },
  {
    sky:   '894b87 f2916a ffdd77',
    mist:  'fdb377 af5a66 693e5b 362642',
    back:  'e78e6a b85960 7e4054 5e374e',
    grass: '382739 58393e 715232 866338 9d7738 b38739 c19d46 d9ad5a f0c768 ffe499',
    earth: '473243 5f3a3e 874842 995339 b66439 c87947 e2944d f1ae60 f8c980 ffe09a',
    water: '2f224d 442958 523e6e 5f547d 7b617c 9b7586 d18a7a e28e6d ffb578 fff6c6',
    leaves:'3b2331 592333 7b2f35 a8362c ce4723 e86919 fa8a23 ffa936 ffd653 ffff9b',
    rock:  '30263b 442d42 54404a 695052 836052 a97355 c3865f e79e62 ffc474 fff0ad',
    wall:  '382336 472b40 624253 825258 985f59 bd745f d89163 ebaa74 f5c590 ffe9bc',
    light:'#ffbb65',dust:'#ffd37e',moon:'#fff5a3'
  },
  {
    sky:   '111132 253668 835fa8',
    mist:  '835fa8 3c456e 2f3260 171d41',
    back:  '625791 504f81 373b72 252d54',
    grass: '161e3e 142e4a 183750 1d465b 1e505e 23606b 307277 488797 6e94ad a9d4de',
    earth: '131636 222341 2c3152 343962 40426c 565381 666696 7c79a0 8e92be b8bde1',
    water: '0b1532 0c214b 122d64 123a79 104c9a 1861b2 267fd4 339ee3 6ec7ff c5edff',
    leaves:'10142e 132143 162656 154361 0f5765 167471 328c86 46a4a0 6cc4ce a4edf9',
    rock:  '141129 1e1a36 262343 302c54 434367 505674 606989 697ca5 95a3c9 c5e1ff',
    wall:  '131125 211e3d 28274c 334067 3b4971 495a8b 5b72a4 768bc5 a6b7dd e1f6ff',
    light:'#abd5ff',dust:'#abdeff',moon:'#edfaff'
  }
].map(s=>Object.fromEntries(Object.entries(s).map(([k,v])=>[k,v.startsWith('#')?v:v.split(' ').map(a=>'#'+a)])))

function distanceField(map, letters) {
  const at=(i,j)=>letters.includes(map[clamp(j,0,7)][clamp(i,0,10)])
  return map.map((row,j)=>[...row].map((_,i)=>{
    if (!at(i,j)) return null
    return {left:at(i-1,j), right:at(i+1,j), up:at(i,j-1), down:at(i,j+1)}
  }))
}

function reach(field,u,v) {
  const i = Math.floor(u), j = Math.floor(v), n = field[j]?.[i]
  if (!n) return 0
  const x=u-i, y=v-j
  const dx = Math.min(n.left ? 1 : x, n.right ? 1 : 1-x)
  const dy = Math.min(n.up ? 1 : y, n.down ? 1 : 1-y)
  return Math.min(dx, dy, (dx+dy)*.71-.049)
}

function table(colors) {
  return colors.map(hex=>{
    const n=parseInt(hex.substring(1),16)
    return 0xff000000 | (n & 255)<<16 | n&65280 | n>>16
  })
}

function drawFloor(c,map,stage,pal) {
  const river=distanceField(map, 'wb'), road=distanceField(map,'rbth')
  const [path,lawn,stone,water,cliff] = [pal.earth,pal.grass,pal.wall,pal.water,pal.rock].map(table)
  const floor=surface(660,420)
  const img = floor.createImageData(660,420), pixels=new Uint32Array(img.data.buffer)
  const type = new Uint8Array(pixels.length)
  const rnd=generator(125+stage)
  const at = (a,n)=>a[clamp(Math.floor(n),0,9)]
  for(let y=50;y<386;y++) {
    const depth=yToZ(y*2+1), cell=span(depth)/2
    const row = Math.floor(depth)
    const left = Math.floor(330-cell*5.5)
    for(let x=left;x<660-left;x++){
      const col=(x+.5-330)/cell+5.5
      const u=clamp(col,0,10.9999)
      const cc=Math.floor(u), i=y*660+x, land=map[row][cc]
      const wind = noise(x*.012, y*.025)
      const n = noise(x*.082, y*.14), fleck=rnd()
      const dither=n*.7+fleck*.3-.5
      const grain = noise(x*.37, y*.51)-.5
      const light = (wind-.5)*3.6 + 2.2*dither + .8*grain
      const wet = reach(river,u,depth)
      const bank=wet + .084*dither
      const isKeep = stage===2 && cc>6 && !'mwbf'.includes(land)
      const lane=reach(road,u,depth) - dither*.16
      if(wet && bank>.025) {
        if(bank<.105) {
          const facing = (reach(river,u-.008,depth-.034) - wet)<0
          pixels[i]=at(cliff,(facing?2.7:5.9)+3*dither+grain*1.9)
        } else if(bank<.127) {
          pixels[i]=at(water,7+grain*5)
        } else {
          const channel = noise(x*.037,y*.014)
          const wave = noise(x*.07, y*.83 + n)
          const lit = .5+channel*4 + 1.3*wave + 1.5*fleck
          const edge = Math.max(0,(.27-bank)*12)
          const shallow = (row>0 && map[row-1][cc]==='b' && depth-row<.16)
          pixels[i]=at(water,lit+edge+(shallow?-2:0))
          type[i]=2
        }
      } else if(isKeep || (lane>.067 && 'th'.includes(land))) {
        const v=depth*4.4, xoff=u*4.7+Math.floor(v)%2*.5
        const brick=hash(Math.floor(xoff),Math.floor(v))
        const shade = (v%1<.12 || xoff%1<.096) ? -1.1 : v%1>.87 ? .9 : .1
        const rim = (land==='t' && (u-cc<.12 || u-cc>.88 || depth-row<.11 || depth-row>.89))
        const pathLit = isKeep && land==='r' ? 1.2 : 0
        pixels[i]=at(stone,2.6+light*.55+brick*1.7+shade+(rim?1:0)+pathLit)
        type[i]=3
      } else if(lane>.135) {
        const byEdge = Math.max(0,.234-lane)*13
        const grit = noise(x*.256,y*.427)
        pixels[i]=at(path,5.65+light+grit*2.7-1.25-byEdge)
        type[i]=1
      } else {
        let shade = land==='f' ? 1.35 : 0
        if(land==='m') shade+=2
        const edge = Math.min(u,11-u,depth,8-depth)
        const shine = edge < .04 ? 1.5 : edge<.165 ? .6 : 0
        const moss = lane>.045 ? Math.max(0, (.12-lane)*7) : 0
        const s=5.2 + light + dither + grain + shine + moss - shade
        pixels[i] = at(lawn,s)
      }
    }
  }
  floor.putImageData(img,0,0)
  c.drawImage(floor.canvas,0,0)
  return type
}

function skyline(c,p,stage,rnd) {
  // Watercolour-like bands of haze separate ridges, battlements and the precipice.
  const sx=[200,438,223][stage]
  rect(c,gradient(c,0,52,p.sky),0,0,660,420)
  if(stage===2) {
    for(let i=0;i<250;i++) rect(c,'#f7e3ffaa',660*rnd(),42*rnd())
  } else {
    for(let i=0;i<38;i++){
      const x=rnd()*660,y=rnd()*44
      for(let k=0;k<7;k++) {
        const dx=x+rnd()*35
        rect(c,'#ffdec938',dx,y+rnd()*3,4+rnd()*28,1)
      }
    }
  }
  glow(c,sx,24,74,p.moon+'bc')
  oval(c,p.moon,sx,24,stage===1?16:11,stage===1?16:11)
  rect(c,gradient(c,36,23,[p.mist[0]+'00',p.mist[0]]),0,36,660,23)
  rect(c,gradient(c,59,361,p.mist),0,59,660,361)
  for(let j=0;j<4;j++){
    const tint = p.back[j]
    for(let x=0;x<660;x++){
      const t = (x-330)/330
      const y= 49 + j*(7+t*t*7) + 34*(noise(x/72,8.73*j+2)-.6) +
        15*(noise(x/23,23*j+1)-.6) + 6*noise(x/4,j*5) - t*t*8
      rect(c,tint,x,y,1,163-y)
      if (j===0 && y<34 && stage===0) rect(c,'#fffff478', x,y,1,(35-y)*.48+rnd()*3)
      if(j>0 && rnd()>.36) rect(c,tint,x,y-rnd()*(j*1.5),1,5)
    }
    rect(c,gradient(c,29+j*7,130-j*7,[p.mist[0]+'00',p.mist[0]+'72']),0,29+j*7,660,130-j*7)
    if(j===1){
      const cx=[491,270,458][stage]
      const tint=p.back[1]
      for(let k=-6;k<=6;k++){
        const x=cx+k*5, y=33+Math.abs(k)*2+rnd()*6-(k===0?13:0)
        rect(c,tint,x-3,y,7,60-y)
        rect(c,tint,x-4,y-2,9,2)
        rect(c,p.sky[2]+'a9',x-3,y,1,60-y)
        if(k%3===0 || k===1) {
          for(let h=0;h<10;h++) rect(c,tint,x-4+h*.45,y-3-h,9-h*.88)
          rect(c,tint,x,y-15,1,5)
          rect(c,'#db7d66',x+1,y-15,4,2)
        }
        for(let l=0;l<2;l++)rect(c,'#ffe391bb',x,y+2+l*4,1,2)
      }
    }
  }
  rect(c,gradient(c,102,56,[p.mist[0]+'00',p.mist[0]]),0,102,660,56)
  rect(c,gradient(c,158,262,p.mist),0,158,660,262)
  // The valley walls have a pale, mist-filled gap below each successive ridge.
  for(const side of [-1,1]){
    const edge=side===-1?0:659
    for(let j=0;j<6;j++) {
      const a=86+j*48, seed=side*53+j
      for(let k=0;k<62;k++) {
        const x=edge-side*k
        const ridge=16*noise(k/16,seed)+6*noise(k/5,seed)+k*.44
        const y=Math.floor(a+ridge-16)
        rect(c,p.back[3],x,y,1,105)
        for(let v=3;v<81;v+=4) {
          const slit=noise(k/7+v*.027,seed+v/28)
          if(slit>.48)rect(c,p.back[2]+(slit>.73?'86':'39'),x,y+v,1,4)
        }
        rect(c,p.back[2],x,y,1,2+noise(k/4,seed)*4)
        if(hash(k,seed)>.76) {
          const h=5+7*hash(k,seed*7)
          for(let v=0;v<h;v++){
            const w=v*(.18+.035*Math.sin(v*1.67))
            rect(c,p.back[3],x-w,y-h+v,w*2+1)
          }
        }
      }
      rect(c,gradient(c,a+5,49,[p.mist[0]+'00',p.mist[0]+'5a']),edge-(side===1?62:0),a+5,63,71)
    }
  }
}

function animate(c,t,p,fx,stage,units) {
  const sin=Math.sin
  for(const {x,y,speed,phase} of fx.ripples) {
    const u=t*speed+phase, shine=sin(u*1.8)
    const px=x+sin(u)*2,py=y+sin(u*.47)*2
    if(shine>0)rect(c,p.water[8]+'ad',px,py,1+shine*4)
    if(shine>.94){
      rect(c,'#fff',px+1,py-1,1,3)
      glow(c,px+1,py,6,p.water[7]+'66')
    }
  }
  for(const {x,speed,phase} of fx.fall) {
    const d=(speed*t+phase)%42
    if(d<34)rect(c,p.water[7]+'bd',x,386+d,1,4+speed*.07)
  }
  for(const {x,y,phase,color} of fx.leaves) {
    const wind=sin(x*.034-t*2.5)+sin(t+phase)
    if(wind>1.03)rect(c,color,x+wind,y+.56*wind,2)
  }
  for(const [x,y,phase] of fx.flags) {
    const cell=pick(x*2,(y+51)*2)
    const own=units.some(u=>u.side===0 && u.hp>0 && u.x===cell.x && u.y===cell.y)
    for(let i=0;i<15;i++){
      const py=y+Math.round((1+i*.06)*sin(i*.51-t*5+phase))
      const h=i>8?Math.abs(i-11)+2:7
      rect(c,own?(i>7?'#14379b':'#0f88ec'):(i>7?'#98233d':'#d2243f'),x+i+1,py,1,h)
      rect(c,own?'#6df4ff':'#ff9d5f',x+i+1,py)
      if(i>=3 && i<6)rect(c,'#ffdd88',x+i+1,py+3)
    }
  }
  for(const [x,y] of fx.lamps) {
    const heat=sin(7*t+x+y)+sin(13*t-x)
    glow(c,x,y,11+heat,'#ffae3978')
    glow(c,x,y,6+heat,'#ffdd6391')
    rect(c,'#fff9ce',x,y-1,1,1+Math.max(0,heat))
  }
  for(const [x,y] of fx.shrines) {
    const cy=y+sin(t*2)*1.8
    glow(c,x,cy,16+sin(t*3)*3,'#38ffcbaf')
    for(let j=-8;j<=8;j++){
      const w=Math.round((8-Math.abs(j))*.74)
      rect(c,'#073e56',x-w-1,cy+j,2*w+3)
      rect(c,'#00b09a',x-w,cy+j,2*w+1)
      rect(c,'#69ffdf',x-w,cy+j,w)
    }
    rect(c,'#006656',x-4,cy-2,9,4)
    rect(c,'#006656',x-2,cy-4,4,8)
    rect(c,'#fff',x-3,cy-1,7,2)
    rect(c,'#fff',x-1,cy-3,2,6)
    for(let j=0;j<9;j++){
      rect(c,'#ccfff5',x+sin(t+j*4)*14,y+9-(t*9+j*13)%27)
    }
  }
  if(stage!==2) {
    for(let i=0;i<4;i++){
      const x=700-(t*14+148)%755+Math.abs(i-1)*10
      const y=19+i*3+sin(i+t)*1.4
      const dy=sin(t*8+i*1.5)*1.2-1
      stroke(c,p.back[2],x-3,y+dy,x,y)
      stroke(c,p.back[2],x+3,y+dy,x,y)
    }
  }
  const color=stage===2?'#84cdff':p.dust
  for(const [x,y,speed,phase] of fx.dust) {
    const fade=sin(phase+speed*t)
    if(fade<.08)continue
    const px=(x+t*speed*7)%660,py=(y+420+sin(t*.8+phase)*7-(t*speed*4)%420)%420
    c.globalAlpha=fade*.89
    if(speed>1)glow(c,px,py,6,color+'87')
    oval(c,color,px,py,speed*.95,speed*.85)
  }
  c.globalAlpha=1
}

function battlements(c,p,details) {
  // The lunar keep has a continuous defensive wall on the far edge and a line
  // of paired braziers beside the moat. All of the paved tiles are walkable.
  const stone=p.wall, left=Math.round(point(6.5,-.5).x*.5)
  const right=Math.round(point(10.5,-.5).x*.5)
  rect(c,stone[1],left,38,right-left,13)
  for(let i=left;i<right-6;i+=7) {
    for(let j=0;j<3;j++) {
      const a=i+(j%2)*3
      rect(c,stone[3+Math.floor(hash(i,j)*2)],a,41+j*3,6,2)
    }
    rect(c,stone[5],i,38,7,2)
    rect(c,stone[2],i,34,5,4)
    rect(c,stone[5],i,34,4,3)
    rect(c,stone[7],i,34,4)
  }
  rect(c,gradient(c,50,11,['#1111328c','#11113200']),left,50,right-left,11)
  const gateLamp=(x,y)=>{
    oval(c,'#15142d87',x+1,y+1,6,3)
    rect(c,stone[0],x-3,y-12,7,13)
    rect(c,stone[5],x-2,y-11,3,11)
    rect(c,stone[7],x-2,y-11,1,10)
    for(const n of [1,10,15]){
      rect(c,'#805344',x-4,y-n-2,9,3)
      rect(c,'#ffd26a',x-4,y-n-2,8)
    }
    rect(c,'#db5038',x-3,y-21,7,4)
    rect(c,'#ff9532',x-2,y-24,5,6)
    rect(c,'#ffdf63',x-1,y-21,3,4)
    rect(c,'#ffc55d',x-2,y-26,2,6)
    glow(c,x,y-18,23,'#ff702863')
    details.lamps.push([x,y-19])
  }
  for(let i=0;i<4;i++) gateLamp(left+3+i*49,50)
  for(let j=0;j<8;j++){
    const upper=point(6.5,j-.5),lower=point(6.5,j+.5)
    if(j===2||j===5) continue
    for(const d of [2,4]) stroke(c,'#d3a982ae',upper.x/2+d,upper.y/2,lower.x/2+d,lower.y/2)
    if(j===1 || j===4 || j===7) gateLamp(lower.x/2+4,lower.y/2-1)
    if(j===3 || j===6) gateLamp(upper.x/2+4,upper.y/2+5)
  }
}

function fort(c,p,x,y,rnd,details) {
  const pal=p.wall
  oval(c,'#1310277f',x+2,y,29,12)
  for(let i=0;i<3;i++) {
    rect(c,pal[1],x-10+i*2,y+9-i*2,20-i*4,2)
    rect(c,pal[6],x-10+i*2,y+9-i*2,20-i*4)
  }
  function bricks(cx,base,w,h) {
    const left=cx-Math.round(w/2), top=base-h
    rect(c,pal[0],left-1,top-1,w+2,h+2)
    for(let k=0;k<h;k+=3) {
      for(let j=0;j<w;j++) {
        const dark=(j+Math.floor(k/3)%2*3)%6===0
        const val=(j<w*.68?5:2.5) + (hash(Math.floor((j+k%6)/6),k)-.5)*1.8 + (j===0?2:0)-(k===0?1.5:0)
        rect(c,pal[clamp(Math.floor(val-(dark?1:0)),0,9)],left+j,top+k,1,2)
        rect(c,pal[j<w*.7?3:1],left+j,top+k+2)
      }
    }
    rect(c,pal[0],left-2,top-3,w+4,4)
    rect(c,pal[5],left-2,top-3,w+4,2)
    for(let i=left-2;i<left+w+2;i+=5) {
      rect(c,pal[3],i,top-6,4,4)
      rect(c,pal[7],i,top-6,3,3)
      rect(c,pal[9],i,top-6,4)
    }
    rect(c,pal[8],left-2,top-3,w+3)
    rect(c,pal[2],left-1,base-2,w+2,3)
    rect(c,pal[6],left-1,base-2,w+1)
  }
  bricks(x,y-3,19,30)
  bricks(x,y+5,38,21)
  for(const side of [-1,1]) {
    const tx=x+side*16
    bricks(tx,y+7,10,27)
    for(const dx of [-2,2]) {
      rect(c,pal[0],tx+dx-1,y-18,2,6)
      rect(c,'#ffba3b',tx+dx-1,y-17,1,4)
    }
    rect(c,pal[0],tx-3,y-9,6,12)
    rect(c,'#8a1d2b',tx-2,y-9,4,11)
    rect(c,'#fb5534',tx-2,y-9,1,11)
    rect(c,'#fcba51',tx-2,y-2,4)
    rect(c,'#ffdf7d',tx-1,y-6,2,3)
    rect(c,'#4d231e',x+side*8-1,y-6,2,7)
    rect(c,'#ff8c29',x+side*8-1,y-9,3,4)
    rect(c,'#fff4c3',x+side*8,y-10,1,4)
    details.lamps.push([x+side*8,y-8])
  }
  for(let i=-6;i<=6;i++) {
    const h=Math.round(Math.sqrt(36-i*i))+10
    rect(c,pal[7],x+i,y+5-h,1,h)
    if(Math.abs(i)<5) {
      rect(c,'#171625',x+i,y+7-h,1,h-1)
      rect(c,'#855034',x+i,y+10-h,1,i%2?3:6)
    }
  }
  rect(c,'#4d3224',x-1,y-52,2,17)
  rect(c,'#fcd274',x-1,y-52,1,16)
  rect(c,'#ffdd8a',x-1,y-54,2,3)
  details.flags.push([x,y-51,rnd()*tau])
}

function shrine(c,p,x,y,details) {
  const pal=p.wall
  oval(c,'#14244287',x+4,y+3,22,10)
  for(let i=0;i<3;i++) {
    oval(c,pal[1],x,y+5-2*i,20-i*3,9-i)
    oval(c,pal[6],x,y+3-2*i,20-i*3,8-i)
    oval(c,pal[3],x,y+2-2*i,18-i*3,7-i)
  }
  oval(c,'#70ffca',x,y-3,10,4)
  oval(c,'#027f7d',x,y-3,8,3)
  for(const side of [-1,1]) {
    const tx = x+side*15
    rect(c,pal[1],tx-3,y-22,6,23)
    rect(c,pal[6],tx-2,y-22,3,22)
    rect(c,pal[9],tx-2,y-22,1,22)
    for(const dy of [1,18]) {
      rect(c,'#88633c',tx-4,y-dy-2,8,4)
      rect(c,'#ffcf6f',tx-4,y-dy-2,8,1)
    }
    rect(c,pal[1],tx-4,y-25,8,4)
    rect(c,pal[7],tx-4,y-25,8,2)
    rect(c,'#75fbce',tx-1,y-28,3,3)
  }
  glow(c,x,y-11,28,'#27ffeea1')
  details.shrines.push([x,y-16])
}

function grid(c) {
  c.save()
  c.scale(.5,.5)
  c.lineWidth=1.35
  for(let y=0;y<8;y++)for(let x=0;x<11;x++){
    tile(c,x,y)
    c.strokeStyle='#0b173240'; c.stroke()
    c.save()
    c.translate(0,1.6)
    tile(c,x,y); c.strokeStyle='#fffade24'; c.stroke()
    c.restore()
  }
  for(let y=0;y<9;y++)for(let x=0;x<12;x++) {
    const a=point(x-.5,y-.5)
    rect(c,'#fff8cd82',a.x-2,a.y,5,1)
    rect(c,'#fff8cd82',a.x,a.y-2,1,5)
  }
  c.restore()
}

function atmosphere(c,p,stage,rnd) {
  const sx=[200,438,223][stage]
  // Atmospheric perspective through haze, with long bands of sun or moonlight.
  const haze = stage===2 ? '#9294ff' : p.sky[2]
  rect(c,gradient(c,0,146,[haze+'05',haze+'26',haze+'00']),0,0,660,146)
  c.save()
  c.globalCompositeOperation='screen'
  glow(c,sx,25,stage===1?149:104,p.moon+(stage===2?'6d':'ab'))
  const rayIntensity = stage===2?'11':'21'
  for(let n=0;n<14;n++){
    const center=sx+rnd()*400-225, width=4+rnd()*34
    const length=(rnd()*.4+.6)*360, slant=(center-sx)*.38+.32*length
    const g=gradient(c,0,length,[p.light+rayIntensity,p.light+'00'])
    c.fillStyle=g
    c.beginPath();c.moveTo(center,0);c.lineTo(center+width*.5,0)
    c.lineTo(center+slant+width,length);c.lineTo(center+slant,length);c.closePath();c.fill()
  }
  c.restore()
  // Soft foreground boughs and distant scenery frame the crisp playable surface.
  for(const side of [-1,1]){
    for(let k=0;k<5;k++){
      const x=330+side*(340-k*19), y=411+k*7
      tree(c,p,x,y,21+rnd()*6,rnd,null,k===0)
    }
  }
  const soft=surface(660,420)
  soft.filter='blur(1.65px)'
  soft.drawImage(c.canvas,0,0)
  soft.globalCompositeOperation='destination-in'
  rect(soft,gradient(soft,0,420,['#ffffffad','#ffffff00','#ffffff00','#ffffff00','#ffffff00','#ffffff00','#ffffff00','#ffffff00','#ffffff00','#ffffffff']),0,0,660,420)
  c.drawImage(soft.canvas,0,0)
  c.save()
  c.translate(330,202)
  c.scale(1,.72)
  const g=c.createRadialGradient(0,0,168,0,0,445)
  g.addColorStop(0,'#090f2f00');g.addColorStop(.68,'#090f2f3d');g.addColorStop(1,'#08092baf')
  rect(c,g,-330,-300,660,620)
  c.restore()
}

function rock(c,p,x,y,r,seed,tones=p.rock) {
  const h=r*(.48+hash(x,seed)*.4)
  oval(c,'#15133078',x+r*.36,y+.6,r*1.17,r*.46)
  for(let u=Math.ceil(-r);u<=r;u++) {
    const s=u/r
    const min=y - h * (1 - Math.max(0,Math.abs(s)-.42)*1.3 + .31*(noise(u*.5,seed)-.5))
    const max=y + r*.33*(1-s*s)
    const lit=clamp(3-s*2 + 2*(hash(u,seed)-.5),1,6)
    rect(c,tones[Math.floor(lit)],x+u,min,1,Math.max(1,max-min))
    if(s<.52) rect(c,tones[Math.floor(lit)+2],x+u,min,1,1+.25*h*(1-s))
  }
}

function bankDetails(c,map,stage,p,rnd,fields,details) {
  const flower = [['#fff29d','#fffce3','#ffbead','#b6dcff'],
                  ['#ffd574','#fff492','#ff9c58','#ff6678'],
                  ['#b4a2ff','#98b4ff','#f2b3fa','#65e3ff']][stage]
  const surfaceId = (x,y)=>fields[y*660+x]
  for(let i=0;i<6500;i++){
    const x=Math.floor(rnd()*660),y=Math.floor(50+rnd()*336), cell = pick(x*2,y*2)
    if(!cell) continue
    const id = surfaceId(x,y)
    if(id===1 || id===3) {
      if(rnd()>.28)continue
      const pal = id===1?p.earth:p.wall
      rect(c,pal[3],x,y,1+rnd()*3,1)
      rect(c,pal[7],x+1,y-1,1+rnd()*2,1)
      continue
    }
    if(id===2){
      rect(c,p.water[6]+'77',x,y,1+rnd()*3,1)
      if(rnd()>.865 && map[cell.y][cell.x]!=='b')details.ripples.push({x,y,phase:rnd()*tau,speed:1+rnd()*.7})
      continue
    }
    if('wbmht'.includes(map[cell.y][cell.x]))continue
    const edge = (x-330)/(.5*span(yToZ(y*2)))+5.5
    const outer= Math.min(edge,11-edge,8-yToZ(y*2),yToZ(y*2))
    if(rnd()>.57 && outer>.22) continue
    if(rnd()>.976) {
      rock(c,p,x,y,rnd()*2+1,i)
      continue
    }
    const tuft = rnd()>.5 ? 1 : 0
    const h = 1+Math.floor(2*rnd()) + (outer<.18?1:0)
    rect(c,p.grass[2]+'99',x-1,y,4+rnd()*2)
    rect(c,p.grass[3+tuft],x,y-h,1,h)
    rect(c,p.grass[7+tuft],x,y-h)
    rect(c,p.grass[6+tuft],x+1,y-h+1)
    rect(c,p.grass[8],x+2,y-h)
    if(rnd()>.951 || (outer<.46 && rnd()>.85)) {
      const color=flower[Math.floor(rnd()*4)]
      for(let n=0;n<4;n++) {
        const px=x+rnd()*7-4,py=y-h-3+rnd()*4
        rect(c,p.grass[2],px,py+1,1,2)
        rect(c,color,px,py,1+rnd(),1)
      }
    }
  }
  // Small stones reflect the highlights on the inner bend of the river.
  for(let i=0;i<700;i++){
    const x=Math.floor(rnd()*660), y=Math.floor(50+rnd()*336)
    if(surfaceId(x,y)!==2)continue
    const cell=pick(x*2,y*2)
    if(!cell || map[cell.y][cell.x]==='b')continue
    if(surfaceId(x-8,y)===2 && surfaceId(x+8,y)===2)continue
    rock(c,p,x,y,1+rnd()*3,i)
    rect(c,p.water[8]+'bb',x-3,y+2,5)
  }
}

function cliff(c,map,p,rnd,details) {
  const fall = x => map[7][clamp(Math.floor((x-11)/58),0,10)]==='w'
  const stone=p.rock
  // Chunked bases, chipped crevices and a turf lip.
  for(let x=11;x<=649;x++) {
    const stratum = 10*noise(x/22,2)+5*noise(x/3,13)
    const chip = Math.round(noise(x*.12,3)*3)
    const h=18+stratum
    const shade = 1.2+3*noise(x*.31,7)
    for(let dy=0;dy<h+2;dy++) {
      const ridge = Math.sin(dy*.45 + noise(x*.02,dy*.31)*5)
      const d = shade+ridge+noise(x*.08,dy*.1)*1.5-2*dy/h+rnd()*.75
      rect(c,stone[clamp(Math.floor(d),0,9)],x,386+dy)
    }
    rect(c,p.grass[1],x,386,1,chip+4+6*noise(x/12,2))
    rect(c,p.grass[4],x,385,1,chip+1)
    rect(c,p.grass[7],x,385,1,1+2*rnd())
    if(rnd()<.24) {
      const l=4+rnd()*16
      for(let j=0;j<l;j++)rect(c,p.grass[Math.floor(rnd()*4)+1],x+rnd()*2,386+j,2)
    }
    if(fall(x) && fall(x+5) && fall(x-5)) {
      const hue = Math.floor(clamp(2+5*noise(x*.3,386) + rnd()*1.5,1,8))
      rect(c,p.water[hue],x,386,1,35)
      rect(c,p.water[8],x,385-rnd()*2,1,3)
      if(rnd()>.39)details.fall.push({x,speed:rnd()*27+23,phase:rnd()*40})
    }
  }
  rect(c,gradient(c,385,35,['#140f2a00','#140f2a77']),0,386,660,34)
}

function tree(c,p,x,y,size,rnd,details,pine=false) {
  const leaves=p.leaves
  const h=size*(pine?2.55:1.94)
  oval(c,'#07163142',x+size*.37,y+1,size*1.35,size*.45)
  oval(c,'#0d153761',x+size*.18,y,size*.74,size*.28)
  rect(c,'#262433',x-size*.17,y-h*.5,size*.34,h*.51)
  rect(c,'#775331',x-size*.17,y-h*.5,size*.14,h*.49)
  rect(c,'#b37f43',x-size*.2,y-h*.5,size*.08,h*.43)
  stroke(c,'#3a2b30',x,y-1,x+size*.38,y,1.6)
  stroke(c,'#5d442f',x,y-1,x-size*.28,y,1.3)
  // Branches carry stepped masses of leaves. Each tuft has its own lit upper ridge.
  function puff(px,py,r,ry,tone) {
    const seed=rnd()*8172
    for(let j=Math.ceil(-ry);j<=ry;j++){
      const sy=j/ry
      const w=r*Math.sqrt(1-sy*sy)
      for(let i=Math.ceil(-w);i<=w;i++) {
        const sx=i/r
        const s=noise(i*.35+seed,j*.4)
        if((sx*sx+sy*sy)>.82+s*.34)continue
        const value=tone-1.91*sx-2.76*sy + (s-.5)*3 + (hash(seed+i,j)-.5)*1.7
        rect(c,leaves[clamp(Math.floor(value),0,9)],px+i,py+j)
      }
    }
    for(let j=0;j<r*1.5;j++) {
      const a=Math.PI*(.95+rnd()*.73), d=rnd()*.48+.57
      const xx=px+r*Math.cos(a)*d, yy=py+ry*Math.sin(a)*d
      const color=leaves[clamp(Math.round(tone+rnd()*2.5+1.5),1,9)]
      rect(c,color,xx,yy,1+rnd())
      if(details && rnd()>.86) details.leaves.push({x:xx,y:yy,phase:rnd()*tau,color})
    }
  }
  if(pine) {
    for(let i=0;i<4;i++) {
      const r=Math.round(size*(.88-.16*i))
      const top=y-h+i*size*.07
      const bottom=y-size*(.47+.43*i)
      for(let yy=bottom;yy>top;yy--){
        const u=(yy-top)/(bottom-top)
        const reach=Math.floor(r*u**1.5+rnd()*1.3)
        for(let xx=-reach;xx<=reach;xx++) {
          const value=3.3+1.07*i-2*xx/Math.max(1,reach)-3*u+2*rnd()
          rect(c,leaves[clamp(Math.floor(value),0,9)],x+xx,yy+rnd()*2-2*(Math.abs(xx)/reach||0))
        }
      }
    }
    return
  }
  const r=size
  puff(x,y-r*.9,r,.65*r,1.7)
  puff(x+r*.48,y-r*1.07,.57*r,.54*r,2.8)
  puff(x-r*.44,y-r*1.06,.62*r,.55*r,4.4)
  puff(x+r*.07,y-r*.79,.52*r,.39*r,3)
  puff(x-r*.04,y-r*1.44,.69*r,.58*r,5.3)
}

function grove(c,p,x,y,rnd,details) {
  oval(c,'#11193437',x+3,y-1,24,13)
  tree(c,p,x-7,y-6,12+rnd()*3,rnd,details,rnd()<.35)
  tree(c,p,x+9,y-3,10+rnd()*4,rnd,details,rnd()<.3)
  tree(c,p,x-16,y+5,8+rnd()*2,rnd,details,rnd()<.3)
  if(rnd()>.54) tree(c,p,x+16,y+8,7,rnd,details,true)
  for(let i=0;i<5;i++) {
    const a=rnd()*tau,dist=19+rnd()*3
    rock(c,p,x+Math.cos(a)*dist,y+Math.sin(a)*dist*.55,1+rnd()*2,i)
  }
}

function peaks(c,p,x,y,rnd,details) {
  const pal=p.rock
  function peak(px,py,r,h) {
    const seed=Math.floor(rnd()*1431)
    oval(c,'#16123573',px+r*.27,py+1,r*1.27,r*.51)
    for(let v=0;v<=h+3;v++){
      const d=clamp(v/h), puff=1+noise(v*.36,seed)*2
      const w=r*d**1.18 + puff
      const axis=(noise(v*.1,seed+1)-.5)*3-(1-d)*r*.23
      for(let u=Math.ceil(axis-w);u<=axis+w;u++) {
        const a=(u-axis)/w, line=u/(d+.34)
        const ridge=noise(seed+line*.32,v*.115)
        const ref=(a<.06 ? 6.48:3.18)-d*1.87-1.4*a + (ridge-.5)*3.8
        const j=py-h+v+(1-a*a)*d*5
        rect(c,pal[clamp(Math.floor(ref+rnd()*.92),0,9)],px+u,j,1,2)
        if(d>.8 && rnd()<.22)rect(c,p.grass[1+Math.floor(rnd()*3)],px+u,j,1,2)
      }
    }
  }
  peak(x+6,y-2,16,Math.round(31+rnd()*8))
  peak(x-10,y+3,12,Math.round(17+rnd()*9))
  if(rnd()>.45) tree(c,p,x+17,y+8,6,rnd,details,true)
  for(let n=0;n<12;n++) rock(c,p,x+rnd()*40-20,y+9+rnd()*6,rnd()*3+1,n)
}

function bridge(c,x,y,w,p,rnd,details) {
  const left=Math.round(x-w/2-3), right=Math.round(x+w/2+3)
  const timber=['#251d25','#5c392e','#875343','#bb7747','#d4965a','#ecb873','#ffdb98']
  const lift=a=>Math.round(2.6*Math.max(0,1-((a-x)/(w*.5))**2))
  rect(c,'#0c1e324c',left,y-7,w+6,29)
  rect(c,'#1321387c',left+1,y+11,w+4,7)
  rect(c,timber[0],left,y-14,w+6,29)
  for(let i=left;i<right;i+=4) {
    const j=y-lift(i)
    rect(c,timber[1],i,j-12,4,26)
    rect(c,timber[rnd()>.5?3:4],i,j-11,3,23)
    rect(c,timber[5],i,j-10,1,21)
    rect(c,timber[2],i+1,j-6+rnd()*10,1,3+rnd()*7)
    for(const s of [-1,1]) rect(c,timber[0],i+1,j+s*9,1)
  }
  for(const s of [-1,1]) {
    const ry=y+s*12
    for(let i=left;i<right;i++) {
      const ry0=ry-lift(i)
      rect(c,timber[1],i,ry0-6,1,3)
      rect(c,timber[5],i,ry0-6,1,1)
    }
    for(let j=0;j<5;j++) {
      const i=Math.round(mix(left+1,right-2,j/4)), k=ry-lift(i)
      rect(c,timber[0],i-2,k-9,4,11)
      rect(c,timber[3],i-1,k-9,2,9)
      rect(c,timber[5],i-1,k-9,1,9)
      rect(c,p.wall[4],i-2,k-10,4,2)
      rect(c,p.wall[9],i-2,k-10,3,1)
      if(j===0||j===4) {
        rect(c,'#ffda66',i-1,k-12,2,2)
        details.lamps.push([i,k-11])
      }
    }
  }
}
