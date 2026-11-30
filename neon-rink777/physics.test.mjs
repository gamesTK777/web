import assert from 'node:assert/strict';
import test from 'node:test';
import {activateSkill, advanceMallet, availableSkillTier, clampMallet, cpuTarget, cpuWantsSkill, createCPU, createMatch,
  DT, normalizeRule, normalizeSize, SIZES, stepMatch, TABLE} from './physics.mjs';

const {width, height, puckRadius, malletRadius, maxMalletSpeed, maxPuckSpeed, goalWidth} = TABLE;
const magnitude = v => Math.hypot(v.vx, v.vy);
function play(state, frames, input) {
  for (let i = 0; i < frames; ++i) stepMatch(state, input?.(state, i));
}
function northShot(x = width / 2, y = 280, vx = 0, vy = -maxPuckSpeed) {
  const state = createMatch();
  state.phase = 'play';
  Object.assign(state.puck, {x, y, vx, vy});
  state.mallets[1].x = 32;
  return state;
}

test('opposing mallets share diagonal speed limits, stay in their own halves, and release stops them', () => {
  const state = createMatch();
  const positions = state.mallets.map(m => ({...m}));
  const goals = [{x: width, y: 0}, {x: 0, y: height}];
  stepMatch(state, goals);
  state.mallets.forEach((m, i) => {
    assert.ok(m.x !== positions[i].x && m.y !== positions[i].y);
    assert.ok(Math.abs(magnitude(m) - maxMalletSpeed) < .001);
    const predicted = advanceMallet(positions[i], goals[i], i);
    assert.deepEqual(predicted, m);
  });
  play(state, 200, () => goals);
  state.mallets.forEach((m, i) => {
    assert.deepEqual({x: m.x, y: m.y}, clampMallet(i, goals[i].x, goals[i].y));
  });
  const atRelease = state.mallets.map(m => ({...m, vx: 0, vy: 0}));
  stepMatch(state, [{x:Infinity, y:0}, null]);
  assert.deepEqual(state.mallets, atRelease);
});

test('the first touch starts play, light pushes stay light and an offset fast sweep shoots diagonally', () => {
  const soft = createMatch();
  const hard = createMatch();
  for (const state of [soft, hard]) {
    state.mallets[0].x -= 18;
    state.mallets[0].y = state.puck.y + malletRadius + puckRadius + 8;
  }
  play(soft, 28, state => [{x: state.mallets[0].x, y: state.mallets[0].y - 87 * DT}]);
  play(hard, 8, () => [{x: 242, y: 468}]);
  assert.equal(soft.phase, 'play');
  assert.equal(hard.phase, 'play');
  assert.ok(soft.puck.vy < 0 && soft.puck.vx > 0 && magnitude(soft.puck) < 250);
  assert.ok(hard.puck.vy < 0 && hard.puck.vx > 250 && magnitude(hard.puck) > 1100);
  const hit = hard.events.find(e => e.type === 'hit');
  assert.equal(hit?.side, 0);
  assert.ok(hit.impact > 400);
  assert.equal(hard.events.filter(e => e.type === 'serve').length, 1);
});

test('continuous wall contact banks a fast puck into the opposite goal', () => {
  const state = northShot(130, 620, -942, -1400);
  play(state, 85);
  assert.deepEqual(state.score, [1, 0]);
  assert.deepEqual(state.events.map(e => e.type), ['wall', 'goal']);
  const [bank, goal] = state.events;
  assert.equal(bank.x, 0);
  assert.ok(goal.x > width / 2 && goal.x < (width + goalWidth) / 2);
  assert.equal(goal.y, 0);
});

test('inside posts score once, the rounded post and outside rail reject high-speed shots', () => {
  const post = (width - goalWidth) / 2;
  const inside = northShot(post + puckRadius + TABLE.postRadius + 1);
  const paint = northShot(post + 7);
  const outside = northShot(post - 23);
  for (const s of [inside, paint, outside]) play(s, 60);
  assert.deepEqual(inside.score, [1, 0]);
  assert.equal(inside.events.filter(e => e.type === 'goal').length, 1);
  assert.deepEqual(paint.score, [0, 0]);
  assert.ok(paint.events.some(e => e.type === 'post'));
  assert.deepEqual(outside.score, [0, 0]);
  assert.ok(outside.events.some(e => e.type === 'wall'));
  play(inside, 120);
  assert.equal(inside.phase, 'serve');
  assert.equal(inside.serveSide, 1);
  assert.ok(inside.puck.y < height / 2);
  assert.equal(magnitude(inside.puck), 0);
  assert.deepEqual(inside.score, [1, 0]);
});

