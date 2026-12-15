// All figures share a 250-unit skeleton. Artwork is drawn facing right.
const ink = '#100f16', paper = '#fff5dc', smoke = '#413948';
const black = '#201e29', red = '#ee263c', gold = '#ffbd4e', ice = '#72efff';
const palettes = [
  { cloth:'#701529', edge:red, light:'#ff9877', skin:'#ffd7ae', shadow:'#ba725a' },
  { cloth:'#173c68', edge:ice, light:'#d3faff', skin:'#ffead9', shadow:'#bd8a88' },
  { cloth:'#704827', edge:gold, light:'#ffed9b', skin:'#d89d71', shadow:'#8c5249' },
];
const paths = new Map();
function cut(c, data, fill = ink, outline, weight = 1.6) {
  if (!paths.has(data)) paths.set(data, new Path2D(data));
  const path = paths.get(data);
  c.fillStyle = fill;
  c.fill(path);
  if (outline) {
    c.lineWidth = weight;
    c.strokeStyle = outline;
    c.stroke(path);
  }
}

function segment(c, x, y, u, v, radius, fabric, shine) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(v-y, u-x));
  c.scale(Math.hypot(v-y, u-x)/60, radius/13);
  cut(c,'M-8 -7Q-5 -15 8 -13L30 -12 38 -10 42 -12 60 -9Q72 -1 60 9L39 10 32 12 5 13Q-12 12 -8 -7Z',fabric,ink,2.2);
  if (shine) {
    cut(c,'M-4 -8L9 -12 42 -9 21 -7 34 -4 17 -6Z M36 9L56 4 50 8Z',shine);
    cut(c,'M1 -11L14 -13 28 -11Z',paper);
  }
  c.restore();
}

function stride(c, hip, step, lift, run, crouch, fall, near, p, slim) {
  const foot = near ? 53 + 15*crouch : -66;
  const x = foot + run*(step*68 - foot), y = -11 - run*lift*51;
  const length = Math.hypot(x, y-hip);
  const bend = Math.sqrt(Math.max(0, 69**2 - length**2/4))/length;
  const kneeX = x/2 + bend*(y-hip);
  const kneeY = Math.min(-12, (hip+y)/2 - bend*x);
  const shine = near ? smoke : null;
  segment(c, 0,hip, kneeX,kneeY, slim ? 14 : 17, ink, shine);
  segment(c, kneeX,kneeY, x,y, slim ? 10 : 12, ink, shine);
  c.save();
  c.translate(x,y);
  c.rotate(-(near ? 0 : .11 + .22*crouch + .21*fall) - .86*lift*run);
  cut(c,'M-9 -7L7 -9 9 0 23 4 25 9 1 9 -2 6 -4 10 -11 10Z');
  cut(c,'M-10 9L24 7 25 10 -10 11Z',p.edge);
  cut(c,'M3 -3L16 4 8 3Z',paper);
  c.restore();
}

