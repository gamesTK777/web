// The back rows are silhouettes. Each closer dancer has a pelvis, separate
// shoulders, elbows and wrists, plus a head that follows the body with a lag.
const ink = '#08051a';
const night = '#100b26';
const pi = Math.PI;
const shapes = new Map();
function path(data) {
  if (!shapes.has(data)) shapes.set(data, new Path2D(data));
  return shapes.get(data);
}
function paint(c, color, outline) {
  c.fillStyle = color;
  c.fill(path(outline));
}
function rim(c, color, width, outline) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke(path(outline));
}


// Paint the surfaces catching light from the screens. Body colour fades into
// the shadow at the front of the pit, leaving the stage as the brightest area.
function fade(c, a, b, near, far) {
  const g = c.createLinearGradient(0, a, 0, b);
  g.addColorStop(0, near);
  g.addColorStop(1, far);
  return g;
}
function bodyWash(c, slim, primary, secondary) {
  const wash = c.createLinearGradient(-80,0,80,0);
  wash.addColorStop(0, secondary+'45');
  wash.addColorStop(.22, secondary+'14');
  wash.addColorStop(.53, '#5b336d08');
  wash.addColorStop(.84, primary+'15');
  wash.addColorStop(1, primary+'49');
  if (slim) {
    paint(c, wash, 'M-77 6 L-81 -10 Q-76 -17 -66 -18 Q-42 -24 -19 -26 Q-13 -16 6 -15 L25 -28 Q38 -22 60 -19 Q76 -17 78 -6 L71 6 L67 -4 L52 -14 L41 8 L61 -6 L32 30 L12 43 L19 19 L1 14 L-19 28 L-47 8 L-64 -8Z');
    paint(c,secondary+'1f', 'M-48 7 L-22 12 L-13 28 L-33 17 L-29 25Z');
    paint(c,primary+'1b','M26 8 L49 1 L34 18 L14 25Z');
    rim(c,primary+'65',1.8,'M65 -16 Q74 -13 76 -6 M40 -20 Q53 -18 57 -11');
    rim(c,secondary+'72',1.5,'M-75 -13 Q-71 -18 -56 -17 L-42 -20');
  } else {
    paint(c, wash, 'M-86 -19 L-42 -27 L-21 -13 Q-13 -9 23 -15 L42 -23 Q60 -25 88 -17 L79 -8 L64 -12 L76 -1 L70 13 L55 -12 L48 -8 L39 -13 L56 22 L16 -3 L-18 -2 L-48 13 L-45 2 L-73 13 L-78 -12Z');
    rim(c,primary+'40',2.5,'M56 8 L70 -6 L72 11 M65 13 L50 23 M22 -2 L44 -10 L29 -8');
    rim(c,secondary+'42',2,'M-70 0 L-34 -5 L-53 3 M-39 -20 L-55 -19');
    paint(c,secondary+'12','M-71 15 L-39 9 L-62 22 L-74 58 L-69 68 L-72 116 L-60 128 L-71 126Z');
    paint(c,primary+'12','M76 11 L45 27 L66 22 L67 64 L77 61 L64 72 L74 84 L62 86 L69 121Z');
  }
}

const hands = {
  wave: 'M-10 4 Q-12 -6 -19 -13 L-31 -28 Q-33 -35 -27 -33 L-19 -25 Q-17 -23 -16 -27 L-23 -57 Q-23 -65 -17 -63 L-9 -36 Q-8 -32 -6 -36 L-9 -70 Q-9 -78 -3 -76 L2 -36 Q3 -31 5 -37 L7 -66 Q9 -73 14 -69 L13 -35 Q14 -30 16 -34 L23 -54 Q28 -58 29 -51 L23 -24 Q22 -14 12 -3 L11 4Z',
  point: 'M-11 5 Q-14 -6 -21 -15 L-29 -32 Q-26 -39 -21 -34 L-14 -25 L-15 -67 Q-14 -75 -7 -71 L-5 -33 Q-1 -39 4 -35 L7 -31 Q14 -35 17 -28 Q24 -29 24 -23 L21 -12 L12 -3 L10 5Z',
  fist: 'M-11 5 L-16 -6 L-23 -18 Q-25 -26 -18 -26 L-16 -31 Q-11 -39 -6 -35 Q0 -41 6 -35 Q12 -38 16 -31 Q22 -32 23 -25 L22 -13 L12 -2 L11 5Z',
  horns: 'M-11 4 L-21 -10 L-25 -21 Q-24 -29 -18 -25 L-23 -58 Q-20 -65 -15 -61 L-6 -31 Q-1 -36 4 -31 Q10 -34 13 -27 L22 -50 Q26 -56 29 -50 L22 -19 Q21 -9 13 -3 L12 4Z'
};

