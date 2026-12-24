// Guidance reads the live dish. It never sends input or advances an ingredient.
import {clamp,ease,mix,shape,ring,stroke,pose,line,poly,vert,PI,cos,sin} from './tools.mjs?v=8'

export const trace=(action,...points)=>({action,points,seconds:1.15})
export const press=(action,x,y,seconds=.24)=>({action,points:[[x,y]],seconds})
export function wind(action,x,y,rx,ry,start,dir){
  const points=Array.from({length:33},(_,i)=>{
    const a=start+i*PI/16*(dir<0?-1:1)
    return [x+rx*cos(a),y+ry*sin(a)]
  })
  return {action,points,seconds:1.55}
}
const wine='#441f36',amber='#ffe190',mint='#76ffd9'
function finger(c,x,y,k,side){
  // Keep the same hand while rounding a crank. Turn the wrist gradually as
  // the finger approaches the instruction strip instead of flipping mid-drag.
  const angle=-.44-1.58*ease(y,367,455)
  pose(c,x,y,angle*side,k*side,k)
  c.beginPath()
  c.moveTo(-9,42)
  c.lineTo(-9,9);c.bezierCurveTo(-9,-4,10,-4,10,9)
  c.lineTo(10,30);c.quadraticCurveTo(24,20,28,34)
  c.quadraticCurveTo(41,28,45,40);c.quadraticCurveTo(60,35,61,53)
  c.lineTo(60,73);c.quadraticCurveTo(58,88,48,96)
  c.lineTo(6,96);c.bezierCurveTo(-6,82,-28,69,-32,51)
  c.quadraticCurveTo(-31,35,-19,42);c.lineTo(-9,54)
  c.closePath()
  stroke(c,'#fffceb',13);stroke(c,wine,6)
  c.fillStyle=vert(c,6,94,'#fffdf0','#fffbe4','#ffcb93');c.fill()
  for(let i=0;i<3;i++)line(c,10+i*17,29+i*5,10+i*17,43+i*4,'#864438',3)
  ring(c,0,14,5,8,'#ffe0ba')
  shape(c,2,89,51,21,7);stroke(c,'#fff9e4',12);stroke(c,wine,6)
  c.fillStyle='#c7342d';c.fill()
  line(c,13,98,41,98,amber,3);c.restore()
}
function route(c,points){
  c.beginPath();c.moveTo(...points[0])
  for(const p of points.slice(1))c.lineTo(...p)
  stroke(c,'#280e29aa',13)
  c.setLineDash([5,15]);stroke(c,amber,6);c.setLineDash([])
  const n=points.length-1,[a,b]=points[n-1],[x,y]=points[n]
  pose(c,x,y,Math.atan2(y-b,x-a))
  poly(c,mint,13,0,-17,-17,-12,0,-17,17);stroke(c,wine,3);c.restore()
}
const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
export function demo(c,guide,t){
  const {points,seconds}=guide
  const n=points.length-1
  const time=t%(Math.max(seconds,1.05)+2.1)
  const end=Math.max(seconds,1.05)+.64
  if(time>end)return
  c.save()
  c.globalAlpha=.94*ease(time,0,.17)*ease(end-time,0,.23)
  if(n>0)route(c,points)
  const repeat=n===0&&seconds<.38
  const show=repeat?time%.68:time
  const u=clamp((show-.19)/seconds)
  const p=reduced?0:n*ease(u)
  const i=Math.floor(p),[x1,y1]=points[i],[x2,y2]=points[i+1]||points[i]
  const x=mix(x1,x2,p-i),y=mix(y1,y2,p-i)
  const k=reduced?1:1.12-.19*ease(show,.06,.22)+.18*ease(u,.88,1)
  ring(c,x,y,28,28,'#25183899');ring(c,x,y,29,29,amber,3)
  if(u>0){
    c.beginPath();c.arc(x,y,30,-PI/2,PI*(2*u-.5))
    stroke(c,mint,7)
    if(!reduced&&u<1)ring(c,x,y,32+u*19,32+u*19,'#ffeeafb3',3*(1-u))
  }
  const side=points.some(([px])=>px>820)?-1:1
  finger(c,x,y+3,k*.88,side)
  c.restore()
}
