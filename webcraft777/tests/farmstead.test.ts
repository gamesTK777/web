import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from '../src/world'
import {buildFarmstead} from '../src/farmstead'
import {GARDEN} from '../src/inventory'
import {Garden} from '../src/garden'

test('The lakeside start is a saved building, including crops and removable supplies',()=>{
  for(const seed of ['star777','あおぞら','forest','17']){
    const w=new World(seed,false,2)
    buildFarmstead(w)
    assert.equal(w.get(128,33,139),0)
    assert.equal(w.get(128,32,139),GARDEN.paving)
    assert.equal(w.get(122,34,128),0)
    assert.equal(w.get(122,39,128),GARDEN.roof)
    assert.equal(w.get(125,33,131),GARDEN.green)
    assert.equal(w.get(120,33,131),21)
    assert.deepEqual(w.chestAt(120,33,132),[{id:5,count:3}])
    w.chestAt(120,33,132)![0].count--
    const garden=new Garden(w)
    garden.update(21)
    assert.equal(w.get(125,33,131),GARDEN.ripe)
    w.set(122,39,128,0)
    const restored=new World(seed,false,2)
    restored.loadEdits(w.exportEdits())
    restored.loadFixtures(w.exportFixtures())
    assert.deepEqual(restored.data,w.data)
    assert.equal(restored.get(122,39,128),0)
    assert.deepEqual(restored.chestAt(120,33,132),[{id:5,count:2}])
    garden.dispose()
  }
})

test('The flat field remains empty even if a stale form keeps the starter checkbox',()=>{
  const w=new World('flat',false,2,'flat')
  buildFarmstead(w)
  assert.equal(w.exportEdits().length,0)
})
