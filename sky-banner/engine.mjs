// 蒼穹の旗印 • Deterministic, JSON-serializable tactical campaign.
export const chapters = [
  {
    title:'双橋の草原', objective:'敵将を撃破', limit:12,
    map:[
      '..f...w..ff',
      '.f...ww..f.',
      'rrrrrbrrr..',
      '...h.w.fr..',
      '..f.wwf.rtf',
      'rrrrbrrrr..',
      '.f..w..hf..',
      '....w...ff.'
    ]
  },
  {
    title:'夕映えの関門', objective:'二つの砦を同時占拠、または敵将を撃破', limit:11,
    map:[
      'ff..mm...ff',
      '...fm.rrtr.',
      '.rrrrrrf.rr',
      '..hf.m.f..r',
      '...f.mm...r',
      '..rrrm.rrtr',
      '.rf.rrrrf..',
      'ff...mm..ff'
    ]
  },
  {
    title:'星冠の城塞', objective:'敵将を撃破', limit:12,
    map:[
      'mmff..w...m',
      '..f..fw.r.r',
      '.rrrrrbrt.r',
      '.rr.f.w.rrt',
      '.f..h.w.rrr',
      '..rrrrbrt.r',
      'ff..f.w...r',
      '..mm..w...m'
    ]
  }
];

export const types = {
  lena:   {name:'レナ',    maxHp:46,atk:19,def:8,move:4,range:1,skill:'蒼天斬'},
  kai:    {name:'カイ',    maxHp:33,atk:15,def:4,move:3,range:3,skill:'流星連矢'},
  mira:   {name:'ミレイ',  maxHp:32,atk:17,def:4,move:3,range:2,skill:'星灯の祈り'},
  boss:   {name:'黒騎士',  maxHp:50,atk:18,def:7,move:3,range:1,skill:'黒鉄裂破'},
  sword:  {name:'剣兵',    maxHp:29,atk:15,def:5,move:4,range:1,skill:''},
  pike:   {name:'槍兵',    maxHp:33,atk:14,def:7,move:3,range:1,skill:''},
  archer: {name:'弓兵',    maxHp:23,atk:13,def:3,move:3,range:3,skill:''},
  horse:  {name:'騎兵',    maxHp:27,atk:15,def:5,move:5,range:1,skill:''}
};
const terrain = {
  '.':{name:'草地',def:0,cost:1}, f:{name:'森',def:2,cost:2},
  r:{name:'道',def:0,cost:1}, b:{name:'橋',def:0,cost:1},
  t:{name:'砦',def:3,cost:1}, h:{name:'回復拠点',def:0,cost:1},
  m:{name:'岩山',def:0,cost:Infinity}, w:{name:'水辺',def:0,cost:Infinity}
};
export const terrainInfo = c => terrain[c];
export const at = (s,x,y) => s.units.find(u=>u.hp>0 && u.x===x && u.y===y);
export const distance = (a,b) => Math.abs(a.x-b.x) + Math.abs(a.y-b.y);

const friends = [
  [[2,2],[2,5],[1,4],[1,2],[1,5],[1,3]],
  [[2,2],[2,5],[1,3],[1,2],[1,6],[1,4]],
  [[3,2],[2,5],[2,3],[2,2],[2,6],[1,4]]
];
const foes = [
  [['boss',9,4],['pike',6,2],['archer',8,2],['sword',5,5],['horse',8,6]],
  [['boss',10,3],['pike',8,1],['archer',8,3],['horse',5,2],['archer',9,5],['sword',6,6],['horse',7,4]],
  [['boss',10,3],['pike',7,2],['archer',9,2],['horse',5,3],['sword',8,5],['archer',9,4],['pike',5,5],['horse',10,6]]
];
const captains = ['lena','kai','mira'];
const defaultTroops = ['pike','horse','sword'];
function unit(stage,id,kind,side,leader,x,y) {
  const base=types[kind];
  const maxHp=base.maxHp + stage * (kind==='boss' ? 12 : 3);
  return {...base, id,kind,side,leader,x,y,hp:maxHp,maxHp,
    atk:base.atk + stage,def:base.def + (kind==='boss' ? stage : 0),
    skill:kind==='boss' && !stage ? '' : base.skill,cd:0,done:false,guard:false};
}
export function create(stage=0,troops=defaultTroops) {
  if (!Number.isInteger(stage) || !chapters[stage]) throw new RangeError('章が見つかりません');
  const chapter=chapters[stage], positions=friends[stage];
  const units=captains.map((id,i)=>unit(stage,id,id,0,null,...positions[i]));
  captains.forEach((leader,i)=>{
    const kind=['sword','pike','archer','horse'].includes(troops?.[i]) ? troops[i] : defaultTroops[i];
    units.push(unit(stage,leader+'-troop',kind,0,leader,...positions[i+3]));
  });
  foes[stage].forEach(([kind,x,y],i)=>{
    units.push(unit(stage,i?'red-'+i:'boss',kind,1,i?'boss':null,x,y));
  });
  return {...chapter,map:chapter.map.slice(),stage,turn:1,side:0,winner:null,reason:'',units};
}

