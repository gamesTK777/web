import test from 'node:test'
import assert from 'node:assert/strict'
import {booths} from '../festival.mjs'
import {rules} from '../games.mjs'
import {records,countWins,record,comment,trials,courses,hosts} from '../games/challenges.mjs'

test('8店全24コースに店主、目標、遊び方がある',()=>{
  assert.equal(hosts.length,14)
  const s=records(null,rules)
  assert.deepEqual(Object.keys(s),booths.filter(b=>b.kind==='game').map(b=>b.id))
  for(const [id,rule] of Object.entries(rules)){
    assert.equal(courses.length,3)
    const {goals,tips}=trials[id]
    for(let i=0;i<3;i++){
      assert.ok(tips[i].length>0)
      assert.ok(goals[i]>(goals[i-1]||20)&&goals[i]<=rule.max)
      const e=record(s,id,i,goals[i])
      assert.ok(e.first&&e.cleared)
      assert.ok(comment(id,i,e))
      assert.equal(countWins(s,id),i+1)
    }
  }
  assert.deepEqual(records(JSON.stringify(s),rules),s)
})
test('再挑戦で星が重複せず、低い得点でもベストを保持',()=>{
  const s=records(null,rules)
  const target=trials.lottery.goals[1]
  assert.equal(record(s,'lottery',1,target-1).cleared,false)
  assert.equal(record(s,'lottery',1,target).first,true)
  assert.equal(record(s,'lottery',1,target+5).first,false)
  assert.equal(record(s,'lottery',1,20).best,target+5)
  assert.equal(countWins(s,'lottery'),1)
  assert.deepEqual(s.lottery,[0,target+5,0])
})
test('破損した練習記録と範囲外の点数を個別に除外',()=>{
  assert.equal(countWins(records('invalid',rules),'shoot'),0)
  const s=records('{"shoot":[721,500,"600"],"goldfish":[-1,0.1,480]}',rules)
  assert.deepEqual(s.shoot,[0,500,0])
  assert.deepEqual(s.goldfish,[0,0,480])
})
