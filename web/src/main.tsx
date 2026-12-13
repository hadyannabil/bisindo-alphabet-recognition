import { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Github,
  Camera,
  Hand,
  Type,
  Layers,
  Maximize,
  X,
} from 'lucide-react'
import { letters } from './forest'
import { guide } from './guide'
import { Detection } from './Detection'
import './style.css'

const tabs = ['Beranda', 'Deteksi', 'Alfabet', 'Tentang']
function readRoute() {
  const [, page, raw] = location.hash.match(/^#([a-z]+)(?:\/([A-Z]))?$/) ?? []
  return {
    page: tabs.find((t) => t.toLowerCase() === page) ?? 'Beranda',
    letter: raw,
  }
}
function Header({ page }: { page: string }) {
  return (
    <header>
      <a href="#beranda" className="brand">
        <img src="/signara.svg" alt="" />
        Signara
      </a>
      <nav aria-label="Halaman">
        {tabs.map((t) => (
          <a
            href={'#' + t.toLowerCase()}
            key={t}
            aria-current={page === t ? 'page' : undefined}
          >
            {t}
          </a>
        ))}
      </nav>
      <a
        className="pill git"
        aria-label="Buka GitHub proyek BISINDO"
        href="https://github.com/hadyannabil/bisindo-alphabet-recognition"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Github fill="currentColor" />
        <span>GitHub</span>
        <ArrowUpRight />
      </a>
    </header>
  )
}
const instructions = [
  [Camera, 'Aktifkan kamera', 'Izinkan akses kamera di browser.'],
  [Hand, 'Peragakan huruf', 'Posisikan tangan di dalam bingkai.'],
  [Type, 'Susun kata', 'Konfirmasi huruf untuk menyusun teks.'],
] as const
const method = [
  [Hand, 'Deteksi tangan', 'MediaPipe melacak 21 titik pada tiap tangan.'],
  [Layers, 'Ekstraksi fitur', 'Posisi titik diubah menjadi 128 fitur.'],
  [Type, 'Prediksi huruf', 'Random Forest mengenali huruf A–Z.'],
] as const
function Steps({ about = false }) {
  return (
    <ol className="steps glass">
      {(about ? method : instructions).map(([Icon, title, body], i) => (
        <li key={title}>
          <div>
            0{i + 1}
            <Icon />
          </div>
          <h2>{title}</h2>
          <p>{body}</p>
        </li>
      ))}
    </ol>
  )
}
function Home() {
  return (
    <main className="home">
      <section className="hero">
        <div className="art" aria-hidden="true" />
        <div className="lead">
          <h1>
            Dari isyarat
            <br />
            menjadi
            <br />
            <span className="silver">kata.</span>
          </h1>
          <p>
            Kenali alfabet BISINDO lewat kamera dan susun huruf menjadi kata.
          </p>
          <div className="actions">
            <a href="#deteksi" className="pill primary">
              Mulai deteksi <ArrowUpRight />
            </a>
            <a className="plain" href="#alfabet">
              Pelajari alfabet <ArrowRight />
            </a>
          </div>
        </div>
      </section>
      <Steps />
    </main>
  )
}
function About() {
  return (
    <main className="about">
      <section className="hero">
        <div className="art" aria-hidden="true" />
        <div className="lead">
          <h1>
            Tentang
            <br />
            <span className="silver">Signara.</span>
          </h1>
          <p>
            Signara mengenali 26 huruf alfabet BISINDO melalui kamera dan
            membantu pengguna menyusunnya menjadi kata.
          </p>
        </div>
      </section>
      <Steps about />
      <section className="metrics">
        <div>
          <h2>Hasil validasi</h2>
          <span>1.001 gambar</span>
        </div>
        <dl>
          {[
            ['79,62%', 'Tingkat deteksi tangan'],
            ['75,53%', 'Akurasi saat tangan terdeteksi'],
            ['60,14%', 'Akurasi keseluruhan'],
          ].map(([value, label]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="context">
          <p><strong>Validasi model Python.</strong> Dari 1.001 gambar, tangan terdeteksi pada 797 gambar. Model mengenali 602 huruf dengan benar. Akurasi 75,53% dihitung dari 797 gambar tersebut, sedangkan 60,14% mencakup semua gambar.</p>
          <p><strong>Batasan.</strong> Signara mengenali alfabet statis A–Z. Gerakan berurutan dan percakapan BISINDO belum dicakup. Hasil kamera dipengaruhi pencahayaan, posisi tangan, dan perangkat.</p>
          <p><strong>Implementasi web.</strong> Dua kelompok 63 koordinat dan dua penanda keberadaan tangan membentuk 128 fitur. Sebanyak 300 pohon memberi suara. Demo menggunakan titik contoh, sedangkan kamera mengonfirmasi kestabilan jika setidaknya 6 dari 9 prediksi terakhir cocok dengan huruf terbaru.</p>
        </div>
        <footer>Proyek tim Computer Vision · Universitas Brawijaya
          <a href="https://doi.org/10.17632/ywnjpbcz8m.1" target="_blank" rel="noreferrer">Dataset Sanjaya (2024) <ArrowUpRight/></a>
          <a href="https://github.com/hadyannabil/bisindo-alphabet-recognition/blob/main/models/metrics.json" target="_blank" rel="noreferrer">Metrik Python <ArrowUpRight/></a>
        </footer>
      </section>
    </main>
  )
}

function Alphabet({ letter }: { letter: string }) {
  const index = letters.indexOf(letter),
    { hands, first, second } = guide(letter)
  const popup = useRef<HTMLDialogElement>(null)
  const move = (offset: number) =>
    (location.hash = 'alfabet/' + letters[(index + 26 + offset) % 26])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.altKey || e.metaKey || e.ctrlKey) return
      if (e.key === 'ArrowLeft') move(-1)
      if (e.key === 'ArrowRight') move(1)
      if (/^[a-z]$/i.test(e.key))
        location.hash = 'alfabet/' + e.key.toUpperCase()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [index])
  const illustration = (
    <img
      className="hand-sign"
      src={`/alfabet/${letter}.svg`}
      alt={`Peragaan huruf ${letter}. ${first} ${second}`}
    />
  )
  return (
    <main className="alphabet">
      <div className="page-heading">
        <h1>Alfabet BISINDO</h1>
        <div className="pager">
          <span>{String(index + 1).padStart(2, '0')} / 26</span>
          <button
            className="circle"
            aria-label="Huruf sebelumnya"
            onClick={() => move(-1)}
          >
            <ArrowLeft />
          </button>
          <button
            className="circle"
            aria-label="Huruf berikutnya"
            onClick={() => move(1)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
      <section className="glass workspace">
        <div className="sign-image">
          {illustration}
          <button
            className="expand circle"
            aria-label="Perbesar contoh"
            onClick={() => popup.current?.showModal()}
          >
            <Maximize />
          </button>
        </div>
        <article className="lesson">
          <div className="letter-row">
            <strong className="silver" aria-live="polite">
              {letter}
            </strong>
            <span className="pill hands">
              <Hand />
              {hands === 2 && <Hand />}
              {hands === 2 ? 'Dua' : 'Satu'} tangan
            </span>
          </div>
          <h2>Cara memperagakan</h2>
          <ol>
            <li>{first}</li>
            <li>{second}</li>
          </ol>
          <a className="primary pill" href={'#deteksi/' + letter}>
            Latih huruf {letter}
            <ArrowUpRight />
          </a>
        </article>
      </section>
      <section className="keyboard glass">
        <h2>Pilih huruf</h2>
        <div>
          {Array.from(letters).map((l) => (
            <a
              key={l}
              onClick={() => {
                const panel = document.querySelector('.sign-image')
                if (panel && panel.getBoundingClientRect().top < 0) {
                  panel.scrollIntoView({ block: 'start' })
                }
              }}
              href={'#alfabet/' + l}
              aria-current={letter === l ? 'true' : undefined}
            >
              <img src={`/alfabet/${l}.svg`} alt="" />
              {l}
            </a>
          ))}
        </div>
      </section>
      <p className="privacy-note">Bentuk isyarat bisa berbeda antardaerah. Kamera menilai pose tangan, bukan urutan gerakan. <a className="plain" href="#tentang">Sumber dan batasan <ArrowUpRight/></a></p>
      <dialog
        ref={popup}
        className="lightbox"
        aria-label="Contoh huruf"
        onClick={() => popup.current?.close()}
      >
        {illustration}
        <button className="circle" aria-label="Tutup contoh">
          <X />
        </button>
        <strong>{letter}</strong>
      </dialog>
    </main>
  )
}

function App() {
  const [{ page, letter }, route] = useState(readRoute)
  useEffect(() => {
    function navigate() {
      route(readRoute())
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => {
    document.title = page + ' · Signara'
    window.scrollTo(0, 0)
  }, [page])
  return (
    <div className="shell">
      <Header page={page} />
      {page === 'Beranda' ? (
        <Home />
      ) : page === 'Tentang' ? (
        <About />
      ) : page === 'Alfabet' ? (
        <Alphabet letter={letter || 'A'} />
      ) : (
        <Detection key={letter} target={letter} />
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
