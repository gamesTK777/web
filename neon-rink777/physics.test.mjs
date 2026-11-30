import assert from 'node:assert/strict';
import test from 'node:test';
import {advanceMallet, clampMallet, cpuTarget, createCPU, createMatch, DT, stepMatch, TABLE} from './physics.mjs';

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
  const atRelease = state.mallets.map(m => ({x: m.x, y: m.y, vx: 0, vy: 0}));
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
