// All artwork is drawn in indexed pixels. Poses are composed on a 96 × 64
// working grid, then kept in small sprite sheets. No external sprite assets.
const base = {
  '#':'1a142c', a:'303057', b:'495986', c:'849dc0', d:'c4e1f0', e:'fffbe9',
  A:'733836', B:'bd6330', C:'f4b33a', D:'fff18a',
  f:'883b3b', g:'d07751', h:'ffb56f', i:'ffe0a1', p:'f3886b',
  W:'fffdf1', I:'155097', J:'38ebff', K:'ffefb1',
  H:'301834', L:'6e3340', M:'ae5939', N:'db9551', O:'ffd681',
  1:'3d2033', 2:'6c393d', 3:'af6346', 4:'e1915a',
  X:'19152c', Y:'463351', Z:'886077',
};
const blue = {q:'1a225f',r:'1b3ca1',s:'155de7',t:'268ff5',u:'48d4ff',v:'cbffff'};
const red  = {q:'521536',r:'921437',s:'e5293a',t:'ff5141',u:'ff9461',v:'ffddb0',I:'cb0f28',J:'ff8a4f'};
const styles = {
  lena: { H:'43132d',L:'971d36',M:'d9393e',N:'ff6348',O:'ffb36a'},
  kai:  { H:'103042',L:'0a5950',M:'138365',N:'44bc70',O:'bbec73',I:'8f4326',J:'ffc449',
    q:'14263b',r:'0e4341',s:'146052',t:'319751',u:'80bc65'},
  mira: { H:'3c2b6c',L:'7768ae',M:'b4afe2',N:'e3e9fa',O:'fffdf3',I:'8e3fcf',J:'fc9aff',
    q:'351950',r:'492078',s:'6329a1',t:'9845d2',u:'c67eff',
    a:'331e63',b:'60369c',c:'9456ca',d:'d293ff',e:'fbe6ff'},
  boss: { a:'2d2246',b:'544675',c:'857096',d:'c6bad1',e:'ffecc7',H:'310f30',L:'631239',M:'a50f33',N:'e82e32',O:'ff8d55' },
};

