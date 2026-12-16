import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, meaning, Prompt } from './lexicon.mjs';

function type(prompt, keys) {
  for (const key of keys) {
    assert.equal(prompt.hit(key), true, `${prompt.typed} > ${key} (guide: ${prompt.rest})`);
  }
}

test('every cue appears once per 18 runs with a fresh draw for each language', t => {
  const rng = t.mock.method(Math, 'random', () => 0);
  const seen = { jp: new Set(), en: new Set() };
  for (const pick of [0, .9999]) {
    // Deal from opposite ends on successive cycles, alternating languages.
    rng.mock.mockImplementation(() => pick);
    const cycle = { jp: new Set(), en: new Set() };
    for (let round = 0; round < 18; round++) {
      for (const language of ['jp', 'en']) {
        const run = deck(language);
        assert.equal(run.length, 18);
        run.forEach((item, i) => {
          const key = item.kana || item.text;
          const pool = cycle[language];
          assert.ok(!pool.has(key), 'repeat: ' + key);
          pool.add(key);
          const prompt = new Prompt(item);
          const suggestion = prompt.rest;
          const stage = Math.floor(i / 6);
          assert.equal(prompt.typed, '');
          assert.equal(prompt.done, false);
          assert.match(suggestion, /^[a-z]+( [a-z]+)*$/);
          const label = meaning(item.text);
          assert.match(label, /^[ぁ-んー]+( [ぁ-んー]+)*$/u, item.text);
          assert.ok(label.length <= 10, label);
          if (language === 'en') {
            assert.equal(item.kana, '');
            assert.equal(item.text, suggestion.toUpperCase());
            assert.equal(suggestion.includes(' '), i % 6 >= 3, item.text);
            assert.ok(suggestion.length <= [10, 12, 13][stage], item.text);
            for (const word of item.text.split(' ')) assert.ok(word.length <= 6, word);
          } else {
            assert.equal(item.kana, item.text.replaceAll(' ', ''));
            assert.match(suggestion, /^[a-z]+$/);
            assert.ok(suggestion.length <= [13, 15, 15][stage], item.kana);
          }
          type(prompt, suggestion.toUpperCase());
          assert.equal(prompt.done, true);
          assert.equal(prompt.typed, suggestion);
          assert.equal(prompt.rest, '');
          assert.equal(prompt.hit('a'), false);
        });
      }
    }
    for (const language of ['jp', 'en']) {
      assert.equal(cycle[language].size, 324);
      if (pick === 0) seen[language] = cycle[language];
      else assert.deepEqual(cycle[language], seen[language]);
    }
  }
});

test('meanings use short kana translations for single words and complete lines', () => {
  assert.equal(meaning('CAT'), 'ねこ');
  assert.equal(meaning('I CAN SWIM'), 'およげるよ');
  assert.equal(meaning('YOU CAN DO IT'), 'きみなら できるよ');
  for (const text of ['UNKNOWN', 'cat', 'ねこ', 'constructor']) assert.equal(meaning(text), text);
});

test('Japanese spaces are visual hints, English spaces are keys', () => {
  const jp = new Prompt({ text: 'ねこが ねる', kana: 'ねこがねる' });
  type(jp, 'nekoga');
  assert.equal(jp.hit(' '), false);
  type(jp, 'neru');
  assert.equal(jp.done, true);
  const en = new Prompt({ text: 'YOU CAN DO IT', kana: '' });
  type(en, 'you');
  assert.equal(en.hit('c'), false);
  type(en, ' can do it');
  assert.equal(en.done, true);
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
