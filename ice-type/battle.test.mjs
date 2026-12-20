import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Battle, chapters, finger, fingers, skills } from './battle.mjs';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function play(stage=chapters[0], random=()=>.42) {
  const events=[];
  const game=new Battle(stage,(type,data)=>events.push({type,data}),random);
  return {game, events, of:type=>events.filter(e=>e.type===type).map(e=>e.data)};
}
function correct(g,n=1) {
  for(let i=0;i<n;i++) assert.equal(g.type(g.letter),true);
}
function wrong(g) {
  assert.equal(g.type(g.letter==='A'?'B':'A'),false);
}
function launch(g) {
  // Step the simulation with bounded, normal-sized intervals.
  for(let i=0;i<300 && !g.shot;i++) g.tick(.05);
  assert.equal(g.shot?.unit,g.target);
}
function land(g) {
  assert.ok(g.shot);
  const frames=Math.ceil(g.shot.duration/.05)+1;
  for(let i=0;i<frames && g.shot;i++) g.tick(.05);
  assert.equal(g.shot,null);
}

test('home positions and finger guidance cover all three QWERTY rows',()=>{
  assert.equal(fingers.length,8);
  for (const [keys,mapping] of [
    ['QWERTYUIOP',[0,1,2,3,3,4,4,5,6,7]],
    ['ASDFGHJKL', [0,1,2,3,3,4,4,5,6]],
    ['ZXCVBNM',   [0,1,2,3,3,4,4]]
  ]) assert.deepEqual([...keys].map(finger),mapping);
  assert.deepEqual(new Set(chapters[0].keys),new Set('FJ'));
  assert.deepEqual(new Set(chapters.at(-1).keys),new Set(alphabet));
  assert.deepEqual(new Set(chapters.slice(0,-1).flatMap(s=>[...s.keys])),new Set(alphabet));
});

test('each lesson deals its full key set and only asks familiar letters at the boss',()=>{
  for(const stage of chapters) {
    assert.match(stage.boss,/^[A-Z]{2,4}$/);
    for(const key of stage.boss) assert.ok(stage.keys.includes(key));
    // Exercise both ends of the shuffled pool, including a repeat at a refill.
    for (const value of [0,.5,.999999]) {
      const {game:g}=play(stage,()=>value);
      assert.equal(g.queue.length,stage.count);
      assert.deepEqual(new Set(g.queue),new Set(stage.keys));
      for(const key of g.queue) {
        assert.match(key,/^[A-Z]$/);
        assert.equal(g.letter,key);
        assert.ok(g.units.length>=1 && g.units.length<=3);
        correct(g);
      }
      assert.equal(g.boss,true);
    }
  }
});

test('a miss preserves the target, score and charge; other keys are ignored',()=>{
  const {game:g,of}=play();
  correct(g,3);
  const {target,score,power,letter}=g;
  for(const key of ['Enter',' ','1','FJ','']) assert.equal(g.type(key),false);
  assert.equal(g.miss,0);
  assert.equal(g.combo,3);
  wrong(g);
  wrong(g);
  assert.deepEqual(g.wrong,new Set([letter]));
  assert.equal(g.miss,2);
  assert.equal(g.accuracy,60);
  assert.equal(g.combo,0);
  assert.equal(g.max,3);
  assert.equal(g.target,target);
  assert.equal(g.score,score);
  assert.equal(g.power,power);
  assert.equal(g.progress,3);
  assert.equal(of('miss').length,2);
  correct(g);
  assert.equal(g.progress,4);
  assert.equal(g.combo,1);
});

test('successful letters unlock each tier once, vary spells and cap charge',()=>{
  const {game:g,of}=play();
  assert.equal(g.use(0),false);
  assert.equal(g.power,0);
  correct(g,2);
  assert.equal(g.power,skills[0].cost);
  assert.equal(g.use(2),false);
  assert.equal(g.power,skills[0].cost);
  correct(g,2);
  assert.ok(g.power>=skills[1].cost && g.power<skills[2].cost);
  correct(g,4);
  assert.equal(g.power,100);
  assert.deepEqual(of('charge'),[0,1,2]);
  assert.deepEqual(new Set(of('cast').map(c=>c.spell)),new Set(['icicle','blizzard','storm']));
  assert.equal(of('cast').length,g.correct);
  assert.equal(g.stars,0);
});

