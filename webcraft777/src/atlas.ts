import { World, SIZE, HEIGHT, isSolid, inside } from './world'
import type { Player } from './physics'

export type Point={x:number;y:number;z:number}
export type Weather='auto'|'clear'|'rain'
export type AtlasState={
  weather:Weather
  stars:number
  pin:{x:number;z:number}|null
  builds:number
  bread:number
}
export const newAtlas=():AtlasState=>({weather:'auto',stars:0,pin:null,builds:0,bread:0})
export function validAtlas(value:unknown):value is AtlasState {
  if(!value || typeof value!=='object')return false
  const a=value as AtlasState
  return ['auto','clear','rain'].includes(a.weather) && Number.isInteger(a.stars)&&a.stars>=0&&a.stars<=7 &&
    [a.builds,a.bread].every(n=>Number.isSafeInteger(n)&&n>=0) &&
    (a.pin===null || !!a.pin && [a.pin.x,a.pin.z].every(v=>Number.isInteger(v)&&v>=0&&v<SIZE))
}
export const starsFound=(a:AtlasState)=>[1,2,4].filter(bit=>a.stars&bit).length
export const starColors=['#ffce56','#69efea','#fe96ba']
export type Star=Point & {name:string; index:number}
export function surface(world:World,x:number,z:number){
  let y=HEIGHT-1
  while(y>0&&!world.data[x+256*z+65536*y])y--
  return y
}
export function returnSpot(world:World,p:Point,occupied:(x:number,y:number,z:number)=>boolean){
  const x0=Math.floor(p.x),y0=Math.round(p.y),z0=Math.floor(p.z)
  for(let r=0;r<=4;r++) for(let dx=-r;dx<=r;dx++) for(let dz=-r;dz<=r;dz++){
    if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue
    const x=x0+dx,z=z0+dz
    for(const dy of [0,1,-1,2,-2,3,-3,4,-4]){
      const y=y0+dy
      if(y<1||!inside(x,y+1,z))continue
      const floor=world.get(x,y-1,z)
      if(!isSolid(floor)||floor>=27&&floor<=33||world.get(x,y,z)||world.get(x,y+1,z))continue
      if(!occupied(x,y,z)&&!occupied(x,y+1,z))return {x:x+.5,y:y+.001,z:z+.5}
    }
  }
  return null
}

// Points are separate from terrain. Search only the area near a site's approach,
// so a pre-existing cabin is never replaced. On lake stages the stars float.
export function findStars(w:World):Star[]{
  const start=w.spawn()
  const targets=w.landmarks.length ? w.landmarks.map(s=>({
    name:s.name, x:s.kind==='cave'?s.x+6:s.x,z:s.kind==='grove'?s.z-3:s.z, y:s.y
  })):[[-38,-20],[42,6],[-10,51]].map(([dx,dz],i)=>({
    name:['西の金星','東の青星','南の紅星'][i],
    x:Math.floor(Math.max(14,Math.min(241,start.x+dx))),z:Math.floor(Math.max(14,Math.min(241,start.z+dz))),y:Math.floor(start.y)
  }))
  return targets.map(({name,x,z,y},index)=>{
    // Prefer ground-level approaches over trees, walls and rooftops.
    const pos=returnSpot(w,{x,y,z},()=>false)
    if(pos)return {...pos,name,index}
    let best={x:x+.5,y:surface(w,x,z)+1,z:z+.5},score=Infinity
    for(let a=-9;a<=9;a++) for(let b=-9;b<=9;b++){
      const h=surface(w,x+a,z+b),id=w.get(x+a,h,z+b)
      const penalty=Math.abs(h+1-y)+Math.hypot(a,b)+([6,5].includes(id)?30:0)
      if(penalty<score){best={x:x+a+.5,y:h+1,z:z+b+.5};score=penalty}
    }
    return {...best,name,index}
  })
}
export function collectStar(w:World,state:AtlasState,stars:Star[],p:Point){
  for(const s of stars){
    if(state.stars&(1<<s.index))continue
    const dx=p.x-s.x,dy=p.y-s.y,dz=p.z-s.z
    if(Math.hypot(dx,dy,dz)>1.6)continue
    let blocked=false
    for(let i=0;i<=12;i++){
      const u=i/12
      if(isSolid(w.get(Math.floor(s.x+u*dx),Math.floor(s.y+.95+u*dy),Math.floor(s.z+u*dz)))){blocked=true;break}
    }
    if(blocked)continue
    state.stars|=1<<s.index
    if(state.pin && state.pin.x===Math.floor(s.x)&&state.pin.z===Math.floor(s.z))state.pin=null
    return s
  }
}

