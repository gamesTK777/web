import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {Chants,clipIds} from './chants.mjs';
import {magicList} from './spellbook.mjs';
import {Battle,chapters} from './battle.mjs';

test('every attack variant has a clip and shuffle rounds never echo',()=>{
  const chants=new Chants();
  const all=new Set(['wall','blizzard','bomb','finish','rescue','win']);
  for(const [spell,count] of [['icicle',8],['blizzard',2],['storm',2],['praise',12],['encourage',10]]){
    let prior;
    for(let i=0;i<10;i++){
      const round=new Set();
      for(let j=0;j<count;j++){
        const id=chants.draw(spell);
        assert.notEqual(id,prior);
        prior=id;
        round.add(id);all.add(id);
      }
      assert.equal(round.size,count);
    }
  }
  for(const {id} of magicList){all.add(id);all.add(id+'2');}
  assert.deepEqual(new Set(clipIds),all);
  for(const id of all)assert.ok(statSync(new URL('./audio/yuki/'+id+'.mp3',import.meta.url)).size>0);
});

test('rapid typing advances every letter without queuing shouts or hiding the finisher',()=>{
  const chants=new Chants(),spoken=[];
  const game=new Battle(chapters[0],(type,data)=>{
    if(type==='cast'){
      const line=chants.pick(type,data,game);
      if(line)spoken.push(line.id);
    }
  });
  game.type('Z');
  assert.deepEqual(spoken,[]);
  while(!game.finished){
    assert.ok(game.type(game.letter));
    game.tick(.045);
  }
  assert.equal(game.correct,12);
  assert.equal(spoken.length,3);
  assert.equal(spoken[0],'ei');
  assert.match(spoken[1],/^praise/);
  assert.equal(spoken[2],'finish');
});

test('compliments are tied to the streak, not the total hits or score',()=>{
  const chants=new Chants(),milestones=[],words=[];
  const game=new Battle(chapters[5],(type,data)=>{
    if(type!=='cast'&&type!=='miss')return;
    const line=chants.pick(type,data,game);
    if(line?.kind==='praise'){milestones.push(game.combo);words.push(line.id);}
  });
  for(let i=0;i<15;i++){
    game.type(game.letter);
    game.tick(.9);
  }
  assert.deepEqual(milestones,[3,7,11,15]);
  const expected=game.letter,charge=game.power;
  game.type(expected==='A'?'B':'A');
  assert.equal(game.letter,expected);
  assert.equal(game.power,charge);
  assert.equal(game.combo,0);
  for(let i=0;i<3;i++){game.tick(.9);game.type(game.letter);}
  assert.deepEqual(milestones,[3,7,11,15,3]);
  assert.equal(new Set(words).size,words.length);
});

test('miss feedback is paced and a correction cancels any deferred hint',()=>{
  const c=new Chants();
  const miss=time=>c.pick('miss','Z',{time});
  const first=miss(0);
  assert.equal(first.kind,'encourage');
  for(const t of [.05,.3,1,2.79])assert.equal(miss(t),undefined);
  assert.notEqual(miss(2.8).id,first.id);
  c.pick('bomb',null,{time:6});
  assert.equal(miss(6.25),undefined);
  assert.equal(c.waiting,true);
  c.pick('cast',{combo:1,spell:'icicle'},{time:6.35});
  assert.equal(c.waiting,false);
  c.pick('wall',null,{time:8});
  miss(8.1);
  assert.equal(c.waiting,true);
  assert.equal(miss(c.freeAt).kind,'encourage');
  assert.equal(c.waiting,false);
  c.reset();
  assert.equal(miss(0).kind,'encourage');
});

test('new towns keep the feedback shuffle and the boss always gets the final line',()=>{
  const c=new Chants(),seen=new Set();
  for(let i=0;i<12;i++){
    c.reset(true);
    assert.equal(c.pick('cast',{combo:1,spell:'icicle'},{time:0}).id,'ei');
    seen.add(c.pick('cast',{combo:3,spell:'blizzard'},{time:.5}).id);
    assert.equal(c.pick('cast',{combo:7,spell:'storm',defeat:true},{time:1,boss:true}).id,'finish');
  }
  assert.equal(seen.size,12);
});

test('manual magic wins over combo calls and a fresh game starts with ei',()=>{
  const game={boss:false,time:1};
  for(const id of ['wall','blizzard','bomb','rescue']){
    const chants=new Chants();
    assert.equal(chants.pick('cast',{spell:'icicle'},game).id,'ei');
    assert.equal(chants.pick(id,null,game).id,id);
    game.time+=1;
    assert.equal(chants.pick('cast',{spell:'storm'},game),undefined);
    game.time+=1;
    assert.equal(chants.pick('cast',{spell:'storm'},game).id,'storm');
  }
});
