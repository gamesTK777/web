import { BLUEPRINTS } from './blueprints'
import { GARDEN } from './inventory'
import { HEIGHT, isSolid, type World } from './world'

// A one-time set of ordinary player edits. Never called during world generation,
// import, resume or room creation, so even a completely dismantled house stays gone.
export function buildFarmstead(world:World) {
  if(world.stage!=='classic')return
  const terrace=(x:number,z:number,y:number,id:number)=>{
    for(let h=HEIGHT-1;h>y;h--)if(world.get(x,h,z))world.set(x,h,z,0)
    world.set(x,y,z,id)
    for(let h=y-1;h>0;h--){
      if(isSolid(world.get(x,h,z)))break
      world.set(x,h,z,h>y-3?2:3)
    }
  }
  // Round off the bank and clear the two starter trees.
  for(let z=120;z<=139;z++)for(let x=117;x<=128;x++){
    const d=Math.hypot(Math.max(0,119-x,x-125),Math.max(0,122-z,z-132))
    if(d<=2 || (z>=132&&x>=120&&x<=127&&z<=137)){
      terrace(x,z,d>1&&z<132?31:32,1)
    }else for(let h=33;h<=46;h++){
      if(world.get(x,h,z)===6)world.set(x,h,z,0)
    }
  }
  // A little windbreak between the meadow and the terraced hillside.
  for(let z=129;z<=136;z++){
    for(let x=118;x<=119;x++){
      terrace(x,z,32,1)
      world.set(x,33,z,6)
      if(x===118)world.set(x,34,z,6)
    }
  }
  for(const z of [130,135]){
    for(let y=33;y<=38;y++)world.set(118,y,z,5)
    for(let h=37;h<=40;h++)for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      if(i*i+j*j>(h===40?1:h===39?4:6)||world.get(118+i,h,z+j))continue
      world.set(118+i,h,z+j,6)
    }
  }
  const villa=BLUEPRINTS.find(design=>design.id==='villa')!
  for(const p of villa.parts){
    const x=122+p.x,y=33+p.y,z=129-p.z
    world.set(x,y,z,p.id)
    if(p.axis!=='y')world.setAxis(x,y,z,p.axis)
  }
  // An approach from the spawn point that forks towards the garden and pier.
  for(let z=130;z<=139;z++){
    const x=122+Math.max(0,z-133)
    world.set(x,32,z,GARDEN.paving)
    world.set(x+1,32,z,GARDEN.paving)
  }
  for(let z=131;z<=134;z++){
    for(let x=124;x<=126;x++)world.set(x,z<=132?33:32,z,z===131?GARDEN.green:GARDEN.ripe)
    terrace(128,z,32,1)
    terrace(127,z,32,13)
  }
  terrace(127,130,32,1)
  world.set(120,33,131,21)
  world.set(120,33,132,22)
  world.chestAt(120,33,132)?.push({id:5,count:3})
  for(const [x,z] of [[121,134],[126,130]]){
    world.set(x,33,z,5)
    world.set(x,34,z,12)
  }
  // A stepped landing leads down to water level without requiring flight.
  for(let z=135;z>=119;z--){
    const y=Math.max(29,32-Math.floor((135-z)/2))
    for(let x=129;x<=131;x++){
      for(let h=y+1;h<=35;h++)if(world.get(x,h,z))world.set(x,h,z,0)
      world.set(x,y,z,7)
      if(x!==130&&(135-z)%4===0){
        for(let h=y;h>0&&!isSolid(world.get(x,h-1,z));h--)world.set(x,h-1,z,5)
        world.set(x,y+1,z,5)
        if(z===119||z===131)world.set(x,y+2,z,12)
      }
    }
  }
}
