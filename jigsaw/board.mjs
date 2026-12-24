import {createPieces} from './pieces.mjs'
import {createModel} from './board-model.mjs'

const clamp = (n, min, max) => Math.max(min, Math.min(n, max))
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const arrow = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m12 5-5 5 5 5"/></svg>'
const head = 40

// Keep the long axis of the tray scrollable. A lane runs parallel to that axis.
function layout(width, height, total) {
  const side = width >= 500 && width > height * 1.36
  const gap = clamp(Math.round(Math.min(width, height) * .022), 6, 16)
  const long = (side ? height - head : width) - 2 * gap
  const ideal = clamp(Math.round(long * .14), side ? 74 : 78, 118)
  const count = Math.max(1, Math.round(long / ideal))
  const pitch = long / count
  const room = side ? clamp(width - height * 1.42, width * .21, width * .31)
    : clamp(height - width * .69 - head, height * .16, height * .48)
  const lanes = clamp(Math.round(room / pitch), side ? 2 : 1, Math.min(side ? 4 : 3, Math.ceil(total / count)))
  const cross = side ? clamp(pitch * lanes, 168, Math.max(168, width * .31))
    : clamp(pitch * lanes, 58, Math.max(58, height * .47))
  const tw = side ? Math.round(cross) : width - 2 * gap
  const th = side ? height - 2 * gap - head : Math.round(cross)
  const tx = width - gap - tw, ty = height - gap - th
  const w = side ? tx - gap / 2 : width
  const h = side ? height : ty - head - gap / 2
  const pad = clamp(Math.min(w, h) * .061, 12, 40)
  return {side, tx, ty, tw, th, w, h, pad, count, pitch, lanes, stride: cross / lanes,
    thumb: .59 * Math.min(pitch, cross / lanes)}
}

function resizeCanvas(canvas, w, h, scale) {
  canvas.style.width = w + 'px'
  canvas.style.height = h + 'px'
  canvas.width = Math.max(1, Math.round(w * scale))
  canvas.height = Math.max(1, Math.round(h * scale))
  const context = canvas.getContext('2d')
  context.setTransform(scale, 0, 0, scale, 0, 0)
  return context
}

