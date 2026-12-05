import test from 'node:test';
import assert from 'node:assert/strict';
import {GamepadInput} from './gamepad.mjs';

function pad({id = 'controller', mapping = 'standard', buttons = [], x = 0, y = 0, connected = true, analog = {}} = {}) {
  return {id, mapping, connected, axes: [x, y], buttons: Array.from({length: 17}, (_, index) => ({
    pressed: buttons.includes(index), value: buttons.includes(index) ? 1 : analog[index] ?? 0,
  }))};
}

test('maps all standard play buttons as one-shots with pause and help priority', () => {
  const input = new GamepadInput();
  assert.deepEqual(input.poll([pad()], 0, 'play'), []);
  for (const [index, expected] of ['rotate', null, 'rotateLeft', 'hold', 'pulse', 'drop', 'avalanche', 'prism', 'help', 'menu'].entries()) {
    const at = index * 1000 + 10;
    const pressed = pad({buttons: [index]});
    assert.deepEqual(input.poll([pressed], at, 'play'), expected ? [expected] : []);
    assert.deepEqual(input.poll([pressed], at + 900, 'play'), []);
    assert.deepEqual(input.poll([pad()], at + 950, 'play'), []);
  }
  assert.deepEqual(input.poll([pad({buttons: [5, 9, 15]})], 11_000, 'play'), ['menu']);
  assert.deepEqual(input.poll([pad({buttons: [5]})], 11_020, 'play'), []);
  assert.deepEqual(input.poll([pad({analog: {6: .82}})], 11_032, 'play'), ['avalanche']);
});

test('D-pad repeats only currently held game directions without catching up after stalled frames', () => {
  const input = new GamepadInput();
  const left = pad({buttons: [14]});
  const both = pad({buttons: [14, 15]});
  const down = pad({buttons: [13]});
  assert.deepEqual(input.poll([pad()], 0, 'play'), []);
  assert.deepEqual(input.poll([left], 10, 'play'), ['left']);
  assert.deepEqual(input.poll([left], 159, 'play'), []);
  assert.deepEqual(input.poll([left], 160, 'play'), ['left']);
  assert.deepEqual(input.poll([left], 1000, 'play'), ['left']);
  assert.deepEqual(input.poll([left], 1010, 'play'), []);
  assert.deepEqual(input.poll([both], 1050, 'play'), []);
  assert.deepEqual(input.poll([left], 1060, 'play'), ['left']);
  assert.deepEqual(input.poll([down], 1070, 'play'), ['down']);
  assert.deepEqual(input.poll([down], 1144, 'play'), []);
  assert.deepEqual(input.poll([down], 1145, 'play'), ['down']);
  assert.deepEqual(input.poll([pad()], 5000, 'play'), []);
  assert.deepEqual(input.poll([pad({buttons: [12]})], 5050, 'play'), []);
});

test('stick dead zone and hysteresis cooperate with D-pad and neutralize opposite sources', () => {
  const input = new GamepadInput();
  const poll = (x, at, buttons = []) => input.poll([pad({x, buttons})], at, 'play');
  assert.deepEqual(poll(0, 0), []);
  assert.deepEqual(poll(.48, 5), []);
  assert.deepEqual(poll(.63, 20), ['right']);
  assert.deepEqual(poll(.48, 170), ['right']);
  assert.deepEqual(poll(.48, 220, [14]), []);
  assert.deepEqual(poll(.48, 240, [15]), ['right']);
  assert.deepEqual(poll(.32, 400), []);
  assert.deepEqual(poll(.48, 500), []);
  assert.deepEqual(poll(-.82, 510), ['left']);
  assert.deepEqual(poll(.82, 525), ['right']);
  assert.deepEqual(input.poll([pad({y: .8})], 540, 'play'), ['down']);
  assert.deepEqual(input.poll([pad({y: .8, buttons: [12]})], 620, 'play'), []);
});

test('reset, first detection, scope transitions and blocked scope require fresh presses', () => {
  const input = new GamepadInput();
  const pressed = pad({buttons: [0]});
  assert.deepEqual(input.poll([pressed], 0, 'menu'), []);
  assert.equal(input.connected, true);
  assert.deepEqual(input.poll([pressed], 1000, 'menu'), []);
  assert.deepEqual(input.poll([pad()], 1005, 'menu'), []);
  assert.deepEqual(input.poll([pressed], 1010, 'menu'), ['confirm']);
  assert.deepEqual(input.poll([pressed], 1015, 'play'), []);
  assert.deepEqual(input.poll([pad({x: .48})], 1020, 'play'), []);
  assert.deepEqual(input.poll([pad({x: .9})], 1030, 'play'), []);
  assert.deepEqual(input.poll([pad()], 1040, 'play'), []);
  assert.deepEqual(input.poll([pressed], 1050, 'play'), ['rotate']);
  input.reset();
  assert.deepEqual(input.poll([pressed], 1055, 'play'), []);
  assert.deepEqual(input.poll([pad()], 1060, 'play'), []);
  assert.deepEqual(input.poll([pressed], 1065, 'blocked'), []);
  assert.deepEqual(input.poll([pressed], 1110, 'play'), []);
  assert.deepEqual(input.poll([pad()], 1115, 'play'), []);
  assert.deepEqual(input.poll([pressed], 1120, 'play'), ['rotate']);
});

test('menus use all directions and exactly one back, confirm, help or start per press', () => {
  const input = new GamepadInput();
  const poll = (time, buttons = [], axes = {}) => input.poll([pad({buttons, ...axes})], time, 'menu');
  assert.deepEqual(poll(0), []);
  assert.deepEqual(poll(10, [12]), ['up']);
  assert.deepEqual(poll(290, [12]), []);
  assert.deepEqual(poll(295, [12]), ['up']);
  assert.deepEqual(poll(320, [13]), ['down']);
  assert.deepEqual(poll(340, [0], {x: .8}), ['right', 'confirm']);
  assert.deepEqual(poll(350, [0], {x: .8}), []);
  assert.deepEqual(poll(380, [0, 1]), ['back']);
  assert.deepEqual(poll(400, [8]), ['help']);
  assert.deepEqual(poll(430, [9]), ['menu']);
});

test('retains a primary standard controller until it disconnects, and distinguishes unsupported devices', () => {
  const input = new GamepadInput();
  const original = pad({id: 'first'}), another = pad({id: 'another', buttons: [0]});
  assert.deepEqual(input.poll([null, original], 0, 'play'), []);
  assert.deepEqual(input.poll([another, original], 5, 'play'), []);
  assert.deepEqual(input.poll([another, pad({id: 'first', buttons: [2]})], 10, 'play'), ['rotateLeft']);
  assert.deepEqual(input.poll([another, pad({id: 'first', connected: false})], 15, 'play'), []);
  assert.equal(input.connected, true);
  assert.deepEqual(input.poll([pad({id: 'another'})], 20, 'play'), []);
  assert.deepEqual(input.poll([another], 25, 'play'), ['rotate']);
  assert.deepEqual(input.poll([pad({mapping: ''})], 30, 'play'), []);
  assert.equal(input.connected, false);
  assert.equal(input.unsupported, true);
  assert.deepEqual(input.poll([], 35, 'play'), []);
  assert.equal(input.unsupported, false);
  assert.deepEqual(input.poll([another], 40, 'play'), []);
  assert.equal(input.connected, true);
});
