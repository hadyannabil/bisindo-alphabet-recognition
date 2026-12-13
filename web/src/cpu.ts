// WebGL-free fallback for browsers where MediaPipe cannot upload a camera frame.
// Read the two uncompressed TFLite models from this version of hand_landmarker.task.
import {
  loadLiteRt,
  loadAndCompile,
  Tensor,
  type CompiledModel,
} from '@litertjs/core'
import type { Point } from './forest'
let runtime: ReturnType<typeof loadLiteRt> | undefined
const anchors: { x: number; y: number }[] = []
for (const [stride, repeat] of [
  [8, 2],
  [16, 6],
]) {
  for (let y = stride / 2; y < 192; y += stride)
    for (let x = stride / 2; x < 192; x += stride) {
      for (let i = 0; i < repeat; i++) anchors.push({ x, y })
    }
}

async function infer(
  model: CompiledModel,
  source: HTMLCanvasElement,
  side: number,
  transform: DOMMatrix,
) {
  const temp = document.createElement('canvas')
  temp.width = temp.height = side
  const ctx = temp.getContext('2d')!
  ctx.setTransform(transform.inverse())
  ctx.drawImage(source, 0, 0)
  const pixels = ctx.getImageData(0, 0, side, side).data
  const rgb = new Float32Array(side * side * 3)
  for (let i = 0, k = 0; i < pixels.length; i += 4) {
    rgb[k++] = pixels[i] / 255
    rgb[k++] = pixels[i + 1] / 255
    rgb[k++] = pixels[i + 2] / 255
  }
  const tensor = new Tensor(rgb, [1, side, side, 3])
  try {
    const outputs = await model.run(tensor)
    try {
      return outputs.map((t) => (t.toTypedArray() as Float32Array).slice())
    } finally {
      outputs.forEach((t) => t.delete())
    }
  } finally {
    tensor.delete()
  }
}

type Palm = { x: number; y: number; size: number; angle: number }
function palms(boxes: Float32Array, scores: Float32Array) {
  const candidates = anchors
    .map(({ x, y }, i) => {
      const b = i * 18
      return {
        score: scores[i],
        x: x + boxes[b],
        y: y + boxes[b + 1],
        size: Math.max(boxes[b + 2], boxes[b + 3]),
        angle: Math.atan2(
          boxes[b + 8] - boxes[b + 4],
          boxes[b + 5] - boxes[b + 9],
        ),
      }
    })
    .filter((p) => p.score > Math.log(0.3 / 0.7) && p.size > 0)
    .sort((a, b) => b.score - a.score)
  const keep: Palm[] = []
  for (const p of candidates) {
    if (
      keep.some(
        (q) => Math.hypot(p.x - q.x, p.y - q.y) < (p.size + q.size) * 0.32,
      )
    )
      continue
    keep.push(p)
    if (keep.length === 2) break
  }
  return keep
}

export async function cpuDetector() {
  runtime ??= loadLiteRt(
    new URL('/wasm/litert_wasm_internal.js', location.href).href,
  )
  const [, bundle] = await Promise.all([
    runtime,
    fetch('/hand.bin').then((r) => r.arrayBuffer()),
  ])
  const read = (offset: number) => {
    const v = new DataView(bundle, offset)
    if (v.getUint32(0, true) !== 0x04034b50 || v.getUint16(8, true) !== 0)
      throw Error('Format model tidak sesuai')
    const start = offset + 30 + v.getUint16(26, true) + v.getUint16(28, true)
    return new Uint8Array(bundle, start, v.getUint32(18, true)).slice()
  }
  const palm = await loadAndCompile(read(2), { accelerator: 'wasm' })
  const hand = await loadAndCompile(read(2339932), { accelerator: 'wasm' })
  return {
    close() {
      palm.delete()
      hand.delete()
    },
    async detect(frame: HTMLCanvasElement) {
      const { width: w, height: h } = frame,
        side = Math.max(w, h)
      const square = new DOMMatrix()
        .translate((w - side) / 2, (h - side) / 2)
        .scale(side / 192)
      const [boxes, scores] = await infer(palm, frame, 192, square)
      const found: Point[][] = []
      for (const p of palms(boxes, scores)) {
        const crop = square
          .translate(p.x, p.y)
          .rotate((p.angle * 180) / Math.PI)
          .translate(0, -0.5 * p.size)
          .scale((2.6 * p.size) / 224)
          .translate(-112, -112)
        const [xyz, confidence] = await infer(hand, frame, 224, crop)
        if (confidence[0] < 0.3) continue
        const points = Array.from({ length: 21 }, (_, i) => {
          const pos = crop.transformPoint({ x: xyz[3 * i], y: xyz[3 * i + 1] })
          return {
            x: pos.x / w,
            y: pos.y / h,
            z: (xyz[3 * i + 2] * Math.hypot(crop.a, crop.b)) / (0.4 * w),
          }
        })
        found.push(points)
      }
      return found
    },
  }
}
