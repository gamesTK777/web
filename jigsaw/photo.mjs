const WIDTH = 1800
const HEIGHT = 1200
const DEFAULT_TITLE = '私の写真'
const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

function icon(path) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="${path}"/></svg>`
}

function editor() {
  const dialog = document.createElement('dialog')
  dialog.className = 'jig-photo'
  dialog.setAttribute('aria-labelledby', 'jig-photo-heading')
  dialog.innerHTML = `
    <form>
      <header>
        <h2 id="jig-photo-heading">写真を切り取る</h2>
        <button type="button" class="jp-close" aria-label="閉じる" autofocus>${icon('M6 6l12 12M18 6L6 18')}</button>
      </header>
      <div class="jp-frame">
        <canvas width="1080" height="720" tabindex="0"
          aria-label="切り取り範囲。ドラッグまたは矢印キーで位置を調整"></canvas>
      </div>
      <div class="jp-controls">
        <p>写真をドラッグして位置を調整できます。</p>
        <label class="jp-zoom">拡大
          <input type="range" min="100" max="400" value="100" aria-label="写真の拡大率">
          <output>100%</output>
        </label>
        <div class="jp-tools">
          <button type="button" class="jp-rotate">${icon('M20 10a8 8 0 1 0 0 5M20 4v6h-6')}90°回転</button>
          <button type="button" class="jp-reset">${icon('M4 10a8 8 0 1 1 0 5M4 4v6h6')}リセット</button>
        </div>
        <label class="jp-title">写真のタイトル
          <input type="text" maxlength="40" autocomplete="off" placeholder="${DEFAULT_TITLE}" value="${DEFAULT_TITLE}">
        </label>
      </div>
      <footer>
        <button type="button" class="jp-cancel">キャンセル</button>
        <button type="submit" class="jp-accept">${icon('M4 12l5 5L20 6')}この写真を使う</button>
      </footer>
    </form>`
  return dialog
}

// All positions use output pixels relative to the center, so a screen resize
// or a change in device pixel ratio cannot alter the saved composition.
function compose(dialog, image) {
  const canvas = dialog.querySelector('canvas')
  const frame = dialog.querySelector('.jp-frame')
  const slider = dialog.querySelector('[type=range]')
  const percent = dialog.querySelector('output')
  const width = image.naturalWidth
  const height = image.naturalHeight
  const pointers = new Map()
  let x = 0, y = 0, turn = 0, zoom = 1
  let scale = 1

  function draw(target) {
    const ctx = target.getContext('2d', {alpha: false})
    if (!ctx) throw Error('この写真を表示できませんでした。')
    ctx.save()
    ctx.scale(target.width / WIDTH, target.height / HEIGHT)
    ctx.fillStyle = '#fffcf5'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
    ctx.translate(WIDTH / 2 + x, HEIGHT / 2 + y)
    ctx.rotate(turn * Math.PI / 2)
    ctx.scale(scale, scale)
    if (target !== canvas) ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, -width / 2, -height / 2)
    ctx.restore()
  }

  function render() {
    const w = turn % 2 ? height : width
    const h = turn % 2 ? width : height
    scale = Math.max(WIDTH / w, HEIGHT / h) * zoom
    const limitX = Math.max(0, (w * scale - WIDTH) / 2)
    const limitY = Math.max(0, (h * scale - HEIGHT) / 2)
    x = clamp(x, -limitX, limitX)
    y = clamp(y, -limitY, limitY)
    slider.value = Math.round(zoom * 100)
    percent.value = slider.value + '%'
    slider.setAttribute('aria-valuetext', percent.value)
    draw(canvas)
  }

  function point(event) {
    const box = canvas.getBoundingClientRect()
    return {
      x: ((event.clientX - box.left) / box.width - .5) * WIDTH,
      y: ((event.clientY - box.top) / box.height - .5) * HEIGHT
    }
  }
  function gesture() {
    const [a, b] = pointers.values()
    if (!b) return {...a, distance: 1}
    return {
      x: (a.x + b.x) / 2, y: (a.y + b.y) / 2,
      distance: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y))
    }
  }
  function move(amount, from = {x: 0, y: 0}, to = from) {
    const next = clamp(amount, 1, 4)
    // Preserve the point under the two fingers (or mouse wheel).
    x = to.x + (x - from.x) * next / zoom
    y = to.y + (y - from.y) * next / zoom
    zoom = next
    render()
  }

  canvas.onpointerdown = event => {
    if (event.button !== 0 || pointers.size >= 2) return
    canvas.setPointerCapture(event.pointerId)
    pointers.set(event.pointerId, point(event))
    frame.classList.add('jp-moving')
  }
  canvas.onpointermove = event => {
    if (!pointers.has(event.pointerId)) return
    const before = gesture()
    pointers.set(event.pointerId, point(event))
    const after = gesture()
    move(zoom * after.distance / before.distance, before, after)
  }
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = event => {
    pointers.delete(event.pointerId)
    if (!pointers.size) frame.classList.remove('jp-moving')
  }
  canvas.addEventListener('wheel', event => {
    event.preventDefault()
    const dy = event.deltaY * (event.deltaMode ? 16 : 1)
    move(zoom * Math.exp(-dy * .0015), point(event))
  }, {passive: false})
  canvas.onkeydown = event => {
    const step = event.shiftKey ? 80 : 15
    const offsets = {ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step]}
    if (!Object.hasOwn(offsets, event.key)) return
    event.preventDefault()
    x += offsets[event.key][0]
    y += offsets[event.key][1]
    render()
  }
  slider.oninput = () => move(slider.valueAsNumber / 100)
  dialog.querySelector('.jp-rotate').onclick = () => {
    const priorScale = scale
    turn = (turn + 1) % 4
    const w = turn % 2 ? height : width
    const h = turn % 2 ? width : height
    const ratio = Math.max(WIDTH / w, HEIGHT / h) * zoom / priorScale
    const priorX = x
    x = -y * ratio
    y = priorX * ratio
    render()
  }
  dialog.querySelector('.jp-reset').onclick = () => {
    x = y = turn = 0
    zoom = 1
    render()
  }
  render()
  return draw
}

async function encode(draw) {
  const output = document.createElement('canvas')
  output.width = WIDTH
  output.height = HEIGHT
  try {
    draw(output)
    const jpeg = quality => new Promise(resolve => output.toBlob(resolve, 'image/jpeg', quality))
    let blob = await jpeg(.91)
    if (blob?.size > 2 * 1024 * 1024) blob = await jpeg(.8)
    if (!blob?.size || blob.type !== 'image/jpeg') throw Error()
    return blob
  } finally {
    output.width = 0
  }
}

export async function cropPhoto(file) {
  if (!(file instanceof Blob) || !file.size || file.type.includes('svg') ||
      (file.type && !file.type.startsWith('image/'))) {
    throw Error('写真を選択してください。')
  }
  const url = URL.createObjectURL(file)
  const image = new Image()
  let dialog
  try {
    await new Promise((resolve, reject) => {
      image.onload = resolve
      image.onerror = reject
      image.src = url
    })
    if (!image.naturalWidth || !image.naturalHeight) throw Error()
    dialog = editor()
    document.body.append(dialog)
    const draw = compose(dialog, image)
    const form = dialog.querySelector('form')
    const submit = dialog.querySelector('.jp-accept')
    return await new Promise((resolve, reject) => {
      dialog.onclose = () => resolve(null)
      dialog.querySelector('.jp-close').onclick = dialog.querySelector('.jp-cancel').onclick =
        () => dialog.close()
      form.onsubmit = async event => {
        event.preventDefault()
        if (submit.disabled) return
        submit.disabled = true
        submit.textContent = '準備中…'
        const title = form.querySelector('[type=text]').value.trim() || DEFAULT_TITLE
        try {
          const blob = await encode(draw)
          if (dialog.open) resolve({blob, title})
        } catch (error) {
          if (dialog.open) reject(error)
        }
      }
      dialog.showModal()
    })
  } catch {
    throw Error(dialog ? '写真を切り取れませんでした。別の写真をお試しください。' :
      '写真を読み込めませんでした。JPEGやPNGの写真をお試しください。')
  } finally {
    if (dialog?.open) dialog.close()
    if (dialog) {
      dialog.querySelector('canvas').width = 0
      dialog.remove()
    }
    image.removeAttribute('src')
    URL.revokeObjectURL(url)
  }
}