const alive = (s,id) => s.units.find(u=>u.id===id && u.hp>0);
const tile = (s,{x,y}) => terrainInfo(s.map[y]?.[x]);
const width=11, height=8;
const index = ({x,y}) => y*width+x;
const inside = ({x,y}) => Number.isInteger(x) && x>=0 && x<width && Number.isInteger(y) && y>=0 && y<height;
const neighbors = ({x,y}) => [{x:x+1,y},{x:x-1,y},{x,y:y+1},{x,y:y-1}].filter(inside);
const canAct = (s,u) => s.winner===null && u?.hp>0 && u.side===s.side && !u.done;

// A node records the cheapest entry cost and its predecessor. Friendly units
// permit transit. Enemies stop movement even if the moving unit is mounted.
function reach(s,u) {
  const first={x:u.x,y:u.y,cost:0,prev:null};
  const pending=[first], paths=new Map([[index(first),first]]);
  for (let i=0;i<pending.length;i++) {
    const prev=pending[i];
    if (paths.get(index(prev))!==prev) continue;
    for (const p of neighbors(prev)) {
      const cost=prev.cost+tile(s,p).cost;
      if (cost>u.move || paths.get(index(p))?.cost<=cost) continue;
      const other=at(s,p.x,p.y);
      if (other && other.side!==u.side) continue;
      const node={...p,cost,prev};
      paths.set(index(p),node);
      pending.push(node);
    }
  }
  for (const friend of s.units) {
    if (friend.hp>0 && friend.side===u.side && friend.id!==u.id) paths.delete(index(friend));
  }
  return paths;
}
const point = ({x,y})=>({x,y});
function pathTo(node) {
  const path=[];
  for (let p=node;p;p=p.prev) path.push(point(p));
  return path.reverse();
}
export function moves(s,id) {
  const u=alive(s,id);
  return u ? [...reach(s,u).values()].map(point) : [];
}
function commanded(s,u) {
  const leader=u?.leader && alive(s,u.leader);
  return !!leader && leader.side===u.side && distance(u,leader)<=2;
}
export const aura=(s,id)=>commanded(s,alive(s,id));
const wins={sword:'pike',pike:'horse',horse:'sword'};
const weapon=kind=>kind==='lena'||kind==='boss'?'sword':kind;
export function advantage(a,b) {
  if (wins[weapon(a)]===weapon(b)) return 1.5;
  if (wins[weapon(b)]===weapon(a)) return 0.8;
  return 1;
}

export const skillRange = {lena:1,kai:4,mira:3,boss:1};
const area=(s,u,target)=>{
  // A healing spell may include the caster at the *destination* of its move.
  if (u.kind!=='kai' && u.kind!=='mira') return [target];
  const group=[target];
  for (const v of s.units) {
    if (v.hp<=0 || v.side!==target.side || v.id===target.id) continue;
    const other=v.id===u.id ? u : v;
    if (distance(target,other)<=1) group.push(other);
  }
  return group;
};
function possible(s,u,type) {
  if (type==='skill' && (!u.skill || u.cd>0)) return [];
  if (type!=='skill' && type!=='attack') return [];
  const healing=type==='skill' && u.kind==='mira';
  const range=type==='skill' ? skillRange[u.kind] : u.range;
  const options=[];
  for(const unit of s.units) {
    if (unit.hp<=0 || (unit.side===u.side)!==healing) continue;
    const target=unit.id===u.id?u:unit;
    if (distance(target,u)>range) continue;
    if (healing && !area(s,u,target).some(v=>v.hp<v.maxHp)) continue;
    options.push(target);
  }
  return options;
}
export function targets(s,id,x,y,type='attack') {
  const actor=alive(s,id);
  if (!actor || !inside({x,y}) || !Number.isFinite(tile(s,{x,y}).cost)) return [];
  const occupant=at(s,x,y);
  if (occupant && occupant.id!==id) return [];
  return possible(s,{...actor,x,y},type).map(t=>t.id);
}

function strike(s,u,v,multiplier) {
  const attack=u.atk+(commanded(s,u)?2:0);
  const defense=v.def+tile(s,v).def+(v.guard?5:0)+(commanded(s,v)?2:0);
  const hit=Math.round(Math.max(2,attack-defense)*advantage(u.kind,v.kind)*multiplier);
  return Math.min(v.hp,Math.max(1,hit));
}

// All numbers, including capped recovery and lethal counterattacks, originate
// here. Human previews, AI scoring and actual combat share this calculation.
function resolve(s,u,type,target) {
  const effects=[];
  function change(v,delta,counter=false) {
    if (delta) effects.push({id:v.id,delta,counter});
  }
  if (type==='attack') {
    const damage=strike(s,u,target,1);
    change(target,-damage);
    if (damage<target.hp && distance(u,target)<=target.range) {
      change(u,-strike(s,target,u,0.7),true);
    }
  } else if (type==='skill') {
    for(const v of area(s,u,target)) {
      if (u.kind==='mira') change(v,Math.min(v.maxHp-v.hp,18));
      else change(v,-strike(s,u,v,u.kind==='lena'?2:u.kind==='boss'?1.5:1));
    }
  }
  let hp=u.hp;
  for(const e of effects) if (e.id===u.id) hp+=e.delta;
  if (type==='wait' && hp>0) {
    hp+=Math.min(u.maxHp-hp,5);
    change(u,hp-u.hp);
  }
  if (s.map[u.y][u.x]==='h' && hp>0) change(u,Math.min(u.maxHp-hp,8));
  return effects;
}

