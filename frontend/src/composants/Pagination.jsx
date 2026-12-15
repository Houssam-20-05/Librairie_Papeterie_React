// Boutons "page precedente / suivante".
export default function Pagination({ meta, onChanger }) {
  if (!meta || meta.last_page <= 1) return null

  return (
    <div className="pagination">
      <button
        type="button"
        className="bouton bouton--contour"
        onClick={() => onChanger(meta.current_page - 1)}
        disabled={meta.current_page === 1}
      >
        Precedent
      </button>

      <span className="pagination__info">
        Page {meta.current_page} sur {meta.last_page}
      </span>

      <button
        type="button"
        className="bouton bouton--contour"
        onClick={() => onChanger(meta.current_page + 1)}
        disabled={meta.current_page === meta.last_page}
      >
        Suivant
      </button>
    </div>
  )
}
