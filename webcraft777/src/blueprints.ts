import {consumeBlock, ITEMS, quantity, type Amount, type Bag, type Mode, type Outcome} from './inventory.ts'
import {inside, isSolid, type Axis, type World} from './world.ts'

type Point = {x:number; y:number; z:number}
type Part = Point & {id:number; axis:Axis}
type Overlap = (x:number,y:number,z:number)=>boolean
export interface Blueprint {
  readonly id:string
  readonly name:string
  readonly description:string
  readonly width:number
  readonly depth:number
  readonly height:number
  readonly parts:readonly Part[]
  readonly supports:readonly Part[]
  readonly cost:Amount[]
}
export interface BlueprintPlan extends Outcome {
  cells: (Part & {blocked:boolean})[]
  cost:Amount[]
}

// All designs use the centre of the doorstep as (0,0,0). Positive local Z
// extends away from the player. Replacing a layer also updates its bill of materials.
function draft() {
  const parts=new Map<string,Part>()
  function put(x:number,y:number,z:number,id:number,axis:Axis='y') {
    parts.set([x,y,z].join(','),{x,y,z,id,axis:id===5?axis:'y'})
  }
  function deck(radius:number,start:number,end:number,id=7) {
    for(let z=start;z<=end;z++)for(let x=-radius;x<=radius;x++)put(x,0,z,id)
  }
  function finish(id:string,name:string,description:string,foot?:[number, number, number]):Blueprint {
    const cells=[...parts.values()]
    const supports: Part[]=[]
    if(foot){
      const [radius,front,back]=foot
      for(const x of [-radius,radius])for(const z of [front,back])supports.push({x,y:-1,z,id:5,axis:'y'})
    }
    const cost:Amount[]=[]
    for(const cell of cells)addCost(cost,cell.id)
    return {id,name,description,parts:cells,supports,cost:cost.sort((a,b)=>b.count-a.count),
      width:Math.max(...cells.map(p=>Math.abs(p.x)))*2+1,
      depth:Math.max(...cells.map(p=>p.z))+1,height:Math.max(...cells.map(p=>p.y))+1}
  }
  return {put,deck,finish}
}

function addCost(cost:Amount[],id:number) {
  const entry=cost.find(c=>c.id===id)
  if(entry)entry.count++
  else cost.push({id,count:1})
}

function cottage(tile:boolean) {
  const {deck,put,finish}=draft()
  const depth=tile?6:4
  const wall=tile?43:7
  // Projecting porch, gable windows, ridge beam, deep eaves and a stone chimney.
  deck(1,0,0)
  deck(2,1,depth)
  for(const side of [-1,1]){
    for(let z=1;z<=depth;z++){
      if(z===1 || z===depth)for(let y=0;y<=3;y++)put(side*2,y,z,5)
      else {
        put(side*2,1,z,wall)
        put(side*2,2,z,10)
        put(side*2,3,z,wall)
      }
    }
    if(tile){
      for(let y=1;y<=2;y++)put(side*2,y,0,5)
      put(side*2,0,0,44)
    }
  }
  for(const z of [1,depth]){
    for(let x=-1;x<=1;x++) {
      if(z!==1 || x!==0) {
        put(x,1,z,wall)
        put(x,2,z,x===0||tile||z===1?10:wall)
      }
      put(x,3,z,x===0&&z===1?12:5,'x')
      put(x,4,z,wall)
    }
    put(0,5,z,10)
  }
  for(let z=0;z<=depth+1;z++){
    for(let x=-3;x<=3;x++) {
      const r=Math.abs(x)
      put(x,6-r,z,tile?42:r===0?5:7,r===0&&!tile?'z':'y')
      if((z===0 || z===depth+1) && r<3)put(x,5-r,z,tile?43:8)
    }
  }
  for(let y=1;y<=6;y++)put(2,y,depth-1,y===6?9:8)
  if(tile) {
    for(const x of [-2,2])put(x,3,0,12)
    // Garden boxes under the front windows.
    for(const x of [-1,1])put(x,1,0,6)
  }
  return tile?finish('villa','赤瓦の別荘','木組みの壁と煙突、庭先に葉を飾った広い家',[2,1,depth])
    :finish('cabin','灯りの山小屋','四方に窓のある三角屋根の家',[2,1,depth])
}

