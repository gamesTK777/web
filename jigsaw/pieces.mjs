// All geometry lives in grid units. Every cut is defined once, then traversed
// in opposite directions along the two pieces that meet there.
function sampler(seed) {
  let state = 2166136261
  for (const c of String(seed)) state = Math.imul(state ^ c.charCodeAt(0), 16777619)
  return (lo, hi) => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return lo + (hi - lo) * state / 4294967296
  }
}

function makeCut(a, b, vertical, random, direction) {
  const sign = direction || (random(0, 1) < .5 ? 1 : -1)
  const neck = random(.44, .56)
  const crown = neck + random(-.024, .024)
  const radius = random(.131, .158)
  const depth = random(.215, .247)
  const waist = radius * random(.49, .63)
  const shoulder = random(.026, .049)
  const point = (t, d) => [
    a[0] + (b[0] - a[0]) * t + (vertical ? d * sign : 0),
    a[1] + (b[1] - a[1]) * t + (vertical ? 0 : d * sign),
  ]
  // Each half runs from a grid junction to the crown. Collinear tangents
  // at the shoulder, neck and crown keep the paper cut smooth.
  const half = side => {
    const s = shoulder * random(.76, 1.16)
    const r = radius * random(.94, 1.04)
    const h = depth * random(.45, .53)
    const bend = point(neck + side * (waist - .021), -.005)
    return [
      side < 0 ? a : b,
      point(side < 0 ? .14 : .86, random(-.013, .023)),
      point(neck + side * .236, -s),
      point(neck + side * .152, -s),
      point(neck + side * .083, -s),
      bend,
      point(neck + side * waist, .025),
      point(neck + side * (waist + .0294), .067),
      point(crown + side * r, h - .047),
      point(crown + side * r, h),
      point(crown + side * r, h + (depth - h) * .591),
      point(crown + side * r * .619, depth),
      point(crown, depth),
    ]
  }
  return half(-1).concat(half(1).slice(0, -1).reverse())
}

function trace(path, points, x, y, reverse) {
  const step = reverse ? -1 : 1
  if (points.length === 2) {
    const p = points[reverse ? 0 : 1]
    path.lineTo(p[0] - x, p[1] - y)
    return
  }
  for (let i = reverse ? points.length - 2 : 1; i > 0 && i < points.length; i += step * 3) {
    const a = points[i], b = points[i + step], c = points[i + 2 * step]
    path.bezierCurveTo(a[0] - x, a[1] - y, b[0] - x, b[1] - y, c[0] - x, c[1] - y)
  }
}

function cutGrid(cols, rows, seed, postcard = false) {
  const random = sampler(seed)
  const joints = [], across = [], down = [], seams = postcard ? new Path2D() : null
  const stride = cols + 1
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= cols; x++) {
      joints.push([x && x < cols ? x + random(-.019, .019) : x,
                   y && y < rows ? y + random(-.019, .019) : y])
    }
  }
  // The postcard has two featured pieces. Give them complementary silhouettes.
  const featuredAcross = { 11: 1, 17: -1, 18: 1, 24: 1 }
  const featuredDown = { 11: -1, 12: 1, 17: 1, 18: 1 }
  function edge(i, j, vertical, border) {
    const a = joints[i], b = joints[j]
    if (border) return [a, b]
    const direction = postcard && (vertical ? featuredDown : featuredAcross)[i]
    const points = makeCut(a, b, vertical, random, direction)
    if (seams) {
      seams.moveTo(...a)
      trace(seams, points, 0, 0, false)
    }
    return points
  }
  for (let i = 0; i < joints.length; i++) {
    const x = i % stride, y = Math.floor(i / stride)
    if (x < cols) across[i] = edge(i, i + 1, false, !y || y === rows)
    if (y < rows) down[i] = edge(i, i + stride, true, !x || x === cols)
  }
  const paths = Array.from({length: cols * rows}, (_, id) => {
    const x = id % cols, y = Math.floor(id / cols), i = id + y
    const p = new Path2D()
    p.moveTo(joints[i][0] - x, joints[i][1] - y)
    trace(p, across[i], x, y, false)
    trace(p, down[i + 1], x, y, false)
    trace(p, across[i + stride], x, y, true)
    trace(p, down[i], x, y, true)
    p.closePath()
    return p
  })
  return {paths, seams}
}

function surface(size) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  return canvas.getContext('2d')
}

function density(ctx, size) {
  const {a, b, c, d} = ctx.getTransform()
  return size * Math.max(Math.hypot(a, b), Math.hypot(c, d))
}

function outside(path) {
  const inverse = new Path2D(path)
  inverse.rect(-1, -1, 3, 3)
  return inverse
}