function wristband(c, light, secondary, punch) {
  const radius = 32+24*punch;
  const glow = c.createRadialGradient(0,-78,3,0,-78,radius);
  glow.addColorStop(0,light+'99');
  glow.addColorStop(.5,light+'33');
  glow.addColorStop(1,light+'00');
  c.fillStyle=glow;
  c.fillRect(-radius,-78-radius,radius*2,radius*2);
  paint(c,light,'M-14 -82 Q0 -78 14 -82 L15 -74 Q3 -69 -15 -74Z');
  rim(c,'#fff9f9',1.8+punch,'M-13 -79 L-3 -78');
  rim(c,secondary,2.8,'M-13 -88 Q3 -83 14 -87');
  rim(c,secondary+'b3',2,'M-15 -64 Q-4 -58 14 -66 M-15 -60 L-9 -59');
}
function phone(c, main, accent) {
  c.save();
  c.rotate(-.11);
  c.fillStyle = ink;
  c.fillRect(-25,-93,47,83);
  c.fillStyle=fade(c,-88,-22,main+'dd',accent+'55');
  c.fillRect(-21,-88,39,66);
  c.fillStyle='#fff0ff';
  c.beginPath();
  c.arc(-2,-59,12,0,Math.PI*2);
  c.fill();
  paint(c,ink,'M-22 -27 L-20 -41 L-6 -41 L-7 -50 L-4 -55 L-4 -61 L-1 -62 L1 -56 L1 -49 L3 -42 L17 -42 L17 -29Z');
  rim(c,main,2,'M-25 -66 L-25 -92 L21 -92 L21 -72');
  paint(c,ink,'M-12 1 L-22 -27 L-31 -48 Q-32 -52 -26 -53 L-20 -43 L-11 -27 L6 -30 L16 -39 Q15 -45 25 -49 Q32 -47 29 -42 L18 -14 L11 0Z');
  rim(c,accent,2,'M-27 -53 L-21 -42 M23 -47 L28 -45 L26 -39');
  c.restore();
}

