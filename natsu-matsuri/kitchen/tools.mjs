// Shared drawing tools for both the interactive and assisted kitchens.
const TAU=2*Math.PI, {sin,cos,PI}=Math
const clamp=t=>Math.min(1,Math.max(0,t))
const mix=(a,b,t)=>a+(b-a)*t
const p=(t,a,b)=>clamp((t-a)/(b-a))
function ease(t,a=0,b=1) {const u=p(t,a,b);return u*u*(3-2*u)}
function rnd(i){const v=sin(208.16*i+32.67)*53874;return v-Math.floor(v)}
function pose(c,x,y,angle=0,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy)}
function fill(c,col){c.fillStyle=col;c.fill()}
function stroke(c,col,w=2){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function shape(c,x,y,w,h,r=0){
  c.beginPath()
  if(r&&c.roundRect)c.roundRect(x,y,w,h,r)
  else c.rect(x,y,w,h)
}
function box(c,x,y,w,h,col,r=0){shape(c,x,y,w,h,r);fill(c,col)}
function ring(c,x,y,w,h,col,b=0,a=0){
  c.beginPath();c.ellipse(x,y,Math.abs(w),Math.abs(h),a,0,TAU)
  if(b)stroke(c,col,b);else fill(c,col)
}
function line(c,x,y,x1,y1,col,w){
  c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);stroke(c,col,w)
}
function poly(c,col,...pt){
  c.beginPath();c.moveTo(pt[0],pt[1])
  for(let i=2;i<pt.length;i+=2)c.lineTo(pt[i],pt[i+1])
  c.closePath();fill(c,col)
}
function grad(g,stops){stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g}
const vert=(c,y,h,...stops)=>grad(c.createLinearGradient(0,y,0,y+h),stops)
const horiz=(c,x,w,...stops)=>grad(c.createLinearGradient(x,0,x+w,0),stops)
const bulb=(c,x,y,r,...stops)=>grad(c.createRadialGradient(x,y,0,x,y,r),stops)
const steel=(c,x,w)=>horiz(c,x,w,'#292b39','#f5eddf','#9c9b9c','#736e6a','#d5c7b8','#fff3d7','#454754')
function light(c,x,y,r,col,alpha=1){
  c.save();c.globalAlpha*=clamp(alpha);c.globalCompositeOperation='lighter'
  ring(c,x,y,r,r,bulb(c,x,y,r,col,col+'50',col+'00'));c.restore()
}
function shadow(c,x,y,w,h){
  pose(c,x,y,0,w,h);ring(c,0,0,1,1,bulb(c,0,0,1,'#140617c9','#0b081785','#09050d00'));c.restore()
}
function label(c,s,x,y,size,col='#fff6da',align='center'){
  c.font='bold '+size+'px "Hiragino Sans","Yu Gothic UI","Meiryo",sans-serif'
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y)
}
function shine(c,x,y,r){
  light(c,x,y,2*r,'#fc963b',.38)
  poly(c,'#ffffeb',x,y-r,x+r*.19,y-r*.2,x+r*.8,y,x+r*.19,y+r*.2,x,y+r,x-r*.19,y+r*.2,x-r*.8,y,x-r*.19,y-r*.2)
}
function stars(c,t,b){
  for(let i=0;i<15;i++){
    const u=(t-b)*1.4-rnd(i)*1.5
    if(u<0||u>1)continue
    const a=i*2.4,d=185+100*rnd(i+16)
    shine(c,480+d*sin(a),290+d*cos(a)*.65-u*26,Math.max(.01,sin(PI*u)*16))
  }
}
function steam(c,x,y,t,n=6){
  c.save();c.globalCompositeOperation='screen'
  for(let i=0;i<n;i++){
    const u=(t*.86+i*.618)%1,r=14+u*66
    const X=x+(rnd(i)-.5)*388+sin(i*3+u*8)*18,Y=y-u*220
    c.globalAlpha=.5*sin(PI*u)
    pose(c,X,Y,sin(i+u*7)*.32,1,1.75)
    ring(c,0,0,r,r,bulb(c,0,0,r,'#fff8dfaa','#fff3d83a','#ffdccc00'))
    c.restore()
  }
  c.restore()
}
// A static woodgrain worktop, out-of-focus lanterns and hand-painted noren.
function background(){
  const a=document.createElement('canvas')
  a.width=960;a.height=600
  const c=a.getContext('2d')
  box(c,0,0,960,600,vert(c,0,175,'#0d1438','#354367','#120b1e'))
  for(let i=0;i<72;i++){
    const x=960*rnd(i), y=120*rnd(72+i),r=3+10*rnd(150+i)
    const col=['#ff8d33','#ff5477','#ffda55','#36aaf9'][i%4]
    ring(c,x,y,r,r,col+'4f');light(c,x,y,4*r,col,.43)
  }
  for(let i=0;i<9;i++){
    const x=-6+i*121,y=-34+sin(i/8*PI)*55
    pose(c,x,y,0,1,1.23)
    light(c,0,0,103,'#f73718',.4)
    ring(c,0,0,40,43,bulb(c,-4,-6,51,'#fff4ba','#ffba49','#ff3517','#7c1122'))
    c.clip()
    for(let j=-40;j<=40;j+=5){
      ring(c,0,j+7,48,12,'#79311887',1.6)
    }
    c.restore();box(c,x-18,y+48,36,8,'#241424',2)
  }
  box(c,0,120,960,480,vert(c,120,480,'#603322','#b46d37','#553025'))
  for(let j=0;j<6;j++){
    let y=120+j*82
    box(c,0,y,960,80,vert(c,y,80,'#e6985c80','#bd6d4144','#843b1e49'))
    box(c,0,y+80,960,2,'#3c201c');box(c,0,y+79,960,1,'#efc57b')
    for(let i=0;i<290;i++){
      const x=rnd(j*303+i)*1024-50,h=y+80*rnd(i*16+j)
      c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x+90,h+5*sin(i),x+245*rnd(i),h+1)
      stroke(c,i%3?'#460f041d':'#ffd58a19',.2+1.5*rnd(i*37))
    }
  }
  for(let i=0;i<60;i++) {
    const y=i*13-40
    line(c,0,y,110,y-48,'#18344f',14)
    line(c,860,y,960,y-48,'#831d21',14)
  }
  for(const x of [8,949]){
    for(let y=115;y<560;y+=38)for(let j=0;j<4;j++){
      c.beginPath();c.arc(x,y,6+j*7,PI,TAU);stroke(c,'#fceba884',2)
    }
  }
  box(c,0,0,960,600,bulb(c,475,240,542,'#ffbb441c','#54203505','#170d1b77'))
  return a
}

