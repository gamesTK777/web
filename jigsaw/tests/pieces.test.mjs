import assert from 'node:assert/strict'
import test from 'node:test'
import {createPieces} from '../pieces.mjs'

// Record the actual Bézier controls handed to the browser. This lets these
// tests check the full outline without a browser or an approximate pixel diff.
class Trace {
  points = []
  moveTo(...p) { this.points.push(p) }
  lineTo(...p) { this.points.push(p) }
  bezierCurveTo(a, b, c, d, e, f) { this.points.push([a, b], [c, d], [e, f]) }
  closePath() { assert.deepEqual(this.points[0], this.points.at(-1)) }
}

function traceGrid(cols, rows, seed) {
  const saved = globalThis.Path2D
  globalThis.Path2D = Trace
  try {
    const art = createPieces(null, cols, rows, seed)
    const pieces = Array.from({length: cols * rows}, (_, id) => art.path(id).points)
    art.destroy()
    return pieces
  } finally {
    if (saved === undefined) delete globalThis.Path2D
    else globalThis.Path2D = saved
  }
}

test('a saved puzzle always has the same cuts, different seeds vary them', () => {
  const a = traceGrid(6, 4, '旅行-1')
  assert.deepEqual(a, traceGrid(6, 4, '旅行-1'))
  assert.notDeepEqual(a, traceGrid(6, 4, '旅行-2'))
})

function match(forward, backward) {
  assert.equal(forward.length, backward.length)
  for (let i = 0; i < forward.length; i++) {
    const [x, y] = forward[i], [u, v] = backward.at(-1 - i)
    assert.ok(Math.abs(x - u) < 1e-12 && Math.abs(y - v) < 1e-12, 'neighboring cuts diverge')
  }
}

for (const scale of [1, 2, 3, 4, 6, 8]) {
  const cols = scale * 3, rows = scale * 2
  test(`${cols} × ${rows} has a straight perimeter and exactly complementary interior cuts`, () => {
    for (const seed of ['sun', 'forest', 'rain']) {
      const grid = traceGrid(cols, rows, seed)
      const edges = grid.map((points, id) => {
        const x = id % cols, y = Math.floor(id / cols)
        for (const [u, v] of points) {
          assert.ok(u > -.27 && u < 1.27 && v > -.27 && v < 1.27, 'tab exceeds padding')
        }
        let index = 0
        const sides = [y === 0, x === cols - 1, y === rows - 1, x === 0].map((border, side) => {
          const start = index
          index += border ? 1 : 24
          const edge = points.slice(start, index + 1)
          const axis = (side + 1) % 2
          if (border) {
            for (const p of edge) assert.equal(p[axis], [0, 1, 1, 0][side])
          } else {
            const depth = Math.abs(edge[12][axis] - [0, 1, 1, 0][side])
            assert.ok(depth > .19 && depth < .27, 'interior cut needs a full tab')
          }
          return edge.map(([u, v]) => [x + u, y + v])
        })
        assert.equal(index + 1, points.length)
        return sides
      })
      edges.forEach(([top, , , left], id) => {
        if (id >= cols) match(top, edges[id - cols][2])
        if (id % cols) match(left, edges[id - 1][1])
      })
    }
  })
}
