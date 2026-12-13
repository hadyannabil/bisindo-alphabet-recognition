import { letters } from './forest'

const steps: [number, string, string][] = [
  [
    2,
    'Pertemukan ujung kedua telunjuk.',
    'Satukan ujung ibu jari hingga membentuk segitiga.',
  ],
  [
    2,
    'Rentangkan tiga jari ke samping.',
    'Tempelkan telunjuk tangan lain melintang di ujung ketiga jari.',
  ],
  [
    1,
    'Tekuk jari telunjuk ke arah ibu jari.',
    'Sisakan celah agar bentuknya menyerupai C.',
  ],
  [
    2,
    'Tegakkan salah satu telunjuk.',
    'Sentuhkan ibu jari dan telunjuk tangan lain pada kedua ujungnya.',
  ],
  [
    1,
    'Rentangkan tiga jari ke samping.',
    'Renggangkan ketiganya hingga menyerupai garis-garis huruf E.',
  ],
  [
    2,
    'Rentangkan dua jari sejajar ke samping.',
    'Sentuhkan telunjuk tangan lain di bawah jari yang lebih rendah.',
  ],
  [
    2,
    'Kepalkan kedua tangan.',
    'Tumpuk kepalan secara mendatar seperti pada contoh.',
  ],
  [
    2,
    'Tegakkan kedua telunjuk sejajar.',
    'Rentangkan satu ibu jari hingga menyentuh telunjuk lainnya.',
  ],
  [1, 'Kepalkan tangan dengan santai.', 'Angkat hanya jari kelingking.'],
  [
    1,
    'Kepalkan tangan dan rentangkan kelingking.',
    'Putar pergelangan agar kelingking mengarah ke samping.',
  ],
  [
    2,
    'Tegakkan telunjuk satu tangan.',
    'Arahkan dua jari tangan lain secara miring ke sisi telunjuk itu.',
  ],
  [
    1,
    'Tegakkan telunjuk dan lipat tiga jari lainnya.',
    'Rentangkan ibu jari hingga membentuk sudut siku-siku.',
  ],
  [
    2,
    'Buka satu telapak tangan ke arah kamera.',
    'Sentuhkan tiga ujung jari lainnya pada telapak itu.',
  ],
  [
    2,
    'Buka satu telapak tangan ke arah kamera.',
    'Sentuhkan dua ujung jari lainnya pada telapak itu.',
  ],
  [
    1,
    'Lengkungkan telunjuk ke arah ibu jari.',
    'Pertemukan kedua ujungnya hingga membentuk lingkaran.',
  ],
  [
    2,
    'Tegakkan satu telunjuk.',
    'Jepit bagian atasnya dengan ibu jari dan telunjuk tangan lain.',
  ],
  [
    2,
    'Bentuk lingkaran dengan ibu jari dan telunjuk.',
    'Sentuhkan telunjuk lainnya pada sisi bawah lingkaran.',
  ],
  [
    1,
    'Angkat satu jari dan rentangkan jari di sebelahnya ke samping.',
    'Pertahankan posisi tangan saat mencoba deteksi pose.',
  ],
  [
    2,
    'Bentuk lengkungan dengan kedua tangan.',
    'Susun berlawanan arah hingga jari di tengah bersentuhan.',
  ],
  [
    2,
    'Tegakkan satu telunjuk.',
    'Letakkan telunjuk lain mendatar di atasnya untuk membentuk T.',
  ],
  [
    1,
    'Rentangkan ibu jari dan kelingking.',
    'Lipat tiga jari tengah ke arah telapak.',
  ],
  [
    1,
    'Angkat telunjuk dan jari tengah.',
    'Renggangkan kedua jari hingga membentuk V.',
  ],
  [
    2,
    'Rentangkan ibu jari dan kelingking kedua tangan.',
    'Temukan ujung kedua ibu jari di tengah.',
  ],
  [
    2,
    'Arahkan kedua telunjuk secara diagonal.',
    'Silangkan kedua ujung telunjuk membentuk X.',
  ],
  [
    2,
    'Rentangkan telunjuk dan ibu jari membentuk cabang huruf Y.',
    'Pegang pergelangan dengan tangan lain dan arahkan telunjuk ke atas.',
  ],
  [
    1,
    'Tekuk siku dan arahkan lengan bawah ke atas.',
    'Tekuk pergelangan hingga jari mengarah mendatar seperti pada gambar.',
  ],
]
export function guide(letter: string) {
  const index = letters.indexOf(letter)
  const [hands, first, second] = steps[index]
  return {hands,first,second}
}