function hand(c,x,y,angle=0,scale=1,flip=false){
  // Fist around a utensil, forearm extending along its local +x axis.
  pose(c,x,y,angle,scale,flip?-scale:scale)
  const skin=vert(c,-36,77,'#ffe3b8','#f4b47a','#b45535')
  box(c,16,-34,215,75,skin,34)
  box(c,-5,-45,113,91,skin,40)
  box(c,108,-57,402,120,vert(c,-57,120,'#454f75','#1c3051','#0c172c'),19)
  box(c,118,-56,13,119,'#e6dbc5',5)
  box(c,141,-55,5,117,'#e2cdaf')
  for(let i=0;i<5;i++){
    c.beginPath();c.arc(203,36,8+i*9,PI,TAU);stroke(c,'#efebd666',4)
  }
  for(let i=3;i>=0;i--){
    pose(c,i*21-7,1+i*1.3,.11-i*.1)
    box(c,-11,-22,26,62,vert(c,-22,62,'#ffe3b8','#f5ac7a','#dc8756','#974135'),14)
    line(c,-6,12,0,14,'#b7573d88',1.7);c.restore()
  }
  pose(c,0,-27,-.33)
  box(c,-19,-13,75,36,vert(c,-15,41,'#fff2cd','#ffca93','#d27652'),19)
  box(c,-13,-8,21,15,'#ffdbb7',7)
  c.restore();c.restore()
}
function stick(c,x,y,x2,y2,w=9){
  line(c,x,y,x2,y2,'#aa6631',w)
  line(c,x,y-2,x2,y2-2,'#f7cd81',w*.68)
  line(c,x,y-3,x2,y2-3,'#fff5c5',w*.17)
}
function dispenser(c,x,y,col,angle=-.64){
  pose(c,x,y,-angle)
  box(c,-7,-49,14,50,'#fde6b0',4)
  box(c,-28,-68,56,30,'#d31d22',6)
  box(c,-49,-287,98,226,horiz(c,-49,98,'#492123',col,col,'#fff0b1',col,'#391325'),32)
  box(c,-49,-204,98,78,'#f7d89b',4)
  ring(c,0,-165,31,31,'#ac281e')
  label(c,'祭',0,-163,38)
  hand(c,39,-130,-1.15,.91)
  c.restore()
}
function griddle(c,t){
  shadow(c,476,454,485,100)
  const iron=bulb(c,370,197,510,'#625653','#343139','#191b26','#10101c')
  box(c,66,119,828,395,steel(c,66,828),25)
  box(c,73,124,814,379,'#24191c',24)
  box(c,82,132,796,360,iron,16)
  stroke(c,'#fbde9a91',3)
  for(let i=0;i<110;i++){
    const x=100+rnd(i)*717,y=150+rnd(i+174)*328
    line(c,x,y,x+14+rnd(i+223)*32,y-2,'#efe0aa1a',1)
    const r=1+rnd(i+12)*2
    ring(c,x,y,r,r*.6,'#e7ae698c')
    ring(c,x-1,y-1,r*.6,r*.3,'#ffedb3')
  }
  const hot=1+sin(18*t)*.17
  for(let i=0;i<9;i++){
    const x=165+79*i
    box(c,x-14,500,28,10,'#241325',4)
    light(c,x,506,30,'#ff6017',.5*hot)
  }
}
function paper(c,boat=false){
  shadow(c,485,428,439,115)
  if(boat){
    const b=vert(c,132,380,'#fddea3','#ae6431','#9d4823','#f3ad67','#894220')
    poly(c,b,82,320,152,133,808,133,878,320,786,491,167,491)
    stroke(c,'#ffdb9b',4)
    poly(c,'#ffc988',83,307,170,463,790,463,875,307,808,142,152,142)
    poly(c,'#d88f4c',83,307,152,142,205,190,165,305,203,428,170,463)
    poly(c,'#f0a655',880,307,808,142,755,190,795,305,760,428,790,463)
    for(let i=0;i<31;i++)line(c,185,172+i*9,771,173+i*9,'#af672f46',1)
  }else{
    box(c,112,142,736,348,'#977c66',45)
    box(c,110,127,740,351,vert(c,127,351,'#fff6d9','#ddc4a8','#ffeed4'),45)
    box(c,130,144,700,308,vert(c,144,308,'#bc9f8b','#ffe5c7','#fff3cf'),50)
    stroke(c,'#fff9ec',4)
  }
}
function dropPieces(c,u,x,y,w,h,n,fn){
  for(let i=0;i<n;i++){
    if(u<rnd(i+8)*.54)continue
    const fall=ease(u,rnd(i+8)*.54,.46+rnd(i+8)*.54)
    const a=i*2.399,r=Math.sqrt(rnd(i*41))
    pose(c,x+cos(a)*w*r,y+sin(a)*h*r-340*(1-fall),a+(1-fall)*4)
    fn(i)
    c.restore()
  }
}
function drizzle(c,x,y,r,col,w,ratio){
  if(ratio<=0)return
  c.beginPath()
  for(let i=0;i<=ratio*50;i++){
    const n=(i-25)/25
    const X=x+n*r,Y=y+sin(i*.44)*r*.68*Math.sqrt(1-n*n)
    c.lineTo(X,Y)
  }
  stroke(c,col,w)
  c.save();c.translate(0,-w*.23);stroke(c,'#fff3bd65',w*.22);c.restore()
}