// Heads look right, in three-quarter view. Hair and cloth sit behind and in
// front of armour independently so a stride never squashes the face.
const lena = [
 '......########',
 '....##LLMMMMMM##',
 '...#LMNNNNNNNNMM#',
 '..#LMNNOOONNMONNM#',
 '.#LMNOONNMONNMNOMM#',
 '.#MMNNNNNMNNNMNNLM#',
 '#LMNMNNMMMHNNMNMML#',
 '#LMMNMNMLLfLNMHMLM#',
 '#LMMLNMLfgigLMhLHM#',
 '#LLLMMLghhiihfiggH#',
 '#LLMhML##fiiihg##H',
 '#LHLhHMWI#iiiigWI#',
 '#HfggLMWI#iiiiiWI#',
 '.#Hg#LMiJhiihiiJg#',
 '.#L#C#Mpphiiihihp#',
 '..#HD#Mhhiiiffgh#',
 '...##HL#ghhiiih#',
 '.....#H##fgggg#',
 '......#..#####',
];
const pony = [
 '..........#######',
 '......####NNNNNMM#',
 '.....#MMNOONNMMMMM#',
 '....#MNNNNMNMLLMLL#',
 '...#MMNMNMLLLHHML#',
 '..#MMNMMLHHH..#H#',
 '..#MNNMLH......#',
 '..#MNMMMH',
 '.#MNMMLLM#',
 '.#MMMLH#LM##',
 '.#LMMMH.#LLM#',
 '#HLLMML#.###',
 '#L###MML#',
 '#H..#LML#',
 '.#...#L#',
 '......##',
];
const kai = [
 '.......########',
 '.....##MMNNNNNN##',
 '....#MNNNOOONNNMM#',
 '...#MNNOONNNNNMLMM#',
 '..#LMMNNNNNNCBDCCM#',
 '.#LMMMNMMBCB23332H#',
 '.#LMMNMBCB34443332#',
 '#LLMMLCB3333323321#',
 '#LMMLCB13233212121#',
 '#LLMBCB122f2ggi21h#',
 '#MLLHCB21fhiifhgff#',
 '#LMLH21###hiiiig##',
 '.#LLH11WI#iiiiiWI#',
 '.#LLH21WI#iiiiiWI#',
 '..#LH12hJhiihiiJg#',
 '..#LLL2hhhiiffih#',
 '...#LLH2ghhiiiig#',
 '....#LHHHfggggg#',
 '.....##LLH#####',
 '.......###',
];
const silver = [
 '.......#######',
 '.....##MNNNNNN##',
 '....#MNNOOOOONNN#',
 '..##MNNOONNNNNMNN#',
 '.#MNNONNNNMONNNMNN#',
 '.#NNONNNMNMLNNMMMN#',
 '#MNNNNMMNMLhLCMLNM#',
 '#MNMMNMLNLCBCJCBCL#',
 '#MMMNLCCLhiiiCiiiL#',
 '#MMABC#ggiiiihhg#L#',
 '#LMBDC####hiiiig##',
 '#MLABC#WI#iiiiiWI#',
 '#MMMLLMWI#iiiiiWI#',
 '#MLghLMhJiiihiihJ#',
 '#LM#b#Mpphiiiiipp#',
 '#LMLD#Mihiiiffih#',
 '.#LLJ#Mghhiiiih#',
 '.#ML#LM#fggggg#',
 '..#LHL#L######',
 '...###.#',
];
const locks = [
 '....######',
 '...#LLMMNN#',
 '..#LMNNNMM#',
 '.#MNNNMMLL#',
 '.#NNMNMHH#',
 '#MNNNML#',
 '#MNMMMLH',
 '#NMMMNML#',
 '#MMNMMNMH',
 '#MMNNLMNMH',
 '#LMNML#MMMH',
 '#LMNMH.#MML#',
 '.#MML#..#ML#',
 '.#LNM#...#L#',
 '..#MMH....##',
 '..#ML#',
 '...##',
];
const helmet = [
 '.......######',
 '.....##bcdedd##',
 '....#bcddeedddc#',
 '...#bcdddeeddcbb#',
 '..#bcdccdeedcbbc#',
 '..#cdbcdeedcbcdd#',
 '.#bcdccdeddccdeec#',
 '.#bccddbccccccddc#',
 '.#bcccbBAACCCCCCCB#',
 '#abbbABCCCDDDDDDDCB#',
 '#abcB#####aaa######',
 '#abcba#hW#ghhg#Wg#',
 '.#bcba#hWIhiigWIg#',
 '.#bcca#hhiihiiih#',
 '..#bcba#hhiighih#',
 '...#cba#gghhihg#',
 '....#aa###gggg#',
 '.....##...####',
];
const mask = [
 '.......######',
 '.....##bbcddc##',
 '....#abcddedcbc#',
 '...#abcddeddcbac#',
 '..#aabccdeedcbaa#',
 '..#bbabccddcabab#',
 '.#abbcabbccbabbcb#',
 '.#bccbbcabbabcccb#',
 '.#bccccbbccbbcddb#',
 '#abcdddeedccddddec#',
 '#abcccccddddccccc##',
 '#abcba###aaa####a#',
 '.#aba#a#uJrrqJ#ra#',
 '.#abcbaaa#aaaaaac#',
 '..#abcbaacdbbabc#',
 '...#aabbcdbababb#',
 '....##aaccbabac#',
 '......##bbbbb##',
 '........#####',
];
const bossHead = [
 '..#............##',
 '..#B#...######.#C#',
 '..#DB###abccbb#BC#',
 '..#DCC#bccddcb#CD#',
 '..#CDDAbbcdecb#DC#',
 '...#CDBabccccbADC#',
 '...#BCDCbbccbaCD#',
 '...#aBCDABBBAACB##',
 '..#abACCCADDBCABc#',
 '..#abcABCDDDDCBbc#',
 '..#bccdABDsDCBcdc#',
 '.#aacbbaABCBAbccca#',
 '.#abcbaJu#ABa##uJ#',
 '.#bccbaaJu#a#uJaX#',
 '..#abcbaaasusaaa#',
 '..#abcbbba#daaba#',
 '...#aacbbaaCaab#',
 '....#abcbaaCaab#',
 '.....#aabaaCaab#',
 '......##aaaDa##',
 '........######',
];
const plume = [
 '......######',
 '...###uutttt##',
 '..#uttssrrssts#',
 '.#tsrrqqqqqrsr#',
 '#tsqq#....#qr#',
 '#rq#.......##',
 '#q#',
 '.#',
];
const quiver = [
 '.....##',
 '.##..#e#.##',
 '.#e#.cd#.#e#',
 '.#dd#b#.#dc#',
 '..#b#3#.#b#',
 '...#33##3#',
 '...#2333#',
 '..#ABCCCDB#',
 '..#321212#',
 '..#432122#',
 '..#332122#',
 '...#3212#',
 '...#3212#',
 '...#3212#',
 '....#AB#',
 '.....##',
];
const bowCap = [
 '........#####',
 '.....###ttuut##',
 '....#ssttuuttss#',
 '...#rstttttssrss#',
 '..#rrsstsssrrqrr#',
 '..#rrssrrqqq2221#',
 '.#rrsrqq23334442#',
 '.#rqq123333333322#',
 '#rrq1122233222211#',
 '#rr1122221ggih2gg#',
 '#rq21111ffhhhhiif#',
 '#qrq11g##hhhihg##',
 '.#rqh2hWI#iiiiiWI#',
 '.#qrh1gJI#iiiiiJI#',
 '..#rq21hhhiihhiih#',
 '..#rr21hhhhiifih#',
 '...#qq1#ghhhihg#',
 '....#qrq#ggggg#',
 '.....####.####',
];