// Local Y points along each bone. Mirroring on the outer shoulder also
// switches which side of the hand carries the thumb.
function arm(c, person, side, swing, lift, punch, primary, secondary) {
  const [gesture, upper, lower, timing] = person.arms[side < 0 ? 0 : 1];
  const loose = gesture === 'down';
  const wave = swing * side + timing;
  const angle = upper + wave * .13 - lift * (loose ? .08 : .29);
  const reach = lower + wave * (gesture==='phone' ? .15 : .34) + side*swing*.11;
  const scale = person.slim ? .8 : 1;
  c.save();
  c.translate(side * (person.slim ? 63 : 76), 2);
  c.scale(side, 1);
  c.rotate(angle);
  c.save();
  c.scale(scale, 1);
  paint(c, ink, 'M-19 12 Q-29 2 -26 -15 C-23 -53 -21 -53 -18 -102 Q-19 -127 -15 -128 Q3 -144 18 -126 C21 -96 22 -76 26 -46 Q33 -16 21 12Z');
  const light = side > 0 ? primary : secondary;
  paint(c, light+'43', 'M-19 -110 L-16 -125 Q-23 -25 -8 -14 L-23 -10 Q-25 -44 -19 -110');
  rim(c, light+'a0', 1.9, 'M-26 -15 Q-19 -78 -18 -116');
  if (!person.slim) {
    paint(c, night, 'M-21 15 Q-39 -18 -30 -50 L-33 -59 Q-3 -49 31 -67 Q38 -40 31 -6 L22 17Z');
    rim(c, light+'99', 2, 'M-31 -56 Q-17 -53 1 -56 M-29 -53 L-28 -23');
    paint(c, '#281944', 'M30 -51 L12 -28 L28 -40 L24 -11 L33 -32Z');
  }
  c.restore();
  c.translate(0,-118);
  c.rotate(reach-angle);
  c.scale(scale, 1);
  paint(c, ink, 'M-18 -4 Q-23 -27 -15 -64 L-11 -100 L12 -101 Q15 -66 18 -55 Q26 -14 16 6 Q7 23 -11 14Z');
  paint(c, light+'35', 'M-17 2 Q-26 -23 -11 -100 L-6 -100 L-10 -37 Q-18 -14 -17 2');
  rim(c, light+'ce', 1.9, 'M-19 -16 Q-19 -47 -11 -100');
  rim(c, secondary+'8a', 1.1, 'M16 -5 Q24 -28 11 -91');
  paint(c, light+'29', 'M-14 -84 L-5 -99 L4 -92 L-5 -68 L-5 -39 L-16 -16Z');
  paint(c, secondary+'19', 'M15 -67 L20 -46 L15 -9 L12 -13 L14 -35 L11 -59Z');
  if (person.band === side) wristband(c, light, secondary, punch);
  c.translate(0,-99);
  c.rotate(.14*wave);
  if (gesture==='phone') phone(c,primary,secondary);
  else {
    const shape = hands[gesture] || hands.fist;
    rim(c, light+'9a', 2.3, shape);
    paint(c, ink, shape);
    paint(c, fade(c,-76,-6,light+'77',ink),shape);
    if (shape===hands.fist) {
      rim(c, light+'5a', 1.9, 'M-17 -31 Q-14 -36 -9 -34 M-3 -36 Q2 -40 5 -35 M9 -34 Q13 -37 16 -31');
      paint(c, light+'22', 'M-18 -22 L-9 -29 L-14 -16 L-9 -8 L-11 -4 L-19 -15Z');
    } else {
      rim(c, light+'42', 2.1, 'M-8 -3 L-14 -14 L-10 -20 M-13 -29 L-17 -46');
    }
  }
  c.restore();
}

function shoulders(c, slim, primary, secondary, jacket) {
  // Continue the torso behind nearer silhouettes into the unlit foreground.
  paint(c,ink,'M-53 138 L50 138 L68 220 L51 451 L-56 451 L-68 217Z');
  if (slim) {
    paint(c, night, 'M-19 -44 L19 -44 Q16 -27 34 -24 L64 -19 Q88 -15 79 13 L59 24 Q41 71 47 118 Q49 150 64 179 H-64 Q-36 103 -62 34 L-80 11 Q-90 -13 -64 -19 L-35 -24 Q-14 -30 -19 -44');
    paint(c, ink, 'M-70 -12 Q-45 4 -44 37 Q-26 69 -7 71 Q42 65 57 -18 L67 -16 Q51 40 58 67 L46 91 L83 213 H-82 L-46 96 L-57 64 Q-48 26 -77 -10Z');
    paint(c, primary+'21', 'M61 -17 Q35 4 19 2 L57 12 L60 -2 L79 -7Z');
    paint(c, secondary+'18', 'M-37 -24 L-42 -17 L-72 -14 L-73 -8 L-32 -10Z');
    rim(c, primary+'9f', 1.9, 'M23 -29 Q36 -24 67 -18');
    rim(c, secondary+'9f', 1.5, 'M-22 -31 L-31 -24 L-65 -18');
    rim(c, primary+'85', 2, 'M57 -18 Q50 26 21 71 M-65 -17 Q-60 18 24 65');
    rim(c, secondary+'5f', 2, 'M-55 -17 Q-45 18 -32 33 L-15 69 M57 -18 Q37 14 -3 45 L-33 60');
    rim(c, primary+'49', 1.5, 'M-46 84 Q13 118 49 84 M-41 96 Q14 124 46 90');
  } else {
    paint(c, ink, 'M-24 -47 L24 -47 L26 -34 L44 -24 L81 -22 L99 4 L76 30 L69 77 L75 103 L69 142 L81 193 H-79 L-71 160 L-76 123 L-72 87 L-78 24 L-94 6 L-85 -19 L-40 -27 L-27 -33Z');
    paint(c, night, 'M-86 -22 L-36 -31 L-1 -15 L45 -29 L87 -19 L78 4 L56 -2 L62 7 L20 4 L-17 14 L-27 4 L-64 8 L-55 -6 L-74 3Z');
    paint(c, primary+'18', 'M13 -14 L43 -29 L85 -19 L61 -15 L68 -8 L50 -15 L37 -12 L54 -19Z');
    rim(c, primary+'b9', 2.4, 'M26 -32 L46 -27 L83 -21');
    rim(c, secondary+'63', 1.6, 'M-27 -30 L-77 -21');
    if (jacket) {
      paint(c, '#18112d', 'M-41 -40 L-22 -35 L29 -37 L41 -42 L46 -22 Q20 -4 -20 -14 L-47 -21Z');
      rim(c, primary+'73', 2.4, 'M-50 -31 Q-7 -19 45 -36 M-69 19 Q-43 0 5 11 T77 3');
      rim(c, secondary+'45', 1.7, 'M-69 -4 L-70 5 L-49 47 L-65 41 M67 18 L45 54 L58 49');
    }
  }
}

