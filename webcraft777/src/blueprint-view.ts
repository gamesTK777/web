import * as T from 'three'
import {ITEMS} from './inventory'
import {BLUEPRINTS,type Blueprint,type BlueprintPlan} from './blueprints'

const thumbs=new Map<string,string>()
// Project the same layered design as the in-world preview, back to front.
// All thumbnails are generated once and remain sharp on high-DPI screens.
export function blueprintIcon(design:Blueprint):string {
  const cached=thumbs.get(design.id)
  if(cached)return cached
  const canvas=document.createElement('canvas')
  canvas.width=216
  canvas.height=174
  const ctx=canvas.getContext('2d')
  if(!ctx)return ''
  const ordered=[...design.parts].sort((a,b)=>a.x-a.z+a.y-(b.x-b.z+b.y))
  const visible=new Set(ordered.map(({x,y,z})=>[x,y,z].join(',')))
  const projects=ordered.map(({x,y,z})=>[x+z,(x-z)*.5-y])
  const left=Math.min(...projects.map(p=>p[0]))-1,right=Math.max(...projects.map(p=>p[0]))+1
  const top=Math.min(...projects.map(p=>p[1]))-.5,bottom=Math.max(...projects.map(p=>p[1]))+1.5
  const size=Math.min(196/(right-left),154/(bottom-top))
  ctx.translate(108-(left+right)*size/2,87-(top+bottom)*size/2)
  ctx.scale(size,size)
  ctx.lineWidth=.047
  ctx.lineJoin='round'
  ctx.strokeStyle='#24201c59'
  for(const {x,y,z,id} of ordered) {
    const sx=x+z,sy=(x-z)*.5-y
    const col=new T.Color(ITEMS[id].color)
    const glaze=id===12||id===25?1.3:1
    const paint=(points:number[],brightness:number)=>{
      ctx.beginPath()
      for(let i=0;i<points.length;i+=2)ctx.lineTo(sx+points[i],sy+points[i+1])
      ctx.closePath()
      ctx.fillStyle=col.clone().multiplyScalar(brightness*glaze).getStyle()
      ctx.fill()
      ctx.stroke()
    }
    if(!visible.has([x,y,z-1].join(',')))paint([-1,0,0,.5,0,1.5,-1,1],1)
    if(!visible.has([x+1,y,z].join(',')))paint([0,.5,1,0,1,1,0,1.5],.5)
    if(!visible.has([x,y+1,z].join(',')))paint([-1,0,0,-.5,1,0,0,.5],1.35)
  }
  const url=canvas.toDataURL()
  thumbs.set(design.id,url)
  return url
}

const capacity=Math.max(...BLUEPRINTS.map(d=>d.parts.length+d.supports.length*2))
const ready=new T.Color('#75fff3'),invalid=new T.Color('#ff805b'),conflict=new T.Color('#ff293e')
export class BlueprintView {
  private ghost:T.InstancedMesh<T.BoxGeometry,T.ShaderMaterial>
  private shell:T.InstancedMesh<T.BoxGeometry,T.MeshBasicMaterial>
  private previous:BlueprintPlan|null=null
  private matrix=new T.Matrix4()
  private tint=new T.Color()
  constructor(scene:T.Scene) {
    // A shared depth pass keeps the hologram translucent without stacking hidden
    // edges. Oversize conflicts only so occupied volumes still read over terrain.
    const material=new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:`
        varying vec2 face;
        varying vec3 tint;
        void main(){
          face=uv;
          tint=instanceColor*(.86+.14*normal.y+.08*normal.x);
          vec4 mvPosition=instanceMatrix*vec4(position,1.);
          mvPosition=modelViewMatrix*mvPosition;
          gl_Position=projectionMatrix*mvPosition;
        }`,
      fragmentShader:`
        varying vec2 face;
        varying vec3 tint;
        void main(){
          float inset=min(min(face.x,face.y),min(1.-face.x,1.-face.y));
          float edge=1.-smoothstep(0.,max(.015,fwidth(inset)*1.5),inset);
          gl_FragColor=vec4(tint*(.96+.4*edge),.42+.5*edge);
          #include <colorspace_fragment>
        }`
    })
    this.ghost=new T.InstancedMesh(new T.BoxGeometry(),material,capacity)
    this.ghost.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.shell=new T.InstancedMesh(this.ghost.geometry,new T.MeshBasicMaterial({
      transparent:true,depthWrite:true,colorWrite:false,
      polygonOffset:true,polygonOffsetFactor:.75,polygonOffsetUnits:1
    }),capacity)
    this.shell.instanceMatrix=this.ghost.instanceMatrix
    this.shell.frustumCulled=false
    this.shell.visible=false
    this.shell.renderOrder=2.1
    this.ghost.renderOrder=2.2
    this.ghost.frustumCulled=false
    this.ghost.visible=false
    scene.add(this.shell,this.ghost)
  }
  show(plan:BlueprintPlan|null) {
    const mesh=this.ghost, prev=this.previous
    if(!plan?.cells.length) {
      mesh.visible=this.shell.visible=false
      this.previous=null
      return
    }
    if(prev && plan.ok===prev.ok && prev.cells.length===plan.cells.length &&
        prev.cells.every((a,i)=>{
          const b=plan.cells[i]
          return a.x===b.x&&a.y===b.y&&a.z===b.z&&a.id===b.id&&a.blocked===b.blocked
        }))return
    this.previous=plan
    mesh.visible=this.shell.visible=true
    mesh.count=this.shell.count=plan.cells.length
    plan.cells.forEach(({x,y,z,id,blocked},i)=>{
      const s=blocked?1.035:.992
      this.matrix.makeScale(s,s,s).setPosition(x+.5,y+.5,z+.5)
      mesh.setMatrixAt(i,this.matrix)
      this.tint.set(ITEMS[id].color).lerp(plan.ok?ready:invalid,plan.ok ? .24 : .83)
      mesh.setColorAt(i,blocked?conflict:this.tint)
    })
    mesh.instanceMatrix.needsUpdate=true
    if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
  dispose() {
    this.shell.removeFromParent()
    this.shell.dispose()
    this.shell.material.dispose()
    this.ghost.removeFromParent()
    this.ghost.dispose()
    this.ghost.geometry.dispose()
    this.ghost.material.dispose()
    this.previous=null
  }
}