function profile(c, p, style, stage, boss, t, breeze, nod) {
  c.save();
  c.translate(21,-92);
  c.rotate(nod);
  // Neck, brow, cheek and a distinct jawline keep the face visible in silhouette.
  cut(c,'M-12 -1L6 8 2 28 -18 19Z',p.shadow,ink,2);
  cut(c,'M-15 -11L-6 -20 14 -17 17 -10 16 -4 21 3 17 4 15 14 9 16 -6 10 -14 4Z',p.skin,ink,2);
  cut(c,'M-11 -7L13 -16 2 -3 9 0 5 6 15 11 10 14 -7 7Z',p.shadow);
  cut(c,'M3 -7L16 -4 16 -2 7 -4Z M4 -2L16 -1 14 2 11 2 10 0Z M11 8L16 7 16 9Z');
  cut(c,'M-7 0L-11 -2 -12 4 -6 7 -3 4Z',p.skin,ink);
  if (boss && stage===0) {
    // Akagi: swept copper hair, scarlet glasses and a raised collar.
    cut(c,'M-12 12L-22 2 -20 -4 -30 -7 -23 -11 -34 -20 -19 -18 -24 -26 -7 -22 4 -27 20 -21 24 -14 15 -10 5 -13 -2 -4 -3 3 -8 -3 -14 2Z',p.cloth,ink,2.4);
    cut(c,'M-26 -17L-4 -17 7 -23 19 -19 7 -19 -4 -13Z M-21 -9L-12 -11 -5 -9 -17 -6Z',red);
    cut(c,'M-7 -23L5 -26 14 -22 5 -24Z M5 -14L17 -17 22 -14 16 -12Z',p.light);
    cut(c,'M-7 -2L18 -4 16 3 7 3 4 0Z');
    cut(c,'M7 -2L17 -3 14 1 9 1Z',red);
    cut(c,'M7 -2L13 -2 8 0Z',paper);
    cut(c,'M-5 7L8 13 14 11 15 15 7 17Z');
  } else if (boss && stage===1) {
    // Himuro: a high ponytail and blue enamel ornaments.
    c.save();
    c.translate(-16,-17);
    c.rotate(-.25*breeze + .07*Math.sin(t*6));
    cut(c,'M0 3Q-5 -18 -24 -12C-48 -8 -47 33 -94 29L-78 34 -100 41Q-61 45 -47 26L-55 42Q-28 31 -25 10Q-21 0 -11 7Z',p.cloth,ink,2.4);
    cut(c,'M-9 -5Q-23 -18 -39 8Q-57 33 -78 31Q-55 42 -30 7Q-17 -7 -9 -5Z',ice);
    cut(c,'M-12 3Q-29 -2 -31 17L-20 5Z M-49 21L-71 37 -57 32Z',ink);
    cut(c,'M-6 -9L1 -9 2 8 -6 8Z',gold,ink);
    c.restore();
    cut(c,'M-13 13Q-30 -1 -18 -19Q-1 -34 19 -17L24 -5 14 -13 16 -7 8 -12Q14 2 -1 10L4 -3 -5 4 -4 -3 -10 -4 -15 1Z',p.cloth,ink,2);
    cut(c,'M-18 -7Q-12 -29 11 -20Q-6 -19 -18 -7Z M-3 -20Q13 -24 21 -9L11 -17Z M-12 -1L-8 -7 -11 7Z',ice);
    cut(c,'M-7 7L-3 10 -8 21 -10 11Z',ice,ink,1.3);
    cut(c,'M11 7L17 7 13 10Z',red);
  } else if (boss) {
    // Shido: silver mane, beard and amber monocle.
    cut(c,'M-18 14L-25 8 -20 7 -29 1 -23 0 -32 -12 -22 -10 -26 -20 -14 -18 -15 -25 0 -23 12 -27 20 -18 17 -13 4 -14 -5 -4 -6 2 -11 -3 -14 0Z',paper,ink,2.2);
    cut(c,'M-22 -16L-8 -12 12 -25 2 -14 -12 -5Z M-23 -5L-15 -1 -12 10Z',p.light);
    cut(c,'M-9 6L1 2 5 8 10 11 15 9 15 17 7 23 8 18 -1 16Z',paper,ink);
    cut(c,'M4 8L9 5 16 6 13 8 9 7Z');
    cut(c,'M-9 -3L7 -6 17 -5 17 1 11 4 6 -1Z');
    cut(c,'M8 -4L16 -4 15 0 11 2Z',gold);
    cut(c,'M8 -4L14 -4 10 -1Z',paper);
  } else {
    const hair = [ink,smoke,p.cloth][style];
    const shapes = [
      'M-14 9L-20 -8 -15 -18 -1 -24 12 -23 20 -16 16 -10 3 -14 -5 -1 -10 -4Z',
      'M-17 8L-18 0 -24 2 -18 -9 -25 -4 -18 -18 -11 -18 -13 -24 -1 -21 9 -27 21 -14 17 -7 11 -13 3 -4 3 -10 -6 -1 -11 -3Z',
      'M-20 12L-18 -3 -23 -8 -18 -20 4 -24 18 -18 24 -6 15 -12 -3 -11 -7 3 -12 1 -13 13Z',
    ];
    cut(c,shapes[style],hair,ink,2);
    cut(c,'M-16 -10L-10 -18 2 -21 -9 -16Z M4 -20L12 -19 16 -15Z',style ? p.light : '#72667c');
    if (style!==1) {
      cut(c,'M-8 -2L19 -5 16 4 7 4 3 0Z');
      cut(c,'M8 -2L17 -3 13 1Z',p.edge);
    }
  }
  c.restore();
}

