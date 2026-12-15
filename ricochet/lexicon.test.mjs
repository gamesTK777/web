import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, meaning, Prompt } from './lexicon.mjs';

function type(prompt, keys) {
  for (const key of keys) {
    assert.equal(prompt.hit(key), true, `${prompt.typed} > ${key} (guide: ${prompt.rest})`);
  }
}

test('each chapter draws five distinct words and a finale, all cues are playable', t => {
  // Sweep every position in each pool, including the last, deterministically.
  const rng = t.mock.method(Math, 'random', () => 0);
  for (const language of ['jp', 'en']) {
    const all = new Set();
    for (let pick = 0; pick < 20; pick++) {
      rng.mock.mockImplementation(() => (pick + 0.5) / 20);
      const run = deck(language);
      assert.equal(run.length, 18);
      assert.equal(new Set(run.map(item => item.text)).size, 18);
      run.forEach((item, i) => {
        all.add(item.text);
        const prompt = new Prompt(item);
        const suggestion = prompt.rest;
        assert.equal(prompt.typed, '');
        assert.equal(prompt.done, false);
        assert.match(suggestion, /^[a-z]+( [a-z]+)*$/);
        assert.equal(suggestion.includes(' '), language === 'en' && i % 6 === 5);
        assert.equal(Boolean(item.kana), language === 'jp');
        type(prompt, suggestion.toUpperCase());
        assert.equal(prompt.done, true);
        assert.equal(prompt.typed, suggestion);
        assert.equal(prompt.rest, '');
        assert.equal(prompt.hit('a'), false);
      });
    }
    assert.equal(all.size, 75);
    if (language === 'en') {
      for (const cue of all) assert.match(meaning(cue), /[ぁ-んァ-ン一-龯]/u, cue);
    }
  }
});

test('meaning translates uppercase cues only and falls back to the original text', () => {
  assert.equal(meaning('ROOF'), '屋根');
  assert.equal(meaning('FIRST LIGHT'), '夜明けの光');
  for (const text of ['UNKNOWN', 'roof', '夜風', 'constructor']) assert.equal(meaning(text), text);
});

test('mistakes preserve the current path and its other possible spellings', () => {
  const prompt = new Prompt({ kana: 'しずく' });
  assert.equal(prompt.rest, 'shizuku');
  type(prompt, 's');
  for (const mistake of ['a', 'Shift', 'し', ' ', '', 'hi', null]) {
    assert.equal(prompt.hit(mistake), false);
    assert.equal(prompt.typed, 's');
    assert.equal(prompt.rest, 'hizuku');
  }
  type(prompt, 'izuku');
  assert.equal(prompt.done, true);
});

test('alternate spellings work together, including contracted and doubled sounds', () => {
  for (const [kana, variants] of Object.entries({
    しちふじつ: ['shichifujitsu', 'sitihuzitu'],
    だっしゅつ: ['dasshutsu', 'dassyutu', 'dassilyutu', 'daxtushutu', 'daltusixyutsu'],
    けっちゃく: ['kecchaku', 'ketchaku', 'kettyaku', 'keccyaku', 'kettixyaku'],
    じょうしょう: ['joushou', 'zyousyou', 'jyoucilyou'],
    ざんきょう: ['zankyou', 'zannkixyou', 'zaxnkyou'],
    きんの: ['kinno', 'kinnno', 'kixnno'],
    ぎんいろ: ['ginniro', 'gixniro'],
    ねおん: ['neonn', 'neoxn'],
  })) {
    for (const variant of variants) {
      const prompt = new Prompt({ kana });
      type(prompt, variant);
      assert.equal(prompt.done, true, variant);
      assert.equal(prompt.typed, variant);
    }
  }
});

test('the remaining guide always gives a valid continuation', () => {
  for (const [kana, keys] of [['だっしゅつ', 'dassilyutu'], ['きんのとびら', 'kinnotobira'], ['ざんきょう', 'zannkyou']]) {
    for (let i = 0; i <= keys.length; i++) {
      const prompt = new Prompt({ kana });
      type(prompt, keys.slice(0, i));
      type(prompt, prompt.rest);
      assert.equal(prompt.done, true);
    }
  }
});

test('ん before a vowel cannot be skipped and a terminal ん needs both keys', () => {
  const prompt = new Prompt({ kana: 'ぎんいん' });
  type(prompt, 'gin');
  assert.equal(prompt.hit('i'), false);
  type(prompt, 'nin');
  assert.equal(prompt.done, false);
  assert.equal(prompt.rest, 'n');
  type(prompt, 'n');
  assert.equal(prompt.done, true);
});
