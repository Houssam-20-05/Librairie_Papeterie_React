// =====================================================================
// Mode sombre : toute la logique est ici, dans ce seul fichier.
// Le site n'a besoin de connaitre que deux fonctions :
//   - initialiserModeSombre() : au demarrage, applique le bon theme
//   - basculerMode()          : quand on clique sur le bouton de la navbar
// Le theme est applique en mettant data-theme="sombre" sur la balise <html>.
// Les couleurs sont dans mode-sombre.css.
// =====================================================================

const CLE = 'mode-sombre' // 'clair' ou 'sombre', retenu dans le navigateur
const PREFERENCE_SYSTEME = '(prefers-color-scheme: dark)'

// Le mode choisi par l'utilisateur, ou a defaut celui du systeme.
function modeActuel() {
  const enregistre = localStorage.getItem(CLE)

  if (enregistre === 'clair' || enregistre === 'sombre') {
    return enregistre
  }

  return window.matchMedia(PREFERENCE_SYSTEME).matches ? 'sombre' : 'clair'
}

// Met le theme en place sans l'enregistrer (utile au premier chargement).
function appliquer(mode) {
  document.documentElement.setAttribute('data-theme', mode === 'sombre' ? 'sombre' : 'clair')
}

// Appelee une fois au demarrage du site.
export function initialiserModeSombre() {
  appliquer(modeActuel())

  // Tant que l'utilisateur n'a pas clique, on suit les changements du systeme.
  window.matchMedia(PREFERENCE_SYSTEME).addEventListener('change', (evenement) => {
    if (!localStorage.getItem(CLE)) {
      appliquer(evenement.matches ? 'sombre' : 'clair')
    }
  })
}

// Appelee par le bouton : on change de theme et on retient le choix.
export function basculerMode() {
  const nouveau = modeActuel() === 'sombre' ? 'clair' : 'sombre'

  appliquer(nouveau)
  localStorage.setItem(CLE, nouveau)

  return nouveau
}

// Permet au bouton de savoir dans quel mode on est (pour l'icone).
export function modeEnCours() {
  return modeActuel()
}
