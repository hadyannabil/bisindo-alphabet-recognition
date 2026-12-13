import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { features, smoother, loadForest } from '../src/forest.ts'

const makeHand = (x, y) =>
  Array.from({ length: 21 }, (_, i) => ({
    x: x + i * 0.004,
    y: y - i * 0.007,
    z: -0.004 * i,
  }))
const left = makeHand(0.2, 0.65),
  right = makeHand(0.6, 0.65)

test('Landmarks are sorted by wrist and the global box is resolution independent', () => {
  const v = features([left, right], 640, 480)
  assert.equal(v.length, 128)
  assert.deepEqual(v, features([right, left], 1280, 960))
  assert.equal(v[0], -0.5)
  assert.equal(v[2], 0)
  assert.deepEqual(Array.from(v.slice(-2)), [1, 1])
})
test('The second slot is padded when only one hand is seen', () => {
  const v = features([left], 640, 480)
  assert.equal(v[126], 1)
  assert.equal(v[127], 0)
  assert.ok(v.slice(63, 126).every((x) => x === 0))
})
test('No hands or invalid data skips recognition', () => {
  assert.equal(features([], 640, 480), null)
  assert.equal(features([makeHand(NaN, 0)], 640, 480), null)
})
test('Six matching frames, reset on no hand or a low score', () => {
  const step = smoother(),
    a = { letter: 'A', score: 0.8 }
  for (let i = 0; i < 5; i++) assert.equal(step(a).stable, false)
  assert.equal(step(a).stable, true)
  assert.equal(step({ ...a, letter: 'B' }).stable, false)
  assert.equal(step({ ...a, score: 0.1 }).stable, false)
  assert.equal(step(a).stable, false)
  assert.equal(step().letter, '')
})
test('Packaged model agrees with the reference model on a fixed input', () => {
  const data = readFileSync('public/forest.bin')
  const predict = loadForest(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
  )
  const [input, letter, score] = JSON.parse(
    readFileSync('tests/reference.json', 'utf8'),
  )
  assert.deepEqual(predict(new Float32Array(input)), { letter, score })
})

test('All six examples run through the bundled model, including both hand counts',()=>{
 const data=readFileSync('public/forest.bin')
 const predict=loadForest(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength))
 const samples=JSON.parse(readFileSync('src/demo.json'))
 const counts=new Set()
 for(const [key,hands] of Object.entries(samples)){
   const f=features(hands.map(h=>h.map(([x,y,z])=>({x,y,z}))),key==='A'?640:230,key==='A'?427:230)
   counts.add(hands.length)
   const result=predict(f)
   assert.equal(result.letter,key)
   assert.ok(result.score>0&&result.score<=1)
   console.log(key,Math.round(300*result.score))
 }
 assert.deepEqual([...counts].sort(),[1,2])
})
test('Each letter has a unique monochrome vector illustration', () => {
  const drawings = new Set()
  for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
    const svg = readFileSync(`public/alfabet/${letter}.svg`, 'utf8')
    assert.ok(svg.includes('Peragaan huruf ' + letter + ' BISINDO'))
    assert.match(svg, /<svg .*viewBox="/)
    assert.match(svg, /<path d="/)
    assert.doesNotMatch(svg, /NaN|Infinity|<script|<image/)
    for (const [, color] of svg.matchAll(/"#([0-9a-f]{3,6})"/gi)) {
      assert.equal(new Set(color.match(color.length === 3 ? /./g : /../g)).size, 1)
    }
    drawings.add(svg.slice(svg.indexOf('<g ')))
  }
  assert.equal(drawings.size, 26)
})

test('The webcam feed retains native color', () => {
  const css = readFileSync('src/style.css', 'utf8')
  assert.doesNotMatch(css, /grayscale\(|saturate\(0\)/i)
})
