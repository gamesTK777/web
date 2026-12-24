// Photos and progress stay in this browser. Only the cropped image is stored.
const DATABASE = 'tk777-jigsaw'
const PHOTOS = 'photos'
const GAMES = 'games'
const local = id => id.startsWith('local-')
const validKey = (id, count) => typeof id === 'string' && id.length > 0 && id.length <= 128 &&
  Number.isSafeInteger(count) && count > 0 && count <= 100000
const seconds = n => Number.isFinite(n) && n >= 0
const validPhoto = blob => blob instanceof Blob && blob.type === 'image/jpeg' &&
  blob.size > 0 && blob.size <= 8 * 1024 * 1024
const titleOf = value => (typeof value === 'string' && value.trim().slice(0, 80)) || 'マイ写真'

function snapshot(board) {
  try {
    const copy = JSON.parse(JSON.stringify(board))
    if (copy && typeof copy === 'object') return copy
  } catch {}
  throw new Error('パズルの配置を読み取れませんでした。')
}

function summary({id, count, elapsed, placed, updated, best, clears, active}) {
  return {id, count, elapsed, placed, updated, best, clears, active}
}

function connect() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1)
    // A blocked upgrade or a stalled storage process must not block play.
    let abandoned = false
    const timer = setTimeout(fail, 5000)
    function fail() {
      abandoned = true
      clearTimeout(timer)
      reject()
    }
    request.onerror = request.onblocked = fail
    request.onupgradeneeded = () => {
      if (abandoned) return request.transaction.abort()
      const db = request.result
      if (!db.objectStoreNames.contains(PHOTOS)) db.createObjectStore(PHOTOS, {keyPath: 'id'})
      if (!db.objectStoreNames.contains(GAMES)) db.createObjectStore(GAMES, {keyPath: ['id', 'count']})
    }
    request.onsuccess = () => {
      clearTimeout(timer)
      const db = request.result
      if (abandoned) db.close()
      else resolve(db)
    }
  })
}

// Enqueue dependent requests inside IDB callbacks (Safari may auto-commit
// across awaits). Publish the result only after the entire transaction commits.
function transact(db, names, mode, execute) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(names, mode)
    let result
    // A suspended tab can lose its storage process without an abort event.
    const timer = setTimeout(() => {
      try { tx.abort() } catch {}
      reject()
    }, 12000)
    tx.oncomplete = () => {
      clearTimeout(timer)
      resolve(result)
    }
    tx.onabort = () => {
      clearTimeout(timer)
      reject(tx.error)
    }
    try {
      execute(tx, value => { result = value })
    } catch (error) {
      clearTimeout(timer)
      try { tx.abort() } catch {}
      reject(error)
    }
  })
}

