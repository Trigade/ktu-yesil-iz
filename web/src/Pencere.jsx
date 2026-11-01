export default function Pencere({ baslik, kapat, children }) {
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
