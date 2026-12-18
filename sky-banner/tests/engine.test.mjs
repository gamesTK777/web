// Run from the workspace root: node --test sky-banner/tests/engine.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  create, at, advantage, aura, terrainInfo, distance, moves, targets, preview, act, endTurn, cpu
} from '../engine.mjs';

const byId=(s,id)=>s.units.find(u=>u.id===id);
const put=(s,id,x,y)=>Object.assign(byId(s,id),{x,y});
const restored=s=>JSON.parse(JSON.stringify(s));
const order=(id,x,y,type,target=null)=>({id,x,y,type,target});
const round=s=>{ endTurn(s); endTurn(s); };
function flat() {
  const s=create();
  s.map=Array(8).fill('...........');
  return s;
}
function invariant(s) {
  const ids=new Set();
  assert.equal(s.map.length,8);
  for(const row of s.map) {
    assert.equal(row.length,11);
    for(const cell of row) assert.ok(terrainInfo(cell));
  }
  for (const u of s.units) {
    assert.ok(!ids.has(u.id));
    ids.add(u.id);
    assert.ok(u.hp>=0 && u.hp<=u.maxHp);
    assert.ok(Number.isInteger(u.hp));
    assert.ok(Number.isFinite(terrainInfo(s.map[u.y][u.x]).cost));
    if (u.hp>0) assert.equal(at(s,u.x,u.y),u);
    if (u.leader) assert.equal(byId(s,u.leader).side,u.side);
  }
}

test('deployment, growth, formations and JSON round trip',()=>{
  const defaults=create();
  for (const stage of [0,1,2]) {
    const s=create(stage);
    invariant(s);
    assert.deepEqual(s,restored(s));
    for (const u of s.units.filter(u=>!u.side)) {
      assert.equal(u.maxHp,byId(defaults,u.id).maxHp+stage*3);
      assert.equal(u.atk,byId(defaults,u.id).atk+stage);
    }
    for (const id of ['lena','kai','mira']) assert.equal(aura(s,id+'-troop'),true);
    assert.equal(!!byId(s,'boss').skill,stage!==0);
  }
  const s=create(0,['archer','archer','archer']);
  assert.equal(s.units.filter(u=>u.side===0 && u.kind==='archer').length,3);
  s.map[0]='...........';
  assert.deepEqual(create(),defaults);
});

test('movement through allies, forest cost, river/bridge, occupied squares and bounds',()=>{
  const s=create();
  const paths=moves(s,'lena');
  const reaches=(x,y)=>paths.some(v=>v.x===x && v.y===y);
  assert.ok(reaches(2,2) && reaches(0,2) && reaches(5,2));
  assert.ok(!reaches(1,2) && !reaches(5,1) && !reaches(6,2));
  const move=preview(s,order('lena',0,2,'wait'));
  assert.deepEqual(move.path,[{x:2,y:2},{x:1,y:2},{x:0,y:2}]);
  byId(s,'lena').move=1;
  put(s,'lena',2,1);
  assert.deepEqual(moves(s,'lena').sort((a,b)=>a.y-b.y),[{x:2,y:1},{x:3,y:1},{x:2,y:2}]);
  byId(s,'lena').move=2;
  assert.ok(moves(s,'lena').some(v=>v.x===2 && v.y===0));
  for (const invalid of [
    order('lena',-1,1,'wait'),order('lena',11,0,'guard'),order('lena',3.5,1,'wait'),
    order('lena',2,1,'attack','kai'),order('lena',2,1,'attack','boss'),
    order('boss',9,4,'guard'),order('absent',1,2,'guard'),order('lena',2,1,'teleport')
  ]) {
    const original=restored(s);
    assert.equal(act(s,invalid),null);
    assert.deepEqual(s,original);
  }
});

test('opening strike, dry run, defeated units, cooldown and repeat prevention',()=>{
  const s=create(), intent=order('lena',5,2,'skill','red-1');
  assert.deepEqual(targets(s,'lena',5,2,'skill'),['red-1']);
  const original=restored(s);
  const shown=preview(s,intent);
  assert.deepEqual(s,original);
  assert.deepEqual(shown.effects,[{id:'red-1',delta:-33,counter:false}]);
  assert.deepEqual(act(s,intent),shown);
  assert.equal(at(s,6,2),undefined);
  assert.deepEqual(moves(s,'red-1'),[]);
  assert.equal(byId(s,'lena').cd,3);
  assert.equal(act(s,order('lena',4,2,'wait')),null);
  put(s,'red-2',6,2);
  for(const cd of [2,1,0]) {
    round(s);
    assert.equal(byId(s,'lena').cd,cd);
    assert.deepEqual(targets(s,'lena',5,2,'skill'),cd?[]:['red-2']);
  }
});