const colors:Record<number,number>={
  1:0x9db963,2:0xb8895b,3:0xb1b0a4,4:0xe7cd91,5:0x896951,6:0x458458,7:0xd9a464,8:0x86897d,
  9:0x8d9594,10:0xc4dfdf,11:0x5d6369,12:0xffdc68,13:0x419fb7,14:0x555d64,21:0x945c33,22:0x99552e,
  25:0x63efea,26:0x76bbb4,39:0x734b34,40:0x78b037,41:0xf6c856,42:0xb45835,43:0xe1caa2,44:0xaeafa3
}
// Regenerated only when opening the atlas. One sample per column preserves player edits.
export function terrainMap(w:World){
  const pixels=new Uint8ClampedArray(SIZE*SIZE*4),heights=new Uint8Array(SIZE*SIZE)
  for(let i=0;i<heights.length;i++){
    const x=i%SIZE,z=i>>8,y=surface(w,x,z)
    heights[i]=y
    const id=w.data[i+y*65536],rgb=colors[id]??0xa69585
    const slope=(x?y-heights[i-1]:0)+(z?y-heights[i-SIZE]:0)
    const light=id===13?1-Math.min(16,Math.max(0,y-w.highest[i]))*.016:
      1+Math.min(.19,Math.max(-.24,slope*.082))+(y-32)*.002
    for(let c=0;c<3;c++)pixels[i*4+c]=(rgb>>(16-c*8)&255)*light
    pixels[i*4+3]=255
  }
  return pixels
}
export function drawMap(canvas:HTMLCanvasElement,pixels:Uint8ClampedArray,p:Player,home:Point|null,stars:Star[],state:AtlasState) {
  const c=canvas.getContext('2d')!,tile=document.createElement('canvas')
  tile.width=tile.height=256
  const tc=tile.getContext('2d')!,img=tc.createImageData(256,256)
  img.data.set(pixels);tc.putImageData(img,0,0)
  canvas.width=canvas.height=768;c.imageSmoothingEnabled=false;c.drawImage(tile,0,0,768,768)
  c.strokeStyle='#fff5d159';c.lineWidth=1.5;c.setLineDash([6,5]);c.beginPath()
  for(let i=96;i<768;i+=96){c.moveTo(i,0);c.lineTo(i,768);c.moveTo(0,i);c.lineTo(768,i)}
  c.stroke()
  if(state.pin){
    c.lineWidth=5;c.strokeStyle='#fff2ae';c.setLineDash([10,10]);c.beginPath();c.moveTo(p.x*3,p.z*3)
    c.lineTo(state.pin.x*3+1.5,state.pin.z*3+1.5);c.stroke()
  }
  c.setLineDash([]);c.lineJoin='round';c.lineWidth=5
  function mark(x:number,z:number,name:string,color:string){
    c.fillStyle=color;c.strokeStyle='#173936'
    c.beginPath();c.arc(x*3,z*3,21,0,Math.PI*2);c.fill();c.stroke()
    c.fillStyle='#173936';c.font='bold 29px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(name,x*3,z*3)
  }
  if(home)mark(home.x,home.z,'⌂','#fff4d6')
  for(const s of stars)mark(s.x,s.z,state.stars&(1<<s.index)?'✓':'★',starColors[s.index])
  if(state.pin){
    c.strokeStyle='white';c.lineWidth=5;c.beginPath();c.arc(state.pin.x*3+1.5,state.pin.z*3+1.5,29,0,Math.PI*2);c.stroke()
  }
  c.translate(p.x*3,p.z*3);c.rotate(-p.yaw);c.fillStyle='#142e30';c.strokeStyle='#fff'
  c.beginPath();c.moveTo(0,-24);c.lineTo(16,15);c.lineTo(0,9);c.lineTo(-16,15);c.closePath();c.fill();c.stroke()
}