function jacket(c, p, stage, style, boss, t, breeze, fall) {
  const lining = boss ? p.edge : smoke;
  const fabric = boss ? p.cloth : style===2 ? smoke : black;
  if (boss) {
    c.save();
    c.translate(-7,-17);
    c.rotate(.42*breeze+.07*Math.sin(6*t)-.32*fall);
    // Two independent hems and angular folds accentuate the passing pose.
    if (stage===2) {
      cut(c,'M9 -18Q-38 24 -104 32L-89 41 -117 48Q-79 68 -35 55L-57 65 -25 57 18 12Z',ink,gold,2);
      cut(c,'M-95 48Q-44 39 -9 17L-33 47 -50 54 -43 49 -69 55Z',gold);
      cut(c,'M-103 44L-78 43 -82 48Z M-39 44L-10 23 -23 41Z',paper);
    } else {
      cut(c,'M2 -27Q-42 12 -88 1L-75 12 -96 13Q-49 42 1 22L15 9Z',fabric,ink,2);
      cut(c,'M-81 16L-39 12 -8 -3 -24 18 -47 25Z',lining);
      cut(c,'M-85 14L-58 16 -66 19Z M-52 18L-31 14 -40 18Z',paper);
    }
    c.restore();
  }
  cut(c,'M-21 12L-15 -18 -19 -48 -10 -69 10 -81 32 -72 42 -49 27 -21 29 14 8 5 -6 11Z',fabric,ink,2.6);
  cut(c,'M-16 -9L-6 -34 -12 -52 1 -60 24 -37 6 -24 10 -32Z M-18 5L-1 -19 6 -18 -2 -9Z');
  cut(c,'M8 -78L18 -84 32 -73 28 -35Z',boss?paper:p.light,ink);
  cut(c,'M17 -70L24 -76 29 -69 25 -63 28 -47 23 -54Z',boss ? p.edge : ink);
  cut(c,'M-9 -66L5 -81 26 -34 1 -53 8 -55Z M32 -73L41 -59 35 -60 39 -55 26 -34Z',boss?lining:smoke,ink);
  cut(c,'M-17 -43L-19 -56 -11 -69 -16 -57Z M7 -80L17 -61 9 -71Z',paper);
  cut(c,'M-16 -19L27 -16 26 -9 -17 -12Z');
  cut(c,'M12 -16L22 -16 22 -11 13 -11Z',lining);
  if (!boss && style===1) {
    cut(c,'M-17 -40L-24 -64 -11 -69 -17 -80 10 -76 -3 -56Z',smoke,ink);
    cut(c,'M-17 -74L-4 -71 -10 -69Z M-18 -56L-11 -62 -15 -55Z',p.light);
  }
  if (boss && stage===0) {
    c.save();
    c.translate(7,-74); c.rotate(.07*Math.sin(t*8)+.23*breeze);
    cut(c,'M4 -3Q-29 -19 -57 -9L-93 -13 -72 0 -96 3Q-30 1 -5 13Z',red,ink,2);
    cut(c,'M-79 -8L-37 -9 -57 -5Z M-40 -3L-14 -6 -10 3Z',p.light);
    c.restore();
  }
  if (boss && stage===2) {
    cut(c,'M-20 -46L-29 -64 -17 -71 -22 -87 1 -80 12 -68 -5 -46Z',paper,ink,2.5);
    cut(c,'M-19 -75L-3 -72 6 -58 -12 -65Z',gold);
    cut(c,'M-25 -62L-15 -66 -18 -48 -21 -55Z',smoke);
  }
}

