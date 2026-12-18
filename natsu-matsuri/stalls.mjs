import * as T from './vendor/three.module.min.js'
import {texture,haze,shade} from './materials.mjs'

// Fittings are in stall-local coordinates. The serving edge is at z=.84,
// the host stands at -.26, and the rear display shelves end at -1.5.
export function stockroom({part,box,flat,light,bulb,rod,timber,ivory,gold,shadow}){
  const band=new T.TorusGeometry(.5,.048,5,24)
  const noodle=new T.TorusGeometry(.5,.022,5,30)
  const row=['#fc5449','#ffb852','#61d797','#57abeb','#fc82a7','#f8ecd3']
  const amber=shade(null,{color:'#f08a35'})
  const panel=shade(texture(768,384,c=>{
    c.fillStyle='#351125';c.fillRect(0,0,768,384)
    for(let i=0;i<26;i++){
      c.fillStyle=['#74301f','#552132','#672621'][i%3]
      c.fillRect(i*30+1,0,28,384)
      c.fillStyle='#ffb86933';c.fillRect(i*30+2,0,2,384)
    }
    haze(c,384,175,450,285,'#ff8a337d')
    for(const y of [126,232,336]){
      const g=c.createLinearGradient(0,y,0,y+66)
      g.addColorStop(0,'#150819ba');g.addColorStop(1,'#15081900')
      c.fillStyle=g;c.fillRect(0,y,768,66)
    }
  }))
  const tags={}
  function tag(name){
    if(tags[name])return tags[name]
    return tags[name]=shade(texture(130,340,c=>{
      c.fillStyle='#ffdf9e';c.fillRect(0,0,130,340)
      c.lineWidth=4;c.strokeStyle='#b94a26';c.strokeRect(6,6,118,328)
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#612328'
      c.font='72px Matsuri,serif'
      for(let i=0;i<name.length;i++)c.fillText(name[i],65,165+(i-(name.length-1)/2)*74)
    }))
  }
  const menus={goldfish:'金魚',tako:'焼きたて',yaki:'鉄板焼',ice:'氷',banana:'チョコ',drink:'ラムネ',cotton:'わたあめ'}
  const goods=(g,x,y,z,col)=>{
    part(g,rod,col,x,y+.13,z,.136,.245,.136)
    part(g,rod,'#ffefbf',x,y+.126,z,.138,.103,.138)
    part(g,bulb,col,x,y+.236,z,.136,.119,.136)
    part(g,rod,col,x,y+.306,z,.069,.104,.069)
    part(g,rod,gold,x,y+.355,z,.082,.029,.082)
    box(g,ivory,x-.037,y+.219,z+.061,.008,.052,.008)
  }
  function mascot(g,x,y,z,col,style){
    const cat=style%2===1
    part(g,bulb,col,x,y+.106,z,.19,.226,.17)
    part(g,bulb,col,x,y+.25,z,.268,.237,.24)
    part(g,bulb,'#ffeacc',x,y+.213,z+.093,.146,.077,.061)
    for(const s of [-1,1]){
      part(g,bulb,col,x+s*.092,y+.335,z,.094,cat?.142:.094,.073,0,0,-s*.42)
      part(g,bulb,'#291626',x+s*.051,y+.261,z+.109,.026,.039,.021)
      part(g,bulb,ivory,x+s*.054,y+.267,z+.119,.008,.009,.009)
      part(g,bulb,col,x+s*.062,y+.034,z+.065,.082,.066,.112)
    }
    part(g,bulb,'#592324',x,y+.221,z+.127,.043,.023,.014)
    part(g,rod,'#f13639',x,y+.158,z,.186,.039,.186)
    part(g,bulb,gold,x,y+.139,z+.097,.05,.051,.048)
  }
  return (g,b,index)=>{
    flat(g,panel,0,1.66,-1.482,4.16,2.08)
    box(g,timber,0,2.23,-.24,4.1,.105,.113)
    for(const side of [-1,1]){
      box(g,timber,.72*side,1.57,-1.15,.067,1.97,.071)
      light(g,1.32*side,2.028,-.75,.317,index%2===0)
      flat(g,tag(menus[b.id]||(side<0?'大当り':'特賞')),.654*side,1.78,-.86,.207,.535,0,0,.05*side)
      const food=b.kind==='food',fish=b.id==='goldfish'
      for(let k=0;k<2;k++){
        const y=1.015+k*.488
        box(g,timber,1.387*side,y-.03,-1.258,1.34,.06,.406)
        box(g,amber,1.387*side,y-.047,-1.049,1.34,.013,.012)
        for(let i=0;i<(food?6:4);i++){
          const x=side*(food?.86+.202*i:.881+.331*i)
          const col=row[(i+k*3+index)%6]
          if(food)goods(g,x,y,-1.218,col)
          else if(fish){
            part(g,bulb,'#6cb9cf',x,y+.167,-1.218,.261,.274,.242)
            part(g,rod,ivory,x,y+.30,-1.218,.105,.055,.105)
            part(g,bulb,'#242135',x+.039,y+.14,-1.074,.018,.021,.019)
            part(g,bulb,k?'#ff6631':'#ffbb3b',x,y+.132,-1.111,.132,.074,.077)
            part(g,bulb,ivory,x-.061,y+.204,-1.12,.035,.067,.031,0,0,-.4)
          }else if((i+k+index)%3===0){
            box(g,col,x,y+.157,-1.237,.255,.31,.214)
            box(g,ivory,x,y+.16,-1.126,.047,.31,.01)
            box(g,gold,x,y+.203,-1.122,.26,.048,.01)
          }else mascot(g,x,y,-1.22,col,i+k)
        }
      }
      if(food){
        for(let j=0;j<6;j++)part(g,rod,j%2?'#e1aa63':'#ffdfac',side*1.668,1.026+j*.033,.08,.373,.044,.373)
        flat(g,shadow,side*1.68,1.019,.052,.66,.5,-Math.PI/2)
      }else if(!fish)mascot(g,side*1.668,1.013,-.08,row[(index+side+3)%6],index)
    }
    for(let i=-2;i<=2;i++)light(g,.288*i,2.072,-1.15,.207,i%2===0)
    if(b.id==='goldfish'){
      for(let j=0;j<4;j++){
        const x=1.42+j*.074
        part(g,rod,'#eab867',x,1.279,.303,.025,.307,.025,0,0,.13)
        part(g,rod,'#ffe8ae',x-.036,1.515,.3-j*.05,.204,.01,.204,Math.PI/2)
        part(g,band,row[j],x-.036,1.515,.314-j*.05,.212,.212,.216)
      }
    }
    if(b.id==='banana'||b.id==='cotton'){
      const banana=b.id==='banana'
      for(let j of [-3,-2,2,3]){
        const x=j*.34
        if(banana){
          for(let r=0;r<21;r++){
            const a=2.37*r,y=.14*Math.sin(r*3.57),radius=.061*Math.sqrt(1-(y/.205)**2)
            box(g,row[r%6],x+radius*Math.cos(a)-.15*y,1.48+y,.1+radius*Math.sin(a)+.13*y,.012,.024,.009,0,a,r)
          }
        }else{
          for(let i=0;i<7;i++)part(g,bulb,['#ffbccc','#fff1ce','#bdf2ff'][Math.abs(j%3)],x+Math.cos(i*3)*.068,1.48+.099*Math.sin(i*2),.092+.076*Math.sin(i*3),.244,.234,.222)
        }
      }
    }
    if(b.id==='ring'){
      for(let j=0;j<5;j++)part(g,band,row[j],-.88,1.045+j*.043,.32,.392,.392,.392,Math.PI/2)
    }
    if(b.id==='ice'){
      for(let j=-1;j<=1;j++){
        const x=j*.57
        part(g,rod,'#faffec',x,1.104,.38,.315,.17,.315)
        part(g,bulb,'#e4fdff',x,1.235,.38,.376,.328,.376)
        part(g,bulb,row[j+1],x,1.308,.38,.327,.19,.31)
        part(g,rod,'#fffddd',x+.139,1.376,.39,.018,.274,.018,0,0,-.42)
      }
    }
    if(b.id==='yaki'){
      for(let j=0;j<30;j++){
        const x=.34*Math.cos(j*2.8)-.23+j*.001
        part(g,noodle,j%6?(j%2?'#d98238':'#f1ad64'):'#8acf52',x,1.134+j*.002,.18+Math.sin(j)*.165,.523,.383,.394,Math.PI/2,.04*Math.sin(j),j*.4)
      }
    }
  }
}
