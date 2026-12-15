// Petites fonctions de mise en forme utilisees partout dans le site.

export function prix(montant) {
  return `${Number(montant).toFixed(2)} DH`
}

export function date(texte) {
  if (!texte) return '-'
  return new Date(texte).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

export function dateCourte(texte) {
  if (!texte) return '-'
  return new Date(texte).toLocaleDateString('fr-FR')
}

export function dateHeure(texte) {
  if (!texte) return '-'
  return new Date(texte).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
