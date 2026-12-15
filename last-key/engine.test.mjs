import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MODES, TypingRun } from './engine.mjs'

const finishWord = run => {
  for (const letter of run.word.slice(run.cursor, -1)) assert.equal(run.type(letter), 'hit')
  return run.type(run.word.at(-1))
}

test('accepts Latin letters case-insensitively and a miss leaves the cursor on the expected character', () => {
  const run = new TypingRun('rookie', () => 0)
  assert.equal(run.type('Enter'), 'ignored')
  assert.equal(run.type('かな'), 'ignored')
  assert.equal(run.type(' '), 'ignored')
  assert.equal(run.type(run.word[0].toUpperCase()), 'hit')
  const wrong = run.word[1] === 'a' ? 'b' : 'a'
  assert.equal(run.type(wrong), 'miss')
  assert.equal(run.cursor, 1)
  assert.equal(run.hits, 1)
  assert.equal(run.mistakes, 1)
  assert.equal(run.result().accuracy, 50)
})

test('only clean completed words count toward the combo and bonus', () => {
  const run = new TypingRun('agent', () => .4)
  const length = run.word.length
  assert.equal(finishWord(run), 'word')
  assert.equal(run.cursor, 0)
  assert.equal(run.words, 1)
  assert.equal(run.combo, 1)
  assert.equal(run.score, (length * 10 + 62) * 2)
  assert.equal(finishWord(run), 'word')
  assert.equal(run.combo, 2)

  assert.equal(run.type(run.word[0] === 'a' ? 'b' : 'a'), 'miss')
  assert.equal(run.combo, 0)
  assert.equal(finishWord(run), 'word')
  assert.equal(run.combo, 0)
  assert.equal(finishWord(run), 'word')
  assert.equal(run.combo, 1)
  assert.equal(run.result().bestCombo, 2)
})

test('deals every word in a shuffled bag without immediate repeats at the boundary', () => {
  for (const mode of Object.keys(MODES)) {
    const run = new TypingRun(mode, () => 0)
    const words = MODES[mode].words
    assert.equal(new Set(words).size, words.length)
    const firstBag = new Set()
    for (let index = 0; index < words.length; index++) {
      const previous = run.word
      firstBag.add(previous)
      assert.equal(finishWord(run), 'word')
      assert.notEqual(run.word, previous)
    }
    assert.deepEqual(firstBag, new Set(words))
  }
})

test('counts active seconds and finishes exactly once without accepting more letters', () => {
  const run = new TypingRun('expert')
  assert.equal(run.maxTime, 45)
  assert.equal(run.advance(-1), false)
  assert.equal(run.advance(Infinity), false)
  assert.equal(run.advance(20), false)
  run.pause()
  assert.equal(run.advance(30), false)
  assert.equal(run.type(run.word[0]), 'ignored')
  assert.equal(run.remaining, 25)
  run.resume()
  assert.equal(run.advance(35), true)
  assert.equal(run.advance(1), false)
  assert.equal(run.remaining, 0)
  run.resume()
  assert.equal(run.state, 'finished')
  assert.equal(run.type(run.word[0]), 'ignored')
})

test('reports hits, accuracy and words per minute using active play time', () => {
  const run = new TypingRun('not-a-mode', () => 0)
  assert.equal(run.mode, 'agent')
  assert.equal(run.result().accuracy, 0)
  run.type(run.word[0] === 'z' ? 'y' : 'z')
  const letters = run.word.slice(0, 4)
  for (const letter of letters) run.type(letter)
  run.advance(30)
  run.pause()
  run.advance(30)
  assert.deepEqual(run.result(), {
    score: 80, words: 0, hits: 4, mistakes: 1, accuracy: 80, wpm: 2, bestCombo: 0,
  })
})
