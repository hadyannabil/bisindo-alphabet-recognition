import { defineConfig } from 'vite'
import { cpSync } from 'node:fs'
// Run MediaPipe from the same origin, including in offline local development.
cpSync('node_modules/@mediapipe/tasks-vision/wasm', 'public/wasm', {
  recursive: true,
})
export default defineConfig({})
for (const ext of ['js', 'wasm']) {
  const name = 'litert_wasm_internal.' + ext
  cpSync('node_modules/@litertjs/core/wasm/' + name, 'public/wasm/' + name)
}
