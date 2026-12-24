import {ink,gold,white,red,stamp,radial,circle,line,ball,toy} from './art.mjs'

// The sheet has its own alpha and a small gutter around each wind-up toy.
// Keep the games playable even when a browser cannot load or decode it.
const sheet=typeof Image==='undefined'?null:new Image()
if(sheet){
  sheet.fetchPriority='low'
  sheet.src=new URL('./prizes.webp?v=7',import.meta.url).href
}
const sprites=[
  [22,10,368,410],[444,7,352,407],[878,2,343,411],
  [14,452,395,379],[444,421,347,418],[844,434,381,405],
  [9,888,395,342],[425,879,390,351],[846,888,395,344]
]
export function figure(c,id,h){
  if(sheet?.naturalWidth){
    const [sx,sy,w,sh]=sprites[id],sw=w*h/sh
    c.drawImage(sheet,sx,sy,w,sh,-sw/2,-h,sw,h)
  }else if(id<6){
    toy(c,[0,0,1,2,0,3][id],0,-h/2,h/113)
  }else{
    const fur=id===7?'#f5aa25':'#a85c38'
    stamp(c,0,-h*.45,()=>{
      circle(c,0,0,50,radial(c,-18,-15,79,'#ffdea1',fur,'#4e2625'),ink,3,47)
      line(c,-40,-25,40,-25,white,11);circle(c,0,-25,5,red)
      for(const s of [-1,1]){
        circle(c,s*18,-4,6,ink,null,0,id===8?2:9)
        circle(c,s*35,30,16,fur,ink,2,12)
      }
      circle(c,0,15,17,'#ffe8c1',null,0,13)
      ball(c,0,8,8,'#ff8985','#982832')
    },0,h/100)
  }
}