test('wall can intercept a shot already in flight and protects exactly twice',()=>{
  const {game:g,of}=play();
  correct(g,2);
  launch(g);
  assert.equal(g.hearts,3);
  assert.equal(g.use(0),true);
  assert.equal(g.power,0);
  assert.equal(g.shield,2);
  correct(g,2);
  const before=g.power;
  assert.equal(g.use(1),false);
  assert.equal(g.power,before);
  land(g);
  assert.equal(g.shield,1);
  launch(g);land(g);
  assert.equal(g.shield,0);
  assert.equal(g.hearts,3);
  launch(g);land(g);
  assert.equal(g.hearts,2);
  assert.equal(of('wall').length,1);
  assert.equal(of('blocked').length,2);
  assert.equal(of('hurt').length,1);
});

test('a slow beginner receives a rescue without losing letters or points',()=>{
  const {game:g,of}=play();
  correct(g);
  const {target,letter,power,score,progress}=g;
  for(let i=0;i<3;i++){launch(g);land(g);}
  assert.equal(of('rescue').length,1);
  assert.equal(g.hearts,3);
  assert.equal(g.shield,2);
  assert.equal(g.target,target);
  assert.deepEqual([g.letter,g.power,g.score,g.progress],[letter,power,score,progress]);
  correct(g);
  assert.equal(g.progress,progress+1);
});

test('auto skills remove only the front group and cancel an incoming attack',()=>{
  for(const [hits,skill,count,event] of [[4,2,2,'blizzard'],[6,3,3,'bomb']]) {
    const {game:g,of}=play(chapters.at(-1));
    correct(g,hits);
    const front=g.units.slice(0,count);
    const before=g.power;
    launch(g);
    assert.equal(g.use(0),true);
    assert.deepEqual(of(event)[0].removed,front);
    assert.equal(g.shot,null);
    assert.equal(g.threat,0);
    assert.equal(g.power,before-skills[skill-1].cost);
    assert.equal(g.progress,hits+count);
    assert.equal(g.letter,g.queue[hits+count]);
    assert.equal(g.correct,hits);
    assert.equal(g.use(skill),false);
    for(let i=0;i<40;i++)g.tick(.05);
    assert.equal(g.hearts,3);
    assert.equal(g.threat,0);
    assert.equal(of(event).length,1);
  }
});

test('each stage launches its own boss move and automatically parries only the opener',()=>{
  const roster=[
    ['風車の広場','カゼマル','つむじ風','wind'],
    ['夕やけの橋','バルカン船長','はずむ大砲','cannon'],
    ['時計台の町','クロックル','時のはぐるま','clock'],
    ['星あかり市場','ステラ','流れ星の雨','stars'],
    ['雪の王宮','レオグラン','こおりの大地','quake'],
    ['オーロラの城','ルミナドラ','にじのブレス','prism']
  ];
  assert.equal(chapters.length,roster.length);
  for(const [i,stage] of chapters.entries()) {
    const {game:g,of}=play(stage);
    correct(g,stage.count);
    const boss=g.target;
    const {name,move,pattern,art,flight}=boss.rival;
    assert.deepEqual([stage.name,name,move,pattern],roster[i]);
    assert.equal(art,'boss-'+(i+1));
    assert.equal(g.use(1),true);
    const score=g.score;
    launch(g);
    assert.equal(of('throw')[0],boss);
    assert.equal(g.shot.opening,true);
    assert.equal(g.shot.duration,flight);
    land(g);
    assert.equal(of('parried').length,1);
    assert.equal(of('blocked').length,0);
    assert.deepEqual([g.hearts,g.score,g.shield],[3,score,2]);

    for(const expected of [[3,score+75,1],[3,score+150,0],[2,score+150,0]]) {
      launch(g);
      assert.equal(g.shot.opening,false);
      assert.equal(g.shot.duration,flight);
      land(g);
      assert.deepEqual([g.hearts,g.score,g.shield],expected);
    }
    assert.equal(of('parried').length,1);
    assert.equal(of('blocked').length,2);
    assert.equal(of('hurt').length,1);
  }
});

