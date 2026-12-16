import { picture } from './assets.mjs?v=agent2';

// Coordinates are in each source atlas. Each cel has a separate
// ground pivot, action point and chest, so VFX follow the drawing on either side.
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
    [0,0,600,620, 301,605, 576,113, 306,179,.43],
    [552,0,702,620, 925,605, 1203,117, 917,196,.43],
    [0,620,581,634, 290,1230, 570,705, 259,802,.422],
    [581,620,673,634, 932,1232, 1199,718, 918,792,.416]
  ],
  'duel-strike': [
    [0,0,625,664, 325,602, 622,194, 343,255,.456],
    [625,0,629,664, 929,627, 1207,180, 954,236,.438],
    [0,664,561,590, 261,1174, 535,784, 214,872,.45],
    [466,664,788,590, 857,1170, 1227,806, 938,899,.398]
  ],
  'duel-down': [
    [0,225,617,370, 322,523, 532,522, 410,395,.493],
    [617,225,637,370, 928,541, 1221,537, 1006,382,.477],
    [0,755,625,330, 326,1000, 559,998, 413,917,.485],
    [625,755,629,330, 925,1012, 1205,1012, 1042,917,.488]
  ],
  'chief-ready': [
    [0,0,724,730, 375,710, 685,155, 369,238,.388],
    [0,730,724,715, 371,1430, 676,864, 376,937,.38],
    [0,1445,724,727, 354,2148, 670,1557, 337,1641,.385]
  ],
  'chief-down': [
    [0,80,1024,440, 504,440, 940,425, 645,302,.305],
    [0,556,1024,442, 516,925, 876,919, 610,756,.299],
    [0,1014,1024,522, 509,1477, 932,1473, 701,1299,.304]
  ]
};
// Keep the tips of the outstretched props and the next coat separated
// where a straight vertical cut would trim a neighboring silhouette.
const gutters = {
  'duel-ready': [[[597,0],[597,205],[560,342],[569,620]]],
  'duel-strike': [null, [[560,664],[560,852],[472,972],[472,1254]]]
};
const plates = Object.fromEntries([
  'lead','worn',...bosses,...Object.keys(rivals)
].map(name=>[name,picture(name, rivals[name] ? 'agent3' : '')]));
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