function pavilion() {
  const {deck,put,finish}=draft()
  deck(1,0,0)
  deck(2,1,5)
  for(const x of [-2,2])for(const z of [1,5]){
    for(let y=0;y<=3;y++)put(x,y,z,5)
  }
  for(let x=-3;x<=3;x++)for(let z=0;z<=6;z++) {
    const r=Math.max(Math.abs(x),Math.abs(z-3))
    if(Math.abs(x)+Math.abs(z-3)===6)continue
    put(x,r===3?3:r===2?4:5,z,6)
  }
  for(let i=-1;i<=1;i++){
    put(i,1,5,7)
    for(const side of [-2,2]){
      put(i,3,3+side,7)
      put(side,3,i+3,7)
    }
  }
  put(0,4,3,12)
  return finish('pavilion','木漏れ日の東屋','葉の屋根とベンチのある庭の休憩所',[2,1,5])
}

function jetty() {
  const {deck,put,finish}=draft()
  deck(1,0,10)
  for(const x of [-1,1])for(let z=0;z<=10;z++){
    const post=z===0||z===5||z===10
    if(post){
      put(x,0,z,5)
      put(x,1,z,5)
      put(x,2,z,12)
    }else if(z<8){
      put(x,1,z,7)
    }
  }
  for(const x of [-2,2])for(let z=8;z<=10;z++)put(x,0,z,7)
  return finish('bridge','湖上の桟橋','岸から水面へ延ばす灯り付きの桟橋')
}

function tower() {
  const {deck,put,finish}=draft()
  deck(1,0,0,9)
  deck(2,1,5,9)
  for(const x of [-2,2])for(const z of [1,5]){
    for(let y=1;y<=7;y++)put(x,y,z,y<=1||y>=6?9:5)
    put(x,8,z,25)
  }
  for(let x=-2;x<=2;x++)for(let z=1;z<=5;z++){
    const rim=Math.max(Math.abs(x),Math.abs(z-3))===2
    if(rim){
      if(Math.abs(x)===2 && Math.abs(z-3)===2)continue
      put(x,6,z,9)
      put(x,7,z,10)
    } else if(x<0||z<3)put(x,6,z,7)
  }
  // Spiral steps are a block high, with an open stairwell for jumping through.
  const stairs=[[0,2],[0,3],[0,4],[1,4],[1,3]]
  stairs.forEach(([x,z],i)=>{
    for(let y=1;y<=i+1;y++)put(x,y,z,y===i+1?7:8)
  })
  return finish('tower','潮晶の見晴らし塔','段をジャンプで登る青い光の展望台',[2,1,5])
}

function platform(path:boolean) {
  const {deck,finish}=draft()
  if(path) {
    deck(0,0,6)
    return finish('path','まっすぐな道','7マスの木道。小さな谷にも渡せます')
  }
  deck(2,0,4)
  return finish('floor','板張りの床','5×5の足場。自由な建築の土台に',[2,0,4])
}

export const BLUEPRINTS:readonly Blueprint[]=[
  cottage(false),pavilion(),jetty(),tower(),platform(false),platform(true),cottage(true)
]