export function preview(s,order) {
  if (!order || !inside(order)) return null;
  const {id,x,y,type}=order;
  const actor=alive(s,id);
  if (!canAct(s,actor)) return null;
  const destination=reach(s,actor).get(index(order));
  if (!destination) return null;
  const u={...actor,x,y};
  let target=null;
  if(type==='attack'||type==='skill') {
    target=possible(s,u,type).find(v=>v.id===order.target);
    if (!target) return null;
  } else if (type!=='wait' && type!=='guard') return null;
  return {effects:resolve(s,u,type,target),path:pathTo(destination)};
}

function finish(s,winner,reason) {
  s.winner=winner;
  s.reason=reason;
}
function checkEnd(s) {
  if (!alive(s,'lena')) return finish(s,1,'レナが倒れ、蒼穹の旗は地に落ちた。');
  if (!alive(s,'boss')) return finish(s,0,'敵将を撃破し、敵軍は撤退した。');
  if (s.stage===1 && s.units.filter(u=>u.hp>0 && u.side===0 && s.map[u.y][u.x]==='t').length===2) {
    finish(s,0,'南北の砦を同時に占拠し、関門を突破した。');
  }
}
export function act(s,order) {
  const result=preview(s,order);
  if (!result) return null;
  const u=alive(s,order.id);
  u.x=order.x;
  u.y=order.y;
  u.done=true;
  u.guard=order.type==='guard';
  if (order.type==='skill') u.cd=3;
  for(const e of result.effects) alive(s,e.id).hp+=e.delta;
  checkEnd(s);
  return result;
}
export function endTurn(s) {
  if (s.winner!==null) return false;
  if (s.side===1 && s.turn>=s.limit) {
    finish(s,1,'制限ターンを過ぎ、敵の増援が到着した。');
    return true;
  }
  s.side=1-s.side;
  if (s.side===0) s.turn++;
  for (const u of s.units) {
    if (u.side!==s.side || u.hp<=0) continue;
    u.done=false;
    u.guard=false;
    u.cd=Math.max(0,u.cd-1);
  }
  return true;
}

// Reverse terrain costs steer the army towards real crossings and passes.
// Occupancy is enforced by reach(), not baked into this shared cost map.
function approach(s) {
  const cost=new Float32Array(width*height).fill(Infinity);
  const queue=s.units.filter(u=>u.hp>0 && u.side!==s.side);
  for (const enemy of queue) cost[index(enemy)]=0;
  for (let i=0;i<queue.length;i++) {
    const from=queue[i];
    const nextCost=cost[index(from)]+tile(s,from).cost;
    for (const p of neighbors(from)) {
      if (cost[index(p)]<=nextCost || !Number.isFinite(tile(s,p).cost)) continue;
      cost[index(p)]=nextCost;
      queue.push(p);
    }
  }
  return cost;
}

function value(s,u,effects) {
  let score=0;
  for (const {id,delta} of effects) {
    const v=alive(s,id);
    const fatal=delta<=-v.hp;
    const captain=id==='lena'||id==='boss';
    const bonus=fatal ? (captain ? 1000 : 24) : 0;
    const gain=delta*(captain?1.4:1)-bonus;
    score+=v.side===u.side ? gain : -gain;
  }
  return score;
}

export function cpu(s) {
  const actors=s.units.filter(u=>canAct(s,u));
  if (!actors.length) return null;
  const cost=approach(s);
  let best=-Infinity,order=null;
  for (const actor of actors) {
    for (const p of reach(s,actor).values()) {
      const u={...actor,x:p.x,y:p.y};
      const position=tile(s,p).def*0.7+(commanded(s,u)?1.5:0)-p.cost*0.1;
      const consider=(type,t,score)=>{
        if (score+position>best) {
          best=score+position;
          order={id:u.id,x:u.x,y:u.y,type,target:t?.id??null};
        }
      };
      for (const type of ['attack','skill']) {
        for (const t of possible(s,u,type)) {
          const effects=resolve(s,u,type,t);
          // Keep bows and magic at range. Save a skill if a normal hit suffices.
          const space=t.side===u.side ? 0 : distance(u,t)*0.6;
          consider(type,t,10+value(s,u,effects)+space-(type==='skill'?0.5:0));
        }
      }
      const d=cost[index(p)];
      const rest=u.hp<u.maxHp-3 && d>2?'wait':'guard';
      const recovery=value(s,u,resolve(s,u,rest,null));
      consider(rest,null,recovery*0.45-3*Math.min(d,100));
    }
  }
  return order;
}