function vegetable(c,i){
  if(i%5===0){
    box(c,-31,-6,63,11,'#fb7427',3)
    line(c,-25,-4,22,-4,'#ffcd66',2)
  }else if(i%5===1){
    c.beginPath();c.moveTo(-22,0);c.quadraticCurveTo(-16,-12,29,0);stroke(c,'#ffeec3',5)
    ring(c,26,0,6,4,'#f3db7b')
  }else{
    poly(c,vert(c,-20,36,'#f3ee99','#92c63c','#3b7a31'),-34,6,-20,-18,1,-13,21,-18,34,7,11,15,-12,12)
    line(c,-19,-5,23,6,'#eee7a1',4);line(c,-4,-2,1,-11,'#e3f192',2)
  }
}
function pork(c,heat,i){
  c.beginPath()
  c.moveTo(-45,-10);c.bezierCurveTo(-6,9,1,-31,36,-14)
  c.lineTo(49,14);c.bezierCurveTo(10,-1,-17,29,-42,12);c.closePath()
  fill(c,heat<.5?vert(c,-15,34,'#e87e78','#ffc3b1','#f6a99d','#fff0c5'):vert(c,-15,34,'#863326','#f3ac6b','#c3692a','#973425','#ffdfa9'))
  for(let j=0;j<5;j++)line(c,-27+j*12,-5+rnd(i+j)*9,-23+j*12,6,'#fff1c783',2)
}
function spatula(c,x,y,flip,tilt=.1){
  pose(c,x,y,tilt,flip?.87:-.87,.87)
  box(c,88,-15,235,30,horiz(c,89,250,'#55342c','#a7592e','#40252a'),9)
  box(c,4,-10,117,20,steel(c,0,114),5)
  poly(c,steel(c,-62,136),-81,-68,49,-39,49,43,-80,64)
  line(c,-79,-62,-79,61,'#fff6eb',4)
  hand(c,171,-1,.09,1)
  c.restore()
}
function noodle(c,x,y,index,brown){
  const col=brown?['#904019','#cf5b19','#ea8926','#ffd363']:['#a06925','#fbbd3e','#ffdf66','#fff2b0']
  c.beginPath();c.moveTo(x-95,y)
  for(let j=1;j<7;j++){
    const u=x-95+32*j
    const wave=sin(index+j*2.3)*39
    c.bezierCurveTo(u-24,y+wave,u-12,y+wave,u,y)
  }
  stroke(c,col[0],11);stroke(c,col[1+index%2],8)
  c.save();c.translate(0,-3);stroke(c,col[3],2);c.restore()
}