function shifted(ctx, mask, shift, color) {
  ctx.save()
  ctx.translate(shift * .58, shift)
  ctx.fillStyle = color
  ctx.fill(mask, 'evenodd')
  ctx.restore()
}

function cast(ctx, path, pixels, blur, offset, color) {
  ctx.save()
  ctx.shadowColor = color
  // Browser canvas shadows ignore the current transform.
  ctx.shadowBlur = blur * pixels
  ctx.shadowOffsetX = offset * pixels * .42
  ctx.shadowOffsetY = offset * pixels
  ctx.fillStyle = '#66492e'
  ctx.fill(path)
  ctx.restore()
}

function paint(ctx, image, cols, rows, id, path, style, pixels) {
  const placed = style === 'placed'
  const flat = style === 'flat'
  const featured = style === 'postcard'
  const held = style === 'held' || featured
  const unit = 1 / pixels
  const rim = featured ? Math.max(.015, .95 * unit) : Math.max(.007, .65 * unit)
  if (!flat && !placed) {
    const tray = style === 'tray'
    cast(ctx, path, pixels, held ? .126 : tray ? .059 : .081,
      held ? .103 : tray ? .03 : .047, featured ? 'rgba(20,31,23,.6)' : 'rgba(20,31,23,.34)')
    cast(ctx, path, pixels, .026, .022, featured ? 'rgba(26,21,12,.89)' : 'rgba(31,23,12,.47)')
    // A thin layer of warm paper core under the printed face.
    ctx.save()
    ctx.lineJoin = 'round'
    ctx.translate(featured ? .007 : .004, featured ? .031 : .015)
    ctx.lineWidth = rim * 1.2
    ctx.strokeStyle = '#705534'
    ctx.stroke(path)
    ctx.fillStyle = '#c7ac80'
    ctx.fill(path)
    ctx.restore()
  }
  ctx.save()
  ctx.clip(path)
  const x = id % cols, y = Math.floor(id / cols)
  const sw = (image.naturalWidth || image.width) / cols
  const sh = (image.naturalHeight || image.height) / rows
  // Limit the sampled region to the tile plus its tabs even at high zoom.
  const l = Math.max(0, x - .31), t = Math.max(0, y - .31)
  const w = Math.min(cols, x + 1.31) - l, h = Math.min(rows, y + 1.31) - t
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, l * sw, t * sh, w * sw, h * sh, l - x, t - y, w, h)
  if (!flat) {
    const inverse = outside(path)
    const width = Math.max(placed ? .008 : .015, (placed ? .65 : 1.05) * unit)
    shifted(ctx, inverse, -width, placed ? 'rgba(36,22,12,.26)' : 'rgba(40,25,10,.32)')
    shifted(ctx, inverse, width, placed ? 'rgba(255,253,235,.42)' : 'rgba(255,253,238,.66)')
    ctx.lineJoin = 'round'
    ctx.lineWidth = placed ? Math.max(.005, .55 * unit) : rim
    ctx.strokeStyle = placed ? 'rgba(45,29,15,.22)' :
      featured ? 'rgba(255,252,222,.94)' : 'rgba(255,252,222,.55)'
    ctx.stroke(path)
  }
  ctx.restore()
}

// Pack frequently moving pieces into up to three 4 MiB canvases. The board
// handles its stationary layer, so placed pieces never evict tray sprites.
function spriteCache() {
  const limit = 1024, pages = []
  let clock = 0
  function clear(page) {
    page.items.clear()
    page.ctx.clearRect(0, 0, limit, limit)
    page.left = page.top = page.next = 0
  }
  function get(key, side, render) {
    let page
    for (const p of pages) {
      const sprite = p.items.get(key)
      if (sprite) {
        p.time = ++clock
        return sprite
      }
      if ((p.left + side <= limit ? p.top : p.next) + side <= limit) page = p
    }
    if (!page) {
      if (pages.length === 3) {
        page = pages.reduce((a, b) => a.time < b.time ? a : b)
      } else {
        page = {ctx: surface(limit), items: new Map()}
        pages.push(page)
      }
      clear(page)
    }
    if (page.left + side > limit) {
      page.left = 0
      page.top = page.next
    }
    const {ctx, left, top} = page
    page.left += side
    page.next = Math.max(page.next, top + side)
    page.time = ++clock
    ctx.save()
    ctx.beginPath()
    ctx.rect(left + 1, top + 1, side - 2, side - 2)
    ctx.clip()
    ctx.translate(left, top)
    render(ctx)
    ctx.restore()
    const sprite = {canvas: ctx.canvas, left, top}
    page.items.set(key, sprite)
    return sprite
  }
  function destroy() {
    for (const {ctx} of pages) ctx.canvas.width = ctx.canvas.height = 0
    pages.length = 0
  }
  return {get, destroy}
}

