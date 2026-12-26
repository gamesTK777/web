import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createLocalRoomDb} from './sqlite-d1.mjs'
import {handleWebcraft} from './room-service.mjs'

const voxel=(x,y,z)=>x+256*z+65536*y
const pose=(x=128.5,y=33,z=130.5)=>({x,y,z,yaw:0,moving:false,crouched:false,flying:false})
const origin='https://gamestk777.github.io'
const now=1799000000000
const edit=(key,before,fromRevision,block)=>({key,before,fromRevision,block,axis:'y',actionId:crypto.randomUUID()})
const door=voxel(128,33,127)
const plan=(batch=[[door,0,0,7,'y'],[door+1,0,0,5,'x'],[door-256,0,0,44,'y']])=>({
  ...edit(...batch[0]),axis:batch[0][4],batch
})
async function room(t,mode='explore') {
  const {db,sql,close}=createLocalRoomDb()
  t.after(close)
  async function send(path,body,expected=200){
    const response=await handleWebcraft(new Request('https://local.test/api/webcraft/'+path,{
      method:'POST',body:JSON.stringify({protocol:11,...body}),
      headers:{'Content-Type':'application/json',Origin:origin}
    }),db,{now})
    const result=await response.json()
    assert.equal(response.status,expected,JSON.stringify(result))
    return result
  }
  const host=await send('rooms',{mode,nickname:'タマ',name:'麦畑',stage:'flat'},201)
  const {code}=host.room
  const join=()=>send('join',{code,nickname:'ユキ'})
  const sync=(who,change,extra={},status=200)=>send('sync',{
    code,token:who.token,pose:pose(),since:0,edit:change,...extra
  },status)
  return {host,guest:await join(),sync,sql,join,leave:who=>send('leave',{code,token:who.token})}
}

for (const mode of ['explore','creative']) {
  test(mode+' • blueprints write consecutive revisions, sync as a whole, survive retries and preserve later edits', async t=>{
    const {host,guest,sync,sql}=await room(t,mode)
    const request=plan()
    const built=await sync(host,request)
    assert.equal(built.result.ok,true)
    assert.deepEqual(built.cells.map(cell=>cell.revision),[1,2,3])
    assert.deepEqual(built.cells.map(cell=>cell.axis),['x','y','y'])
    assert.deepEqual(built.coop,{builds:1,harvests:0,stars:0})
    const received=await sync(guest)
    assert.deepEqual(received.cells,built.cells)
    assert.deepEqual(received.coop,built.coop)
    const mined=await sync(guest,edit(door,7,3,0),{since:3})
    assert.equal(mined.result.ok,true)
    const replay=await sync(host,request,{since:4,pose:pose(90)})
    assert.deepEqual(replay.result,{ok:true})
    assert.deepEqual(replay.cells,[])
    assert.equal(replay.coop.builds,1)
    const conflict=await sync(guest,{...request,actionId:crypto.randomUUID()})
    assert.deepEqual(conflict.result,{ok:false,reason:'conflict'})
    const patch=plan([[door,0,4,7,'y'],[door-1,0,0,42,'y']])
    const fixed=await sync(host,patch,{since:4})
    assert.equal(fixed.revision,6)
    assert.equal(fixed.coop.builds,2)
    assert.equal(sql.prepare('SELECT cell_count FROM webcraft_rooms').get().cell_count,4)
    assert.deepEqual(fixed.cells.map(cell=>cell.revision),[5,6])
    const legacy=await sync(guest,undefined,{protocol:10})
    assert.equal(legacy.coop,undefined)
    assert.equal(legacy.cells.some(c=>c.block>33),false)
  })
}

test('a player in the furthest cell, a stale wall, or insufficient room capacity prevents the entire build',async t=>{
  const {host,guest,sync,sql}=await room(t)
  const far=door-256*10
  const build=plan([[door,0,0,7,'y'],[door+1,0,0,5,'y'],[far,0,0,7,'y']])
  await sync(guest,undefined,{pose:pose(128.5,33,117.5)})
  const blocked=await sync(host,build)
  assert.deepEqual(blocked.result,{ok:false,reason:'blocked'})
  assert.equal(blocked.revision,0)
  await sync(guest,edit(far,0,0,7),{pose:pose(126.5,33,117.5)})
  const stale=await sync(host,build)
  assert.deepEqual(stale.result,{ok:false,reason:'conflict'})
  assert.equal(stale.revision,1)
  assert.equal(stale.cells.length,1)
  assert.equal(stale.coop.builds,0)
  sql.prepare('UPDATE webcraft_rooms SET cell_count=8191').run()
  const full=await sync(host,plan())
  assert.deepEqual(full.result,{ok:false,reason:'limit'})
  assert.equal(full.revision,1)
  assert.equal(full.coop.builds,0)
})

