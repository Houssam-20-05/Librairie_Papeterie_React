// Petit indicateur de chargement.
export default function Chargement({ texte = 'Chargement...' }) {
  return (
    <div className="chargement">
      <span className="chargement__rond" />
      <span>{texte}</span>
    </div>
  )
}
