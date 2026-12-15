import { picture } from './assets.mjs';

// All coordinates are in the original 1254px plates. Each cel has a separate
// ground pivot, action point and chest, so VFX follow the drawing on either side.
const plates = Object.fromEntries(['lead','regular','turn','akagi','worn','himuro','shido'].map(name=>[name,picture(name)]));
const bosses = ['akagi','himuro','shido'];
const lead = [
  [0,0,610,635, 248,626, 548,86, 250,173],
  [610,0,644,635, 913,612, 1199,144, 927,216],
  [0,635,596,619, 278,1239, 590,833, 243,911],
  [596,635,658,619, 896,1247, 1230,726, 905,811]
];
const worn = [
  [0,0,620,644, 255,621, 574,94, 250,170],
  [620,0,634,644, 921,618, 1243,173, 935,230],
  [0,644,630,610, 280,1235, 597,810, 237,870],
  [630,644,624,610, 901,1221, 1090,1180, 960,957]
];
const boss = [
  [0,0,568,633, 250,627, 552,87, 248,180],
  [570,0,684,633, 913,615, 1203,148, 923,214],
  [0,635,594,619, 277,1242, 590,832, 246,896],
  [594,635,660,619, 896,1245, 1235,724, 904,813]
];
const pursuit = [
  [0,0,575,647, 337,640, 467,293, 331,173],
  [575,0,679,647, 974,640, 1092,209, 974,168],
  [0,647,608,607, 301,1253, 570,817, 346,814],
  [548,647,706,607, 876,1253, 1195,851, 1008,817]
];
const brace = [
  [0,0,605,627, 317,585, 470,241, 323,241],
  [535,0,719,627, 944,589, 1135,270, 969,247],
  [0,627,600,627, 314,1239, 557,973, 333,841],
  [600,627,654,627, 942,1238, 1183,945, 980,824]
];
const scars = [
  [[344,111],[179,346],[318,439]],
  [[1014,177],[786,307],[1052,403]],
  [[351,882],[172,1074],[373,1039]],
  [[1028,769],[802,908],[960,997]]
];

function scuff(c,pose,damage) {
  if (!damage || damage>=3) return;
  for (const [x,y] of scars[pose].slice(0,damage===1 ? 1 : 3)) {
    for (let i=0;i<4;i++) {
      c.beginPath();
      c.moveTo(x-23+i*2,y+17+i*6);
      c.lineTo(x+29-i*4,y-16+i*8);
      c.lineTo(x-9+i*3,y+16+i*5);
      c.fillStyle=i%2 ? '#181415' : '#e9d6b8';
      c.fill();
    }
  }
}

// The lower two coats interlock on the sheet. Separate them along the gutter.
function separate(c,pose) {
  const edge=pose%2===0 ? 0 : 1254;
  c.beginPath();
  if(pose<2) {
    c.moveTo(540,0); c.lineTo(540,440); c.lineTo(600,440); c.lineTo(600,627);
    c.lineTo(edge,627); c.lineTo(edge,0);
  } else {
    c.moveTo(606,647); c.lineTo(606,921); c.lineTo(550,948); c.lineTo(550,1254);
    c.lineTo(edge,1254); c.lineTo(edge,647);
  }
  c.closePath(); c.clip();
}

export function actor(kind,pose,x,y,s,facing,damage=0,exit=0) {
  const name=typeof kind==='number' ? bosses[kind] : kind;
  const image=plates[name];
  const regular=name==='regular' || name==='turn';
  const sheet=name==='turn' ? brace : regular ? pursuit : name==='lead' ? lead : name==='worn' ? worn : boss;
  const cel=sheet[pose];
  let [sx,sy,w,h,px,py,fx,fy,cx,cy]=cel;
  if(name==='shido' && pose===2) w-=8;
  if(name==='shido' && pose===3) {sx-=8; w+=8;}
  const scale=s*(regular ? .432 : .448);
  const project=(u,v)=>[x+(u-px)*scale*facing,y+(v-py)*scale];
  return {
    tip:project(fx,fy),
    center:project(cx,cy),
    draw(c,dx=0,dy=0) {
      if (!image.naturalWidth) return;
      c.save();
      c.translate(x+dx,y+dy);
      c.scale(facing*scale,scale);
      c.translate(-px,-py);
      if((name==='regular' && pose>1) || (name==='turn' && pose<2)) separate(c,pose);
      if(exit>0) {
        // Tear the panel into offset strips on the final letter.
        c.globalAlpha*=1-exit**2;
        for(let i=0;i<14;i++) {
          const v=Math.floor(h*i/14), dh=Math.floor(h*(i+1)/14)-v;
          const shift=exit*exit*(80+((i*139)%300));
          c.drawImage(image,sx,sy+v,w,dh,sx-shift,sy+v,w,dh+.6);
        }
      } else {
        c.drawImage(image,sx,sy,w,h,sx,sy,w,h);
        if (name==='lead') scuff(c,pose,damage);
      }
      c.restore();
    }
  };
}
