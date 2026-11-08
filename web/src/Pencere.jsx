// sayfa: alt sekmede tam sayfa olarak gösterilir (kapatma yok); yoksa modal pencere
export default function Pencere({ baslik, kapat, sayfa, children }) {
  if (sayfa)
    return (
      <section className="sayfa" aria-label={baslik}>
        <h2>{baslik}</h2>
        {children}
      </section>
    )
  return (
    <div className="modal" onClick={kapat}>
      <div className="pencere" role="dialog" aria-modal="true" aria-label={baslik} onClick={(e) => e.stopPropagation()}>
        <button className="kapat" onClick={kapat} aria-label="Kapat">
          ×
        </button>
        <h2>{baslik}</h2>
        {children}
      </div>
    </div>
  )
}