const hairstyles = [
  'M-34 -75 L-45 -76 L-41 -87 L-49 -84 L-40 -101 L-48 -98 L-36 -109 L-43 -110 L-28 -114 L-31 -122 L-16 -121 L-10 -127 L-7 -123 L10 -131 L6 -124 L25 -128 L18 -122 L36 -117 L32 -114 L47 -103 L41 -101 L49 -88 L39 -91 L43 -74 L34 -75 L26 -51 L17 -47 L-12 -44 L-24 -47Z',
  'M-31 -48 C-43 -68 -49 -96 -28 -115 Q-8 -132 18 -121 Q46 -110 40 -79 L30 -52 L24 -44 Q-6 -39 -28 -46Z',
  'M-37 -68 Q-49 -98 -31 -112 Q-14 -125 6 -124 Q34 -122 44 -92 L34 -68 L25 -48 Q0 -35 -25 -48Z',
  'M-30 -57 Q-49 -91 -27 -113 Q-19 -123 0 -123 C22 -122 44 -110 34 -76 Q40 -34 60 0 L54 -7 L63 22 Q54 17 51 9 L54 61 L47 38 Q44 78 18 90 L22 74 L0 97 L6 69 L-13 91 L-14 77 L-37 81 L-29 62 L-49 74 Q-51 51 -43 42 Q-59 59 -64 51 Q-42 21 -51 -17 L-65 5 Q-36 -38 -30 -57Z'
];


function hairWash(c, style, primary, secondary) {
  c.save();
  c.clip(path(hairstyles[style]));
  const hairLight=c.createRadialGradient(2,-55,18,2,-55,72);
  hairLight.addColorStop(0,'#4c284800');
  hairLight.addColorStop(.55,'#2a194c00');
  hairLight.addColorStop(.83,primary+'3b');
  hairLight.addColorStop(1,secondary+'54');
  c.fillStyle=hairLight;
  c.fillRect(-57,-147,113,101);
  c.restore();
  if (style===1 || style===3) {
    rim(c,secondary+'6b',1.6,'M-31 -108 Q-40 -92 -38 -71 M-36 -100 Q-34 -113 -14 -118 M-29 -107 Q-23 -116 -9 -120 M-31 -104 Q-22 -112 -12 -114');
    rim(c,primary+'5a',1.9,'M1 -118 Q25 -116 32 -96 M11 -121 Q26 -117 29 -109 M25 -110 Q36 -101 36 -90 M28 -101 Q32 -94 30 -84');
  }
  if (style===3) {
    paint(c,primary+'21','M33 -74 Q24 -17 54 -6 L37 -10 L46 16 L22 -11 L26 -35 L35 -16 L24 -43Z');
    paint(c,secondary+'23','M-36 -57 Q-44 -30 -41 -14 L-50 21 L-45 32 L-35 13 L-39 -3 L-28 -29 L-34 -14Z');
    rim(c,primary+'50',1.5,'M10 -87 C22 -68 11 -27 14 -14 Q20 16 44 32 M5 -95 Q16 -76 8 -54');
    rim(c,secondary+'45',1.9,'M-23 -96 Q-26 -64 -32 -42 M-26 -50 C-29 -34 -35 -15 -25 -6 Q-21 14 -28 27');
  }
}

