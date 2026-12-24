import test from 'node:test'
import assert from 'node:assert/strict'
import {createModel} from '../board-model.mjs'

for (const n of [1, 2, 3, 4, 6, 8]) {
  const cols = n * 3, rows = n * 2, total = cols * rows
  test(total + ' pieces can be saved, resumed and solved', () => {
    const start = createModel(cols, rows, 'sky')
    const tray = start.state.tray.slice()
    assert.equal(new Set(tray).size, total)
    assert.deepEqual(tray, createModel(cols, rows, 'sky').state.tray)
    assert.equal(tray.filter(start.edge).length, 2 * (cols + rows) - 4)
    for (const id of tray.slice(0, total / 2)) start.drop(id, .07, .17, .35)
    const data = JSON.parse(JSON.stringify(start.snapshot()))
    const next = createModel(cols, rows, 'sky', data)
    for (const id of data.tray) next.drop(id, 0, 0, .35)
    assert.deepEqual(next.state.placed, tray)
    assert.equal(data.placed.length, total / 2)
    assert.deepEqual(next.state.tray, [])
    assert.deepEqual(next.state.groups, [])
    next.undo()
    assert.equal(next.state.placed.length, total - 1)
  })
}

test('only neighboring pieces join, and joined groups snap or undo in one step', () => {
  const board = createModel(6, 4, 'birds')
  const initial = board.snapshot()
  for (const id of [0, 7, 5, 12]) assert.equal(board.drop(id, 1, .8, .42).kind, 'move')
  // 6 borders 0, 7 and 12 but does not wrap to the previous row.
  assert.equal(board.drop(6, 1.02, .71, .42).kind, 'join')
  assert.deepEqual(board.groupOf(6).ids.slice().sort((a,b) => a-b), [0, 6, 7, 12])
  assert.deepEqual(board.groupOf(5).ids, [5])
  board.tidy()
  assert.equal(board.state.tray[0], 5)
  assert.equal(board.state.groups.length, 1)
  const grouped = board.snapshot()
  assert.deepEqual(createModel(6, 4, 'birds', grouped).state, grouped)
  assert.equal(board.drop(7, .05, -.12, .42).kind, 'snap')
  assert.equal(board.state.placed.length, 4)
  board.undo()
  assert.deepEqual(board.state, grouped)
  while (board.canUndo) board.undo()
  assert.deepEqual(board.state, initial)
})

test('filter shuffle leaves hidden pieces and save data intact', () => {
  const board = createModel(6, 4, 'birds')
  const before = board.snapshot()
  assert.ok(board.shuffle(true))
  assert.notDeepEqual(board.state.tray, before.tray)
  before.tray.forEach((id, i) => {
    if (!board.edge(id)) assert.equal(board.state.tray[i], id)
  })
  board.undo()
  assert.deepEqual(board.state, before)
})

test('duplicate, missing or foreign saved pieces reset to a safe playable board', () => {
  const board = createModel(6, 4, 'birds')
  for (const saved of [{...board.snapshot(), seed:'fish'}, {...board.snapshot(), tray:[1, 2]},
    {...board.snapshot(), tray:Array(24).fill(1)}, {...board.snapshot(), groups:[null]}]) {
    assert.deepEqual(createModel(6, 4, 'birds', saved).state, board.state)
  }
})

test('filtering avoids invisible joins and distant drops stay loose', () => {
  const board = createModel(6, 4, 'birds')
  board.drop(7, 1, 0, .59)
  assert.equal(board.drop(1, 1, 0, .59, group => group.ids.some(board.edge)).kind, 'move')
  assert.equal(board.drop(0, -5, 0, .59).kind, 'move')
  assert.deepEqual(createModel(6, 4, 'birds', board.snapshot()).state, board.state)
})
