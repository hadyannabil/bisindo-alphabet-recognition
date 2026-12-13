import { useState, useEffect, useRef } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  Camera,
  CameraOff,
  Check,
  Copy,
  CornerDownLeft,
  Delete,
  FlipHorizontal2,
  Keyboard,
  Maximize,
  Minimize,
  Trash2,
  X,
} from 'lucide-react'
import {useExample,Skeleton,samples,type Sample} from './Skeleton'
import { empty, letters } from './forest'
import { useCamera } from './useCamera'

const common = [
  'SAYA',
  'SAYANG',
  'SAYUR',
  'SAYAP',
  'HALO',
  'MAKAN',
  'MAKANAN',
  'MAKNA',
  'MAKIN',
  'KAMU',
  'TERIMA',
  'KASIH',
  'SELAMAT',
  'PAGI',
  'BISINDO',
  'SIGNARA',
]
let savedText: string | undefined
function Composer({ text, set }: { text: string; set: (s: string) => void }) {
  const [words, load] = useState(common)
  const [notice, tell] = useState('')
  const edit = useRef<HTMLInputElement>(null)
  useEffect(() => {
    fetch('/kata.txt')
      .then((r) => (r.ok ? r.text() : ''))
      .then((s) =>
        load([...new Set([...common, ...s.toUpperCase().split(/\s+/)])]),
      )
      .catch(() => {})
  }, [])
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => tell(''), 1800)
      return () => clearTimeout(t)
    }
  }, [notice])
  useEffect(() => {
    if (edit.current && document.activeElement !== edit.current)
      edit.current.scrollLeft = edit.current.scrollWidth
  }, [text])
  const start = text.lastIndexOf(' ') + 1,
    prefix = text.slice(start)
  const options: string[] = []
  for (const word of words) {
    if (
      word.length > prefix.length &&
      word.startsWith(prefix) &&
      word.length <= 18
    )
      options.push(word)
    if (options.length === 4) break
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      tell('Tersalin')
    } catch {
      edit.current?.select()
      tell('Tekan Ctrl+C')
    }
  }
  return (
    <section className="composer glass">
      <div className="com-top">
        <label htmlFor="text">Teks tersusun</label>
        <button onClick={copy} disabled={!text}>
          <Copy />
          {notice || 'Salin'}
        </button>
        <button onClick={() => set('')} disabled={!text}>
          <Trash2 />
          Bersihkan
        </button>
      </div>
      <div className="input-row">
        <input
          id="text"
          ref={edit}
          autoComplete="off"
          spellCheck={false}
          placeholder="Mulai mengeja…"
          value={text}
          onChange={(e) => set(e.target.value.toUpperCase())}
        />
        {text.length > 0 && text.length < 12 && (
          <span aria-hidden="true">
            {text}
            <i />
          </span>
        )}
      </div>
      <div className="com-bottom">
        <div className="suggestions">
          {options.map((word) => (
            <button
              className="pill"
              key={word}
              onClick={() => set(text.slice(0, start) + word + ' ')}
            >
              {word}
            </button>
          ))}
        </div>
        <div className="editing">
          <button
            onClick={() => set(text.trimEnd() + (text.trim() ? ' ' : ''))}
          >
            <Keyboard />
            Spasi
          </button>
          <button disabled={!text} onClick={() => set(text.slice(0, -1))}>
            <Delete />
            Hapus
          </button>
        </div>
      </div>
    </section>
  )
}
export function Detection({ target }: { target?: string }) {
  const cam = useCamera()
  const [text, set] = useState(() => savedText ?? (target ? '' : 'SAY'))
  const [example, exampleMode] = useState(!target)
  const [mirror, flip] = useState(true)
  const [large, zoom] = useState(false)
  const [auto, setAuto] = useState(false)
  const [status, message] = useState('')
  const [complete, finish] = useState(false)
  const [dirty, mark] = useState(savedText !== undefined)
  const locked = useRef(''),
    last = useRef(-1000)
  const screen = useRef<HTMLDivElement>(null)
  const demo = example && !cam.enabled
  const [sample,pick]=useState<Sample>('A')
  const preview=useExample(demo,sample)
  const {letter,score}=cam.ready?cam.guess:demo&&preview.guess?preview.guess:empty
  const stable=cam.ready && cam.guess.stable
  const match = demo ? !!letter : stable && (!target || letter === target)
  function write(value: string) {
    savedText = value
    mark(true)
    set(value)
  }
  function confirm() {
    if ((target && complete) || !match || performance.now() - last.current < 700) return
    last.current = performance.now()
    locked.current = letter
    write(text + letter)
    if (target) finish(true)
    message(
      target
        ? 'Benar! Huruf ' + letter + ' ditambahkan.'
        : 'Huruf ' + letter + ' ditambahkan',
    )
  }
  function toggle() {
    if (!cam.enabled && !dirty) set('')
    locked.current = ''
    exampleMode(false)
    message('')
    cam.toggle()
  }
  useEffect(() => {
    if (!status) return
    const id = setTimeout(() => message(''), 1600)
    return () => clearTimeout(id)
  }, [status])
  useEffect(() => {
    if (!letter) {
      const t = setTimeout(() => {
        locked.current = ''
      }, 500)
      return () => clearTimeout(t)
    }
    if (complete || !auto || !match || locked.current === letter || !cam.ready) return
    const timer = setTimeout(confirm, 700)
    return () => clearTimeout(timer)
  }, [auto, match, letter, cam.ready, text, complete])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') zoom(false)
      if (
        e.target instanceof HTMLButtonElement ||
        e.target instanceof HTMLAnchorElement
      )
        return
      if (e.key === 'Enter' && !e.repeat) confirm()
      if (
        e.target instanceof HTMLInputElement ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return
      if (e.key === 'Backspace') {
        e.preventDefault()
        write(text.slice(0, -1))
      }
      if (e.key === ' ') {
        e.preventDefault()
        if (text && !text.endsWith(' ')) write(text + ' ')
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  useEffect(() => {
    if (large) {
      screen.current?.focus()
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [large])
  const cameraLabel = cam.enabled ? 'Matikan kamera' : 'Aktifkan kamera'
  return (
    <main className="detect">
      <div className="page-heading">
        <h1>{target ? 'Latihan huruf ' + target : 'Deteksi isyarat'}</h1>
        {target && (
          <a className="exit" href="#deteksi" aria-label="Akhiri latihan">
            <X />
          </a>
        )}
        <a
          className="pill guide-link"
          href={target ? '#alfabet/' + target : '#alfabet'}
        >
          <BookOpen />
          Panduan gestur
          <ArrowUpRight />
        </a>
      </div>
      <section className="workspace glass">
        <div
          className={'camera' + (large ? ' enlarged' : '')}
          ref={screen}
          tabIndex={-1}
        >
          {demo && sample!=='A' && <Skeleton letter={sample} mirror={!mirror} />}
          {!cam.enabled && (!demo || sample==='A') && (
            <img
              className={
                'feed' + (mirror ? '' : ' mirror') + (demo ? '' : ' dim')
              }
              alt={demo ? 'Simulasi gestur A' : ''}
              src="/camera.png"
            />
          )}
          <video
            muted
            playsInline
            ref={cam.video}
            className={'feed' + (mirror ? ' mirror' : '')}
          />
          <canvas
            className={'feed' + (mirror ? ' mirror' : '')}
            ref={cam.canvas}
          />
          <button className="pill badge" onClick={toggle}>
            {cam.enabled ? (
              <>
                <i />
                {cam.ready ? 'Kamera aktif' : 'Batalkan'}
              </>
            ) : (
              <>
                <Camera />
                {cameraLabel}
              </>
            )}
          </button>
          <span className="fps">
            {demo ? 'Demo tanpa kamera' : cam.ready && cam.fps ? cam.fps + ' FPS' : ''}
          </span>
          {!demo && !cam.ready && (
            <div className="prompt" role="status">
              {cam.enabled ? (
                'Menyiapkan kamera dan model…'
              ) : (
                <>
                  {cam.error ||
                    (target
                      ? 'Peragakan huruf ' + target + ' di depan kamera.'
                      : 'Video diproses di perangkatmu.')}
                  <button className="pill primary" onClick={toggle}>
                    {cam.error ? 'Coba lagi' : cameraLabel}
                  </button>
                  {cam.error && (target?<a href="#deteksi">Coba demo</a>:<button onClick={()=>exampleMode(true)}>Coba demo tanpa kamera</button>)}
                </>
              )}
            </div>
          )}
          <div className={demo?"tools demo-bar":"tools"}>
            {demo?samples.map(l=><button key={l} aria-pressed={sample===l} aria-label={'Sampel '+l} onClick={()=>{pick(l);message('')}}>{l}</button>):<button
              onClick={toggle} aria-label={cameraLabel} title={cameraLabel}>
              {cam.enabled ? <CameraOff /> : <Camera />}
            </button>}
            {!demo&&<button
              aria-label="Cerminkan tampilan"
              title="Cerminkan tampilan"
              aria-pressed={mirror}
              onClick={() => flip(!mirror)}
            >
              <FlipHorizontal2 />
            </button>}
            <button
              aria-label={large ? 'Perkecil' : 'Perbesar kamera'}
              onClick={() => zoom(!large)}
            >
              {large ? <Minimize /> : <Maximize />}
            </button>
          </div>
        </div>
        <article className="result">
          <div className="result-title">
            <h2>Hasil deteksi</h2>
            <span className="pill">
              {stable && <Check />}
              {demo?'Sampel':stable
                ? target
                  ? match
                    ? 'Benar'
                    : 'Coba lagi'
                  : 'Stabil'
                : letter
                  ? 'Tahan'
                  : 'Menunggu'}
            </span>
          </div>
          <div className="reading">
            <strong className="silver" aria-live="polite">
              {letter || '–'}
            </strong>
            <small role="status">
              {status || (demo && !letter ? preview.error?'Gagal memuat model':'Memuat model…':'') ||
                (cam.ready && !letter
                  ? 'Tunjukkan tangan ke kamera'
                  : auto && demo
                    ? 'Aktifkan kamera untuk mode otomatis'
                    : '')}
            </small>
          </div>
          <div className="confidence">
            Suara model <b>{letter?Math.round(score * 300)+'/300 · '+Math.round(score * 100)+'%':'—'}</b>
          </div>
          <div className="meter">
            <div style={{ width: score * 100 + '%' }} />
          </div>
          {demo?<p className="sample-caption">Pilih sampel untuk menguji model pada titik tangan yang sudah diekstrak.</p>:<button
            className="auto"
            role="switch"
            aria-checked={auto}
            onClick={() => setAuto(!auto)}
          >
            Konfirmasi otomatis
            <i />
          </button>}
          <div className="confirm">
            {target && complete ? (
              <a
                href={'#alfabet/' + letters[(letters.indexOf(target) + 1) % 26]}
                className="pill primary"
              >
                Huruf berikutnya
                <ArrowUpRight />
              </a>
            ) : (
              <button
                className="pill primary"
                disabled={!match}
                onClick={confirm}
              >
                Konfirmasi huruf
                <CornerDownLeft />
              </button>
            )}
          </div>
        </article>
      </section>
      <Composer text={text} set={write} />
      <p className="privacy-note">Video diproses di perangkatmu. Signara tidak mengunggah rekaman kamera.
      {!target && !demo&&<button className="pill" onClick={()=>{if(cam.enabled)cam.toggle();exampleMode(true);message('')}}>Kembali ke demo</button>}</p>
    </main>
  )
}
