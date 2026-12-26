// Shared 32px inventory and recipe stamps. Drawn once per item by the UI cache.
export function drawGardenIcon(ctx:CanvasRenderingContext2D,id:number) {
  function polygon(color:string,...coords:number[]) {
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.moveTo(coords[0],coords[1])
    for(let i=2;i<coords.length;i+=2)ctx.lineTo(coords[i],coords[i+1])
    ctx.closePath()
    ctx.fill()
  }
  function line(color:string,x:number,y:number,a:number,b:number,width=1.5) {
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.lineTo(a,b)
    ctx.stroke()
  }
  function cube(top:string,left:string,right:string,offset=0) {
    polygon(left,2,9+offset,16,16+offset,16,31,2,24)
    polygon(right,16,16+offset,30,9+offset,30,24,16,31)
    polygon(top,2,9+offset,16,2+offset,30,9+offset,16,16+offset)
  }
  if(id===46) {
    polygon('#8e4121',2,15,18,5,25,5,30,11,30,19,13,29,6,29,2,24)
    polygon('#e98d36',3,15,18,5,24,5,29,10,29,15,14,24,4,23)
    polygon('#ffbe58',3,16,18,6,23,6,26,8,11,18)
    polygon('#ffe1a4',3,17,7,15,13,17,15,22,14,26,10,27,5,26,3,23)
    for(let i=0;i<3;i++) {
      const x=10+4*i,y=11-2.5*i
      polygon('#bd6225',x,y,x+2,y-1,x+6,y+1,x+7,y+6,x+5,y+3)
      line('#ffefae',x+1,y,x+5,y+2)
    }
  } else if(id===45) {
    for(let i=0;i<3;i++) {
      const x=6+i*8,y=i===1?4:9
      line('#b7782d',x,y,18-i*2,30,2)
      polygon('#dc932b',x,y-3,x+4,y+2,x+2,y+10,x-3,y+5)
      for(let j=0;j<3;j++) {
        line('#ffe382',x,y+j*3,x-3,y+j*3-2,2.4)
        line('#ffd15c',x+1,y+j*3+1,x+4,y+j*3-1,2.4)
      }
    }
    polygon('#90522a',10,20,22,20,20,24,12,24)
    line('#ffc972',11,21,21,21)
  } else if(id===42) {
    cube('#fa9760','#cd5538','#a03a30')
    for(let y=13;y<24;y+=5) {
      line('#8a3023',2,y,16,y+7)
      line('#722929',16,y+7,30,y)
      line('#ff9667',2,y-1,16,y+6,1)
    }
    for(let i=0;i<3;i++)line('#bd513a',6+i*4,7-i*2,20+i*4,14-i*2,2)
  } else if(id===43) {
    cube('#bc8757','#ffe2aa','#dbb786')
    for(const side of [-1,1]) {
      const x=16+side*13
      line('#593928',x,9,x,24,2.5)
      line('#754529',x,10,16,30,2)
      line('#865732',x,23,16,16,2)
      line('#8c572c',x,9,16,16,3)
      line('#583729',x,23,16,30,2)
    }
    line('#5c3826',16,16,16,30,2)
  } else if(id===44) {
    cube('#b6bfad','#899b9c','#657781')
    for(const side of [-1,1]) {
      for(let y=13;y<24;y+=5)line('#4b5a5c',16+side*14,y,16,y+7)
      line('#526360',16+side*7,13,16+side*7,17)
      line('#526360',16+side*10,16,16+side*10,21)
    }
    for(let i=0;i<3;i++)line('#758680',6+i*4,11+i*2,20+i*4,4+i*2)
    line('#778e86',9,6,23,13)
  } else {
    cube('#875434','#ad733a','#83502e',5)
    line('#efb765',2,14,16,21,2.5)
    line('#d1994e',16,21,30,14,2.5)
    for(let i=0;i<3;i++) {
      const x=8+i*8,y=i===1?13:15
      line('#679431',x,y,x,y-8,2)
      polygon('#b4d74a',x,y-3,x-5,y-6,x-5,y-10,x-2,y-9)
      polygon('#86bd31',x,y-4,x+1,y-9,x+5,y-11,x+4,y-6)
      if(id===41)line('#ffc947',x,y-7,x,y-13,3)
    }
  }
}
