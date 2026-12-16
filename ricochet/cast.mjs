import { picture } from './assets.mjs';

// Coordinates are in each source atlas. Each cel has a separate
// ground pivot, action point and chest, so VFX follow the drawing on either side.
const plates = Object.fromEntries([
  'lead','worn','duel-ready','duel-strike','duel-down',
  'akagi','himuro','shido','chief-ready','chief-down'
].map(name=>[name,picture(name)]));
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
// [source x,y,width,height, pivot x,y, effect x,y, chest x,y, scale].
// Rows keep the same identities across stances and the grounded poses.
const rivals = {
  'duel-ready': [
    [0,0,588,605, 311,589, 504,172, 346,216,.442],
    [553,0,701,605, 913,588, 1234,185, 963,229,.422],
    [0,606,622,648, 313,1233, 591,799, 261,843,.426],
    [566,606,688,648, 899,1234, 1230,899, 955,786,.407]
  ],
  'duel-strike': [
    [0,0,620,627, 311,596, 606,158, 305,191,.44],
    [576,0,678,627, 884,610, 1234,130, 885,184,.429],
    [0,628,636,626, 294,1242, 620,732, 293,810,.41],
    [452,628,802,626, 851,1224, 1240,837, 930,898,.374]
  ],
  'duel-down': [
    [0,200,624,380, 316,511, 568,387, 405,397,.46],
    [627,190,627,390, 943,542, 1160,355, 990,381,.46],
    [0,775,625,300, 318,1017, 523,912, 401,920,.465],
    [627,775,627,300, 931,1026, 1170,910, 1048,910,.468]
  ],
  'chief-ready': [
    [0,0,724,742, 367,715, 640,224, 396,236,.369],
    [0,745,724,709, 363,1430, 694,892, 380,997,.38],
    [0,1454,724,718, 357,2154, 700,1556, 326,1652,.375]
  ],
  'chief-down': [
    [0,50,1024,455, 503,433, 891,259, 644,290,.304],
    [0,528,1024,455, 518,918, 857,750, 616,742,.299],
    [0,1010,1024,526, 491,1462, 928,1178, 709,1287,.305]
  ]
};
// On two sheets the long coats cross the mathematical midpoint. These
// paths follow the clear gutter between figures, retaining the entire hem.
const gutters = {
  'duel-ready': [
    [[536,0],[536,510],[603,527],[603,605]],
    [[618,606],[618,936],[563,962],[563,1100],[630,1123],[630,1254]]
  ],
  'duel-strike': [
    [[635,0],[635,215],[554,344],[554,535],[622,555],[622,627]],
    [[650,628],[650,788],[483,867],[468,965],[454,1001],[451,1254]]
  ]
};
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

export function actor(kind,pose,x,y,s,facing,damage=0) {
  const name=typeof kind==='number' ? bosses[kind] : kind;
  const image=plates[name];
  const sheet=rivals[name] ?? (name==='lead' ? lead : name==='worn' ? worn : boss);
  const [sx,sy,width,h,px,py,fx,fy,cx,cy,ratio=.448]=sheet[pose];
  const left=sx-(name==='shido' && pose===3 ? 8:0);
  const w=sx+width-left-(name==='shido' && pose===2 ? 8:0);
  const scale=s*ratio;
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
      const gutter=gutters[name]?.[pose>>1];
      if(gutter) {
        const edge=pose%2 ? image.naturalWidth : 0;
        c.beginPath();
        c.moveTo(edge,sy);
        for(const [u,v] of gutter) c.lineTo(u,v);
        c.lineTo(edge,sy+h);
        c.closePath();
        c.clip();
      }
      c.drawImage(image,left,sy,w,h,left,sy,w,h);
      if (name==='lead') scuff(c,pose,damage);
      c.restore();
    }
  };
}