const plate = [
 '...###########',
 '..#acbdddeeddd#',
 '..#abcddeeddddb#',
 '..#abbccdddddcb#',
 '..#abcbccddccb#',
 '...#abcbcccbb#',
 '...#aabbcbbba#',
 '...#2222BDB22#',
 '...#1111ABA11#',
 '..#bcbabrrscbc#',
 '..#cccbrsstdbc#',
 '.#cddcbrsssbcdb#',
 '.#bbbaABCCCBAbb#',
 '..###.#####.###',
];
const jerkin = [
 '...###########',
 '..#LMNNNMNNNM#',
 '..#HMNNN3MNMM#',
 '..#LMNN33MMMML#',
 '...#LM33MMNML#',
 '...#L33MMMMML#',
 '...#3BLLMMMMH#',
 '...#2222BDB22#',
 '...#1111ABA11#',
 '..#3LMMLMMNMM#',
 '..#2LMMLMMNMML#',
 '.#2LMMMLMMMMML#',
 '.#LHLLHHLLLLHH#',
 '..####.######',
];
const gown = [
 '....#########',
 '...#ccbBBDDBb#',
 '...#ddcbBJBCcc#',
 '...#bcccbCbcdb#',
 '...#abbcccccb#',
 '...#babbcdcbb#',
 '...#ABCCDDCCB#',
 '...#baabCBaab#',
 '..#abcabBBabba#',
 '..#bccabBBabcba#',
 '.#abcbabBCabccba#',
 '.#bcdbaaBCaabccba#',
 '#abccbaaBCbaaabcb#',
 '#cbbaaabCCbbabbaa#',
 '#aabbccBCDCBbbcdb#',
 '.#BCCDDCBAABCCDCB#',
 '..###############',
];
const scarf = [
 '..##########',
 '.#rssrqqqrttr#',
 '#rstuussrssst#',
 '#srrsstuuutss#',
 '.#qqrrssssrr#',
 '..###rqqrrq#',
 '.....######',
];
const shoulder = [
 '..####',
 '.#cddd#',
 '#bcdeec#',
 '#ccdddc#',
 '#bcddcb#',
 '#ABCCBA#',
 '.######',
];
const glove = [
 '.####',
 '#cded#',
 '#bddb#',
 '#abcba#',
 '.#####',
];
const boot = [
 '.####',
 '#cbcc#',
 '#abca#',
 '.#acb#',
 '.#abb#',
 '.#2bb#',
 '.#1323##',
 '.#223344#',
 '.#111111#',
 '..######',
];
const shield = [
 '....###',
 '..##BCB##',
 '.#BCDDDCB#',
 '#BCDsstDCB#',
 '#BCrstsrrB#',
 '#BCrrJsrAB#',
 '#BCrJDKtrB#',
 '#BCrrJsrAB#',
 '.#BrsssAB#',
 '.#BrsrrAB#',
 '..#BrqAB#',
 '...#BBB#',
 '....#B#',
 '.....#',
];
const gem = [
 '....#',
 '...#J#',
 '..#JWI#',
 '..#JJI#',
 '#.#JIa#.#',
 '#B.#I#.B#',
 '#CB###BC#',
 '.#CCDCB#',
 '..#BCB#',
 '...#B#',
];
const chargedGem = [
 '....#',
 '...#W#',
 '..#WOW#',
 '.#JWWOJ#',
 '#.#OJJ#.#',
 '#D.#d#.D#',
 '#CD###DC#',
 '.#CDDDB#',
 '..#CDCB#',
 '...#C#',
];
const charger = [
 '.............##.##',
 '.............#3#2#',
 '.........####3422#',
 '.......##1123BCBBB#',
 '......#11233BDCDDC#',
 '.....#112332Bdb#J##',
 '.....#123342Bcdcbbb#',
 '....#112343BBdddbb2#',
 '....#1123432BBccb232#',
 '...#112344322ABC22gh#',
 '...#1234433332AB2gf##',
 '..#1123443122232####',
 '..#12234331221##',
 '..#1233433121#',
 '.#1223344312#',
 '.#1233344322#',
 '#12233443321#',
 '#22333333221#',
 '#12233332211#',
 '#2122222111#',
 '.#11111111#',
 '..########',
];
const saddle = [
 '...........######',
 '...########bccccc####',
 '..#3443332abbbbbbbbbc#',
 '.#3444332rttCDDDCttsr#',
 '#3444332rsrrssrrrsssr#',
 '#343332rsstssBDBsstsr#',
 '#333332rsrtrBCDCBstrr#',
 '#233332rrstrrBCBrrtrq#',
 '#223332rqrtsrrBrrtsrq#',
 '#122232rqrtssrrrssrqB#',
 '.#11222ABqqrttrrrqBC#',
 '..#11221BCBqqqqABCB#',
 '...##1121ABCCCDCB##',
 '.....####.##BDB##',
 '............###',
];
const tail = [
 '........#####',
 '......##32321#',
 '.....#3322111#',
 '....#322112##',
 '...#3221211#',
 '...#23121##',
 '..#23212#',
 '..#22121#',
 '.#12121#',
 '#222121#',
 '#23211#',
 '#221##',
 '#11#',
 '.##',
];

