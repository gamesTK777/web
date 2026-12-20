// Each row is one member of the gang. Values are [left, top, right, bottom,
// pelvis X] in each transparent drawing grid. A steady pelvis is important:
// scarf, ponytail and cloak extremes drift by up to half a head per stride.
const sprites = [
  [[31,17,278,297,143], [350,17,592,298,458], [643,17,919,302,783], [1000,16,1213,301,1080]],
  [[33,322,276,617,132], [355,322,589,617,446], [647,322,907,618,777], [1002,326,1235,618,1091]],
  [[25,639,287,928,151], [340,639,602,923,470], [640,636,927,929,786], [992,632,1217,928,1107]],
  [[31,947,297,1245,151], [362,947,597,1245,462], [642,947,925,1246,778], [990,945,1230,1245,1081]]
];

const running=[
  [[24,17,293,293,142],[335,24,586,302,449],[648,17,925,293,783],[975,18,1232,302,1091]],
  [[25,319,285,599,132],[355,322,592,616,446],[652,318,914,601,762],[993,319,1233,624,1084]],
  [[16,635,293,913,147],[351,639,582,929,446],[641,634,924,915,772],[1007,636,1211,929,1100]],
  [[22,947,297,1238,146],[348,954,611,1243,458],[656,947,931,1233,778],[995,947,1243,1246,1105]]
];
const reactions=[
  [[37,65,281,306,149],[342,46,608,306,444],[645,44,928,297,785],[969,64,1234,268,1101]],
  [[31,347,290,617,140],[347,346,614,617,437],[647,347,931,597,772],[960,362,1241,576,1087]],
  [[32,662,283,930,157],[333,644,582,930,445],[634,646,928,908,783],[954,653,1237,900,1096]],
  [[32,965,299,1238,150],[344,952,606,1238,458],[646,959,926,1223,789],[952,985,1233,1217,1100]]
];

// A curled-up body is shorter on screen. Retain head scale in the tumble
// instead of stretching it to match a standing character's silhouette.
const hitHeights=[
  [.86,.93,.88,.73],[.92,.93,.87,.74],[.92,.98,.9,.84],[.91,.96,.88,.78]
];
const palms = [[669,123],[672,434],[670,734],[668,1063]];
const strides = [2.32,2.58,1.91,2.08];
// Exposures on ones at maximum extension and twos on the supporting foot.
// 0–1 are the original running cels. 2–5 are the new swing and passing poses.
const stride=[0,0,3,3,1,1,4,2,3,3,5,5];
const heavyStride=[0,1,3,3,5,5,4,2,3,3,5,5];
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

// All timing comes from the pausable scene clock. Sampling is stateless so
// a reflection uses exactly the same cel as its character, even on resize.
export function drawFoe(ctx,image,kind,pose,t,x,y,h,options={}) {
  const {art,age=0,down=false,calm=false}=options;
  const sheet=sprites[kind];
  let src=image,cel=sheet[pose==='frozen'||pose==='hit'?3:2];
  let height=h,base=y,lean=0;
  if(pose==='walk') {
    const cycle=(t*strides[kind]+kind*.31)%1;
    if(!calm&&art?.['foe-run']){
      // In each half-stride, extend, plant the boot, drive the knee forward.
      // The brawler swings his bracers late, with a heavier ground contact.
      const phase=Math.floor((cycle*12+1)%12);
      const index=(kind===2?heavyStride:stride)[phase];
      if(index<2)cel=sheet[index];
      else {src=art['foe-run'];cel=running[kind][index-2];}
      // A long stride spreads horizontally and pulls the trailing boot up.
      // Maintain the skull height through these two airborne drawings.
      if(index===2||index===4){height=h*.96;base-=h-height;}
      const push=Math.sin(tau*(cycle-1/6));
      base-=h*push*push*(kind===2?.033:.053);
      lean=.017*Math.sin(tau*cycle*2);
    }else cel=sheet[calm?0:Math.floor(cycle*2)];
  }else if((pose==='hit'||pose==='frozen'&&down)&&art?.['foe-hit']&&!calm){
    // Brace → lift → flight → tumble. The stage moves the centre of mass.
    // Keep the last cel in the ice until it shatters. Surviving bosses stop
    // at the second drawing so their feet can land in a normal stance.
    const phase=age<.05?0:age<.118?1:age<.188?2:3;
    const index=down?(pose==='frozen'?3:phase):Math.min(phase,1);
    src=art['foe-hit'];cel=reactions[kind][index];
    height=h*hitHeights[kind][index];
    base-=index===0?0:(h-height)*.5;
    if(down&&pose==='hit'){
      const starts=[0,.05,.118,.188,.23];
      const progress=Math.max(0,Math.min(1,(age-starts[index])/(starts[index+1]-starts[index])));
      lean=index===3?-.08*(1-progress):.12*(progress-.5);
    }
  }else if(!calm&&(pose==='idle'||pose==='attack')){
    lean=Math.sin(t*3.9+kind)*.012;
  }
  const [left,top,right,bottom,pivot]=cel;
  const scale=height/(bottom-top),pad=4;
  const w=right-left+2*pad, bh=bottom-top+2*pad;
  ctx.save();
  ctx.translate(x,base);
  if(lean){
    const axis=pose==='hit'?height*.5:0;
    ctx.translate(0,-axis);ctx.rotate(lean);ctx.translate(0,axis);
  }
  ctx.drawImage(src,left-pad,top-pad,w,bh,
    (left-pivot-pad)*scale,-height-pad*scale,w*scale,bh*scale);
  if(pose==='attack') {
    const [px,py]=palms[kind];
    flare(ctx,(px-pivot)*scale,(py-bottom)*scale,h*(.148+.018*Math.sin(26*t)),t);
  }
  ctx.restore();
}
