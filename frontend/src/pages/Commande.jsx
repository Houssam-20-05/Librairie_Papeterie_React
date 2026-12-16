import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { requete } from '../api.js'
import BlocCompteAdmin from '../composants/BlocCompteAdmin.jsx'
import Message from '../composants/Message.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'
import { usePanier } from '../contexts/PanierContext.jsx'
import { prix } from '../utils/format.js'

// Validation de la commande : coordonnees de livraison + mode de paiement.
export default function Commande() {
  const { articles, total, vider } = usePanier()
  const { token, utilisateur, estAdmin } = useAuth()
  const navigate = useNavigate()

  const [formulaire, setFormulaire] = useState({
    nom_destinataire: utilisateur?.nom || '',
    adresse_livraison: utilisateur?.adresse || '',
    ville: '',
    telephone: utilisateur?.telephone || '',
    mode_paiement: 'especes',
  })
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)

  function changer(nom, valeur) {
    setFormulaire({ ...formulaire, [nom]: valeur })
  }

  async function valider(evenement) {
    evenement.preventDefault()
    setErreur('')
    setEnvoi(true)

    try {
      await requete('/commandes', {
        methode: 'POST',
        token,
        corps: {
          ...formulaire,
          articles: articles.map((article) => ({
            produit_id: article.produit_id,
            quantite: article.quantite,
          })),
        },
      })

      vider()
      navigate('/mes-commandes', { state: { commandePassee: true } })
    } catch (probleme) {
      setErreur(probleme.message)
    } finally {
      setEnvoi(false)
    }
  }

  // Un compte administrateur ne peut pas valider de commande.
  if (estAdmin) {
    return (
      <div className="commande-page">
        <BlocCompteAdmin />
      </div>
    )
  }

  if (articles.length === 0) {
    return (
      <div className="panier-vide">
        <h1>Votre panier est vide</h1>
        <Link to="/catalogue" className="bouton bouton--principal">
          Voir le catalogue
        </Link>
      </div>
    )
  }

  return (
    <div className="commande-page">
      <h1>Finaliser la commande</h1>

      <div className="commande-page__grille">
        <form className="commande-page__formulaire" onSubmit={valider}>
          <h2>Adresse de livraison</h2>
          <Message>{erreur}</Message>

          <label className="champ">
            <span>Nom du destinataire</span>
            <input
              value={formulaire.nom_destinataire}
              onChange={(e) => changer('nom_destinataire', e.target.value)}
              required
            />
          </label>

          <label className="champ">
            <span>Adresse</span>
            <input
              value={formulaire.adresse_livraison}
              onChange={(e) => changer('adresse_livraison', e.target.value)}
              required
            />
          </label>

          <label className="champ">
            <span>Ville</span>
            <input value={formulaire.ville} onChange={(e) => changer('ville', e.target.value)} required />
          </label>

          <label className="champ">
            <span>Telephone</span>
            <input
              value={formulaire.telephone}
              onChange={(e) => changer('telephone', e.target.value)}
              required
            />
          </label>

          <fieldset className="paiement">
            <legend>Mode de paiement</legend>

            <label className="paiement__choix">
              <input
                type="radio"
                name="mode_paiement"
                value="especes"
                checked={formulaire.mode_paiement === 'especes'}
                onChange={(e) => changer('mode_paiement', e.target.value)}
              />
              <span>Paiement a la livraison</span>
            </label>

            <label className="paiement__choix">
              <input
                type="radio"
                name="mode_paiement"
                value="virement"
                checked={formulaire.mode_paiement === 'virement'}
                onChange={(e) => changer('mode_paiement', e.target.value)}
              />
              <span>Virement bancaire</span>
            </label>
          </fieldset>

          <button type="submit" className="bouton bouton--principal bouton--grand" disabled={envoi}>
            {envoi ? 'Envoi...' : 'Confirmer la commande'}
          </button>
        </form>

        <aside className="recapitulatif">
          <h2>Votre commande</h2>

          {articles.map((article) => (
            <div className="recapitulatif__ligne" key={article.produit_id}>
              <span>
                {article.titre} x {article.quantite}
              </span>
              <span>{prix(article.prix * article.quantite)}</span>
            </div>
          ))}

          <div className="recapitulatif__ligne recapitulatif__ligne--total">
            <span>Total</span>
            <span>{prix(total)}</span>
          </div>
        </aside>
      </div>
    </div>
  )
}
