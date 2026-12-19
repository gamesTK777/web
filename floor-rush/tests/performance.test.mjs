import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Round} from '../rhythm.mjs';
import {splitMix} from '../performance.mjs';

for (const song of ['cherry','orbit','sunrise','switch','bloom']) {
  test(song+' / one playable chart and one isolated sample per key', async()=>{
    const {default:c}=await import('../charts/'+song+'.mjs');
    const {default:bank}=await import('../audio/keys/'+song+'.mjs');
    assert(!['normal','easy','hard'].some(k=>k in c));
    assert.equal(c.beats.length,c.energy.length);
    assert.equal(c.notes.length,c.accents.length);
    assert.equal(c.notes.length,c.parts.length);
    assert.equal(c.notes.length,bank.pitches.length);
    assert.equal(c.notes.length+1,bank.frames.length);
    const last=[-1,-1,-1,-1],events=[];
    let prev=-1;
    for(const [i,[time,lane,len]] of c.notes.entries()){
      assert(time>=prev && time-last[lane]>.33 && time+len<c.duration);
      assert(time===prev || time-prev>.17);
      assert((bank.frames[i+1]-bank.frames[i])*.024>len);
      assert(c.parts[i]>=0 && c.parts[i]<=4);
      last[lane]=time+len;
      prev=time;
      events.push([time,lane,true],[time+(len||.066),lane,false]);
    }
    const hits=[];
    const r=new Round(c,(type,n)=>{if(type==='hit')hits.push(n.index);});
    for(const [t,key,down] of events.sort(([a],[b])=>a-b)){
      if(down)assert(r.press(key,t));
      else r.release(key,t);
    }
    assert.equal(r.finish(),1e6);
    assert.deepEqual(hits,c.notes.map((_,i)=>i));
    assert.equal(new Round(c,()=>{}).finish(),0);
  });
}

for(const sr of [44100,48000]) test('preview and overlapping keys at '+sr+' Hz',()=>{
  const ctx={createBuffer(n,length){
    const channels=Array.from({length:n},()=>new Float32Array(length));
    return {length,duration:length/sr,sampleRate:sr,numberOfChannels:n,
      getChannelData:i=>channels[i],copyToChannel:(x,i)=>channels[i].set(x)};
  }};
  const mix=ctx.createBuffer(2,16*sr);
  const bank=ctx.createBuffer(1,Math.floor(.072*sr));
  const hits=bank.getChannelData(0);
  hits[Math.round(.008*sr)]=.25;
  hits[Math.round(.024*sr)+3]=.125;
  hits[Math.round(.048*sr)+3]=.25;
  const index=Math.round((1-.008)*sr)+3;
  mix.getChannelData(0)[index]=.5;
  mix.getChannelData(1)[index]=.75;
  const {preview,master}=splitMix(ctx,mix,bank,
    {chart:{duration:16,notes:[[1,0,0],[1,3,0]]},sample:0},
    {frames:[1,2,3],pitches:[0,69]});
  for(let i=0;i<2;i++) {
    assert.equal(preview.getChannelData(i)[index],.5+.25*i);
    assert.equal(master.getChannelData(i)[index],.125+.25*i);
  }
});
