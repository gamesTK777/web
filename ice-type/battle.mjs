// One live letter for the front runner. Prompts never advance on a timer.
// Artwork, attack timing and theme travel with the stage, including replays.
export const rivals=[
  ['カゼマル','つむじ風','wind','#46ffb4','#d9ff73',1.38],
  ['バルカン船長','はずむ大砲','cannon','#ff693d','#ffdb54',1.44],
  ['クロックル','時のはぐるま','clock','#ffc14f','#9affff',1.55],
  ['ステラ','流れ星の雨','stars','#bd6bff','#ff9cdb',1.52],
  ['レオグラン','こおりの大地','quake','#5caaff','#ffd6ed',1.4],
  ['ルミナドラ','にじのブレス','prism','#62ffee','#ff90da',1.6]
].map(([name,move,pattern,hue,accent,flight],i)=>({name,move,pattern,hue,accent,flight,art:'boss-'+(i+1)}));

// Each row is a town. The member index also selects the row of its atlas.
// All the small effects within a move share one impact and one shield charge.
export const bands=[
  [
    ['コノハ','このは手裏剣','leaf','#70f39d','#eeff84',1.12],
    ['ハニィ','花粉シャワー','pollen','#ffbc29','#fff59c',1.23],
    ['イノドン','どんぐりボウル','acorn','#ff9853','#ffdd74',1.29]
  ],[
    ['ラッコル','しゃぼん玉','bubble','#3ce4ff','#d1f9ff',1.31],
    ['カニック','いかりフック','anchor','#42a4ff','#ffbd57',1.16],
    ['ピララ','ほのおのわ','hoop','#ff5939','#ffdf5b',1.11]
  ],[
    ['チクタ','とけいのはり','needle','#ffd351','#ffe9b0',1.25],
    ['ボルト','ばねパンチ','spring','#63dcff','#ff8540',1.14],
    ['リンベル','ベルのおと','chime','#bf8aff','#fff08e',1.22]
  ],[
    ['ミカヅキ','月のブーメラン','moon','#a699ff','#fff095',1.28],
    ['シュガー','キャンディぽん','candy','#ff79bc','#ffec9b',1.26],
    ['ハトロン','カードマジック','card','#8db2ff','#ff71ab',1.15]
  ],[
    ['ペンコロ','ごろごろ雪玉','snowball','#8bcaff','#efffff',1.36],
    ['ロゼット','バラのつるぎ','rose','#ff5687','#ffcee8',1.19],
    ['クマール','氷のたて','shield','#48c2ff','#ffe583',1.18]
  ],[
    ['ライガ','いなずま','bolt','#af77ff','#fff079',1.09],
    ['ノエル','光のリボン','ribbon','#43f1b5','#7bceff',1.28],
    ['コメット','いんせき雨','meteor','#ff6848','#ffe871',1.34]
  ]
].map((town,i)=>town.map(([name,move,pattern,hue,accent,flight],row)=>
  ({name,move,pattern,hue,accent,flight,row,art:'band-'+(i+1)})));

export const chapters=[
  ['風車の広場','人さしゆび','FJ',10,'FJ','canal','かぜの結晶'],
  ['夕やけの橋','中ゆびも つかおう','DKFJ',12,'JFK','bridge','夕日の結晶'],
  ['時計台の町','まんなかの だん','ASLGHDFJK',14,'HALF','village','月の結晶'],
  ['星あかり市場','上の だん','QWERTYUIOPASDFJKL',17,'STAR','market','星の結晶'],
  ['雪の王宮','下の だん','ZXCVBNMASDFGHJKL',16,'SNAG','castle','花の結晶'],
  ['オーロラの城','ぜんぶの 文字','ABCDEFGHIJKLMNOPQRSTUVWXYZ',26,'SNOW','aurora','光の結晶']
].map(([name,lesson,keys,count,boss,bg,gem],index)=>({name,lesson,keys,count,boss,bg,gem,index,rival:rivals[index],band:bands[index]}));
export const fingers=['左手の 小ゆび','左手の くすりゆび','左手の 中ゆび','左手の 人さしゆび','右手の 人さしゆび','右手の 中ゆび','右手の くすりゆび','右手の 小ゆび'];
export function finger(key) {
  if(!/^[A-Z]$/.test(key))return -1;
  return ['QAZ','WSX','EDC','RFVTGB','YUHJNM','IK','OL','P'].findIndex(group=>group.includes(key));
}
export const skills=[
  {name:'こおりのかべ',cost:30,hint:'こうげきを 2回 ふせぐ'},
  {name:'ふぶき',cost:60,hint:'2人を こおらせる'},
  {name:'アイスボム',cost:100,hint:'みんなを こおらせる'}
];

function deck(stage,random) {
  const out=[];
  if(stage.index===0) out.push(...'FJJFFJ');
  if(stage.index===1) out.push(...'DK');
  while(out.length<stage.count) {
    const pool=[...stage.keys];
    while(pool.length && out.length<stage.count) {
      let i=Math.floor(random()*pool.length);
      if(pool[i]===out.at(-1) && pool.length>1) i=(i+1)%pool.length;
      out.push(pool.splice(i,1)[0]);
    }
  }
  return out;
}

