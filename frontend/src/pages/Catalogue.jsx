import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { requete } from '../api.js'
import CarteProduit from '../composants/CarteProduit.jsx'
import Chargement from '../composants/Chargement.jsx'
import Message from '../composants/Message.jsx'
import Pagination from '../composants/Pagination.jsx'

// Catalogue avec filtres : recherche, categorie, prix maximum, disponibilite, tri.
export default function Catalogue() {
  const [parametres, setParametres] = useSearchParams()
  const [produits, setProduits] = useState([])
  const [meta, setMeta] = useState(null)
  const [categories, setCategories] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  // Les filtres sont lus dans l'adresse (ex : /catalogue?categorie=romans&tri=prix_asc)
  const recherche = parametres.get('recherche') || ''
  const categorie = parametres.get('categorie') || ''
  const tri = parametres.get('tri') || ''
  const prixMax = parametres.get('prix_max') || ''
  const enStock = parametres.get('en_stock') || ''
  const page = parametres.get('page') || '1'

  useEffect(() => {
    requete('/categories')
      .then((reponse) => setCategories(reponse.data))
      .catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    async function charger() {
      setChargement(true)
      setErreur('')

      const filtres = new URLSearchParams()
      if (recherche) filtres.set('recherche', recherche)
      if (categorie) filtres.set('categorie', categorie)
      if (tri) filtres.set('tri', tri)
      if (prixMax) filtres.set('prix_max', prixMax)
      if (enStock) filtres.set('en_stock', '1')
      if (page) filtres.set('page', page)

      try {
        const reponse = await requete(`/produits?${filtres.toString()}`)
        setProduits(reponse.data)
        setMeta(reponse.meta)
      } catch (probleme) {
        setErreur(probleme.message)
      } finally {
        setChargement(false)
      }
    }

    charger()
  }, [recherche, categorie, tri, prixMax, enStock, page])

  // Change un filtre et remet la pagination a la page 1.
  function changerFiltre(nom, valeur) {
    const nouveaux = new URLSearchParams(parametres)
    if (valeur) {
      nouveaux.set(nom, valeur)
    } else {
      nouveaux.delete(nom)
    }
    nouveaux.delete('page')
    setParametres(nouveaux)
  }

  return (
    <div className="catalogue">
      <aside className="filtres">
        <h2 className="filtres__titre">Filtres</h2>

        <label className="champ">
          <span>Rechercher</span>
          <input
            type="search"
            placeholder="Titre ou description"
            value={recherche}
            onChange={(evenement) => changerFiltre('recherche', evenement.target.value)}
          />
        </label>

        <div className="champ">
          <span>Rayon</span>
          <div className="filtres__liste">
            <button
              type="button"
              className={categorie === '' ? 'puce puce--active' : 'puce'}
              onClick={() => changerFiltre('categorie', '')}
            >
              Tous les rayons
            </button>
            {categories.map((element) => (
              <button
                key={element.id}
                type="button"
                className={categorie === element.slug ? 'puce puce--active' : 'puce'}
                onClick={() => changerFiltre('categorie', element.slug)}
              >
                {element.nom}
                <span className="puce__nombre">{element.produits_count}</span>
              </button>
            ))}
          </div>
        </div>

        <label className="champ">
          <span>Prix maximum : {prixMax ? `${prixMax} DH` : 'tous'}</span>
          <input
            type="range"
            min="10"
            max="200"
            step="10"
            value={prixMax || 200}
            onChange={(evenement) => changerFiltre('prix_max', evenement.target.value)}
          />
        </label>

        <label className="champ champ--case">
          <input
            type="checkbox"
            checked={enStock === '1'}
            onChange={(evenement) => changerFiltre('en_stock', evenement.target.checked ? '1' : '')}
          />
          <span>Uniquement en stock</span>
        </label>

        <button type="button" className="bouton bouton--discret" onClick={() => setParametres({})}>
          Reinitialiser les filtres
        </button>
      </aside>

      <section className="catalogue__resultats">
        <div className="catalogue__entete">
          <h1>Catalogue</h1>
          <label className="tri">
            <span>Trier par</span>
            <select value={tri} onChange={(evenement) => changerFiltre('tri', evenement.target.value)}>
              <option value="">Nouveautes</option>
              <option value="prix_asc">Prix croissant</option>
              <option value="prix_desc">Prix decroissant</option>
              <option value="titre">Titre (A-Z)</option>
            </select>
          </label>
        </div>

        {meta && <p className="catalogue__compte">{meta.total} article(s) trouve(s)</p>}

        {chargement && <Chargement />}
        <Message>{erreur}</Message>

        {!chargement && !erreur && produits.length === 0 && (
          <p className="vide">Aucun produit ne correspond a ces filtres.</p>
        )}

        {!chargement && !erreur && produits.length > 0 && (
          <div className="grille-produits">
            {produits.map((produit) => (
              <CarteProduit key={produit.id} produit={produit} />
            ))}
          </div>
        )}

        <Pagination meta={meta} onChanger={(numero) => changerFiltre('page', String(numero))} />
      </section>
    </div>
  )
}
