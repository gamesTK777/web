import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Battle,chapters} from './battle.mjs';
import {Chants} from './chants.mjs';
import {Spellbook} from './spellbook.mjs';

const ids=['wing','ring','clock','shower','rose','dragon'];
const records=(...stars)=>chapters.map((_,i)=>({stars:stars[i]??0,score:1000}));
const casts=(book,n)=>Array.from({length:n},()=>book.next()?.id);

test('legacy records unlock only cleared towns and saved choices survive a reload',()=>{
  const best=records(0,2,0,0,0,1);
  const book=new Spellbook(best);
  assert.equal(book.choice,'cycle');
  assert.deepEqual(casts(book,3),['ring','dragon','ring']);
  for(const id of ['dragon','ice','cycle']){
    assert.ok(book.choose(id));
    const save=JSON.parse(JSON.stringify({records:best,magic:book.choice}));
    const restored=new Spellbook(save.records,save.magic);
    assert.equal(restored.choice,id);
    assert.deepEqual(restored.learned.map(s=>s.id),['ring','dragon']);
  }
  assert.deepEqual(best,records(0,2,0,0,0,1));
});

test('locked and unknown choices cannot replace a spell or rewind a rotation',()=>{
  const empty=new Spellbook(records(),'cycle');
  assert.equal(empty.choice,'ice');
  assert.equal(empty.choose('cycle'),false);
  assert.equal(new Spellbook(records(0,0,1),'dragon').choice,'clock');
  const book=new Spellbook(records(3,0,2),'unknown');
  assert.equal(book.next().id,'wing');
  for(const id of ['ring','unknown','constructor','',null,0]){
    assert.equal(book.choose(id),false);
    assert.equal(book.choice,'cycle');
  }
  assert.equal(book.next().id,'clock');
});

test('a first reward equips itself and new rewards lead the rotation in any clear order',()=>{
  const best=records(),book=new Spellbook(best);
  assert.equal(book.unlock(4),undefined);
  best[4].stars=1;
  assert.equal(book.unlock(4).id,'rose');
  assert.deepEqual(casts(book,2),['rose','rose']);
  assert.ok(book.choose('cycle'));
  for(const town of [1,5,0,3,2]){
    best[town].stars=3;
    assert.equal(book.unlock(town).id,ids[town]);
    assert.equal(book.choice,'cycle');
    assert.equal(book.next().id,ids[town]);
  }
  assert.deepEqual(casts(book,6),['shower','rose','dragon','wing','ring','clock']);
  assert.ok(book.choose('cycle'));
  assert.deepEqual(casts(book,12),[...ids,...ids]);
});

test('the original ice option restores the usual attacks even after learning magic',()=>{
  const book=new Spellbook(records(1));
  assert.ok(book.choose('ice'));
  const chants=new Chants();
  for(const [spell,combo,expected] of [['icicle',1,'ei'],['storm',5,'storm']]){
    const magic=book.next();
    assert.equal(magic,undefined);
    assert.equal(chants.pick('cast',{magic,spell,combo},{time:combo}).id,expected);
  }
  const snow=chants.pick('cast',{magic:book.next(),spell:'blizzard',combo:6},{time:7});
  assert.ok(['snow','freeze'].includes(snow.id));
});

test('each spell alternates its own two cues and rapid casts never consume a cue',()=>{
  const book=new Spellbook(records(1,1,1,1,1,1),'cycle'),chants=new Chants();
  let time=0;
  for(const suffix of ['','2',''])for(const id of ids){
    const magic=book.next();
    const cast=t=>chants.pick('cast',{magic,spell:'icicle',combo:1},{time:t});
    assert.equal(cast(time).id,id+suffix);
    assert.equal(cast(time+.05),undefined);
    time+=1.5;
  }
  chants.reset(true);
  assert.equal(chants.pick('cast',{magic:book.next(),combo:1},{time:0}).id,'wing');
});

test('praise takes its turn, manual skills stay audible and the boss finisher wins',()=>{
  const magic=new Spellbook(records(0,0,0,0,0,1)).next();
  for(const id of ['wall','blizzard','bomb']){
    const chants=new Chants();
    const cast=(time,combo,defeat=false)=>chants.pick('cast',{magic,combo,defeat},{time,boss:true});
    assert.equal(cast(0,1).id,'dragon');
    assert.equal(cast(.1,3).kind,'praise');
    assert.equal(cast(2,4).id,'dragon2');
    assert.equal(chants.pick(id,null,{time:2.1}).id,id);
    assert.equal(cast(2.2,5),undefined);
    assert.equal(cast(2.3,7),undefined);
    assert.equal(cast(2.4,11,true).id,'finish');
  }
});

test('fast review advances every correct letter without extra voices or a town reward',()=>{
  const book=new Spellbook(records(0,1,0,0,2)),chants=new Chants();
  const stage={...chapters[0],index:-1,keys:'FJ',count:8,boss:'FJF'};
  const attacks=[],spoken=[];
  const game=new Battle(stage,(type,data)=>{
    if(type!=='cast')return;
    if(!(game.boss&&data.defeat)){
      data.magic=book.next();
      attacks.push(data.magic.id);
    }
    const cue=chants.pick(type,data,game);
    if(cue)spoken.push(cue.id);
  });
  for(let i=0;i<game.total;i++){
    assert.ok(game.type(game.letter));
    game.tick(.045);
  }
  assert.equal(game.finished,true);
  assert.deepEqual(attacks,Array(5).fill(['ring','rose']).flat());
  assert.equal(spoken.length,3);
  assert.equal(spoken[0],'ring');
  assert.match(spoken[1],/^praise/);
  assert.equal(spoken[2],'finish');
  assert.equal(book.unlock(stage.index),undefined);
  assert.deepEqual(book.learned.map(s=>s.id),['ring','rose']);
  assert.equal(book.choice,'cycle');
});
