import { useState } from 'react'
import { basculerMode, modeEnCours } from './mode-sombre.js'

// Le bouton soleil / lune de la barre du haut.
// Il ne fait qu'une chose : demander a mode-sombre.js de changer de theme.
export default function BoutonModeSombre() {
  const [mode, setMode] = useState(() => modeEnCours())

  function changer() {
    setMode(basculerMode())
  }

  const sombre = mode === 'sombre'

  return (
    <button
      type="button"
      className="bouton-theme"
      onClick={changer}
      aria-label={sombre ? 'Passer en mode clair' : 'Passer en mode sombre'}
      title={sombre ? 'Mode clair' : 'Mode sombre'}
    >
      {sombre ? (
        // Soleil
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
        </svg>
      ) : (
        // Lune
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5z" />
        </svg>
      )}
    </button>
  )
}