function gesture(c,x,y,angle,p,boss,stage,kick,bend) {
  c.save();
  c.translate(x,y); c.rotate(angle);
  const reach = 84-12*kick-28*bend;
  const elbow = 6+11*kick+25*bend;
  const fabric=boss ? p.cloth : black, trim=boss ? p.edge : smoke;
  segment(c,0,0,reach*.48,elbow,14,fabric,trim);
  segment(c,reach*.48,elbow,reach,1,11,fabric,trim);
  cut(c,'M-8 -9L0 -14 13 -11 5 -6 -2 -7 -8 1Z',trim,ink,1);
  if(boss && stage===2) cut(c,'M-4 -8L8 -11 11 -4 0 3 -5 1Z M-2 4L11 -3 12 0 2 8Z',gold,ink,1);
  c.translate(reach,0); c.rotate(-kick*.13);
  cut(c,'M-9 -7L-3 -8 -1 8 -8 8Z',paper,ink);
  cut(c,'M4 -14L38 -14 42 -11 42 -5 22 -4 16 10 6 10 8 -6Z',ink,paper,1.1);
  cut(c,'M8 -13L38 -13 40 -10 17 -10Z',boss?p.edge:smoke);
  cut(c,'M-3 -6L5 -10 13 -8 14 -4 8 -3 12 0 8 7 2 7 -3 4Z',ink,smoke);
  c.restore();
  const turn = angle-kick*.13;
  return [x+reach*Math.cos(angle)+42*Math.cos(turn)+9*Math.sin(turn),
          y+reach*Math.sin(angle)+42*Math.sin(turn)-9*Math.cos(turn)];
}

export function rival(c, x, y, scale, time, options) {
  const {facing, stage, index, boss, phase, run, recoil, dodge, hurt, fall, aimX, aimY} = options;
  const p=palettes[stage], style=(stage+index)%3;
  const slim=boss && stage===1;
  const size=scale*(boss ? (slim ? .99 : 1.035) : .945);
  const speed=run*(1-fall), crouch=dodge*(1-fall);
  const idle=Math.sin(time*3.5+index), step=Math.cos(phase), lift=Math.sin(phase);
  const hip=(-125 + 2*idle + speed*(8-6*Math.cos(2*phase)))*(1-fall)
    + 49*crouch - 61*fall;
  const lean=.055+.18*speed+.26*crouch-.08*recoil-.35*hurt + .84*fall;
  c.save();
  c.translate(x,y);
  c.scale(size*facing,size);
  c.lineJoin='round';
  stride(c,hip,step,Math.max(0,lift),speed,crouch,fall,false,p,slim);
  stride(c,hip,-step,Math.max(0,-lift),speed,crouch,fall,true,p,slim);
  c.save();
  c.translate(0,hip); c.rotate(lean);
  if(slim) c.scale(.9,1);
  const swing=speed*Math.sin(phase);
  segment(c,15,-62,-31,-42+12*swing,12,ink);
  segment(c,-31,-42+12*swing,-48+18*swing,-6,10,ink,smoke);
  c.save();
  c.translate(-48+18*swing,-6); c.rotate(.36+.39*swing);
  cut(c,'M-8 -5L7 -5 6 0 -8 0Z',paper,ink);
  cut(c,'M-8 0L6 0 9 6 6 13 -4 15 -9 10Z',ink,smoke);
  cut(c,'M-7 5L-2 12 6 11 -4 14Z',smoke);
  c.restore();
  jacket(c,p,stage,style,boss,time,speed,fall);
  profile(c,p,style,stage,boss,time,speed,.03*idle-.45*lean+.43*fall-.21*hurt);
  c.restore();
  const sx=(slim ? 10 : 12)*Math.cos(lean)+64*Math.sin(lean);
  const sy=hip-64*Math.cos(lean)+12*Math.sin(lean);
  const sight=Math.atan2((aimY-y)/size-sy+9, Math.max(42,(aimX-x)*facing/size-sx));
  const angle=Math.max(-.7, Math.min(.78,sight))*(1-fall)+fall*1.17-.5*hurt;
  const [fx,fy]=gesture(c,sx,sy,angle,p,boss,stage,recoil,Math.max(dodge,fall));
  c.restore();
  return [x+fx*size*facing,y+fy*size];
}
