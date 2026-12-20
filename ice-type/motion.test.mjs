import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Motion} from './motion.mjs';

const normal={spell:'icicle',unit:{kind:0},defeat:true};
const finish={spell:'storm',unit:{kind:3},defeat:true};
test('every action emits its cues once even across uneven frames and a pause',()=>{
  for(const [type,data,count] of [
    ['cast',normal,3],['cast',finish,3],['wall',undefined,2],['bomb',{boss:true,removed:[]},2],
    ['blizzard',{removed:[{},{}]},3],['cast',{...finish,defeat:false},2]
  ]){
    const a=Motion.action(type,data,8,null,false);
    const calls=[];
    for(let frame=0;frame<93;frame++){
      const age=(frame+Math.sin(frame)*.31)/37;
      for(let i=0;i<3;i++)Motion.audio(a,age,phase=>calls.push(phase));
    }
    assert.deepEqual(calls,['release','impact','break'].slice(0,count));
  }
});
test('all cels stay inside their sheets, with registered, finite glove positions',()=>{
  for(const [type,data] of [['cast',normal],['cast',finish],['wall'],['bomb',{removed:[{}]}]]){
    const a=Motion.action(type,data,10,null,false),frames=[];
    for(let i=0;i<120;i++){
      const p=Motion.pose(a,10+i/120,false,-1);
      const [x,y,w,h]=p.rect;
      assert.ok(x>=0&&y>=0&&x+w<=1448&&y+h<=1086);
      assert.ok(p.palms.length>0&&p.palms.flat().every(Number.isFinite));
      if(frames.at(-1)!==p.i)frames.push(p.i);
    }
    // The barrier opens, then closes in reverse. The airborne attack
    // instead follows through to a full forward dive and landing.
    const expected=type==='wall'?[0,1,2,3,4,5,4,3,0,11]:
      type==='cast'&&data===normal?[0,1,2,3,4,5,6,7,8,9,10,11,0]:
      [0,1,2,3,4,5,6,7,8,9,10,11];
    assert.deepEqual(frames,expected);
  }
});
test('quick follow-ups shorten the wind-up, without delaying the next input',()=>{
  const a=Motion.action('cast',normal,0,null,false);
  const b=Motion.action('cast',normal,.15,a,false);
  assert.ok(b.release<a.release&&b.impact<a.impact&&b.split<a.split);
  assert.equal(b.at,.15);
  assert.equal(Motion.action('cast',finish,.23,b,false).power,2);
});
test('knockback travels away from the caster and stops near the edge',()=>{
  for(let i=-10;i<65;i++){
    const v=i/60,{dx,dy}=Motion.recoil(v,198,18,2,false);
    assert.ok(dx>=0&&dx<=18&&dy<=0);
    assert.deepEqual(Motion.recoil(v,198,18,2,true),{dx:0,dy:0});
  }
});
test('reduced motion leaves the camera and jump stationary',()=>{
  const a=Motion.action('cast',finish,0,null,true);
  for(let i=0;i<100;i++){
    const t=i/60;
    assert.deepEqual(Motion.camera(a,t,true,1280,510,.72),{z:1,x:0,y:0,shade:0,lines:0});
    assert.equal(Motion.pose(a,t,true,t).lift,0);
  }
});