test('the deciding goal locks the match after a one-second celebration', () => {
  const state = northShot();
  state.score[0] = TABLE.targetScore - 1;
  play(state, 50);
  assert.equal(state.phase, 'goal');
  assert.equal(state.winner, 0);
  assert.deepEqual(state.score, [TABLE.targetScore, 0]);
  const previousId = state.eventId;
  play(state, 180);
  assert.equal(state.phase, 'finished');
  assert.deepEqual(state.score, [TABLE.targetScore, 0]);
  assert.equal(state.eventId, previousId);
});

test('holding a puck in a corner cannot push it through the rails or award an accidental point', () => {
  const state = createMatch();
  state.phase = 'play';
  Object.assign(state.puck, {x: puckRadius, y: height - puckRadius, vx: 0, vy: 0});
  Object.assign(state.mallets[0], {x:72, y: height - 65});
  const targets = [{x:0, y:height}, null];
  for (let i = 0; i < 270; ++i) {
    stepMatch(state, targets);
    assert.ok(state.puck.y <= height - puckRadius + .001);
    assert.ok(state.puck.x >= puckRadius - .001);
  }
  assert.equal(state.phase, 'serve');
  assert.equal(state.serveSide, 0);
  assert.deepEqual(state.score, [0, 0]);
});

test('all difficulties react at different intervals and can serve without accessing the other half', () => {
  const velocity = [];
  for (const difficulty of ['easy', 'normal', 'hard']) {
    const s = createMatch({firstServe:1});
    const cpu = createCPU(difficulty);
    assert.equal(cpuTarget(s, cpu), null);
    let firstMovement, firstServe;
    for (let i = 0; i < 240; ++i) {
      stepMatch(s, [null, cpuTarget(s, cpu)]);
      if (magnitude(s.mallets[1]) > 1 && firstMovement === undefined)
        firstMovement = s.tick;
      const serve = s.events.find(e => e.type === 'serve');
      if (serve) { firstServe = serve; break; }
      assert.ok(s.mallets[1].y <= height / 2 - malletRadius);
      assert.ok(magnitude(s.mallets[1]) <= maxMalletSpeed + .001);
    }
    assert.equal(firstServe?.side, 1);
    velocity.push({firstMovement, speed:firstServe.speed});
  }
  assert.ok(velocity[0].firstMovement > velocity[1].firstMovement && velocity[1].firstMovement > velocity[2].firstMovement);
  assert.ok(velocity[0].speed < velocity[1].speed && velocity[1].speed < velocity[2].speed);
});

test('hard CPU deliberately banks around a central defender using the same rails', () => {
  const state = createMatch({firstServe:1});
  const cpu = createCPU('hard');
  play(state, 260, s => [null, cpuTarget(s, cpu)]);
  assert.deepEqual(state.score, [0, 1]);
  assert.deepEqual(state.events.map(e => e.type), ['serve', 'hit', 'wall', 'goal']);
  assert.ok(state.events[2].x === 0 || state.events[2].x === width);
  assert.ok(state.events[1].speed <= maxPuckSpeed);
});

test('chosen mallet sizes affect both reachable boundaries and swept collision', () => {
  assert.equal(normalizeRule('unknown'), 'classic');
  assert.equal(normalizeSize('__proto__'), 'medium');
  const state = createMatch({sizes: ['small', 'large']});
  stepMatch(state, [{x:width,y:0},{x:0,y:height}]);
  assert.equal(state.mallets[0].radius, 22);
  assert.equal(state.mallets[1].radius, 35);
  state.mallets.forEach(m => assert.ok(Math.abs(magnitude(m) - SIZES[m.size].speed) < .01));
  play(state, 150, () => [{x:width,y:0},{x:0,y:height}]);
  assert.deepEqual({x:state.mallets[0].x,y:state.mallets[0].y}, {x:width-22,y:height/2+22});
  assert.deepEqual({x:state.mallets[1].x,y:state.mallets[1].y}, {x:35,y:height/2-35});
  for (const size of ['small', 'large']) {
    const rim = createMatch({sizes: [size]});
    rim.mallets[0].x -= 47;
    play(rim, 50, () => [{x:rim.mallets[0].x,y:height/2}]);
    assert.equal(rim.events.some(e => e.type === 'hit'), size === 'large');
  }
});