test('large blueprints use one SQL binding and complete only once on simultaneous placement',async t=>{
  const {host,guest,sync}=await room(t)
  const large=[]
  for(let x=123;x<=133;x++)for(let z=118;z<=127;z++)for(let y=33;y<=34;y++){
    large.push([voxel(x,y,z),0,0,43,'y'])
  }
  large.unshift(...large.splice(large.findIndex(c=>c[0]===door),1))
  assert.equal(large.length,220)
  const results=await Promise.all([sync(host,plan(large)),sync(guest,plan(large))])
  assert.equal(results.filter(r=>r.result.ok).length,1)
  for(const r of results){
    assert.equal(r.cells.length,220)
    assert.equal(r.revision,220)
    assert.equal(r.coop.builds,1)
    assert.equal(r.cells[219].key,door)
  }
})

test('invalid plans, stale crop phases, unplanted wheat and third-party updates never credit a team',async t=>{
  const {host,sync}=await room(t)
  const first=[door,0,0,7,'y']
  for(const second of [first,[door+1,0,0,45,'y'],[door+1,0,0,7,'x'],[door+1,0,-1,7,'y'],
    [door+11,0,0,7,'y'],[door+1,1,0,7,'y'],[door+1,0,0,41,'y'],[door+65536*9,0,0,7,'y']]){
    await sync(host,plan([first,second]),{},400)
  }
  await sync(host,{...plan(),block:8},{},400)
  await sync(host,plan(),{protocol:10},426)
  await sync(host,plan(),{token:'0'.repeat(64),stars:7},401)
  await sync(host,undefined,{stars:8},400)
  for(const candidate of [edit(door,0,0,41),edit(door,41,0,39),edit(door,39,1,41),edit(door,39,0,40)]){
    await sync(host,candidate,{},400)
  }
  const result=await sync(host)
  assert.equal(result.revision,0)
  assert.deepEqual(result.coop,{builds:0,harvests:0,stars:0})
})

test('remote growth requires a planted plot; harvest is local, atomic, replay-safe and immediately replants',async t=>{
  const {host,guest,sync}=await room(t)
  const away={pose:pose(80)}
  assert.equal((await sync(host,edit(door,0,0,39))).revision,1)
  assert.equal((await sync(host,edit(door,39,1,40),away)).revision,2)
  const second=await sync(guest,edit(door,39,1,40))
  assert.deepEqual(second.result,{ok:false,reason:'conflict'})
  assert.equal((await sync(host,edit(door,40,2,41),away)).revision,3)
  const harvest=edit(door,41,3,39)
  assert.deepEqual((await sync(host,harvest,away)).result,{ok:false,reason:'range'})
  const results=await Promise.all([sync(host,harvest),sync(guest,edit(door,41,3,39))])
  assert.equal(results.filter(r=>r.result.ok).length,1)
  const replay=await sync(host,harvest)
  assert.deepEqual(replay.result,{ok:true})
  assert.equal(replay.cells[0].block,39)
  assert.equal(replay.revision,4)
  assert.equal(replay.coop.harvests,1)
  assert.equal((await sync(guest,edit(door,39,4,0))).revision,5)
  assert.equal((await sync(host,edit(door,39,4,40),away)).revision,5)
})

test('star discoveries merge across players, survive a leave and never affect chase rooms',async t=>{
  const {host,guest,sync,leave}=await room(t)
  await Promise.all([sync(host,undefined,{stars:1}),sync(guest,undefined,{stars:2})])
  await leave(guest)
  assert.equal((await sync(host,undefined,{stars:1})).coop.stars,3)
  const final=await sync(host,undefined,{stars:5})
  assert.equal(final.coop.stars,7)
  assert.equal(final.revision,0)
  const chase=await room(t,'tag')
  const frame=await chase.sync(chase.host,undefined,{stars:7})
  assert.equal(frame.coop,undefined)
  await chase.sync(chase.host,plan(),{},403)
  assert.equal(chase.sql.prepare('SELECT count(*) n FROM webcraft_edit_receipts').get().n,0)
})