function head(c, style, nod, hair, primary, secondary) {
  c.save();
  c.translate(0,-37);
  c.rotate(nod);
  c.translate(0,37);
  if (style===1) {
    paint(c, ink, 'M-35 -106 C-74 -148 -18 -163 -6 -154 Q21 -161 17 -134 Q27 -107 -35 -106');
    rim(c, primary+'b6',2, 'M-6 -155 Q17 -160 18 -136 M-38 -141 Q-50 -164 -62 -145');
  }
  paint(c, night, 'M-30 -60 Q-45 -59 -42 -76 Q-41 -81 -35 -78 L-30 -98 H37 L36 -76 Q47 -83 42 -66 Q40 -60 34 -61 L24 -45 Q17 -36 7 -36 Q-31 -34 -30 -60');
  rim(c, primary+'bc',2, 'M37 -77 Q48 -84 40 -65 L32 -55 L24 -42');
  rim(c, secondary+'bf',1.7, 'M-40 -76 Q-43 -66 -36 -61');
  const shape=hairstyles[style];
  rim(c, secondary+'8f', 2.8, shape);
  paint(c, ink, shape);
  hairWash(c,style,primary,secondary);
  rim(c, primary+'c2', 1.6, 'M-14 -120 Q19 -134 38 -98 L40 -78');
  if (style===1) {
    rim(c, secondary+'4d', 2.4, 'M-21 -112 Q-25 -92 -39 -82 M-14 -111 Q-6 -90 32 -74 M-5 -115 Q18 -90 34 -88');
    rim(c, primary, 3, 'M37 -60 C56 -29 27 -27 35 -56');
    rim(c, primary+'85', 1.2, 'M41 -95 C52 -57 19 -63 37 -23 Q48 -9 39 1');
    rim(c, secondary+'a4', 1.6, 'M-35 -98 C-47 -81 -25 -52 -49 -30');
  } else if (style===2) {
    paint(c, '#19142f', 'M-43 -82 Q-42 -122 -7 -128 Q29 -131 41 -108 L45 -93 L73 -90 Q69 -83 44 -80 Q-17 -92 -43 -82');
    rim(c, primary+'a5',2.8,'M-19 -126 Q35 -140 45 -94 L74 -91 Q65 -84 45 -83');
    paint(c, ink, 'M-20 -87 Q-13 -104 6 -88Z');
    rim(c, secondary+'6b',2, 'M-10 -123 C-30 -112 -27 -95 -27 -84 M-5 -123 Q21 -124 26 -86');
  } else if (style===3) {
    c.rotate(hair);
    rim(c, primary+'75',2, 'M27 -108 C59 -63 14 -51 50 -12 Q78 5 60 48 M31 -85 C18 -22 56 -45 33 52 M18 -100 Q36 -71 25 -40');
    rim(c, secondary+'44',1.5, 'M-32 -99 C-54 -57 -26 -27 -59 7 M-28 -87 C-46 -32 -21 -38 -43 32 Q-43 80 -27 77');
  } else {
    paint(c, primary+'3d', 'M19 -117 L39 -108 L32 -109 L43 -93 L34 -98 L38 -83 L28 -96 L32 -94Z');
  }
  c.restore();
}

