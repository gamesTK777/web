import * as T from 'three'
import type {World} from './world'
import {surface} from './atlas'

/** Cosmetic marker at the shared map pin. No voxel / collision or raycast changes. */
export class RallyFlag {
  readonly node=new T.Group()
  private pole=new T.MeshBasicMaterial({color:0xffedaf,transparent:true,depthWrite:false})
  private silk=new T.MeshBasicMaterial({color:0xff674f,side:T.DoubleSide,transparent:true,depthWrite:false})
  private glow=new T.MeshBasicMaterial({color:0xffe39a,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  private flag=new T.Group()
  private beam=new T.Mesh(new T.CylinderGeometry(.09,.34,10,8,1,true),this.glow)
  private halo=new T.Mesh(new T.RingGeometry(.55,.62,24),this.pole)
  private t=0
  constructor(scene:T.Scene){
    const staff=new T.Mesh(new T.BoxGeometry(.055,2.5,.055),this.pole)
    staff.position.y=1.25
    const shape=new T.Shape()
    shape.moveTo(0,0);shape.lineTo(1.05,-.37);shape.lineTo(0,-.77);shape.closePath()
    const cloth=new T.Mesh(new T.ShapeGeometry(shape),this.silk)
    const star=new T.Mesh(new T.OctahedronGeometry(.112),this.pole)
    star.position.set(.29,-.38,.02)
    this.flag.add(cloth,star);this.flag.position.y=2.46
    this.beam.position.y=5;this.halo.position.y=.035;this.halo.rotation.x=-Math.PI/2
    this.node.visible=false
    this.node.add(staff,this.flag,this.beam,this.halo);scene.add(this.node)
  }
  update(w:World,p:{x:number;z:number},pin:{x:number;z:number}|null,dt:number){
    this.t+=dt
    if(!pin){this.node.visible=false;return}
    const dx=p.x-pin.x-.5,dz=p.z-pin.z-.5
    const distance=Math.hypot(dx,dz)
    this.node.visible=distance>.8
    if(!this.node.visible)return
    const fade=Math.min(1,(distance-.8)/3)
    this.node.position.set(pin.x+.5,surface(w,pin.x,pin.z)+1,pin.z+.5)
    this.node.scale.setScalar(Math.min(3.6,1+distance*.015))
    this.silk.opacity=this.pole.opacity=fade*.94
    this.flag.rotation.y=Math.atan2(dx,dz)+Math.sin(this.t*2.9)*.18
    this.flag.rotation.x=.05*Math.cos(this.t*3.5)
    this.halo.scale.setScalar(.92+.18*Math.sin(3*this.t))
    this.glow.opacity=fade*(.16+.05*Math.cos(3*this.t))
  }
  dispose(){
    this.node.removeFromParent()
    this.node.traverse(obj=>{if(obj instanceof T.Mesh)obj.geometry.dispose()})
    this.glow.dispose();this.pole.dispose();this.silk.dispose()
  }
}