const paletteCache = new Map();
function palette(kind, side) {
  const id = kind+side;
  if (!paletteCache.has(id)) {
    const colors = {...base, ...(side ? red : blue), ...styles[kind]};
    if (kind === 'archer') Object.assign(colors, {H:colors.q,L:colors.r,M:colors.s,N:colors.t,O:colors.u});
    const lut = {};
    for (const [key, hex] of Object.entries(colors)) {
      const rgb = parseInt(hex,16);
      lut[key] = 0xff000000 | (rgb&255)<<16 | rgb&0xff00 | rgb>>16;
    }
    paletteCache.set(id,lut);
  }
  return paletteCache.get(id);
}
const W=96, H=64, CX=40, CY=56;
const rnd=Math.round, sin=Math.sin, cos=Math.cos;
const TAU=2*Math.PI;
const radians=degrees=>degrees*Math.PI/180;
const keys = (p,...points) => {
  const v=p*(points.length-1), i=Math.floor(v);
  return rnd(points[i]+((points[i+1]??points[i])-points[i])*(v-i));
};

function createPose(kind, side, action, phase) {
  const colors=palette(kind,side), pixels=new Uint32Array(W*H);
  function dot(x,y,key){
    const px=rnd(x)+CX, py=rnd(y)+CY;
    if (px>=0 && py>=0 && px<W && py<H) pixels[py*W+px]=colors[key];
  }
  function art(rows,x,y,bend=null) {
    rows.forEach((row,i)=>{
      const dx=bend?bend(i):0;
      for (let k=0;k<row.length;k++) if(row[k]!=='.') dot(x+k+dx,y+i,row[k]);
    });
  }
  function line(x,y,X,Y,key,size=1){
    const n=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y),1));
    const off=Math.floor(size/2);
    for(let i=0;i<=n;i++){
      const a=rnd(x+(X-x)*i/n)-off, b=rnd(y+(Y-y)*i/n)-off;
      for(let j=0;j<size;j++) for(let k=0;k<size;k++) dot(a+j,b+k,key);
    }
  }
  // Rotating rigid weapons are built along a blade axis. The edge is
  // retraced parallel to the ridge to preserve contrast at oblique angles.
  function weapon(x,y,angle,type) {
    const a=radians(angle), dx=sin(a), dy=-cos(a);
    const blade=(s,off,e,o,col,size=1)=>line(x+s*dx-off*dy,y+s*dy+off*dx,x+e*dx-o*dy,y+e*dy+o*dx,col,size);
    const boss=kind==='boss';
    if(type==='spear'||type==='rod'){
      const length=type==='rod'?15:18;
      blade(-10,0,length,0,'#',4);
      blade(-10,0,length,0,'2',2);
      blade(-9,-.5,length,0,'C');
      blade(-9,0,-8,0,'B',2);
      blade(6,0,7,0,'B',2);
      if(type==='rod'){
        art(power>.52?chargedGem:gem,rnd(x+dx*length)-4,rnd(y+dy*length)-8);
      }else{
        blade(14,0,18,0,'#',5);
        blade(19,0,20,0,'#',3);
        blade(20,0,22,0,'#');
        blade(14,0,18,0,'b',3);
        blade(15,-1,19,0,'d');
        blade(16,0,20,0,'e');
        blade(14,-2,14,1,'C');
        blade(12,0,13,0,'t',2);
      }
      return;
    }
    const len=boss?21:18;
    blade(-4,0,len,0,'#',3);
    blade(4,0,len-3,0,'#',boss?7:5);
    blade(len-2,0,len+1,0,'#');
    blade(4,0,len-3,0,boss?'a':'c',boss?5:3);
    blade(5,-1,len-3,-1,boss?'r':'e');
    blade(5,1,len-3,1,boss?'t':'b');
    blade(6,0,len,0,boss?'C':'d');
    if(boss) blade(5,2,len-3,2,'e');
    blade(3,-4,3,4,'#',3);
    blade(3,-4,3,4,'B');
    blade(4,-3,4,3,'D');
    blade(3,0,3,0,'C',3);
    blade(3,0,3,0,'J');
    blade(-3,0,-4,0,'C');
  }

  const riding=kind==='horse', boss=kind==='boss', pike=kind==='pike'||riding;
  const mage=kind==='mira', archer=kind==='kai'||kind==='archer';
  const hero=kind==='lena'||kind==='kai'||mage||boss;
  const walk=action==='walk', hit=action==='hurt', attack=action==='attack'||action==='cast';
  const prayer=mage&&action==='cast';
  const t=phase, cycle=t*TAU;
  const hover=prayer?rnd(3*sin(t*Math.PI)):0;
  const breath=walk ? -Math.abs(rnd(sin(cycle)*2)) : action==='idle'? (cos(cycle)<-.1 ? 1:0) : 0;
  const recoil=hit ? keys(t,0,-6,-4,-2,0):0;
  const swing=attack ? keys(t,0,-2,-3,-4,0,5,6,4,2,1,0) : 0;
  const power=attack ? Math.max(0,1-Math.abs(t-.4)*2.5) : 0;
  const lift=attack ? keys(t,0,0,1,1,-2,-2,0,1,1,0,0):0;
  const stride=walk ? rnd(4*sin(cycle)):0;
  const sway=walk ? sin(cycle) : attack? -power*.6 : sin(cycle);
  const bodyX=recoil+(archer||mage?rnd(swing*.5):swing);
  const bodyY=breath+(hit?1:lift)-(riding?12:0)-hover;
  const headX=bodyX+(hit?-1:attack?rnd(swing/3):0), headY=bodyY-38-(boss?2:0);
  const flutter = i=>rnd(sway*i/12);
  const bend = i=>rnd(((walk?-3:0)-hover)*i/14+sway*i/16+sin(i*.44+cycle)*.8);
  function cloak(x,y){
    for(let i=0;i<17;i++){
      const left=x-6-rnd(i*(boss ? .8 : .5))+bend(i), right=x+3-rnd(i*.25);
      const row=y+i-22;
      line(left-1,row,right,row,'#');
      if(i===16) continue;
      line(left,row,right,row,'q');
      line(left,row,left+1,row,'t');
      line(left+2,row,left+4,row,'s');
      line(left+6,row,left+6,row,'r');
      if(i===14) line(left,row,right,row,'B');
    }
  }
  function ponytail(x,y){
    art(pony,x-22,y-1,bend);
    art(['.###.','#BCB#','#CDC#','#BCB#','.###.'],x-9,y+2);
  }
  function bootLeg(x,y,right){
    const step=walk?stride*(right?-1:1):attack?(right?rnd(swing*.52):0):0;
    const up=walk?rnd(Math.max(0,(right?1:-1)*cos(cycle))*3):0;
    const kx=x+step,ky=y-up;
    line(bodyX/2+x,y-12,kx+1,y-7-up,'#',6);
    line(bodyX/2+x,y-12,kx+1,y-7-up,'a',4);
    art(boot,kx-3,ky-10);
  }
  function gallop(){
    const y=breath;
    function leg(x,a,near){
      const z=cycle+a;
      const reach=walk?rnd(sin(z)*5):0;
      const flex=walk?rnd(Math.max(0,cos(z))*4):0;
      const kx=x+rnd(reach*.6)+(x>0?1:-1)+flex, ky=-5-flex;
      const px=x+reach, py=-2-flex-(near?0:1);
      for(const border of [true,false]){
        line(x,-12+y,kx,ky,border?'#':near?'3':'2',border?6:4);
        line(kx,ky,px,py,border?'#':near?'4':'2',border?4:2);
      }
      line(px,py,px+2,py,'#',3);
      line(px,py-1,px+2,py-1,near?'b':'a');
    }
    leg(-8,0,false);leg(11,Math.PI,false);
    art(tail,-25,-20+y,bend);
    leg(-14,Math.PI,true);leg(6,0,true);
    art(saddle,-17,-22+y);
    art(charger,2+rnd(recoil/2),-30+y+(walk?rnd(sin(cycle)):0));
    line(0,-22+y,18,-16+y,'1',2);
    line(0,-22+y,18,-16+y,'B');
    dot(17,-16+y,'D');
  }
  if(riding) gallop();
  if(hero&&!mage) cloak(bodyX,bodyY);
  if(archer) art(quiver,bodyX-17,bodyY-30);
  if(mage) {
    art(locks,bodyX-12,headY+16,bend);
    art(locks,bodyX-15,headY+10,bend);
  }
  if(kind==='lena') ponytail(headX,headY);
  if(!riding){
    bootLeg(3,-hover,true);
    bootLeg(-5,-hover,false);
  }

  // The forward arm and primary weapon pass behind the head at rest.
  let handX=bodyX+8, handY=bodyY-15;
  if(archer){
    handX+=attack ? keys(t,6,6,6,7,8,8,8,7,7,6,6):6;
    handY+=attack ? keys(t,0,-2,-3,-4,-4,-4,-4,-3,-2,-1,0):0;
  }else if(pike){
    handX+=attack?keys(t,0,-1,-2,-3,-1,6,8,6,3,1,0):0;
    handY+=attack?keys(t,0,0,0,-1,-3,-2,-1,-1,0,0,0):0;
  }else if(mage){
    handX+=attack?keys(t,0,0,0,1,1,3,5,5,4,1,0):0;
    handY+=attack?keys(t,0,-2,-5,-7,-9,-7,-4,-3,-2,0,0):0;
  }else if(attack){
    handX+=keys(t,0,0,-6,-15,-5,6,6,4,2,1,0);
    handY+=keys(t,0,-4,-10,-16,-14,-5,1,4,3,1,0);
  }else handX+=rnd(stride*.5);
  if(hit) handY+=2;
  line(bodyX+4,bodyY-20,handX,handY,'#',6);
  line(bodyX+4,bodyY-20,handX,handY,archer?'L':'b',4);
  line(bodyX+4,bodyY-21,handX,handY-1,archer?'N':'d');
  if(!archer){
    const angle=pike?(attack?keys(t,20,25,34,40,79,88,89,85,55,25,20):19):
      mage?(attack?keys(t,15,12,6,1,0,10,40,52,30,22,15):14):
      attack?keys(t,34,16,-47,-103,-18,53,106,136,132,81,34):34;
    weapon(handX,handY,angle+(hit?25:0)+(walk?rnd(sin(cycle)*5):0),pike?'spear':mage?'rod':'sword');
    art(glove, handX-3,handY-2);
  }
  art(archer?jerkin:mage?gown:plate,bodyX-8,bodyY-22);
  if(riding) art(boot,bodyX-7,bodyY-10);
  if(mage) art(['.#', '#d#','#ed#','#ede#','#cdd#','#ccb#','#CBB#','.###'],bodyX-9,bodyY-18);
  // Long scarf streamers and the shoulder behind the shield.
  if(hero&&!archer&&!mage) {
    for(let i=0;i<14;i++){
      const tx=bodyX-5-i, ty=bodyY-21+rnd((walk?-.35:.2)*i+2*sin(cycle-i*.35));
      line(tx,ty-1,tx,ty+3,'#');
      if(i<13){dot(tx,ty,'t');dot(tx,ty+1,'s');dot(tx,ty+2,'r');}
    }
  }
  art(shoulder,bodyX-9,bodyY-22);
  if(!archer&& !mage) {
    const sx=bodyX-11+(walk?-rnd(stride*.5):attack?-2:0);
    art(shield,sx,bodyY-18);
  }
  const head=({lena,kai, mira:silver, boss:bossHead, archer:bowCap})[kind];
  if(['sword','pike','horse'].includes(kind)) {
    art(plume,headX-13,headY-(riding?4:2),flutter);
  }
  art(head || (kind==='pike'?mask:helmet),headX-10,headY);
  if((hero&&!boss)||kind==='archer') {
    if(hit || action==='idle'&&t===.75 || prayer&&t>.12&&t<.5) {
      const ey=headY+(kind==='kai'||kind==='archer'?13:12);
      line(headX-3,ey-1,headX-1,ey+2,'h',1);
      for(const dx of [-3,5]){
        for(let j=-1;j<=2;j++)line(headX+dx,ey+j,headX+dx+2,ey+j,j===0?'#':'i');
      }
    }
  }
  art(scarf,bodyX-6,bodyY-22);
  if(hero) {
    art(['..#..','.#C#.','#CDCB','.#B#.','..#..'],bodyX-7,bodyY-21);
    if(kind==='lena'||archer) line(bodyX-2,bodyY-17,bodyX+4,bodyY-18,'C');
  }
  if(mage){
    art(['.#.','#B#','#J#','.#.'],bodyX,bodyY-19);
    const fx=bodyX+(prayer?keys(t,-4,-1,-1,3,0,-4):rnd(14*power)-4);
    const fy=bodyY-14-rnd((prayer?7:5)*power);
    line(bodyX-7,bodyY-18,fx,fy,'#',6);
    line(bodyX-7,bodyY-18,fx,fy,'b',4);
    line(bodyX-7,bodyY-19,fx,fy-1,'d');
    line(fx-1,fy-2,fx-1,fy+2,'C');
    art(glove,fx-2,fy-1);
  }
  if(archer){
    const x=handX+2,y=handY;
    const draw=attack?keys(t,4,8,12,16,19,20,3,2,3,4,4):4;
    const reach=draw>8?9:11;
    const v=(i)=> x+2-rnd(i*i*(draw>8 ? .092 : .051));
    const grip=x-draw-1;
    line(v(reach),y-reach,grip,y,'d');
    line(v(reach),y+reach,grip,y,'d');
    for(const back of [true,false]){
      for(let i=-reach;i<=reach;i++){
        line(v(i),y+i,v(i-1),y+i-1,back?'#':Math.abs(i)>8?'C':'3',back?4:2);
        if(!back)dot(v(i),y+i,'C');
      }
    }
    art(glove,handX-2,handY-2);
    if(attack&&t<.55){
      line(grip-1,y,x+7,y,'#',3);
      line(grip-1,y,x+7,y,'D');
      art(['..#...','.#c##.','#ceee#','.#c##.','..#...'],x+5,y-2);
    }
    const elbow=bodyX-(attack?rnd(draw*.5):6);
    const wx=attack?grip:bodyX-2;
    const wy=attack?y:bodyY-14;
    line(elbow,bodyY-16,wx,wy,'#',6);
    line(elbow,bodyY-16,wx,wy,'L',4);
    line(elbow,bodyY-17,wx,wy-1,'N');
    art(glove,wx-2,wy-2);
  }
  return new ImageData(new Uint8ClampedArray(pixels.buffer),W,H);
}

