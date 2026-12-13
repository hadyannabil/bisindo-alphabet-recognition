import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'
import {
  features,
  loadForest,
  smoother,
  type Guess,
  type Point,
} from './forest'

function draw(
  canvas: HTMLCanvasElement,
  hands: Point[][],
  width: number,
  height: number,
) {
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, width, height)
  ctx.strokeStyle = 'rgba(255,255,255,.85)'
  ctx.shadowColor = '#222'
  ctx.shadowBlur = 2
  ctx.fillStyle = 'white'
  for (const hand of hands) {
    ctx.beginPath()
    for (const { start, end } of HandLandmarker.HAND_CONNECTIONS) {
      ctx.moveTo(hand[start].x * width, hand[start].y * height)
      ctx.lineTo(hand[end].x * width, hand[end].y * height)
    }
    ctx.stroke()
    for (const p of hand) {
      ctx.beginPath()
      ctx.arc(p.x * width, p.y * height, 2.5, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}
async function primary() {
  const files = await FilesetResolver.forVisionTasks('/wasm')
  const detector = await HandLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: '/hand.bin', delegate: 'CPU' },
    runningMode: 'IMAGE',
    numHands: 2,
    minHandDetectionConfidence: 0.3,
    minHandPresenceConfidence: 0.3,
  })
  return {
    close: () => detector.close(),
    detect: (input: HTMLCanvasElement) => detector.detect(input).landmarks,
  }
}
export async function prepare() {
  const hasGL = !!document.createElement('canvas').getContext('webgl2')
  const fallback = async () => (await import('./cpu')).cpuDetector()
  const [detector, buffer] = await Promise.all([
    hasGL ? primary().catch(fallback) : fallback(),
    fetch('/forest.bin').then((res) => res.arrayBuffer()),
  ])
  const predict = loadForest(buffer)
  let busy = false,
    closed = false
  const frame = document.createElement('canvas')
  const ctx = frame.getContext('2d')!
  const smooth = smoother()
  return {
    close() {
      closed = true
      if (!busy) detector.close()
    },
    async run(
      video: HTMLVideoElement,
      canvas: HTMLCanvasElement,
    ): Promise<Guess> {
      busy = true
      try {
        const ratio = Math.min(
          640 / Math.max(video.videoWidth, video.videoHeight),
          1,
        )
        const w = Math.round(video.videoWidth * ratio),
          h = Math.round(video.videoHeight * ratio)
        if (frame.width !== w || frame.height !== h) {
          frame.width = w
          frame.height = h
        }
        ctx.drawImage(video, 0, 0, w, h)
        const hands = await detector.detect(frame)
        if (closed) return smooth()
        draw(canvas, hands, w, h)
        const input = features(hands, w, h)
        return smooth(input ? predict(input) : undefined)
      } finally {
        busy = false
        if (closed) detector.close()
      }
    },
  }
}