test('a bomb cancels the final robber attack but preserves the new boss opener',()=>{
  const {game:g,of}=play();
  correct(g,g.stage.count-1);
  assert.equal(g.units.length,1);
  launch(g);
  assert.equal(g.use(3),true);
  assert.equal(g.shot,null);
  assert.equal(of('bomb')[0].removed.length,1);
  assert.equal(of('boss').length,1);
  assert.equal(g.boss,true);
  assert.equal(g.progress,g.stage.count);
  assert.equal(g.bossIndex,0);
  assert.equal(g.finished,false);
  launch(g);
  assert.equal(g.shot.opening,true);
  land(g);
  assert.equal(of('parried').length,1);
  assert.equal(g.hearts,3);
});

test('spells cancel a pending opener or a later live attack without a delayed hit',()=>{
  for(const skill of [2,3]) for(const inFlight of [false,true]) {
    const {game:g,of}=play(chapters.at(-1));
    correct(g,g.stage.count);
    if(inFlight) {
      launch(g);land(g);
      launch(g);
      assert.equal(g.shot.opening,false);
    }
    const throws=of('throw').length;
    assert.equal(g.use(skill),true);
    assert.equal(g.opening,false);
    assert.equal(g.shot,null);
    for(let i=0;i<90;i++) g.tick(.05);
    assert.equal(of('throw').length,throws);
    assert.equal(of('parried').length,inFlight?1:0);
    assert.equal(g.hearts,3);
    assert.equal(g.bossIndex,0);
    launch(g);
    assert.equal(g.shot.opening,false);
    land(g);
    assert.equal(g.hearts,2);
  }
});

test('boss spells interrupt the attack but never substitute for letters',()=>{
  for(const [skill,event] of [[2,'blizzard'],[3,'bomb']]) {
    const {game:g,of}=play(chapters.at(-1));
    correct(g,g.stage.count);
    const boss=g.target;
    correct(g);
    launch(g);
    assert.equal(g.use(skill),true);
    assert.equal(g.shot,null);
    assert.deepEqual(of(event)[0],{removed:[],boss:true});
    assert.equal(g.target,boss);
    assert.equal(g.bossIndex,1);
    assert.equal(g.letter,g.stage.boss[1]);
    wrong(g);
    assert.equal(g.bossIndex,1);
    correct(g,g.stage.boss.length-1);
    assert.equal(g.finished,true);
    assert.equal(g.correct,g.total);
    assert.equal(of('win').length,1);
  }
});

test('finishing before the opening move cancels it without any later impact',()=>{
  for(const stage of chapters) {
    const {game:g,events,of}=play(stage);
    correct(g,g.total);
    assert.equal(g.finished,true);
    assert.equal(of('throw').length,0);
    assert.equal(g.opening,false);
    assert.equal(g.shot,null);
    assert.equal(events.at(-1).type,'win');
    const count=events.length;
    for(let i=0;i<300;i++) g.tick(.05);
    assert.equal(events.length,count);
    assert.equal(g.hearts,3);
  }
});

test('all chapters clear once; a finished battle ignores attacks, typing and skills',()=>{
  for(const stage of chapters) {
    const {game:g,of}=play(stage);
    assert.equal(g.total,stage.count+stage.boss.length);
    for(const [i,key] of [...g.queue,...stage.boss].entries()) {
      assert.equal(g.finished,false);
      assert.equal(g.progress,i);
      assert.equal(g.letter,key);
      assert.equal(g.boss,i>=stage.count);
      if(i===g.total-1) launch(g);
      assert.equal(g.type(key),true);
    }
    assert.deepEqual(of('cast').slice(stage.count).map(c=>c.defeat),
      [...stage.boss].map((_,i)=>i===stage.boss.length-1));
    assert.equal(g.stars,3);
    assert.equal(g.progress,g.total);
    assert.equal(g.letter,'');
    assert.equal(g.shot,null);
    assert.equal(g.units.length,0);
    const score=g.score;
    assert.equal(g.type('F'),false);
    assert.equal(g.use(3),false);
    g.tick(30);
    assert.equal(g.hearts,3);
    assert.equal(g.score,score);
    assert.equal(of('boss').length,1);
    assert.equal(of('win').length,1);
  }
});

