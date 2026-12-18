// Each row is a different bandit. Bounds are [left, top, right, sole, pivotX]
// in the original atlas. A per-pose pivot keeps the feet over the shadow when
// the scarf, cape or outstretched hand changes the width of the silhouette.
const sprites = [
  [[31,17,278,297,143], [350,17,592,298,458], [643,17,919,302,783], [1000,16,1213,301,1080]],
  [[33,322,276,617,132], [355,322,589,617,446], [647,322,907,618,777], [1002,326,1235,618,1091]],
  [[25,639,287,928,151], [340,639,602,923,470], [640,636,927,929,786], [992,632,1217,928,1107]],
  [[31,947,297,1245,151], [362,947,597,1245,462], [642,947,925,1246,778], [990,945,1230,1245,1081]]
];

const palms = [[669,123],[672,434],[670,734],[668,1063]];
const strides = [3.0,3.3,2.4,2.7];
const tau = Math.PI*2;

// The hand flares only during the casting pose. The projectile and the
// ice encasing a captured foe are world effects handled by the stage.
function flare(ctx, x, y, radius, t) {
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(t*3);
  const light=ctx.createRadialGradient(0,0,0,0,0,radius);
  light.addColorStop(0,'#fffed0');
  light.addColorStop(.18,'#ffca64');
  light.addColorStop(.5,'#ff5224a9');
  light.addColorStop(1,'#ff471000');
  ctx.fillStyle=light;
  ctx.fillRect(-radius,-radius,radius*2,radius*2);
  ctx.fillStyle='#fffcca';
  for(let i=0;i<5;i++){
    const f=(t*2+i*.2)%1;
    ctx.rotate(tau/5);
    ctx.beginPath();
    ctx.arc(radius*(1-f),0,radius*(.08-.05*f),0,tau);
    ctx.fill();
  }
  ctx.restore();
}

// t is scene time in seconds; x,y is the ground contact point and h is
// height in scene units. Walk cycles use two individually drawn strides.
// Idle guards keep a hand raised, and frozen guards hold their recoil pose.
export function drawFoe(ctx,image,kind,pose,t,x,y,h) {
  const step=t*strides[kind]+kind*.31;
  const walking=pose==='walk';
  const frame=walking ? Math.floor(step*2)&1 : pose==='frozen' ? 3 : 2;
  const [left,top,right,sole,pivot]=sprites[kind][frame];
  const scale=h/(sole-top);
  const pad=4;
  const w=right-left+pad*2, height=sole-top+pad*2;
  // A short airborne phase between footfalls. No animation accumulates
  // displacement, so pausing or switching poses never shifts the baseline.
  const lift=walking ? Math.sin(step*tau)**2*h*(kind===2 ? .012 : .026) : 0;
  ctx.drawImage(image, left-pad,top-pad,w,height,
    x+(left-pivot-pad)*scale,y-h-pad*scale-lift,w*scale,height*scale);
  if(pose==='attack') {
    const [px,py]=palms[kind];
    flare(ctx,x+(px-pivot)*scale,y+(py-sole)*scale,h*(.148+.018*Math.sin(26*t)),t);
  }
}