export function createPieces(image, cols, rows, seed) {
  const {paths} = cutGrid(cols, rows, seed)
  const cache = spriteCache()
  const hitPaths = []
  let probe
  function hit(id, u, v) {
    if (!paths[id] || u < -.3 || v < -.3 || u > 1.3 || v > 1.3) return false
    probe ||= surface(1)
    // Browser path containment uses a small absolute tolerance. Test in
    // enlarged coordinates to keep even the narrow necks precise at high zoom.
    if (!hitPaths[id]) {
      hitPaths[id] = new Path2D()
      hitPaths[id].addPath(paths[id], {a: 1024, d: 1024})
    }
    return probe.isPointInPath(hitPaths[id], u * 1024, v * 1024)
  }
  function draw(ctx, id, x, y, size, style = 'loose') {
    if (!(size > 0) || !paths[id]) return
    const pixels = density(ctx, size)
    if (!(pixels > 0)) return
    if (style === 'placed' || style === 'flat' || pixels > 400) {
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(size, size)
      paint(ctx, image, cols, rows, id, paths[id], style, pixels)
      ctx.restore()
      return
    }
    // Round up to a stable resolution while pinching or picking up a piece.
    const level = Math.min(400, Math.ceil(2 ** (Math.ceil(Math.log2(Math.max(32, pixels)) * 3) / 3)))
    const pad = Math.ceil(level * (style === 'held' ? .65 : style === 'tray' ? .43 : .49)) + 2
    const side = level + pad * 2
    const sprite = cache.get(style + '/' + level + '/' + id, side, c => {
      c.translate(pad, pad)
      c.scale(level, level)
      paint(c, image, cols, rows, id, paths[id], style, level)
    })
    const ratio = size / level
    ctx.drawImage(sprite.canvas, sprite.left, sprite.top, side, side,
      x - pad * ratio, y - pad * ratio, side * ratio, side * ratio)
  }
  function destroy() {
    cache.destroy()
    paths.length = hitPaths.length = 0
    probe = image = null
  }
  return {path: id => paths[id], hit, draw, destroy}
}

function recess(ctx, path, pixels) {
  const felt = ctx.createLinearGradient(.2, 0, .8, 1)
  felt.addColorStop(0, '#31594c')
  felt.addColorStop(1, '#608974')
  ctx.save()
  ctx.fillStyle = felt
  ctx.fill(path)
  ctx.clip(path)
  const inverse = outside(path)
  ctx.save()
  ctx.shadowColor = 'rgba(13,29,20,.84)'
  ctx.shadowBlur = pixels * .092
  ctx.shadowOffsetY = pixels * .052
  ctx.shadowOffsetX = pixels * .028
  ctx.fill(inverse, 'evenodd')
  ctx.restore()
  shifted(ctx, inverse, .021, 'rgba(51,31,14,.8)')
  shifted(ctx, inverse, .012, 'rgba(180,145,95,.65)')
  shifted(ctx, inverse, -.01, 'rgba(255,248,210,.51)')
  ctx.restore()
}

export function drawPostcard(ctx, image, w, h, seed) {
  const {paths, seams} = cutGrid(6, 4, seed, true)
  const pixels = density(ctx, w / 6)
  const loose = [
    {id: 10, x: 4.99, y: 1.735, angle: .26},
    {id: 15, x: 3.955, y: 2.88, angle: -.28},
  ]
  ctx.save()
  ctx.scale(w / 6, h / 4)
  ctx.beginPath()
  ctx.rect(0, 0, 6, 4)
  ctx.clip()
  ctx.drawImage(image, 0, 0, 6, 4)
  function score(color, shift) {
    ctx.save()
    ctx.translate(.6 * shift, shift)
    const fade = ctx.createLinearGradient(1.35, 0, 4.2, 0)
    fade.addColorStop(0, 'transparent')
    fade.addColorStop(1, color)
    ctx.strokeStyle = fade
    ctx.lineWidth = Math.max(.011, .87 / pixels)
    ctx.stroke(seams)
    ctx.restore()
  }
  score('rgba(255,255,229,.72)', .011)
  score('rgba(44,33,16,.54)', 0)
  for (const {id} of loose) {
    ctx.save()
    ctx.translate(id % 6, Math.floor(id / 6))
    recess(ctx, paths[id], pixels)
    ctx.restore()
  }
  for (const {id, x, y, angle} of loose) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.translate(-.5, -.5)
    paint(ctx, image, 6, 4, id, paths[id], 'postcard', pixels)
    ctx.restore()
  }
  ctx.restore()
}