function vat(c,x,y,w,h,depth,col){
  shadow(c,x,y+depth+h*.55,w*1.28,h*.92)
  c.beginPath();c.moveTo(x-w,y);c.lineTo(x-w*.86,y+depth)
  c.bezierCurveTo(x-w*.75,y+depth+h,x+w*.75,y+depth+h,x+w*.86,y+depth)
  c.lineTo(x+w,y);fill(c,steel(c,x-w,w*2))
  ring(c,x,y,w,h,steel(c,x-w*1.17,w*2))
  ring(c,x,y,w-6,h-5,'#fff8dc',4)
  ring(c,x,y,w-15,h-13,col)
}

function bananaPath(c){
  c.beginPath();c.moveTo(-21,177)
  c.bezierCurveTo(-70,106,-73,-12,1,-112)
  c.bezierCurveTo(47,-174,100,-161,95,-115)
  c.bezierCurveTo(57,-29,38,60,63,145)
  c.quadraticCurveTo(66,209,-21,177)
  c.closePath()
}
function peel(c,angle,len){
  pose(c,2,155,angle,1,len)
  c.beginPath();c.moveTo(-22,14);c.bezierCurveTo(-51,-42,-13,-216,48,-272)
  c.quadraticCurveTo(89,-264,59,-224);c.bezierCurveTo(19,-111,61,-47,14,15)
  fill(c,horiz(c,-48,126,'#da7320','#ffd435','#ffed8a','#d88d28'))
  c.beginPath();c.moveTo(3,0);c.quadraticCurveTo(-5,-145,54,-244);stroke(c,'#fff1b8',5)
  c.restore()
}