const sheetFrames = new Map();
let sheet;

function frameFor(kind,side,action,frame,period) {
  const id = kind+side+action+frame;
  if (!sheetFrames.has(id)) {
    const n=sheetFrames.size%80;
    if(n===0){
      sheet=document.createElement('canvas');
      sheet.width=W*10;
      sheet.height=H*8;
    }
    const sx=W*(n%10),sy=H*Math.floor(n/10);
    sheet.getContext('2d').putImageData(createPose(kind,side,action,frame/period),sx,sy);
    sheetFrames.set(id,{image:sheet,sx,sy});
  }
  return sheetFrames.get(id);
}

/** Render one character, anchored at its feet. Time is in seconds. */
export function drawUnit(ctx,u,x,y,height,time,opts={}) {
  const side=u.side?1:0, kind=u.kind;
  const face=opts.face===-1||opts.face===1 ? opts.face : side?-1:1;
  const {action='idle', progress=0}=opts;
  const loop=action==='idle'||action==='walk';
  const period=loop?12:action==='hurt'?8:20;
  const frame=loop ? Math.floor(Math.max(0,time||0)*(action==='walk'?20:6))%period
    : rnd(Math.max(0,Math.min(1,progress))*period);
  const {image,sx,sy}=frameFor(kind,side,action,frame,period);
  const scale=height/(kind==='horse'?54:40);
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.translate(rnd(x),rnd(y));
  ctx.scale(face,1);
  ctx.drawImage(image,sx,sy,W,H,-rnd(CX*scale),-rnd(CY*scale),rnd(W*scale),rnd(H*scale));
  ctx.restore();
}
