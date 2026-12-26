import {ITEMS} from './inventory'
import type {BlueprintPlan} from './blueprints'
import type {World} from './world'
import type {Hit,Player} from './physics'

// A large preview fills the first-person view. Show its whole footprint,
// including obstacles on the opposite side of walls, without a second WebGL pass.
export function drawFootprint(canvas:HTMLCanvasElement,world:World,p:Player,hit:Hit,plan:BlueprintPlan){
  const ctx=canvas.getContext('2d')!
  const xs=plan.cells.map(c=>c.x),zs=plan.cells.map(c=>c.z)
  const left=Math.min(Math.floor(p.x),...xs),right=Math.max(Math.floor(p.x),...xs)
  const top=Math.min(Math.floor(p.z),...zs),bottom=Math.max(Math.floor(p.z),...zs)
  const n=Math.max(7,right-left+3,bottom-top+3)
  const x0=Math.floor((left+right+1-n)/2),z0=Math.floor((top+bottom+1-n)/2)
  const unit=canvas.width/n
  ctx.setTransform(unit,0,0,unit,-x0*unit,-z0*unit)
  ctx.clearRect(x0,z0,n,n)
  for(let z=z0;z<z0+n;z++)for(let x=x0;x<x0+n;x++){
    const v=world.get(x,hit.y,z)
    ctx.fillStyle=world.get(x,hit.y+1,z)?'#67716b':v===13?'#2983a3':v?'#456c57':'#2d473d'
    ctx.fillRect(x+.03,z+.03,.94,.94)
  }
  const cells=new Map<number,typeof plan.cells[number]>()
  for(const c of plan.cells){
    const k=c.x+512*c.z,old=cells.get(k)
    if(!old||c.blocked||!old.blocked&&old.y<c.y)cells.set(k,c)
  }
  for(const c of cells.values()){
    ctx.fillStyle=c.blocked?'#ff524b':ITEMS[c.id].color
    ctx.fillRect(c.x+.04,c.z+.04,.92,.92)
    if(c.blocked){
      ctx.strokeStyle='#fff4cb';ctx.lineWidth=.13;ctx.beginPath()
      ctx.moveTo(c.x+.28,c.z+.28);ctx.lineTo(c.x+.72,c.z+.72);ctx.moveTo(c.x+.72,c.z+.28);ctx.lineTo(c.x+.28,c.z+.72);ctx.stroke()
    }
  }
  ctx.lineWidth=.11;ctx.strokeStyle='#fffadb';ctx.strokeRect(hit.x+.06,hit.z+.06,.88,.88)
  ctx.translate(p.x,p.z);ctx.rotate(-p.yaw)
  ctx.fillStyle='#ffcc50';ctx.strokeStyle='#132d2c';ctx.beginPath()
  ctx.moveTo(0,-.79);ctx.lineTo(.57,.55);ctx.lineTo(0,.34);ctx.lineTo(-.57,.55);ctx.closePath()
  ctx.fill();ctx.stroke()
}