export function createBoard(host, {image, cols, rows, seed, saved, onChange = () => {},
  onNotice = () => {}, onSound = () => {}}) {
  const art = createPieces(image, cols, rows, seed)
  const model = createModel(cols, rows, seed, saved)
  const total = cols * rows
  const desk = document.createElement('div')
  desk.className = 'jig-desk'
  desk.innerHTML = `
    <canvas class="jig-board" tabindex="0" aria-label="パズルの盤面。矢印キーで移動、Enter で置く、Esc で選択解除"></canvas>
    <div class="jig-shelf">
      <div class="jig-shelf-head">
        <span>ピース</span><strong></strong>
        <input type="range" min="0" step="1" aria-label="トレイをスクロール">
        <button type="button" class="jig-back" aria-label="前のピース">${arrow}</button>
        <button type="button" class="jig-next" aria-label="次のピース">${arrow}</button>
      </div>
      <canvas class="jig-tray" tabindex="0" aria-label="ピースのトレイ。矢印キーで選択、Enter で盤面へ"></canvas>
    </div>
    <canvas class="jig-lift" aria-hidden="true"></canvas>`
  host.append(desk)
  const find = selector => desk.querySelector(selector)
  const board = find('.jig-board'), tray = find('.jig-tray'), lift = find('.jig-lift')
  const shelf = find('.jig-shelf'), back = find('.jig-back'), next = find('.jig-next')
  const range = find('input'), counter = find('strong'), label = find('span')
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const pointers = new Map()
  let W, H, L, dpr, base, size, left, top, field, rack, layer
  let zoom = 1, guide = .18, edges = false, paused = false, disposed = false
  let offset = 0, scrollMax = 0, visible = [], velocity = 0
  let selected = null, gesture = null, hintID = null, effect = null, cursor = null
  let frameID = 0, lastTime = 0, hintStart = 0, dirtyBoard = true, dirtyTray = true
  const col = id => id % cols
  const row = id => Math.floor(id / cols)
  const center = id => ({x: left + (col(id) + .5) * size, y: top + (row(id) + .5) * size})
  const inField = p => p.x >= 0 && p.x < L.w && p.y >= 0 && p.y < L.h
  const dragging = () => gesture?.mode === 'drag'
  const allowed = g => !edges || g.ids.some(model.edge)
  const complete = () => model.state.placed.length === total
  const axis = p => L.side ? p.y : p.x
  const groupIds = id => model.groupOf(id)?.ids ?? [id]
  const tolerance = () => clamp(16 / size, .35, .59)

  function emit() {
    const placed = model.state.placed.length
    onChange({placed, total, complete: complete(), remaining: total - placed,
      canUndo: model.canUndo, zoom, edges})
  }
  function drawSoon(boardChanged = false, trayChanged = false) {
    dirtyBoard ||= boardChanged
    dirtyTray ||= trayChanged
    if (!frameID && !disposed && L) frameID = requestAnimationFrame(render)
  }
  function setView(z, x = L.w / 2, y = L.h / 2, panX = 0, panY = 0) {
    const u = (x - left) / size, v = (y - top) / size
    zoom = clamp(z, 1, clamp(360 / base, 2, 6))
    size = base * zoom
    const bound = (pos, span, area) => span <= area - 2 * L.pad
      ? (area - span) / 2 : clamp(pos, area - span - L.pad, L.pad)
    left = bound(x + panX - u * size, cols * size, L.w)
    top = bound(y + panY - v * size, rows * size, L.h)
    drawSoon(true)
  }
  function resize() {
    const w = desk.clientWidth, h = desk.clientHeight
    if (w < 100 || h < 100 || disposed) return
    const scale = Math.min(window.devicePixelRatio || 1, 2.5, Math.sqrt(4500000 / (w * h)), 4096 / Math.max(w,h))
    if (W === w && H === h && scale === dpr) return
    stopInput()
    const u = L ? (L.w / 2 - left) / size : cols / 2
    const v = L ? (L.h / 2 - top) / size : rows / 2
    const first = L ? Math.round(offset / L.pitch) * L.lanes : 0
    W = w
    H = h
    dpr = scale
    L = layout(w, h, total)
    desk.classList.toggle('jig-side', L.side)
    desk.classList.toggle('jig-narrow', L.tw < 208)
    Object.assign(shelf.style, {left: L.tx + 'px', top: (L.ty - head) + 'px',
      width: L.tw + 'px', height: (L.th + head) + 'px'})
    field = resizeCanvas(board, L.w, L.h, dpr)
    rack = resizeCanvas(tray, L.tw, L.th, dpr)
    layer = resizeCanvas(lift, w, h, dpr)
    base = Math.min((L.w - 2 * L.pad) / cols, (L.h - 2 * L.pad) / rows)
    size = base * zoom
    left = L.w / 2 - size * u
    top = L.h / 2 - size * v
    setView(zoom)
    offset = Math.floor(first / L.lanes) * L.pitch
    refreshTray()
    emit()
  }
  function scrollTo(value) {
    offset = clamp(value, 0, scrollMax)
    drawSoon(false, true)
  }
  function reveal(id) {
    const index = visible.indexOf(id)
    if (index < 0) return
    const start = Math.floor(index / L.lanes) * L.pitch
    scrollTo(clamp(offset, start - (L.count - 1) * L.pitch, start))
  }
  function refreshTray() {
    if (!L) return
    visible = edges ? model.state.tray.filter(model.edge) : model.state.tray
    scrollMax = Math.max(0, Math.ceil(visible.length / L.lanes) - L.count) * L.pitch
    label.textContent = edges ? '外枠' : 'ピース'
    counter.textContent = visible.length
    range.max = Math.ceil(scrollMax)
    range.disabled = !scrollMax
    scrollTo(offset)
  }
  function slots(partial = false) {
    const {pitch, lanes, stride, tx, ty, side, count} = L
    const result = []
    const start = Math.floor(offset / pitch) * lanes
    const lines = Math.ceil(visible.length / lanes)
    const end = Math.min(start + (count + 1) * lanes, visible.length)
    for (let i = start; i < end; i++) {
      const line = Math.floor(i / lanes)
      const inLine = Math.min(lanes, visible.length - line * lanes)
      const a = (line + .5 + Math.max(0, count - lines) / 2) * pitch - offset
      const b = (i % lanes + .5 + (lanes - inLine) / 2) * stride
      if (partial || (a >= 0 && a <= pitch * count)) {
        result.push({id: visible[i], x: tx + (side ? b : a), y: ty + (side ? a : b)})
      }
    }
    return result
  }
  function drawPath(ctx, id, x, y, s, color, width, fill) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    const shape = art.path(id)
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill(shape)
    }
    ctx.lineWidth = width / s
    ctx.strokeStyle = color
    ctx.lineJoin = 'round'
    ctx.stroke(shape)
    ctx.restore()
  }
  function highlight(ctx, id, x, y, s) {
    drawPath(ctx, id, x, y, s, '#fffff4', 5)
    drawPath(ctx, id, x, y, s, '#057c71', 2.5)
  }
  function paintTray() {
    rack.clearRect(0, 0, L.tw, L.th)
    range.value = Math.round(offset)
    back.disabled = offset < .5
    next.disabled = offset >= scrollMax - .5
    if (!visible.length) {
      rack.fillStyle = '#49736e'
      rack.textAlign = 'center'
      rack.font = '600 12px sans-serif'
      rack.fillText(complete() ? '完成！' : '盤面に移動しました', L.tw/2, L.th/2)
    }
    const s = L.thumb
    for (const p of slots(true)) {
      const x = p.x - L.tx - s/2, y = p.y - L.ty - s/2
      if (dragging() && gesture.id === p.id) {
        drawPath(rack, p.id, x, y, s, '#78a49e', 1, '#d9e7e0')
      } else {
        art.draw(rack, p.id, x, y, s, 'tray')
        if (selected === p.id) highlight(rack, p.id, x, y, s)
      }
    }
  }
  function paintPieces(ctx, ids, dx, dy, style) {
    for (const id of ids) {
      const x = left + (col(id) + dx) * size, y = top + (row(id) + dy) * size
      if (x < -1.4 * size || y < -1.4 * size || x > W + size * .4 || y > H + size * .4) continue
      art.draw(ctx, id, x, y, size, style)
      if (style === 'loose' && id === selected) highlight(ctx, id, x, y, size)
    }
  }
  function paintBoard() {
    const c = field, w = cols * size, h = rows * size
    c.clearRect(0, 0, L.w, L.h)
    const edge = clamp(L.pad * .36, 5, 13)
    c.save()
    c.beginPath()
    if (c.roundRect) c.roundRect(left - edge, top - edge, w + edge * 2, h + edge * 2, edge)
    else c.rect(left - edge, top - edge, w + edge * 2, h + edge * 2)
    c.shadowColor = '#234b4550'
    c.shadowBlur = 11 * dpr
    c.shadowOffsetY = 4 * dpr
    c.fillStyle = '#fffef6'
    c.fill()
    c.restore()
    c.fillStyle = '#eef0e9'
    c.fillRect(left, top, w, h)
    c.globalAlpha = complete() ? 1 : guide
    c.drawImage(image, left, top, w, h)
    c.globalAlpha = 1
    c.strokeStyle = '#1c49434d'
    c.lineWidth = 1
    c.strokeRect(left, top, w, h)
    if (complete()) return
    if (size > 16) {
      const placed = new Set(model.state.placed)
      for (let id = 0; id < total; id++) {
        if (placed.has(id)) continue
        const x = left + col(id) * size, y = top + row(id) * size
        if (x < -1.3 * size || y < -1.3 * size || x > L.w + size || y > L.h + size) continue
        drawPath(c, id, x, y, size, '#2b514b1c', clamp(size * .012, .55, 1.1))
      }
    }
    paintPieces(c, model.state.placed, 0, 0, 'placed')
    for (const g of model.state.groups) {
      if (!allowed(g) || (dragging() && g.ids.includes(gesture.id))) continue
      paintPieces(c, g.ids, g.dx, g.dy, 'loose')
    }
  }
  function position(id, p, grabX = 0, grabY = 0) {
    const origin = center(id)
    return {dx: (p.x - origin.x) / size - grabX, dy: (p.y - origin.y) / size - grabY}
  }
  function paintDrag(g) {
    const {dx, dy} = position(g.id, g.at, g.grabX, g.grabY)
    const target = model.target(g.id, dx, dy, tolerance(), allowed)
    const magnet = inField(g.at) && target.kind !== 'move'
    const x = magnet ? target.dx : dx, y = magnet ? target.dy : dy
    layer.globalAlpha = magnet ? .93 : 1
    paintPieces(layer, groupIds(g.id), x, y, 'held')
    layer.globalAlpha = 1
    if (magnet) {
      for (const id of target.ids) {
        drawPath(layer, id, left + (col(id) + x) * size, top + (row(id) + y) * size, size,
          target.kind === 'snap' ? '#0f9f79' : '#e8a536', 2.5)
      }
    }
    // The finger can hide a whole cell on a phone. Show the area around the
    // grabbed piece at the side of the touch, without changing its drop point.
    if (g.touch && size < 58 && inField(g.at)) {
      const p = center(g.id)
      const r = clamp(size * 1.3, 39, 51)
      const x0 = p.x + x * size, y0 = p.y + y * size
      const x1 = clamp(g.at.x + (g.at.x > W / 2 ? -1 : 1) * (r + 36), r+4, W-r-4)
      const y1 = clamp(g.at.y - 65, r+4, H-r-4)
      const source = Math.min(2*r, size * 1.9)
      layer.save()
      layer.beginPath()
      layer.arc(x1, y1, r, 0, 2 * Math.PI)
      layer.fillStyle = '#ecf3ef'
      layer.fill()
      layer.clip()
      layer.drawImage(board, (x0-source/2)*dpr, (y0-source/2)*dpr, source*dpr, source*dpr,
        x1-r, y1-r, 2*r, 2*r)
      const s = size * 2 * r / source
      art.draw(layer, g.id, x1-s/2, y1-s/2, s, 'held')
      layer.lineWidth = 6
      layer.strokeStyle = magnet ? '#14a582' : '#fffdf2'
      layer.stroke()
      layer.restore()
    }
  }
  function panWhileHeld(g, time, dt) {
    if (zoom <= 1 || !inField(g.at)) return
    const span = clamp(.09 * Math.min(L.w, L.h), 18, 42)
    const speed = (pos, end) => Math.max(0, 1 - pos / span) - Math.max(0, 1 - (end - pos) / span)
    const sx = speed(g.at.x, L.w), sy = speed(g.at.y, L.h)
    if (!sx && !sy) {
      g.edgeSince = 0
      return
    }
    if (!g.edgeSince) g.edgeSince = time
    if (time - g.edgeSince < 230) {
      drawSoon()
      return
    }
    const {dx, dy} = position(g.id, g.at, g.grabX, g.grabY)
    if (model.target(g.id, dx, dy, tolerance(), allowed).kind !== 'move') return
    const beforeX = left, beforeY = top
    setView(zoom, L.w/2, L.h/2, dt * sx * .45, dt * sy * .45)
    if (left === beforeX && top === beforeY) g.edgeSince = Infinity
  }
  function paintEffect(time) {
    const t = Math.min(1, Math.max(0, (time - effect.start) / 520))
    const {dx, dy, ids} = effect
    const id = ids[0]
    const p = center(id)
    const x = p.x + dx * size, y = p.y + dy * size
    layer.save()
    layer.translate(x, y)
    layer.globalAlpha = 1 - t
    layer.beginPath()
    layer.arc(0, 0, Math.max(size * .67, 21) * (.6 + t * .78), 0, Math.PI * 2)
    layer.lineWidth = 3 * (1 - t) + .5
    layer.strokeStyle = '#fffacb'
    layer.stroke()
    for (let i = 0; i < 9; i++) {
      layer.rotate(2 * Math.PI / 9)
      const offset = Math.max(size * .7, 21) * (.5 + Math.sqrt(t) * (.58 + (i % 3) * .27))
      const s = 3 + (i % 3)
      layer.beginPath()
      layer.moveTo(offset - s, 0)
      layer.lineTo(offset, -s/2)
      layer.lineTo(offset + s, 0)
      layer.lineTo(offset, s/2)
      layer.fillStyle = i % 2 ? '#ffbc46' : '#ffffe1'
      layer.fill()
    }
    layer.restore()
    if (t === 1) effect = null
    else drawSoon()
  }
  function render(time) {
    frameID = 0
    const dt = clamp(time - lastTime, 1, 32)
    lastTime = time
    if (velocity) {
      offset = clamp(offset + velocity * dt, 0, scrollMax)
      velocity *= Math.exp(-dt / 205)
      dirtyTray = true
      if (Math.abs(velocity) < .025 || offset <= 0 || offset >= scrollMax) velocity = 0
      else drawSoon()
    }
    if (dragging() && gesture.edgeSince !== Infinity) panWhileHeld(gesture, time, dt)
    if (dirtyBoard) paintBoard()
    if (dirtyTray) paintTray()
    dirtyBoard = dirtyTray = false
    layer.clearRect(0, 0, W, H)
    if (paused) return
    if (hintID !== null) {
      const {x, y} = center(hintID)
      const animate = !reduce && time - hintStart < 3000
      const pulse = animate ? .5 + Math.sin((time - hintStart) * .006) * .5 : .6
      layer.globalAlpha = .43 + pulse * .27
      art.draw(layer, hintID, x - size/2, y - size/2, size, 'flat')
      layer.globalAlpha = 1
      drawPath(layer, hintID, x - size/2, y - size/2, size, '#fffdf4', 6)
      drawPath(layer, hintID, x - size/2, y - size/2, size, '#e39419', 2.5, '#ffbb3b3a')
      if (animate && !dragging()) drawSoon()
    }
    if (dragging()) paintDrag(gesture)
    if (effect) paintEffect(time)
    if (cursor !== null) {
      const {x, y} = center(cursor)
      layer.strokeStyle = '#007267'
      layer.lineWidth = 2
      layer.strokeRect(x - size/2, y - size/2, size, size)
    }
  }

  function select(id) {
    if (hintID !== id) hintID = null
    selected = id
    cursor = null
    desk.toggleAttribute('data-select', selected !== null)
    drawSoon(true, true)
  }
  function sync() {
    select(null)
    if (edges && !model.state.tray.some(model.edge) && !model.state.groups.some(allowed)) {
      edges = false
      if (!complete()) onNotice('外枠が完成しました。すべてのピースを表示します')
    }
    refreshTray()
    emit()
  }
  function place(id, at, grabX, grabY) {
    if (id == null || !inField(at)) return
    const {dx, dy} = position(id, at, grabX, grabY)
    const result = model.drop(id, dx, dy, tolerance(), allowed)
    if (!result) return
    if (result.kind !== 'move') {
      if (!reduce) effect = {...result, start: performance.now()}
      onSound(complete() ? 'finish' : result.kind)
    }
    sync()
  }
  function hitTray(p) {
    const nearby = slots(true).filter(s => Math.abs(axis(s) - axis(p)) < L.pitch / 2 &&
      Math.abs(L.side ? s.x - p.x : s.y - p.y) < L.stride / 2)
    return nearby[0]?.id ?? null
  }
  function hitBoard(p) {
    const groups = model.state.groups
    let near = null, closest = Math.min(20, size * .96)
    for (let i = groups.length - 1; i >= 0; i--) {
      const g = groups[i]
      if (!allowed(g)) continue
      for (const id of g.ids) {
        const u = (p.x - left) / size - col(id) - g.dx
        const v = (p.y - top) / size - row(id) - g.dy
        if (art.hit(id, u, v)) return id
        const d = Math.hypot(u - .5, v - .5) * size
        if (d < closest) {
          near = id
          closest = d
        }
      }
    }
    return near
  }
  function local(e) {
    const rect = desk.getBoundingClientRect()
    return {x: (e.clientX - rect.left) * W / rect.width, y: (e.clientY - rect.top) * H / rect.height}
  }
  function stopInput() {
    const active = [...pointers.keys()]
    pointers.clear()
    for (const id of active) if (desk.hasPointerCapture(id)) desk.releasePointerCapture(id)
    if (gesture) {
      gesture = null
      desk.removeAttribute('data-drag')
      drawSoon(true, true)
    }
    velocity = 0
  }
  function pinch() {
    const [a, b] = pointers.values()
    return {mode: 'pinch', span: Math.max(8, distance(a,b)), x: (a.x+b.x)/2, y: (a.y+b.y)/2}
  }
  function down(e) {
    if (paused || !L || e.button !== 0 || pointers.size >= 2) return
    const p = local(e)
    if (pointers.size && (!inField(p) || gesture?.fromTray)) return
    e.preventDefault()
    velocity = 0
    desk.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, p)
    if (pointers.size === 2) {
      gesture = pinch()
      desk.removeAttribute('data-drag')
      drawSoon(true, true)
      return
    }
    const fromTray = e.target === tray
    const id = fromTray ? hitTray(p) : hitBoard(p)
    const grab = id != null && !fromTray ? position(id, p) : {dx: 0, dy: 0}
    const g = id == null ? null : model.groupOf(id)
    gesture = {mode: 'press', origin: p, at: p, fromTray, id, touch: e.pointerType === 'touch',
      grabX: grab.dx - (g?.dx ?? 0), grabY: grab.dy - (g?.dy ?? 0),
      start: e.timeStamp, time: e.timeStamp, speed: 0, startOffset: offset}
  }
  function move(e) {
    const g = gesture
    if (!g || !pointers.has(e.pointerId)) return
    const p = local(e)
    pointers.set(e.pointerId, p)
    if (g.mode === 'pinch') {
      const next = pinch()
      setView(zoom * next.span / g.span, g.x, g.y, next.x - g.x, next.y - g.y)
      gesture = next
      return
    }
    if (g.mode === 'scroll' && g.id !== null && inField(p) && e.timeStamp - g.start < 270) {
      // A quick diagonal drag toward the board can start as a sideways swipe.
      scrollTo(g.startOffset)
      g.mode = 'press'
    }
    if (g.mode === 'press') {
      if (distance(p, g.origin) < (g.touch ? 7 : 4)) return
      const along = Math.abs(axis(p) - axis(g.origin))
      const across = Math.abs(L.side ? p.x - g.origin.x : p.y - g.origin.y)
      if (g.fromTray && scrollMax && (g.id === null ||
          (g.touch && along > 1.14 * across && e.timeStamp - g.start < 200 && !inField(p)))) {
        g.mode = 'scroll'
      } else if (g.id !== null) {
        g.mode = 'drag'
        desk.setAttribute('data-drag', '')
        select(g.id)
        onSound('pick')
      } else g.mode = g.fromTray ? 'scroll' : 'pan'
    }
    if (g.mode === 'scroll') {
      const diff = axis(g.at) - axis(p)
      scrollTo(offset + diff)
      g.speed = .38 * g.speed + .62 * diff / Math.max(8, e.timeStamp - g.time)
    }
    if (g.mode === 'pan') setView(zoom, L.w/2, L.h/2, p.x - g.at.x, p.y - g.at.y)
    if (g.mode === 'drag') {
      if (g.edgeSince === Infinity) g.edgeSince = 0
      drawSoon()
    }
    g.at = p
    g.time = e.timeStamp
  }
  function up(e) {
    if (!gesture || !pointers.has(e.pointerId)) return
    const p = local(e)
    if (gesture.mode === 'press') move(e)
    const g = gesture
    pointers.delete(e.pointerId)
    if (g.mode === 'pinch' && pointers.size) {
      gesture = {mode: 'pan', at: [...pointers.values()][0]}
      emit()
      return
    }
    gesture = null
    desk.removeAttribute('data-drag')
    if (g.mode === 'scroll') {
      if (!reduce && e.timeStamp - g.time < 88) velocity = clamp(g.speed, -3.5, 3.5)
      drawSoon()
    } else if (g.mode === 'drag') {
      if (inField(p)) place(g.id, p, g.grabX, g.grabY)
      else if (!g.fromTray && p.x >= L.tx && p.y >= L.ty - head && p.x < W && p.y < H &&
          model.tidy(g.id)) {
        scrollTo(0)
        sync()
      } else select(null)
    } else if (g.mode === 'pan') emit()
    else if (g.mode === 'press') {
      if (!g.fromTray && selected !== null && (g.id !== selected || hintID === selected)) place(selected, p)
      else {
        select(selected === g.id ? null : g.id)
        if (selected !== null) onSound('pick')
      }
    }
  }

  function wheel(e) {
    if (paused || !L) return
    e.preventDefault()
    if (gesture) return
    velocity = 0
    const delta = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) *
      (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? L.pitch : 1)
    if (e.target === board) {
      const p = local(e)
      setView(zoom * Math.exp(-delta * (e.ctrlKey ? .008 : .0018)), p.x, p.y)
      emit()
    } else scrollTo(offset + delta)
  }
  function revealCell(id, enlarge = false) {
    const p = center(id)
    if ((enlarge && size < 32) || p.x - size/2 < 0 || p.x + size/2 > L.w ||
        p.y - size/2 < 0 || p.y + size/2 > L.h) {
      setView(enlarge ? Math.max(zoom, 37 / base) : zoom, p.x, p.y, L.w/2 - p.x, L.h/2 - p.y)
      emit()
    }
  }
  function hint() {
    if (!L || complete()) return
    stopInput()
    const id = selected ?? slots()[0]?.id ?? model.state.groups.find(allowed)?.ids[0]
    if (id == null) return
    select(id)
    reveal(id)
    revealCell(id, true)
    hintID = id
    hintStart = performance.now()
    onSound('hint')
    onNotice('金色の枠をタップして置けます')
  }
  function keyboard(e) {
    if (paused || !L || gesture || e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'Escape') {
      select(null)
      return
    }
    const enter = e.key === 'Enter' || e.key === ' '
    const x = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')
    const y = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')
    if (!x && !y && !enter) return
    e.preventDefault()
    if (e.target === tray) {
      const index = visible.indexOf(selected)
      if (!visible.length) return
      velocity = 0
      const d = L.side ? x + y * L.lanes : y + x * L.lanes
      const choice = index < 0 ? slots()[0]?.id : visible[clamp(index+d, 0, visible.length-1)]
      select(choice)
      reveal(choice)
      if (!enter) return
      board.focus({preventScroll: true})
      cursor = hintID ?? 0
    } else if (enter) {
      const p = center(cursor ?? 0)
      if (selected === null) {
        const cell = cursor
        select(hitBoard(p))
        cursor = cell
      }
      else {
        place(selected, p)
        if (!complete()) tray.focus({preventScroll: true})
      }
    } else {
      const index = cursor ?? 0
      cursor = clamp(col(index) + x, 0, cols - 1) + cols * clamp(row(index) + y, 0, rows - 1)
    }
    if (cursor !== null) revealCell(cursor)
    drawSoon()
  }
  function step(dir) {
    if (paused) return
    velocity = 0
    scrollTo((Math.round(offset / L.pitch) + dir * L.count) * L.pitch)
  }

  for (const canvas of [board, tray]) {
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('keydown', keyboard)
  }
  desk.addEventListener('pointermove', move)
  desk.addEventListener('pointerup', up)
  function cancel(e) {
    if (pointers.has(e.pointerId)) stopInput()
  }
  desk.addEventListener('lostpointercapture', cancel)
  desk.addEventListener('pointercancel', cancel)
  desk.addEventListener('wheel', wheel, {passive: false})
  desk.addEventListener('contextmenu', e => e.preventDefault())
  window.addEventListener('blur', stopInput)
  window.addEventListener('resize', resize)
  back.addEventListener('click', () => step(-1))
  next.addEventListener('click', () => step(1))
  range.addEventListener('input', () => {
    velocity = 0
    scrollTo(Number(range.value))
  })
  const observer = new ResizeObserver(resize)
  observer.observe(desk)
  resize()
  if (!L) emit()

  return {
    snapshot: model.snapshot,
    getLayout() {
      return L && {left, top, size, slots: slots(), width: W, height: H}
    },
    destroy() {
      disposed = true
      stopInput()
      observer.disconnect()
      cancelAnimationFrame(frameID)
      window.removeEventListener('blur', stopInput)
      window.removeEventListener('resize', resize)
      desk.remove()
      for (const canvas of [board, tray, lift]) canvas.width = canvas.height = 0
      art.destroy()
    },
    setGuide(opacity) {
      guide = clamp(opacity, 0, 1)
      drawSoon(true)
    },
    setEdges(value) {
      stopInput()
      edges = Boolean(value)
      offset = 0
      sync()
    },
    hint,
    undo() {
      if (!model.canUndo) return
      stopInput()
      effect = null
      model.undo()
      sync()
    },
    tidy() {
      stopInput()
      if (!model.tidy()) {
        onNotice('トレイに戻せるピースはありません')
        return
      }
      offset = 0
      sync()
    },
    zoomBy(factor) {
      if (!L) return
      stopInput()
      setView(zoom * factor)
      emit()
    },
    fit() {
      if (!L) return
      stopInput()
      setView(1)
      emit()
    },
    pause(value) {
      paused = Boolean(value)
      stopInput()
      drawSoon()
    },
    shuffle() {
      stopInput()
      if (!model.shuffle(edges)) {
        onNotice('並べ替えるにはトレイに2ピース以上必要です')
        return
      }
      offset = 0
      sync()
    }
  }
}
