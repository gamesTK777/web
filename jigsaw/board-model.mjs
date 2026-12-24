// A group has a single translation from its solved position, measured in cells.
// This keeps joined edges exact across zoom, screen rotations and save/resume.
function permutation(ids, key) {
  let n = 2166136261
  for (const char of key) n = Math.imul(n ^ char.charCodeAt(0), 16777619)
  const result = ids.slice()
  for (let i = result.length - 1; i > 0; i--) {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    const j = Math.floor((n / 4294967296) * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  if (ids.length > 1 && result.every((id, i) => id === ids[i])) result.push(result.shift())
  return result
}

export function createModel(cols, rows, seed, saved) {
  const total = cols * rows
  const base = {v: 1, cols, rows, seed}
  const key = [seed, cols, rows].join('-')
  const history = []
  const neighbors = Array.from({length: total}, (_, id) => [
    ...(id >= cols ? [id - cols] : []),
    ...(id < total - cols ? [id + cols] : []),
    ...(id % cols ? [id - 1] : []),
    ...(id % cols < cols - 1 ? [id + 1] : [])
  ])
  const edge = id => neighbors[id].length < 4

  function valid(s) {
    if (!s || !Object.keys(base).every(k => s[k] === base[k]) ||
        !Array.isArray(s.placed) || !Array.isArray(s.tray) || !Array.isArray(s.groups) ||
        s.placed.length + s.tray.length + s.groups.length > total ||
        !Number.isSafeInteger(s.shuffle) || s.shuffle < 0) return false
    const ids = [...s.placed, ...s.tray]
    for (const g of s.groups) {
      if (!Array.isArray(g?.ids) || !g.ids.length || ids.length + g.ids.length > total ||
          !Number.isFinite(g.dx) || !Number.isFinite(g.dy) ||
          Math.abs(g.dx) > cols + 1 || Math.abs(g.dy) > rows + 1) return false
      ids.push(...g.ids)
    }
    if (ids.length !== total || new Set(ids).size !== total ||
        ids.some(id => !Number.isInteger(id) || id < 0 || id >= total)) return false
    return s.groups.every(({ids, dx, dy}) => {
      const pending = new Set(ids)
      const queue = [ids[0]]
      pending.delete(ids[0])
      for (const id of queue) {
        const x = id % cols + .5 + dx, y = Math.floor(id / cols) + .5 + dy
        if (x < 0 || x > cols || y < 0 || y > rows) return false
        for (const neighbor of neighbors[id]) if (pending.delete(neighbor)) queue.push(neighbor)
      }
      return pending.size === 0
    })
  }

  function copy(s) {
    return {...base, placed: s.placed.slice(), tray: s.tray.slice(), shuffle: s.shuffle,
      groups: s.groups.map(({ids, dx, dy}) => ({ids: ids.slice(), dx, dy}))}
  }

  let state = valid(saved) ? copy(saved) : {
    ...base, placed: [], tray: permutation([...neighbors.keys()], key), groups: [], shuffle: 0
  }
  const snapshot = () => copy(state)
  const groupOf = id => state.groups.find(g => g.ids.includes(id))
  const checkpoint = () => {
    if (history.length >= 80) history.shift()
    history.push(snapshot())
  }

  // Only direct spatial neighbours may connect. Diagonal contacts and unrelated
  // pieces that happen to have the same translation remain separate.
  function target(id, dx, dy, tolerance, visible = () => true) {
    const source = groupOf(id)
    const ids = source?.ids ?? [id]
    if (Math.hypot(dx, dy) <= tolerance) return {dx: 0, dy: 0, ids, kind: 'snap'}
    if (!state.groups.length) return {dx, dy, ids, kind: 'move'}
    const adjacent = new Set(ids.flatMap(piece => neighbors[piece]))
    let closest, best = Math.min(.37, tolerance)
    for (const other of state.groups) {
      if (other === source || !visible(other)) continue
      const dist = Math.hypot(other.dx - dx, other.dy - dy)
      if (dist <= best && other.ids.some(piece => adjacent.has(piece))) {
        closest = other
        best = dist
      }
    }
    if (!closest) return {dx, dy, ids, kind: 'move'}
    const joined = ids.concat(closest.ids)
    for (const other of state.groups) {
      if (other === source || other === closest || !visible(other)) continue
      if (Math.hypot(closest.dx - other.dx, closest.dy - other.dy) < .18 &&
          other.ids.some(piece => adjacent.has(piece))) joined.push(...other.ids)
    }
    return {dx: closest.dx, dy: closest.dy, ids: joined, kind: 'join'}
  }

  function drop(id, dx, dy, tolerance, visible) {
    const result = target(id, dx, dy, tolerance, visible)
    if (state.placed.includes(id)) return
    checkpoint()
    state.tray = state.tray.filter(piece => piece !== id)
    state.groups = state.groups.filter(g => !result.ids.includes(g.ids[0]))
    if (result.kind === 'snap') state.placed.push(...result.ids)
    else {
      // Clamp only after testing for a match. Dropping in the margin should
      // never count as landing on the outer row of a small puzzle.
      const xs = result.ids.map(i => i % cols), ys = result.ids.map(i => Math.floor(i / cols))
      result.dx = Math.max(-Math.min(...xs) - .47, Math.min(cols - Math.max(...xs) - .53, result.dx))
      result.dy = Math.max(-Math.min(...ys) - .47, Math.min(rows - Math.max(...ys) - .53, result.dy))
      state.groups.push({ids: result.ids, dx: result.dx, dy: result.dy})
    }
    return result
  }
  function tidy(id) {
    const returning = state.groups.filter(g => g.ids.length === 1 && (id == null || g.ids[0] === id))
    if (!returning.length) return false
    checkpoint()
    state.groups = state.groups.filter(g => !returning.includes(g))
    state.tray.unshift(...returning.map(g => g.ids[0]))
    return true
  }
  function shuffle(edges) {
    const visible = edges ? state.tray.filter(edge) : state.tray
    if (visible.length < 2) return false
    checkpoint()
    const order = permutation(visible, key + '-' + (++state.shuffle))
    let i = 0
    state.tray = state.tray.map(id => edges && !edge(id) ? id : order[i++])
    return true
  }
  return {
    get state() {return state},
    get canUndo() {return !!history.length},
    undo() {if (history.length) state = history.pop()},
    snapshot, edge, groupOf, target, drop, tidy, shuffle
  }
}
