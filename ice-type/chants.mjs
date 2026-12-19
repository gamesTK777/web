// The same timing drives subtitles in silent play. One line at a time, no backlog.
const lines={
  ei:['えいっ！',.52], ya:['やあっ！',.53], to:['とうっ！',.53], sore:['それっ！',.54],
  go:['いけー！',.68], ready:['いくよ！',.66], ice:['つらら！',.65], arrow:['こおりの矢！',.86],
  snow:['雪よ、まえ！',1], freeze:['こおれっ！',.68],
  storm:['こおりのあらし！',1.13], spark:['きらめけ！',.86],
  wall:['まもって！ こおりのかべ！',1.45], blizzard:['ふきあれろ！ ふぶき！',1.33],
  bomb:['はじけて！ アイスボム！',1.42], finish:['オーロラ バースト！',1.39],
  rescue:['だいじょうぶ いっしょにいこう！',1.85], win:['やったね！',.8]
};
export const clipIds=Object.keys(lines);
const groups={
  icicle:['ei','ya','to','sore','go','ready','ice','arrow'],
  blizzard:['snow','freeze'],
  storm:['storm','spark']
};

export class Chants {
  constructor(){
    this.bags={};
    this.last={};
    this.freeAt=0;
  }
  draw(spell){
    let bag=this.bags[spell];
    if(!bag?.length){
      bag=this.bags[spell]=[...groups[spell]];
      for(let i=bag.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [bag[i],bag[j]]=[bag[j],bag[i]];
      }
      if(!this.last[spell]&&spell!=='blizzard')bag.push(...bag.splice(bag.indexOf(groups[spell][0]),1));
      else if(bag.at(-1)===this.last[spell])bag.unshift(bag.pop());
    }
    return this.last[spell]=bag.pop();
  }
  pick(event,data,game){
    let id=event, kind='special';
    if(event==='cast'){
      if(game.boss&&data.defeat)id='finish';
      else {
        // Reserve the whole chant for a skill. A five-hit combo can
        // replace a brief shout, but never interrupt a player's spell.
        const combo=data.spell==='storm';
        if(game.time<this.freeAt && !(combo&&this.kind==='short'))return;
        id=this.draw(data.spell);
        kind=combo?'combo':'short';
      }
    }
    const [text,duration]=lines[id];
    this.freeAt=game.time+duration;
    this.kind=kind;
    return {id,text,kind,until:game.time+Math.max(.8,duration+.18)};
  }
}