function iceBlock(c,x,y,w,h){
  box(c,x,y,w,h,horiz(c,x,w,'#e1ffff','#6ab4d6','#c9ffff','#76c5ed','#edf9ff'),w*.13)
  stroke(c,'#eeffffed',2)
  poly(c,'#ffffff8f',x+3,y+h*.6,x+w*.4,y+3,x+w*.8,y+3,x+12,y+h*.89)
  line(c,x+7,y+6,x+w*.86,y+4,'#fff',3)
  for(let j=0;j<8;j++)ring(c,x+w*rnd(j),y+h*rnd(j+21),w*.024,w*.025,'#fff9')
}
function shaver(c,t,left){
  const f=ease(t,.12,.82),press=65*ease(t,1.02,3.21)
  pose(c,-left*930,0)
  shadow(c,460,456,379,92)
  const red=horiz(c,170,520,'#66182b','#fc6345','#b8252d','#ef4938','#68142f')
  box(c,202,417,502,71,red,27);box(c,215,436,479,11,'#ffd580',6)
  for(let i=0;i<2;i++){
    const x=250+i*408
    box(c,x-26,93,57,358,steel(c,x-27,57),15)
    for(let j=0;j<=1;j++)box(c,x-40,61+132*j,81,63,red,15)
    box(c,x-54,371,108,87,red,10)
  }
  const y=100+press-116*(1-f)
  box(c,432,-30,48,y+42,steel(c,432,48),5)
  box(c,347,y-12,217,30,steel(c,347,217),12)
  box(c,227,36,468,61,red,14)
  box(c,227,41,468,6,'#ffbc66')
  label(c,'特  製　氷  削  機',457,71,24)
  iceBlock(c,376+516*(1-f),y+16,162,94-press)
  box(c,269,201,392,48,steel(c,269,392),16)
  box(c,356,232,212,26,'#596174',10)
  pose(c,736,212,0,.83,1)
  const a=14*p(t,1.02,3.26)*PI
  ring(c,0,0,125,125,'#511221',23);ring(c,0,0,124,124,'#f65a36',13)
  for(let i=0;i<5;i++){
    const b=i*TAU/5+a
    line(c,0,0,cos(b)*120,sin(b)*120,'#871e23',21)
    line(c,0,-3,cos(b)*120-2,sin(b)*120-3,'#ff764b',7)
  }
  ring(c,0,0,31,31,steel(c,-30,60));ring(c,0,0,13,13,'#6c152b')
  const x=cos(a)*121,z=sin(a)*121
  ring(c,x,z,19,19,'#472420');ring(c,x,z,13,13,'#e4ae81')
  c.restore()
  if(t>.84&&t<3.41)hand(c,736+x*.83,212+z,-.13,.81)
  c.restore()
}

export {
  TAU,clamp,mix,p,ease,rnd,pose,fill,stroke,shape,box,ring,line,poly,grad,vert,horiz,bulb,steel,light,shadow,label,shine,stars,steam,background,hand,stick,dispenser,griddle,paper,dropPieces,drizzle,vegetable,pork,spatula,noodle,vat,bananaPath,peel,iceBlock,shaver,PI,sin,cos
}
