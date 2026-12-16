import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Duel } from './duel.mjs';

function frames(d, seconds, reduced=false) {
  return Array.from({length: Math.round(seconds*60)},()=>d.step(1/60, reduced));
}

test('each boss key passes the opponent once, with one impact, then faces back',()=>{
  for(let stage=0; stage<3; stage++) {
    const d=new Duel();
    d.target(stage,5,true);
    for(let i=0;i<9;i++) {
      if(i===3) d.miss(1,false);
      else d.strike(i===8,i+1);
      const seq=frames(d,.56);
      const mid=seq.filter(f=>f.pass);
      assert.equal(mid.length,1);
      assert.ok(mid[0].heroAir+mid[0].foeAir>.9);
      assert.ok(mid[0].heroLow+mid[0].foeLow>.85);
      assert.equal(seq.filter(f=>f.impact).length,1);
      assert.equal(seq.at(-1).side,i%2 ? 1 : -1);
      assert.equal(seq.at(-1).shift,i%2 ? 0 : 1);
    }
  }
});

test('fast typing preserves ordered crossings and damage through a chapter change',()=>{
  const d=new Duel();
  d.target(0,5,true);
  for(let i=1; i<=15;i++) d.strike(i===15,i);
  d.target(1,0,false);
  d.miss(2,false);
  const seq=frames(d,1);
  assert.equal(seq.filter(f=>f.pass).length,15);
  const hits=seq.filter(f=>f.impact);
  assert.equal(hits.length,16);
  assert.deepEqual(hits.slice(0,15).map(x=>x.move.chain),Array.from({length:15},(_,i)=>i+1));
  assert.equal(hits.at(-1).move.wounds,2);
  assert.equal(d.side,1);
  assert.equal(d.rival.stage,1);
  assert.equal(d.active,null);
});

test('reduced motion retains damage, final defeat and hits while staying on one side',()=>{
  const d=new Duel();
  d.target(2,5,true);
  for(let i=1;i<=5;i++) d.miss(i,i===5);
  const seq=frames(d,1,true);
  assert.ok(seq.every(f=>f.side===1 && f.shift===0 && !f.pass));
  const hits=seq.filter(f=>f.impact);
  assert.deepEqual(hits.map(x=>x.move.wounds),[1,2,3,4,5]);
  assert.equal(hits.filter(x=>x.move.failed).length,1);
  assert.ok(hits.at(-1).move.failed);
});

test('a knockout is visible before the next opponent, even when the next key is already queued',()=>{
  for(const boss of [false,true]) for(const reduced of [false,true]) {
    const d=new Duel();
    d.target(0,boss?5:1,boss);
    d.strike(true,3);
    d.target(1,0,false);
    d.strike(false,4);
    let fallen=0, next=0;
    for(let i=0;i<80;i++) {
      const m=d.step(1/60,reduced);
      if(d.knockout!==null) {
        assert.equal(d.rival.stage,0);
        if(d.knockout>=.08) fallen++;
      }
      if(d.rival.stage===1 && m.impact) next++;
    }
    assert.ok(fallen>=9);
    assert.equal(next,1);
    assert.equal(d.knockout,null);
  }
});

test('a miss never shows a defeated rival and the final boss stays down until results',()=>{
  const d=new Duel();
  d.target(2,5,true);
  d.miss(1,false);
  frames(d,.7);
  assert.equal(d.knockout,null);
  d.strike(true,1);
  frames(d,1.3);
  assert.ok(d.knockout>.8);
  assert.equal(d.rival.stage,2);
});
