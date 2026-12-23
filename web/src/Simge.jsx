import { donusumYolu } from './haritaSimgeleri.js'

const yollar = {
  harita: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  rehber: donusumYolu,
  eko: 'M5 20v-6m7 6V9m7 11V4',
  hesap: 'M17 7a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM3 22v-2q0-5 9-5t9 5v2',
  katman: 'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  yon: 'M3 10l18-7-7 18-3-8Z',
  kilit: 'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
  su: 'M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z',
  dunya: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-8 10 0 20 8-10 0-20',
  ara: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
}

export default function Simge({ ad }) {
  return (
    <svg className="simge" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
      <path d={yollar[ad]} />
    </svg>
  )
}