export class Battle {
  constructor(stage, emit=()=>{}, random=Math.random) {
    this.stage=stage;
    this.emit=emit;
    this.queue=deck(stage,random);
    this.units=[];
    this.next=0;
    this.time=0;
    this.score=0;
    this.correct=0;
    this.miss=0;
    this.wrong=new Set();
    this.combo=0;
    this.max=0;
    this.power=0;
    this.shield=0;
    this.hearts=3;
    this.bossIndex=0;
    this.boss=false;
    this.opening=false;
    this.finished=false;
    this.shot=null;
    this.threat=0;
    this.safeUntil=0;
    this.fill();
  }
  get target(){return this.units[0];}
  get letter(){return this.finished?'':this.boss?this.stage.boss[this.bossIndex]:this.target.key;}
  get progress(){return this.boss?this.stage.count+this.bossIndex:this.next-this.units.length;}
  get total(){return this.stage.count+this.stage.boss.length;}
  get accuracy(){return Math.round(100*this.correct/Math.max(1,this.correct+this.miss));}
  get stars(){return Number(this.finished)*(1+Number(this.accuracy>=75)+Number(this.accuracy>=90 && this.max>=4));}
  get wait(){return (this.boss?10:13)-Math.max(0,this.stage.index)*.85;}
  fill(){
    while(this.units.length<3 && this.next<this.queue.length) {
      const n=this.next++;
      const band=this.stage.band||bands[0],kind=n%band.length;
      this.units.push({id:n,kind,member:band[kind],key:this.queue[n],born:this.time});
    }
    if(!this.units.length) {
      this.boss=true;
      this.units.push({id:this.next,kind:3,born:this.time,rival:this.stage.rival||rivals[0]});
      this.opening=true;
      this.threat=0;
      this.safeUntil=this.time+1;
      this.shot=null;
      this.emit('boss');
    }
  }
  launch(opening=false){
    this.opening=false;
    this.threat=0;
    const unit=this.target;
    this.shot={start:this.time,unit,opening,duration:(unit.rival||unit.member).flight};
    this.emit('throw',unit);
  }
  tick(dt){
    this.time+=dt;
    if(this.finished)return;
    if(this.shot) {
      if(this.time-this.shot.start>=this.shot.duration){
        const {opening}=this.shot;
        this.shot=null;
        // The opening shows the move for free. Never spend a child's wall
        // charge or award points for this automatic parry.
        if(opening)this.emit('parried');
        else if(this.shield){
          this.shield--;
          this.score+=75;
          this.emit('blocked');
        } else {
          this.hearts--;
          if(!this.hearts){
            // A free rescue rather than a forced restart or lost letters.
            this.hearts=3;
            this.shield=2;
            this.emit('rescue');
          } else this.emit('hurt');
        }
      }
    } else if(this.time>this.safeUntil) {
      this.threat+=dt/this.wait;
      if(this.opening||this.threat>=1)this.launch(this.opening);
    }
  }
  use(n){
    if(this.finished)return false;
    if(n===0)n=this.power>=100?3:this.power>=60?2:1;
    const skill=skills[n-1];
    if(!skill)return false;
    if(this.power<skill.cost) {
      this.emit('hint','あと '+(skill.cost-this.power)+' で '+skill.name);
      return false;
    }
    if(n===1 && this.shield>=2){
      this.emit('hint','かべは まだ じょうぶだよ！');
      return false;
    }
    this.power-=skill.cost;
    if(n===1) {
      this.shield=2;
      this.emit('wall');
    } else {
      this.shot=null;
      this.opening=false;
      this.threat=0;
      this.safeUntil=this.time+(n===2?5:10);
      // A boss still needs every letter. Freeze its attack instead.
      const removed=this.boss?[]:this.units.splice(0,n===2?2:3);
      this.score+=100*removed.length;
      this.emit(n===2?'blizzard':'bomb',{removed,boss:this.boss});
      if(!this.boss)this.fill();
    }
    return true;
  }
  type(key){
    if(this.finished || !/^[A-Z]$/.test(key))return false;
    if(key!==this.letter) {
      this.combo=0;
      this.miss++;
      this.wrong.add(this.letter);
      this.emit('miss',key);
      return false;
    }
    this.correct++;
    this.combo++;
    this.max=Math.max(this.max,this.combo);
    this.score+=100+10*Math.min(this.combo,10);
    const before=this.power;
    this.power=Math.min(100,before+15+(this.combo>=3?5:0));
    const powerUp=skills.findIndex(s=>s.cost>before && s.cost<=this.power);
    const unit=this.target;
    const last=this.boss && this.bossIndex+1===this.stage.boss.length;
    const spell=(last||this.combo>0&&this.combo%5===0)?'storm':this.correct%3===0?'blizzard':'icicle';
    this.emit('cast',{unit,spell,defeat:!this.boss||last,key,combo:this.combo});
    if(this.boss) {
      this.bossIndex++;
      if(last) {
        this.units.length=0;
        this.finished=true;
        this.opening=false;
        this.shot=null;
        this.score+=500+100*this.hearts;
        this.emit('win');
      }
    } else {
      this.units.shift();
      this.fill();
    }
    if(powerUp>=0 && !this.finished)this.emit('charge',powerUp);
    return true;
  }
}
