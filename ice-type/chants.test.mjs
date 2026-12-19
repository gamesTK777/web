import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {Chants,clipIds} from './chants.mjs';
import {Battle,chapters} from './battle.mjs';

test('every attack variant has a clip and shuffle rounds never echo',()=>{
  const chants=new Chants();
  const all=new Set(['wall','blizzard','bomb','finish','rescue','win']);
  for(const [spell,count] of [['icicle',8],['blizzard',2],['storm',2]]){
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
  assert.deepEqual(spoken,['ei','storm','finish']);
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