test('all 18 runners keep their town, atlas row and attack timing when the line advances',()=>{
  const moves=[
    [['leaf',1.12],['pollen',1.23],['acorn',1.29]],
    [['bubble',1.31],['anchor',1.16],['hoop',1.11]],
    [['needle',1.25],['spring',1.14],['chime',1.22]],
    [['moon',1.28],['candy',1.26],['card',1.15]],
    [['snowball',1.36],['rose',1.19],['shield',1.18]],
    [['bolt',1.09],['ribbon',1.28],['meteor',1.34]]
  ];
  assert.equal(chapters.length,moves.length);
  for(const [i,stage] of chapters.entries()) {
    assert.equal(stage.band.length,3);
    for(const [row,[pattern,flight]] of moves[i].entries()) {
      const {game:g,of}=play(stage);
      correct(g,3+row); // Test the refilled line, with enough charge for a wall.
      const actor=g.target;
      assert.equal(actor.member,stage.band[row]);
      assert.deepEqual([actor.kind,actor.member.row,actor.member.art,actor.member.pattern,actor.member.flight],
        [row,row,'band-'+(i+1),pattern,flight]);

      launch(g);
      assert.equal(g.shot.duration,flight);
      assert.equal(g.shot.opening,false);
      land(g);
      assert.equal(g.hearts,2);
      assert.equal(of('hurt').length,1);

      launch(g);
      const shot=g.shot;
      assert.equal(g.use(1),true);
      correct(g);
      assert.equal(of('cast').at(-1).unit,actor);
      assert.equal(of('throw').at(-1),actor);
      assert.equal(g.target.member,stage.band[(row+1)%3]);
      assert.equal(g.shot,shot);
      assert.equal(shot.unit,actor);
      const score=g.score;
      land(g);
      assert.deepEqual([g.hearts,g.shield,g.score],[2,1,score+75]);
      assert.equal(of('blocked').length,1);
    }
  }
});

test('a bomb removes one of each local runner and refills with fresh actors from the same band',()=>{
  for(const stage of chapters) {
    const {game:g,of}=play(stage);
    correct(g,6);
    launch(g);
    const shooter=g.shot.unit;
    assert.equal(g.use(3),true);
    const {removed}=of('bomb')[0];
    assert.equal(removed[0],shooter);
    assert.deepEqual(removed.map(u=>u.member),stage.band);
    assert.equal(g.shot,null);
    assert.deepEqual(g.units.map(u=>u.member),stage.band.slice(0,stage.count-9));
    assert.ok(g.units.every(u=>!removed.includes(u)));
    // Wait through the bomb's ten-second grace period before the normal attack timer.
    for(let i=0;i<200;i++)g.tick(.05);
    assert.equal(g.shot,null);
    launch(g);
    assert.notEqual(g.shot.unit,shooter);
    assert.equal(of('hurt').length,0);
  }
});

test('typing the final letter clears an earlier runner shot without spending a wall at the boss',()=>{
  for(const stage of chapters) {
    const {game:g,of}=play(stage);
    correct(g,stage.count-2);
    assert.equal(g.use(1),true);
    launch(g);
    const shot=g.shot;
    correct(g);
    assert.equal(g.shot,shot);
    correct(g);
    assert.equal(g.shot,null);
    assert.equal(g.target.rival,stage.rival);
    const score=g.score;
    launch(g);
    assert.equal(g.shot.opening,true);
    land(g);
    assert.deepEqual([g.score,g.hearts,g.shield],[score,3,2]);
    assert.deepEqual([of('hurt').length,of('blocked').length,of('parried').length],[0,0,1]);
  }
});
