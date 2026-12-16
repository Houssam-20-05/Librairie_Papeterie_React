import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { requete } from '../api.js'
import BlocCompteAdmin from '../composants/BlocCompteAdmin.jsx'
import Chargement from '../composants/Chargement.jsx'
import Message from '../composants/Message.jsx'
import VisuelProduit from '../composants/VisuelProduit.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'
import { usePanier } from '../contexts/PanierContext.jsx'
import { prix } from '../utils/format.js'

// Fiche detaillee d'un produit.
export default function FicheProduit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { ajouter } = usePanier()
  const { estAdmin } = useAuth()

  const [produit, setProduit] = useState(null)
  const [quantite, setQuantite] = useState(1)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [confirmation, setConfirmation] = useState('')

  useEffect(() => {
    async function charger() {
      setChargement(true)
      setErreur('')

      try {
        const reponse = await requete(`/produits/${id}`)
        setProduit(reponse.data)
      } catch (probleme) {
        setErreur(probleme.message)
      } finally {
        setChargement(false)
      }
    }

    charger()
  }, [id])

  function ajouterAuPanier() {
    ajouter(produit, quantite)
    setConfirmation(`${quantite} article(s) ajoute(s) au panier.`)
  }

  if (chargement) return <Chargement />
  if (erreur) return <Message>{erreur}</Message>
  if (!produit) return null

  const disponible = produit.stock > 0

  return (
    <div className="fiche">
      <nav className="fil">
        <Link to="/">Accueil</Link>
        <span>/</span>
        <Link to={`/catalogue?categorie=${produit.categorie?.slug || ''}`}>
          {produit.categorie?.nom || 'Catalogue'}
        </Link>
        <span>/</span>
        <span>{produit.titre}</span>
      </nav>

      <div className="fiche__grille">
        <div className="fiche__image">
          <VisuelProduit produit={produit} />
        </div>

        <div className="fiche__infos">
          <p className="fiche__categorie">{produit.categorie?.nom}</p>
          <h1>{produit.titre}</h1>

          {produit.livre && (
            <p className="fiche__auteur">
              {produit.livre.auteur}
              {produit.livre.editeur ? ` - ${produit.livre.editeur}` : ''}
              {produit.livre.annee_publication ? ` (${produit.livre.annee_publication})` : ''}
            </p>
          )}

          <p className="fiche__prix">{prix(produit.prix)}</p>

          <p className={disponible ? 'etat etat--ok' : 'etat etat--ko'}>
            {disponible ? `En stock (${produit.stock} disponibles)` : 'Produit epuise'}
          </p>

          {/* Un administrateur ne commande pas : on explique au lieu d'afficher
              les boutons d'achat. */}
          {estAdmin && <BlocCompteAdmin />}

          {!estAdmin && disponible && (
            <div className="fiche__achat">
              <div className="quantite">
                <button
                  type="button"
                  onClick={() => setQuantite(Math.max(1, quantite - 1))}
                  aria-label="Diminuer la quantite"
                >
                  -
                </button>
                <span>{quantite}</span>
                <button
                  type="button"
                  onClick={() => setQuantite(Math.min(produit.stock, quantite + 1))}
                  aria-label="Augmenter la quantite"
                >
                  +
                </button>
              </div>

              <button type="button" className="bouton bouton--principal" onClick={ajouterAuPanier}>
                Ajouter au panier
              </button>

              <button
                type="button"
                className="bouton bouton--contour"
                onClick={() => {
                  ajouter(produit, quantite)
                  navigate('/panier')
                }}
              >
                Acheter maintenant
              </button>
            </div>
          )}

          <Message type="succes">{confirmation}</Message>

          <div className="fiche__description">
            <h2>Description</h2>
            <p>{produit.description || 'Aucune description pour ce produit.'}</p>
          </div>

          {produit.livre && (
            <div className="fiche__details">
              <h2>Informations</h2>
              <dl>
                <dt>ISBN</dt>
                <dd>{produit.livre.isbn}</dd>
                <dt>Auteur</dt>
                <dd>{produit.livre.auteur}</dd>
                <dt>Editeur</dt>
                <dd>{produit.livre.editeur || '-'}</dd>
                <dt>Annee</dt>
                <dd>{produit.livre.annee_publication || '-'}</dd>
              </dl>
            </div>
          )}

          {produit.papeterie && (
            <div className="fiche__details">
              <h2>Informations</h2>
              <dl>
                <dt>Marque</dt>
                <dd>{produit.papeterie.marque || '-'}</dd>
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