export async function openLibrary(onNotice = () => {}) {
  // Keep a mirror for temporary play if storage becomes unavailable mid-game.
  const photos = new Map()
  const games = new Map()
  const temporaryPhotos = new Set()
  let db = null
  let queue = Promise.resolve()
  function serial(work) {
    const result = queue.then(work)
    queue = result.catch(() => {})
    return result
  }
  let unavailable = false
  function temporary() {
    if (unavailable) return
    unavailable = true
    db?.close()
    db = null
    onNotice('端末に保存できません。新しい写真と進み具合はこのページを閉じると消えます。')
  }
  try {
    db = await connect()
    db.onversionchange = db.onclose = temporary
  } catch {
    temporary()
  }

  let warned = false
  function corrupt() {
    if (!warned) onNotice('読み取れない保存データをスキップしました。')
    warned = true
    return null
  }
  function readGame(row) {
    if (row === undefined) return null
    if (!row || !validKey(row.id, row.count) || !seconds(row.updated) ||
        !Number.isSafeInteger(row.clears) || row.clears < 0 ||
        (row.clears ? !seconds(row.best) : row.best !== null) ||
        typeof row.active !== 'boolean' || !seconds(row.elapsed) ||
        !Number.isInteger(row.placed) || row.placed < 0 || row.placed > row.count) return corrupt()
    try {
      return {...summary(row), board: row.active ? snapshot(row.board) : null}
    } catch {
      return corrupt()
    }
  }

  async function refresh(name, cache, decode, key) {
    if (!db) return
    try {
      const rows = await transact(db, name, 'readonly', (tx, done) => {
        const request = tx.objectStore(name).getAll()
        request.onsuccess = () => done(request.result)
      })
      cache.clear()
      for (const row of rows) {
        const entry = decode(row)
        if (entry) cache.set(key(entry), entry)
      }
    } catch {
      temporary()
    }
  }

  const gameKey = ({id, count}) => id + '/' + count

  // Read and modify in one transaction, including across two tabs. A stale tab
  // must not recreate progress after the corresponding picture was deleted.
  function game(id, count, change) {
    return serial(async () => {
      if (!validKey(id, count)) throw new Error('パズルの種類を確認してください。')
      const key = gameKey({id, count})
      let current = games.get(key) || null
      let next
      if (db) {
        try {
          next = await transact(db, local(id) ? [PHOTOS, GAMES] : GAMES,
            change ? 'readwrite' : 'readonly', (tx, done) => {
              const store = tx.objectStore(GAMES)
              const photo = local(id) && tx.objectStore(PHOTOS).getKey(id)
              const request = store.get([id, count])
              request.onsuccess = () => {
                if (photo && !photo.result) return done(null)
                current = readGame(request.result)
                const value = change ? change(current) : current
                if (value !== current) {
                  if (value) store.put(value)
                  else store.delete([id, count])
                }
                done(value)
              }
            })
        } catch {
          temporary()
        }
      }
      if (next === undefined) {
        next = local(id) && !photos.has(id) ? null : change ? change(current) : current
      }
      if (!next) {
        games.delete(key)
        return null
      }
      games.set(key, next)
      return change ? summary(next) : {...summary(next), board: next.active ? snapshot(next.board) : null}
    })
  }

  return {
    get persistent() { return db !== null },

    listPhotos() {
      return serial(async () => {
        await refresh(PHOTOS, photos, row => {
          if (!row || typeof row.id !== 'string' || !local(row.id) ||
              !validPhoto(row.blob) || !seconds(row.created)) return corrupt()
          return {...row, title: titleOf(row.title)}
        }, row => row.id)
        return [...photos.values()].sort((a, b) => b.created - a.created)
          .map(({id, blob, title}) => ({id, blob, title}))
      })
    },

    addPhoto(blob, title) {
      return serial(async () => {
        if (!validPhoto(blob)) throw new Error('写真を保存できません。別の写真を選んでください。')
        const id = 'local-' + Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(36)).join('-')
        let created = Date.now()
        for (const row of photos.values()) created = Math.max(created, row.created + 1)
        const entry = {id, blob, title: titleOf(title), created}
        if (db) {
          try {
            await transact(db, PHOTOS, 'readwrite', tx => tx.objectStore(PHOTOS).add(entry))
          } catch (error) {
            if (error?.name === 'QuotaExceededError') throw new Error('写真を保存する空き容量がありません。')
            temporary()
            temporaryPhotos.add(id)
          }
        } else temporaryPhotos.add(id)
        photos.set(id, entry)
        return {id, blob, title: entry.title}
      })
    },

    removePhoto(id) {
      return serial(async () => {
        if (typeof id !== 'string' || !local(id)) throw new Error('この写真は削除できません。')
        if (!temporaryPhotos.has(id)) {
          try {
            await transact(db, [PHOTOS, GAMES], 'readwrite', tx => {
              tx.objectStore(PHOTOS).delete(id)
              tx.objectStore(GAMES).delete(IDBKeyRange.bound([id], [id, []]))
            })
          } catch {
            throw new Error('写真を削除できませんでした。ページを開き直してください。')
          }
        }
        temporaryPhotos.delete(id)
        photos.delete(id)
        for (const [key, row] of games) if (row.id === id) games.delete(key)
      })
    },

    listGames() {
      return serial(async () => {
        await refresh(GAMES, games, readGame, gameKey)
        return [...games.values()].sort((a, b) => b.updated - a.updated).map(summary)
      })
    },

    load(id, count) { return game(id, count) },

    async save({id, count, elapsed, placed, board}) {
      if (!seconds(elapsed) || !Number.isInteger(placed) || placed < 0 || placed > count) {
        throw new Error('パズルの進み具合を保存できませんでした。')
      }
      // Capture at invocation, before the next drag can mutate the live board.
      const copy = snapshot(board)
      return game(id, count, previous => ({
        id, count, elapsed, placed, board: copy, active: true, updated: Date.now(),
        best: previous?.best ?? null, clears: previous?.clears ?? 0
      }))
    },

    async complete({id, count, elapsed}) {
      if (!seconds(elapsed)) throw new Error('タイムを記録できませんでした。')
      return game(id, count, previous => previous?.active === false ? previous : {
        id, count, elapsed, placed: count, board: null, active: false, updated: Date.now(),
        best: Math.min(previous?.best ?? elapsed, elapsed), clears: (previous?.clears ?? 0) + 1
      })
    },

    discard(id, count) {
      return game(id, count, previous => {
        if (!previous?.active) return previous
        if (!previous.clears) return null
        return {...previous, active: false, board: null, elapsed: 0, placed: 0, updated: Date.now()}
      })
    }
  }
}
