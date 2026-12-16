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
    [0,0,576,615, 302,588, 554,163, 309,228,.448],
    [576,0,678,615, 926,584, 1216,171, 947,236,.446],
    [0,615,618,639, 302,1216, 584,761, 258,843,.442],
    [558,615,696,639, 913,1216, 1215,736, 927,809,.407]
  ],
  'duel-strike': [
    [0,0,623,650, 309,588, 606,171, 287,249,.458],
    [623,0,631,650, 918,599, 1228,147, 928,211,.443],
    [0,650,630,604, 270,1146, 607,782, 221,869,.456],
    [450,650,804,604, 849,1158, 1236,804, 930,891,.388]
  ],
  'duel-down': [
    [0,225,617,370, 322,523, 532,522, 410,395,.493],
    [617,225,637,370, 928,541, 1221,537, 1006,382,.477],
    [0,755,625,330, 326,1000, 559,998, 413,917,.485],
    [625,755,629,330, 925,1012, 1205,1012, 1042,917,.488]
  ],
  'chief-ready': [
    [0,0,724,750, 370,722, 688,192, 358,278,.388],
    [0,750,724,700, 370,1419, 692,896, 372,1002,.394],
    [0,1450,724,722, 360,2138, 689,1558, 335,1661,.39]
  ],
  'chief-down': [
    [0,80,1024,440, 504,440, 940,425, 645,302,.305],
    [0,556,1024,442, 516,925, 876,919, 610,756,.299],
    [0,1014,1024,522, 509,1477, 932,1473, 701,1299,.304]
  ]
};
// The two bottom rows need shaped cuts because a coat extends under
// the neighboring figure's outstretched hand.
const gutters = {
  'duel-ready': [null, [[610,615],[610,865],[564,926],[564,1096],[610,1160],[610,1254]]],
  'duel-strike': [null, [[628,650],[628,835],[487,895],[452,984],[452,1254]]]
};
const plates = Object.fromEntries([
  'lead','worn',...bosses,...Object.keys(rivals)
].map(name=>[name,picture(name, rivals[name] ? 'agent2' : '')]));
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
