// Affiche la photo du produit. S'il n'y en a pas, on dessine un joli
// remplacement (icone livre ou stylo) au lieu d'une image cassee.

export default function VisuelProduit({ produit, petit = false }) {
  if (produit.image_url) {
    return <img src={produit.image_url} alt={produit.titre} loading="lazy" />
  }

  const estUnLivre = Boolean(produit.livre)

  return (
    <span className={petit ? 'visuel-absent visuel-absent--petit' : 'visuel-absent'} aria-hidden="true">
      {estUnLivre ? (
        <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.3">
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15.5H6.5A2.5 2.5 0 0 0 4 21z" />
          <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H19" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.3">
          <path d="M4 20l1.2-4.2L16.6 4.4a1.8 1.8 0 0 1 2.5 0l1.5 1.5a1.8 1.8 0 0 1 0 2.5L9.2 19.8z" />
          <path d="M15 6l3 3" />
        </svg>
      )}
      {!petit && <small>Sans photo</small>}
    </span>
  )
}