// X is measured from the nearest screen edge; positive local X faces the DJ.
const dancers = [
  {side:-1, x:.307, y:.583, size:.36, hair:2, phase:1.2, band:1, arms:[['wave',.26,.14,1],['fist',1.45,-.4,0]]},
  {side:1, x:.31, y:.6, size:.40, hair:0, phase:4.6, band:-1, arms:[['wave',1.24,-.06,0],['down',2.7,1.75,0]]},
  {side:1, x:.115, y:.63, size:.56, hair:1, slim:true, phase:3, band:1, arms:[['wave',.7,-.12,0],['phone',.20,.05,0]]},
  {side:-1, x:.122, y:.636, size:.55, hair:3, slim:true, phase:1.5, band:-1, arms:[['point',.46,.25,0],['wave',.38,-.31,0]]},
  {side:-1, x:.217, y:.696, size:.62, hair:1, slim:true, phase:4.2, band:1, arms:[['down',2.3,.6,0],['wave',.86,-.27,-.24]]},
  {side:1, x:.221, y:.69, size:.66, hair:2, phase:.3, band:1, arms:[['fist',.49,-.25,0],['point',.71,.27,-.28]]},
  {side:-1, x:.124, y:.89, size:.81, hair:3, slim:true, phase:3.4, band:1, arms:[['down',2.94,1,0],['down',2.88,2.6,0]]},
  {side:1, x:.128, y:.91, size:.88, hair:0, phase:1.9, band:1, arms:[['down',2.25,.95,0],['down',2.9,2.6,0]]},
  {side:-1, x:.047, y:.75, size:1.04, hair:0, phase:4.1, band:1, jacket:true, arms:[['wave',1.1,.9,0],['fist',.53,.14,.4]]},
  {side:1, x:.048, y:.778, size:1.1, hair:3, slim:true, phase:2, band:1, arms:[['wave',.35,-.25,0],['horns',.62,-.04,0]]}
];

const fraction = n => n - Math.floor(n);

// Scattering the hands and hairlines keeps the distant rows irregular when
// their shoulders bob in time. Cover the lower contour with club haze.
const backHeads=[
  'M-27 36 L-25 11 Q-25 5 -7 3 L-7 -1 Q-14 -17 -6 -23 Q2 -28 9 -22 Q15 -14 7 -1 L8 2 Q25 7 24 13 L25 36Z',
  'M-20 39 L-21 13 Q-24 9 -13 4 Q-15 -10 -11 -24 Q-4 -33 5 -28 Q14 -26 11 -14 L16 5 L22 11 L23 39Z',
  'M-26 38 L-27 10 L-9 4 L-13 -14 L-14 -19 L-18 -24 L-14 -24 L-9 -28 L-5 -25 L2 -31 L5 -28 L11 -29 L10 -25 L15 -22 L13 -13 L8 3 L27 12 L27 38Z',
  'M-22 35 L-23 11 L-8 6 L-11 -8 Q-12 -21 -3 -23 Q-8 -31 -1 -32 Q7 -33 6 -24 Q19 -24 9 -3 L7 3 L22 9 L23 35Z'
];
const backArms = [
  'M-4 1 L-7 -31 L-2 -57 L-5 -64 L-2 -69 L4 -69 L7 -66 L5 -56 L2 -36 L6 1Z',
  'M-7 0 L8 -25 L4 -55 L-1 -65 L2 -65 L4 -61 L1 -73 L4 -74 L7 -64 L8 -75 L10 -75 L10 -64 L13 -70 L15 -69 L12 -55 L19 -26 L6 0Z',
  'M-7 0 L-15 -25 L-5 -51 L-4 -59 L-3 -66 L0 -66 L1 -58 L7 -56 L1 -48 L-6 -27 L5 0Z'
];
function backRows(c,w,h,beat,energy,colors,calm) {
  const scale = Math.min(w/960,h/720);
  const count = Math.min(102,Math.ceil(w/(scale*26)));
  const sway = calm ? 0 : Math.sin(beat*pi)*energy;
  c.save();
  for (let row=0;row<2;row++) {
    const horizon = h*.503+row*scale*42;
    const unit = scale*(.74+row*.53);
    const shadow = row ? '#110a28' : '#28184b';
    c.fillStyle = shadow;
    c.fillRect(0,horizon+15*unit,w,h);
    for (let i=-1;i<=count;i++) {
      const phase = fraction((i+row*2)*.618)*6.28;
      const jump = calm ? 0 : energy*Math.sin(beat*pi*2+phase)*7;
      const x = w*(i+.61*row)/count + unit*(Math.sin(phase)*7+sway*6);
      const y = horizon + unit*(Math.cos(phase*3.15)*10+jump);
      c.save();
      c.translate(x,y);
      c.scale(unit,unit);
      if(i%4!==1) {
        c.save();
        c.translate(19,9);
        c.rotate(1.06*Math.sin(phase*2)+sway*.2);
        c.fill(path(backArms[(i+3+row)%3]));
        if (i%5===0) {
          c.fillStyle=colors[i%2===0?0:1];
          c.fillRect(-1,-56,6,2);
        }
        c.restore();
      }
      const shape=backHeads[(i+4+row)%4];
      if ((i+row)%3===0) {
        c.save();
        c.beginPath();
        c.rect(-28,-39,56,49);
        c.clip();
        rim(c, colors[i%2===0 ? 0 : 1]+'5c', 1.75, shape);
        c.restore();
      }
      c.fill(path(shape));
      c.restore();
    }
  }
  const horizon=h*.503+scale*36;
  c.fillStyle=fade(c,horizon,horizon+38*scale,ink+'00',ink);
  c.fillRect(0,horizon,w,h);
  // Let the haze catch alternating banks of stage lights behind the dancers.
  for (let k=0;k<3;k++) {
    const x=w*(.195+k*.31), y=h*.488, radius=Math.min(w*.31,h*.38);
    const haze=c.createRadialGradient(x,y,0,x,y,radius);
    const color=colors[[1,0,2][k]];
    haze.addColorStop(0,color+'61');
    haze.addColorStop(1,color+'00');
    c.fillStyle=haze;
    c.globalAlpha=calm ? .52 : .59+.18*Math.sin(beat*pi/2+k*2);
    c.fillRect(x-radius,y-radius,2*radius,2*radius);
  }
  c.restore();
}

