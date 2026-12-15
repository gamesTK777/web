import test from 'node:test';
import assert from 'node:assert/strict';
import { Soundtrack } from './score.mjs';

function fixture() {
  const starts=[], stops=[];
  const sound=new Soundtrack();
  sound.ctx={
    currentTime:0, state:'running',
    createGain:()=>({gain:{value:0},connect(){}}),
    createBufferSource:()=>({
      connect(){}, disconnect(){},
      start(at,offset){starts.push({at,offset,loop:this.loop});},
      stop(){stops.push(true);}
    })
  };
  // No browser audio device in Node. Resume the mock's already running context.
  sound.unlock=()=>sound.startMusic();
  return {sound,starts,stops};
}

test('loading music during pause and resuming while decoding never starts overlapping loops', async () => {
  const {sound,starts}=fixture();
  const ready=Promise.withResolvers();
  sound.loading=ready.promise;
  sound.play();
  sound.pause();
  ready.resolve({duration:82});
  await ready.promise;
  assert.equal(starts.length,0);
  sound.record=null;
  sound.play();
  sound.play();
  await ready.promise;
  assert.deepEqual(starts,[{at:0,offset:0,loop:true}]);
});

test('chapter changes keep the loop, mute and pause preserve position, replay rewinds', () => {
  const {sound,starts,stops}=fixture();
  sound.record={duration:82};
  sound.play();
  sound.ctx.currentTime=86;
  sound.play();
  sound.mute(true);
  assert.equal(stops.length,1);
  sound.ctx.currentTime=90;
  sound.mute(false);
  sound.ctx.currentTime=92;
  sound.pause();
  sound.ctx.currentTime=100;
  sound.play();
  sound.pause(true);
  sound.play();
  assert.deepEqual(starts.map(s=>s.offset),[0,4,6,0]);
});