test('class advantage, ally command, terrain and counter range use projected positions',()=>{
  assert.equal(advantage('lena','pike'),1.5);
  assert.equal(advantage('pike','horse'),1.5);
  assert.equal(advantage('horse','boss'),1.5);
  assert.equal(advantage('sword','horse'),0.8);
  assert.equal(advantage('kai','horse'),1);
  const s=flat();
  put(s,'red-4',5,2);
  const intent=order('lena-troop',4,2,'attack','red-4');
  const hits=preview(s,intent).effects;
  assert.deepEqual(hits,[
    {id:'red-4',delta:-17,counter:false},
    {id:'lena-troop',delta:-3,counter:true}
  ]);
  put(s,'lena',2,3);
  const alone=preview(s,intent).effects;
  assert.ok(alone[0].delta>hits[0].delta && alone[1].delta<hits[1].delta);
  s.map[2]='....tf.....';
  const cover=preview(s,intent).effects;
  assert.ok(cover[0].delta>alone[0].delta && cover[1].delta>alone[1].delta);
  assert.equal(preview(s,order('kai',2,5,'attack','red-3')).effects.length,1);
  byId(s,'kai').hp=0;
  assert.equal(aura(s,'kai-troop'),false);
});

test('area arrows exclude diagonals and allies, healing includes caster at destination',()=>{
  const s=flat();
  put(s,'red-1',6,5);
  put(s,'red-2',6,4);
  put(s,'red-4',5,4);
  put(s,'mira-troop',4,5);
  const result=act(s,order('kai',2,5,'skill','red-3'));
  assert.deepEqual(result.effects.map(e=>e.id).sort(),['red-1','red-3','red-4']);
  assert.ok(result.effects.every(e=>!e.counter && e.delta<0));
  const mira=byId(s,'mira');
  assert.deepEqual(targets(s,'mira',3,5,'skill'),[]);
  mira.hp-=24;
  byId(s,'kai').hp-=2;
  byId(s,'mira-troop').hp-=6;
  const healing=act(s,order('mira',3,5,'skill','mira'));
  assert.deepEqual(healing.effects.map(e=>e.delta),[18,2,6]);
  assert.equal(mira.hp,mira.maxHp-6);
});

test('guard lasts through opposing turn, recovery stacks without revival or overheal',()=>{
  const s=create();
  byId(s,'mira').hp-=9;
  const heal=act(s,order('mira',3,3,'wait'));
  assert.deepEqual(heal.effects.map(e=>e.delta),[5,4]);
  assert.equal(byId(s,'mira').hp,byId(s,'mira').maxHp);
  act(s,order('lena',2,2,'guard'));
  endTurn(s);
  const incoming=order('red-1',3,2,'attack','lena');
  const guarded=preview(s,incoming).effects[0].delta;
  const copy=restored(s);
  byId(copy,'lena').guard=false;
  assert.ok(preview(copy,incoming).effects[0].delta<guarded);
  endTurn(s);
  assert.equal(byId(s,'lena').guard,false);
  byId(s,'lena').hp=1;
  put(s,'mira',2,3);
  put(s,'red-1',4,3);
  const final=act(s,order('lena',3,3,'attack','red-1'));
  assert.equal(final.effects.at(-1).delta,-1);
  assert.equal(byId(s,'lena').hp,0);
  assert.equal(s.winner,1);
});

test('chapter two alternate victory needs concurrent occupation, deadline locks terminal state',()=>{
  const s=create(1);
  put(s,'red-1',9,1);
  put(s,'red-4',10,5);
  put(s,'lena',8,2);
  put(s,'kai',9,4);
  act(s,order('lena',8,1,'guard'));
  assert.equal(s.winner,null);
  act(s,order('kai',9,5,'guard'));
  assert.equal(s.winner,0);
  assert.ok(byId(s,'boss').hp>0);
  const expired=create();
  for(let i=1;i<expired.limit;i++) round(expired);
  assert.equal(expired.winner,null);
  endTurn(expired);
  assert.equal(expired.winner,null);
  endTurn(expired);
  assert.equal(expired.winner,1);
  const original=restored(expired);
  assert.equal(act(expired,order('boss',9,4,'wait')),null);
  assert.equal(cpu(expired),null);
  assert.equal(endTurn(expired),false);
  assert.deepEqual(expired,original);
});

for (const stage of [0,1,2]) {
  test('full battle and save/resume in chapter '+(stage+1),()=>{
    for(const fight of [true,false]) {
      let s=create(stage);
      for (let step=0;s.winner===null;step++) {
        assert.ok(step<400,'action loop must terminate');
        const saved=restored(s);
        const intent=s.side===1 || fight ? cpu(s) : null;
        assert.deepEqual(s,saved);
        if (!intent) {
          if (s.side===1 || fight) assert.ok(s.units.every(u=>u.side!==s.side || u.hp===0 || u.done));
          endTurn(s);
        } else {
          assert.deepEqual(cpu(saved),intent);
          const plan=preview(s,intent);
          assert.ok(plan);
          assert.deepEqual(act(s,intent),plan);
          for (const [i,p] of plan.path.entries()) {
            assert.ok(Number.isFinite(terrainInfo(s.map[p.y][p.x]).cost));
            if (i) assert.equal(distance(p,plan.path[i-1]),1);
          }
          for (const e of plan.effects) byId(saved,e.id).hp+=e.delta;
          assert.deepEqual(saved.units.map(u=>u.hp),s.units.map(u=>u.hp));
        }
        invariant(s);
        s=restored(s);
      }
      assert.equal(s.winner,fight?0:1);
      assert.equal(byId(s,fight?'boss':'lena').hp,0);
      assert.ok(s.turn<=s.limit);
      assert.ok(s.reason);
    }
  });
}