const quarter=(angle:number)=>((Math.round(angle)%4)+4)%4
export const facingRotation=(yaw:number):number=>quarter(-yaw/(Math.PI/2))
const ground=(id:number)=>isSolid(id) && !(id>=30&&id<=33) && !(id>=39&&id<=41)
export function planBlueprint(world:World,design:Blueprint,hit:Point|null,rotation:number,
                              bag:Bag,mode:Mode,overlaps:Overlap):BlueprintPlan {
  const cost=design.cost.map(item=>({...item}))
  const cells:BlueprintPlan['cells']=[]
  if(!hit || !Number.isFinite(rotation) || !ground(world.get(hit.x,hit.y,hit.z))) {
    return {ok:false,message:'足場にする地面に照準を合わせてください',cells,cost}
  }
  const turn=quarter(rotation)
  const dx=[0,1,0,-1][turn],dz=[-1,0,1,0][turn]
  let issue='',logs=0
  const place=(part:Part)=>{
    const x=hit.x-dz*part.x+dx*part.z, z=hit.z+dx*part.x+dz*part.z, y=hit.y+1+part.y
    const axis=turn%2 && part.axis!=='y' ? (part.axis==='x'?'z':'x') : part.axis
    return {x,y,z,id:part.id,axis,blocked:false} as const
  }
  function add(block:Part) {
    const {x,y,z}=block
    let reason=''
    if(!inside(x,y,z) || y<1) reason='ワールドの端を越えています'
    else if(world.get(x,y,z)!==0) reason='赤い部分に地形やブロックが重なっています'
    else if(overlaps(x,y,z)) reason='人や動物と重なっています'
    issue ||= reason
    cells.push({...block,blocked:!!reason})
  }
  for(const part of design.parts)add(place(part))
  // Fit short stilts only when solid ground is within two blocks. No terrain,
  // water, player creations or plant beds are cleared to make a design fit.
  for(const foot of design.supports){
    const support=place(foot)
    const {x,y,z}=support
    let gap=0
    while(gap<=2 && world.get(x,y-gap,z)===0)gap++
    if(gap>2 || !ground(world.get(x,y-gap,z))){
      issue ||= '土台の高低差は2段以内にしてください'
      cells.push({...support,blocked:true})
      continue
    }
    for(let i=0;i<gap;i++){
      add({...support,y:y-i})
      addCost(cost,support.id)
      logs++
    }
  }
  // Keep paths, windows and entrances clear even if the obstacle happens to
  // sit in an empty space in the design rather than intersecting a wall.
  for(const base of cells){
    if(base.y!==hit.y+1)continue
    for(let h=1;h<=2;h++){
      if(world.get(base.x,base.y+h,base.z)!==0){
        base.blocked=true
        issue ||= '床の上の障害物をどけてください'
      }
    }
  }
  if(!issue && mode==='explore'){
    const need=cost.find(item=>quantity(bag,item.id)<item.count)
    if(need)issue=ITEMS[need.id].name+'があと'+(need.count-quantity(bag,need.id))+'個必要です'
  }
  const extra=logs?'（支柱の原木＋'+logs+'）':''
  return {ok:!issue,message:issue || design.name+'を建てられます'+extra,cells,cost}
}

export function buildBlueprint(world:World,design:Blueprint,hit:Point|null,rotation:number,
                               bag:Bag,mode:Mode,overlaps:Overlap):Outcome {
  // Always recheck the live pose/terrain, residents and materials on confirm.
  const plan=planBlueprint(world,design,hit,rotation,bag,mode,overlaps)
  if(!plan.ok)return {ok:false,message:plan.message}
  const draft:Bag={slots:bag.slots.map(item=>({...item})),hotbar:[...bag.hotbar]}
  if(mode==='explore'){
    for(const part of plan.cells){
      if(!consumeBlock(draft,part.id))return {ok:false,message:'材料が足りません'}
    }
  }
  const before=plan.cells.map(({x,y,z})=>world.capture(x,y,z))
  let changed=0
  for(const {x,y,z,id,axis} of plan.cells) {
    const written=world.set(x,y,z,id)
    if(written)changed++
    if(!written || (axis!=='y' && !world.setAxis(x,y,z,axis))) {
      for(let i=changed-1;i>=0;i--){
        const prev=before[i]
        world.set(prev.x,prev.y,prev.z,prev.id)
      }
      return {ok:false,message:'建築できなかったため、配置を元に戻しました'}
    }
  }
  if(mode==='explore')bag.slots=draft.slots
  else world.rememberBatch(before)
  return {ok:true,message:design.name+'が完成しました！'}
}
