function difficulty(label, duration, vocabulary) {
  return Object.freeze({ label, duration, words: Object.freeze(vocabulary.trim().split(/\s+/)) })
}

export const MODES = Object.freeze({
  rookie: difficulty('ビギナー', 60, `
    dusk glow rain haze wind moon star lens echo mist
    rush wave beam crew city knot gate volt zone misty
    flash cove lime dark wake lift keen lamp rail peak
    silk jet ride cool flare orbit drift dash jump zinc
    byte frost light nova pace tune flux neon code hush
  `),
  agent: difficulty('スタンダード', 60, `
    skyline rhythm phantom midnight copper crystal
    beacon signal violet eclipse ripple velvet winter
    mirror chrome street avenue arcade studio switch
    lantern ember cobalt shadow static vector orbiting
    pulse vapor thunder landing cipher kinetic circuit
    vantage engine tunnel motion rocket silver jacket
    galaxy summit station canvas origin plume
  `),
  expert: difficulty('エキスパート', 45, `
    afterglow nightfall velocity reflection interference
    revolution silhouette overdrive wavelength ultraviolet
    nightclub cityscape perimeter resonance turbulence
    countdown projection transmission radiance soundtrack
    coastline navigation frequency constellation equilibrium
    metropolis waterfall laboratory calibration atmosphere
    instrument chromatic architecture escapement spectrogram
    imagination windscreen panorama crosscurrent reverberation
  `)
})

const modeWeight = { rookie: 1, agent: 2, expert: 3 }

export class TypingRun {
  #source
  #random
  #bag = []
  #elapsed = 0
  #cleanWord = true

  word = ''
  cursor = 0
  hits = 0
  mistakes = 0
  words = 0
  combo = 0
  bestCombo = 0
  score = 0
  state = 'playing'

  constructor(mode = 'agent', random = Math.random) {
    this.mode = Object.hasOwn(MODES, mode) ? mode : 'agent'
    const rules = MODES[this.mode]
    this.maxTime = rules.duration
    this.#source = rules.words
    this.#random = random
    this.word = this.#draw()
  }

  get remaining() {
    return this.maxTime - this.#elapsed
  }

  #draw() {
    if (!this.#bag.length) {
      this.#bag = [...this.#source]
      for (let index = this.#bag.length - 1; index > 0; index--) {
        const other = Math.floor(this.#random() * (index + 1))
        const previous = this.#bag[index]
        this.#bag[index] = this.#bag[other]
        this.#bag[other] = previous
      }
      const next = this.#bag.length - 1
      if (this.#bag[next] === this.word) {
        this.#bag[next] = this.#bag[0]
        this.#bag[0] = this.word
      }
    }
    return this.#bag.pop()
  }

  type(char) {
    if (this.state !== 'playing' || typeof char !== 'string' || !/^[a-z]$/i.test(char)) return 'ignored'
    if (char.toLowerCase() !== this.word[this.cursor]) {
      this.mistakes++
      this.combo = 0
      this.#cleanWord = false
      return 'miss'
    }

    this.hits++
    this.cursor++
    const weight = modeWeight[this.mode]
    this.score += 10 * weight
    if (this.cursor < this.word.length) return 'hit'

    this.words++
    if (this.#cleanWord) this.combo++
    this.bestCombo = Math.max(this.bestCombo, this.combo)
    this.score += (50 + Math.min(12, this.combo) * 12) * weight
    this.word = this.#draw()
    this.cursor = 0
    this.#cleanWord = true
    return 'word'
  }

  advance(seconds) {
    if (this.state !== 'playing' || !Number.isFinite(seconds) || seconds <= 0) return false
    this.#elapsed = Math.min(this.maxTime, this.#elapsed + seconds)
    if (this.remaining > 0) return false
    this.state = 'finished'
    return true
  }

  pause() {
    if (this.state === 'playing') this.state = 'paused'
  }

  resume() {
    if (this.state === 'paused') this.state = 'playing'
  }

  result() {
    const attempts = this.hits + this.mistakes
    return {
      score: this.score,
      words: this.words,
      hits: this.hits,
      mistakes: this.mistakes,
      accuracy: attempts ? Math.round(this.hits / attempts * 100) : 0,
      wpm: this.#elapsed ? Math.round(this.hits * 12 / this.#elapsed) : 0,
      bestCombo: this.bestCombo,
    }
  }
}
