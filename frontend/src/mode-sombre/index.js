// Point d'entree unique du mode sombre.
// C'est ce fichier que main.jsx importe : il charge les styles et l'initialisation.
// Pour retirer la fonctionnalite : supprimer ce dossier et les deux lignes
// qui l'utilisent (dans main.jsx et dans Entete.jsx). Rien d'autre n'en depend.
import './mode-sombre.css'

export { default as BoutonModeSombre } from './BoutonModeSombre.jsx'
export { initialiserModeSombre } from './mode-sombre.js'
