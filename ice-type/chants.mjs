// Seconds include a breath after each recording. Use the same cadence in silent play.
const lines={
  wing:['かぜのつばさ！',0.99],
  wing2:['はばたけ！',0.76],
  ring:['ゆうひのリング！',1.07],
  ring2:['まわれ！',0.62],
  clock:['つきのとけい！',0.95],
  clock2:['とまれ！',0.55],
  shower:['ほしのシャワー！',0.99],
  shower2:['ふりそそげ！',0.89],
  rose:['ゆきのバラ！',0.83],
  rose2:['さきほこれ！',0.80],
  dragon:['ひかりのドラゴン！',1.07],
  dragon2:['とべ、ドラゴン！',0.97],
  ei:['えいっ！',.58], ya:['やあっ！',.7], to:['とうっ！',.7], sore:['それっ！',.64],
  go:['いけー！',.78], ready:['いくよ！',.74], ice:['つらら！',.68], arrow:['こおりの矢！',.92],
  snow:['雪よ、まえ！',1.08], freeze:['こおれっ！',.7],
  storm:['こおりのあらし！',1.12], spark:['きらめけ！',.86],
  wall:['まもって！ こおりのかべ！',1.78], blizzard:['ふぶきよ、 ふきあれろ！',1.66],
  bomb:['はじけて！ アイスボム！',1.69], finish:['オーロラ バースト！',1.43],
  rescue:['だいじょうぶ いっしょにいこう！',1.95], win:['やったね！',.94],
  praise01:['すごい！',.89], praise02:['そのちょうし！',1.05],
  praise03:['じょうずだね！',1.07], praise04:['いいね！',.8],
  praise05:['さすが！',.8], praise06:['ばっちり！',.8],
  praise07:['うん、 いいかんじ！',1.4], praise08:['わあ、 できたね！',1.4],
  praise09:['やるね！',.76], praise10:['かっこいい！',.94],
  praise11:['おみごと！',.9], praise12:['すてきだね！',.97],
  try01:['だいじょうぶだよ',1.22], try02:['おしいね！',.89],
  try03:['ゆっくりで いいよ',1.35], try04:['あわてなくて いいよ',1.5],
  try05:['もう いっかい！',1.05], try06:['いっしょに やろう！',1.18],
  try07:['きっと できるよ！',1.25], try08:['ひとつずつね',1.1],
  try09:['ここからだよ！',1.12], try10:['ゆっくり いこうね',1.3]
};
export const clipIds=Object.keys(lines);
const groups={
  icicle:['ei','ya','to','sore','go','ready','ice','arrow'],
  blizzard:['snow','freeze'],
  storm:['storm','spark'],
  praise:clipIds.filter(id=>id.startsWith('praise')),
  encourage:clipIds.filter(id=>id.startsWith('try'))
};

export class Chants {
  constructor(){
    this.replies=new Set();
    this.bags={};
    this.last={};
    this.reset();
  }
  reset(newTown=false){
    // Keep the shuffled compliments between towns. Only the combat cues restart.
    if(newTown)for(const spell of ['icicle','storm','blizzard']){
      delete this.bags[spell];
      delete this.last[spell];
    }
    if(newTown)this.replies=new Set();
    this.kind='';
    this.freeAt=0;
    this.praiseAt=0;
    this.encourageAt=0;
    this.waiting=false;
  }
  draw(spell){
    let bag=this.bags[spell];
    if(!bag?.length){
      bag=this.bags[spell]=[...groups[spell]];
      for(let i=bag.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [bag[i],bag[j]]=[bag[j],bag[i]];
      }
      if(!this.last[spell]&&(spell==='icicle'||spell==='storm'))bag.push(...bag.splice(bag.indexOf(groups[spell][0]),1));
      else if(bag.at(-1)===this.last[spell])bag.unshift(bag.pop());
    }
    return this.last[spell]=bag.pop();
  }
  line(id,kind,time){
    const [text,duration]=lines[id];
    this.freeAt=time+duration;
    this.kind=kind;
    const coached=kind==='praise'||kind==='encourage';
    return {id,text,kind,until:time+Math.max(coached?1.45:.8,duration+(coached ? .38 : .18))};
  }
  pick(event,data,game){
    const t=game.time;
    const busy=t<this.freeAt;
    if(event==='miss'){
      if(t<this.encourageAt)return;
      // Let an explicitly triggered spell finish. The next correct key
      // cancels this reminder, so an old mistake never follows a success.
      this.waiting=busy&&this.kind==='special';
      if(this.waiting)return;
      this.encourageAt=t+2.8;
      return this.line(this.draw('encourage'),'encourage',t);
    }
    this.waiting=false;
    if(event!=='cast')return this.line(event,'special',t);
    if(game.boss&&data.defeat)return this.line('finish','special',t);
    if(busy&&this.kind==='special')return;
    // 3, 7, 11, ... so children hear praise early, between five-hit storms.
    if(data.combo%4===3&&t>=this.praiseAt){
      this.praiseAt=t+1.6;
      // A new streak has resolved the previous mistake.
      this.encourageAt=0;
      return this.line(this.draw('praise'),'praise',t);
    }
    if(data.magic){
      // Alternate only after a spoken cue. Fast input should never queue
      // a late chant or cut off the preceding incantation.
      if(busy)return;
      const id=data.magic.id;
      const short=this.replies.has(id);
      if(short)this.replies.delete(id);else this.replies.add(id);
      return this.line(id+(short?'2':''),'short',t);
    }
    const storm=data.spell==='storm';
    if(busy&&!(storm&&this.kind==='short'))return;
    return this.line(this.draw(data.spell),storm?'combo':'short',t);
  }
}
