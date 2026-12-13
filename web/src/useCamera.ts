import { useEffect, useState, useRef } from 'react'
import { empty } from './forest'
import type { prepare } from './vision'

export function useCamera() {
  const video = useRef<HTMLVideoElement>(null),
    canvas = useRef<HTMLCanvasElement>(null)
  const [enabled, toggle] = useState(false)
  const [ready, setReady] = useState(false)
  const [error, report] = useState('')
  const [guess, update] = useState(empty)
  const [fps, setFps] = useState(0)
  useEffect(() => {
    if (!enabled) return
    const el = video.current!,
      overlay = canvas.current!
    let stream: MediaStream | undefined,
      recognizer: Awaited<ReturnType<typeof prepare>> | undefined
    let cancel = false,
      id = 0
    const release = () => stream?.getTracks().forEach((t) => t.stop())
    function fail(reason: string) {
      if (!cancel) {
        report(reason)
        toggle(false)
      }
    }
    async function start() {
      let stage = 'camera'
      try {
        if (!navigator.mediaDevices?.getUserMedia)
          return fail(
            'Gunakan HTTPS atau localhost dan buka di browser yang mendukung kamera.',
          )
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: 'user',
            width: { ideal: 960 },
            height: { ideal: 600 },
          },
        })
        if (cancel) {
          release()
          return
        }
        stream.getVideoTracks()[0].onended = () =>
          fail('Kamera terputus. Coba aktifkan kembali.')
        el.srcObject = stream
        await el.play()
        if (cancel) return
        stage = 'model'
        const { prepare } = await import('./vision')
        if (cancel) return
        recognizer = await prepare()
        if (cancel) {
          recognizer.close()
          return
        }
        setReady(true)
        let last = -1,
          count = 0,
          since = performance.now()
        async function loop(now: number) {
          if (cancel) return
          if (
            el.readyState >= 2 &&
            el.currentTime !== last &&
            el.videoWidth > 0
          ) {
            last = el.currentTime
            try {
              const next = await recognizer!.run(el, overlay)
              if (cancel) return
              update(next)
            } catch {
              fail('Gagal memproses gambar. Coba aktifkan kamera lagi.')
              return
            }
            count++
            if (now - since >= 1000) {
              setFps(Math.round((count * 1000) / (now - since)))
              count = 0
              since = now
            }
          }
          id = requestAnimationFrame(loop)
        }
        id = requestAnimationFrame(loop)
      } catch (e) {
        if (stage === 'model')
          fail(
            'Model gagal dimuat. Periksa koneksi, lalu coba lagi di Chrome atau Edge.',
          )
        else
          fail(
            e instanceof DOMException && e.name === 'NotAllowedError'
              ? 'Akses kamera ditolak. Izinkan kamera di pengaturan situs, lalu coba lagi.'
              : 'Kamera tidak tersedia. Periksa perangkat atau tutup aplikasi lain yang memakai kamera.',
          )
      }
    }
    start()
    return () => {
      cancel = true
      cancelAnimationFrame(id)
      release()
      el.srcObject = null
      recognizer?.close()
      overlay.getContext('2d')?.clearRect(0, 0, overlay.width, overlay.height)
      setReady(false)
      update(empty)
      setFps(0)
    }
  }, [enabled])
  return {
    video,
    canvas,
    enabled,
    ready,
    guess,
    error,
    fps,
    toggle: () => {
      report('')
      toggle(!enabled)
    },
  }
}