export function drawCrowd(c, w, h, beat, energy, hit, lane, colors, calm=false) {
  if (!(w>0 && h>0)) return;
  c.save();
  c.lineJoin='round';
  c.lineCap='round';
  backRows(c,w,h,beat,energy,colors,calm);
  const scale=Math.min(w/950, h/720);
  const time=calm ? 0 : beat*pi;
  // The note pulse decays from one. A short attack lets wrists lead the
  // body's rebound instead of teleporting the dancers on each keypress.
  const response=calm ? 0 : hit*(2-hit)*Math.sqrt(Math.max(0,1-hit*.95));
  const direction=lane<2 ? -1 : 1;
  for (const dancer of dancers) {
    const {phase,side} = dancer;
    const size = dancer.size*scale;
    const accent = response*(direction===side ? .66 : 1);
    const wave = Math.sin(time*.5+phase)*(calm ? .6 : .58+energy*.42);
    const sway = wave+response*side*direction*.6;
    const spring = Math.sin(time*2+phase*.36);
    const lift = calm ? 0 : (spring+1)*(.11+energy*.22) + accent*.74;
    const bob = calm ? 0 : lift*17 + Math.cos(time+phase)*8;
    const primary = colors[side===1?0:1];
    const secondary = colors[side===1?1:0];
    const x=side===1 ? w*dancer.x : w*(1-dancer.x);
    const y=h*.515 + (dancer.y-.515)*Math.min(h, w*.84);
    c.save();
    c.translate(x,y);
    c.scale(side*size,size);
    c.translate(18*sway,-bob);
    c.rotate(.085*sway);
    arm(c,dancer,-1,sway,lift,calm ? 0 : hit,primary,secondary);
    arm(c,dancer,1,sway,lift,calm ? 0 : hit,primary,secondary);
    shoulders(c,dancer.slim,primary,secondary,dancer.jacket);
    bodyWash(c,dancer.slim,primary,secondary);
    head(c,dancer.hair,.09*Math.sin(time*.5+phase-.41),sway*.056,primary,secondary);
    c.restore();
  }
  c.restore();
}