test('meter grows through hits and goals conceded and arms the highest affordable tier', () => {
  const warm = createMatch({rule:'skill'}), ordinary = createMatch();
  warm.mallets[1].x = 32;
  play(warm, 90, () => [{x:260,y:470}]);
  assert.ok(warm.skill[0].charge >= 33);
  assert.equal(warm.skill[1].charge, 60);
  const charged = createMatch({rule:'skill'});
  stepMatch(charged);
  assert.equal(activateSkill(charged,0), false);
  charged.skill[0].charge = ordinary.skill[0].charge = 248;
  assert.equal(activateSkill(ordinary,0), false);
  assert.equal(activateSkill(charged,0), true);
  assert.equal(activateSkill(charged,0), false);
  assert.equal(charged.skill[0].charge, 48);
  assert.equal(charged.skill[0].tier, 2);
  assert.deepEqual([99,100,199,200,299,300,301].map(availableSkillTier), [0,1,1,2,2,3,3]);
});

function shootTier(tier, defenderX = 260) {
  const state = createMatch({rule:'skill'});
  state.skill[0].charge = 100 * tier;
  state.mallets[1].x = defenderX;
  assert.equal(activateSkill(state,0),true);
  play(state,18,() => [{x:260,y:468}]);
  assert.equal(state.phase,'play');
  assert.equal(state.puck.skillTier,tier);
  return state;
}

test('stop curve holds the puck for visible ticks, curves and scores through the opposite goal edge', () => {
  const state = shootTier(1,35), puck = state.puck, {x,y,holdUntil} = puck;
  assert.ok((holdUntil-state.tick)*DT >= .30 && (holdUntil-state.tick)*DT <= .35);
  play(state,holdUntil-state.tick-1,() => [{x:260,y:468}]);
  assert.deepEqual([puck.x,puck.y,puck.vx,puck.vy],[x,y,0,0]);
  stepMatch(state);
  assert.equal(state.events.at(-1).type,'release');
  assert.ok(puck.vx < 0 && puck.vy < 0);
  play(state,42,() => [{x:260,y:468}]);
  assert.ok(puck.vx > 150 && puck.x < x && puck.y < y);
  play(state,50,() => [{x:260,y:468}]);
  assert.deepEqual(state.score,[1,0]);
  assert.ok(state.events.at(-1).x > 307 && state.events.at(-1).x < 326);
});

test('a defender can physically counter a held puck, cancels its curve and caps the bonus', () => {
  const state = createMatch({rule:'skill'});
  state.phase = 'play';
  state.skill[0].charge = 100;
  state.skill[1].charge = 299;
  state.mallets[0].y = 480;
  state.mallets[1].y = 380;
  state.puck.y = 432;
  activateSkill(state,0);
  stepMatch(state,[{x:260,y:468}]);
  assert.ok(state.puck.holdUntil > state.tick);
  play(state,3,() => [null,{x:260,y:412}]);
  const counter = state.events.find(event => event.type === 'counter');
  assert.equal(counter?.side,1);
  assert.equal(counter.tier,1);
  assert.equal(counter.gain,1);
  assert.equal(state.skill[1].charge,300);
  assert.equal(state.puck.guide,null);
  assert.equal(state.puck.holdUntil,0);
  play(state,42);
  assert.ok(!state.events.some(event => event.type === 'release'));
});

test('split generates two real lanes and only the first scoring puck counts', () => {
  const state = shootTier(2);
  const [primary,left,right] = state.pucks;
  assert.equal(new Set(state.pucks.map(p => p.id)).size,3);
  assert.ok(left.x < primary.x && primary.x < right.x && left.vy < 0 && right.vy < 0);
  assert.equal(state.events.find(e => e.type === 'split').count,3);
  play(state,90);
  assert.deepEqual(state.score,[1,0]);
  const goal = state.events.find(e => e.type === 'goal');
  assert.ok(goal.puckId !== primary.id);
  assert.equal(state.pucks.length,1);
  play(state,120);
  assert.equal(state.phase,'serve');
  assert.ok(![primary.id,left.id,right.id].includes(state.puck.id));
  assert.deepEqual(state.score,[1,0]);
});

test('cross storm generates genuine banks and releases two crossing pucks on different ticks', () => {
  const state = shootTier(3);
  const hooks = state.pucks.filter(p => p.holdUntil);
  assert.equal(state.pucks.length,5);
  assert.equal(hooks.length,2);
  assert.ok(hooks.every(p => p.vx === 0 && p.holdVx !== 0));
  assert.ok(hooks[0].holdVx > 0 && hooks[1].holdVx < 0);
  assert.notEqual(hooks[0].holdUntil,hooks[1].holdUntil);
  play(state,59);
  const releases = state.events.filter(e => e.type === 'release');
  const banks = state.events.filter(e => e.type === 'wall' && e.tier === 3 && (e.x === 0 || e.x === width));
  assert.equal(releases.length,2);
  assert.equal(banks.length,2);
  assert.ok(releases[1].tick > releases[0].tick + 15);
});

