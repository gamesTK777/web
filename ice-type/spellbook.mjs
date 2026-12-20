// Clear records are the source of truth. No migration or separate unlock
// flag is needed, even when the six towns are played out of order.
export const magicList=[
  ['wing','かぜのつばさ','氷の鳥が かけぬける','#63ffd2','#e4ffa0'],
  ['ring','夕日のリング','夕やけの輪で つつむ','#ff9251','#ffe481'],
  ['clock','月のとけい','月の光で つつみこむ','#8eacff','#ffe090'],
  ['shower','星のシャワー','流れ星が ふりそそぐ','#c08cff','#ffe168'],
  ['rose','雪のバラ','氷の花が さきほこる','#ff8ed4','#fff1f9'],
  ['dragon','光のドラゴン','光の竜が 空をかける','#62edff','#ff9eec']
].map(([id,name,hint,color,light],town)=>({id,name,hint,color,light,town}));

export class Spellbook {
  constructor(records,choice){
    this.records=records;
    this.cursor=0;
    const learned=this.learned;
    if(!this.choose(choice))this.choice=learned.length>1?'cycle':learned[0]?.id||'ice';
  }
  get learned(){return magicList.filter(s=>this.records[s.town]?.stars>0);}
  get active(){return this.learned.find(s=>s.id===this.choice);}
  choose(id){
    if(id!=='ice'&&!(id==='cycle'&&this.learned.length)&&!this.learned.some(s=>s.id===id))return false;
    this.choice=id;this.cursor=0;
    return true;
  }
  unlock(town){
    const spell=magicList[town];
    if(!spell||!this.records[town]?.stars)return;
    // A player who opted for a rotation sees the new magic first as well.
    if(this.choice==='cycle')this.cursor=this.learned.indexOf(spell);
    else this.choose(spell.id);
    return spell;
  }
  next(){
    if(this.choice!=='cycle')return this.active;
    const list=this.learned;
    if(list.length)return list[this.cursor++%list.length];
  }
}
