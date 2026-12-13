export const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
export type Point = { x: number; y: number; z: number }
export type Guess = { letter: string; score: number; stable: boolean }
export const empty: Guess = { letter: '', score: 0, stable: false }

// BISINDO-GEOM128-v1.0: two 63-value slots plus two presence flags.
// Keep raw, unmirrored coordinates and a shared bounding box for both hands.
export function features(hands: Point[][], width: number, height: number) {
  if (!hands.length || hands.length > 2 || hands.some((h) => h.length !== 21))
    return null
  const sorted = [...hands].sort(
    (a, b) =>
      a[0].x - b[0].x ||
      a[0].y - b[0].y ||
      a.reduce((s, p, i) => s + p.x - b[i].x, 0) ||
      a
        .flatMap((p, i) => [p.x - b[i].x, p.y - b[i].y, p.z - b[i].z])
        .find(Boolean) ||
      0,
  )
  const points = sorted.flat()
  const xs = points.map((p) => p.x * width),
    ys = points.map((p) => p.y * height)
  const xMin = Math.min(...xs),
    yMin = Math.min(...ys)
  const xMax = Math.max(...xs),
    yMax = Math.max(...ys)
  const scale = Math.max(1, xMax - xMin, yMax - yMin)
  const v = new Float32Array(128)
  sorted.forEach((hand, k) => {
    v[126 + k] = 1
    hand.forEach((p, j) => {
      const offset = 63 * k + j * 3
      v[offset] = (p.x * width - (xMin + xMax) / 2) / scale
      v[offset + 1] = (p.y * height - (yMin + yMax) / 2) / scale
      v[offset + 2] = ((p.z - hand[0].z) * width) / scale
    })
  })
  return v.every(Number.isFinite) ? v : null
}

// Preorder traversal. Each split stores its right child and feature index,
// followed by a float64 threshold. All leaves in the supplied model are pure.
export function loadForest(buffer: ArrayBuffer) {
  const data = new DataView(buffer)
  const count = data.getUint32(0, true)
  if (count !== 300) throw Error('Format model tidak cocok')
  let offset = 4
  const trees: number[] = []
  for (let i = 0; i < count; i++) {
    const length = data.getUint32(offset, true)
    trees.push(offset + 4)
    offset += 4 + 12 * length
  }
  if (offset !== buffer.byteLength) throw Error('Model tidak lengkap')
  return (v: Float32Array) => {
    const votes = new Uint16Array(26)
    for (const start of trees) {
      let cursor = start
      while (true) {
        const code = data.getInt32(cursor, true)
        if (code < 0) {
          votes[-1 - code]++
          break
        }
        cursor =
          v[code & 255] <= data.getFloat64(cursor + 4, true)
            ? cursor + 12
            : start + 12 * (code >>> 8)
      }
    }
    const best = Math.max(...votes)
    return { letter: letters[votes.indexOf(best)], score: best / count }
  }
}

export function smoother() {
  let window: string[] = []
  return (result?: Omit<Guess, 'stable'>): Guess => {
    if (!result || result.score < 0.42) {
      window = []
      return result ? { ...result, stable: false } : empty
    }
    window = [...window.slice(-8), result.letter]
    return {
      ...result,
      stable: window.filter((x) => x === result.letter).length >= 6,
    }
  }
}