test('only inactive skill extras clear when their lifetime runs out', () => {
  const state = shootTier(2), [primary,idle,live] = state.pucks;
  Object.assign(primary,{x:85,y:250,vx:0,vy:0});
  Object.assign(idle,{x:95,y:340,vx:0,vy:0,cleanupAfter:state.tick+144});
  Object.assign(live,{x:400,y:540,vx:250,vy:0,cleanupAfter:state.tick+144,skillTier:0});
  play(state,148);
  assert.deepEqual(state.pucks.map(p => p.id),[primary.id,live.id]);
  assert.equal(state.phase,'play');
});

test('arming expires after five seconds and the CPU arms only when a useful contact is close', () => {
  const state = createMatch({rule:'skill',firstServe:1});
  const cpu = createCPU('normal');
  state.skill[1].charge = 100;
  assert.equal(cpuWantsSkill(state,cpu),false);
  state.mallets[1].y = state.puck.y - 56;
  assert.equal(cpuWantsSkill(state,cpu),true);
  assert.equal(activateSkill(state,1),true);
  play(state,600);
  assert.ok(state.skill[1].armedUntil <= state.tick);
  play(state,9,() => [null,{x:260,y:390}]);
  assert.ok(state.events.some(e => e.type === 'hit'));
  assert.ok(!state.events.some(e => e.type === 'skill'));
});

function enterRush(score = [3,0], scorer = 0) {
  const state = createMatch({rule:'rush'});
  state.phase = 'play';
  state.score = score;
  Object.assign(state.puck,{x:260,y:scorer===0?-10:height+10,vx:0,vy:scorer===0?-920:920});
  stepMatch(state);
  assert.equal(state.phase,'goal');
  play(state,120);
  assert.equal(state.phase,'rush');
  return state;
}

test('rush starts once for either side at four, rolls six separate pucks and ends on time without free points', () => {
  for (const [score,side] of [[[3,0],0],[[0,3],1]]) {
    const state = enterRush(score,side);
    const points = state.score.slice();
    assert.deepEqual(state.pucks.map(puck => puck.id),[1,2,3,4,5,6]);
    assert.equal(state.events.at(-1).count,6);
    assert.ok(state.pucks.filter(puck => puck.vy > 0).length === 3);
    assert.ok(state.pucks.filter(puck => puck.vy < 0).length === 3);
    play(state,state.rushUntil-state.tick);
    assert.equal(state.phase,'serve');
    assert.deepEqual(state.score,points);
    assert.equal(state.pucks.length,1);
    assert.equal(state.serveSide,1-side);
    state.phase='play';
    Object.assign(state.puck,{x:260,y:side===0?-10:height+10,vx:0,vy:side===0?-920:920});
    play(state,121);
    assert.equal(state.phase,'serve');
    assert.equal(state.events.filter(e => e.type==='rush').length,1);
  }
});

test('rush removes just the scored puck and resolves a race for seven by first contact time', () => {
  const state = enterRush([3,3]);
  const [first,second] = state.pucks;
  Object.assign(first,{x:222,y:-10,vx:0,vy:-920});
  stepMatch(state);
  assert.deepEqual(state.score,[5,3]);
  assert.equal(state.phase,'rush');
  assert.deepEqual(state.pucks.map(p => p.id),[2,3,4,5,6]);
  assert.equal(state.puck,second);
  assert.equal(state.events.at(-1).puckId,first.id);
  state.score = [6,6];
  Object.assign(second,{x:222,y:-10,vx:0,vy:-800});
  Object.assign(state.pucks[1],{x:294,y:height+11,vx:0,vy:920});
  stepMatch(state);
  assert.deepEqual(state.score,[6,7]);
  assert.equal(state.phase,'goal');
  assert.equal(state.winner,1);
  assert.equal(state.pucks.length,1);
  play(state,122);
  assert.equal(state.phase,'finished');
  assert.equal(state.events.filter(e=>e.type==='goal').length,3);
});

test('a trailing player can turn a 4–2 score into a lead through ordinary rush contacts', () => {
  const state = enterRush([3,2]);
  const opponents = [createCPU('easy',0),createCPU('hard',1)];
  play(state,Math.round(15 / DT), s => opponents.map(cpu => cpuTarget(s, cpu)));
  assert.deepEqual(state.score,[5,6]);
});
