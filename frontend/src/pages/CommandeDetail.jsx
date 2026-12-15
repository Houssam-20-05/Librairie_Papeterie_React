import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { requete } from '../api.js'
import Chargement from '../composants/Chargement.jsx'
import Message from '../composants/Message.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'
import { dateHeure, prix } from '../utils/format.js'

// Detail d'une commande du client.
export default function CommandeDetail() {
  const { id } = useParams()
  const { token } = useAuth()
  const [commande, setCommande] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    async function charger() {
      try {
        const reponse = await requete(`/commandes/${id}`, { token })
        setCommande(reponse.data)
      } catch (probleme) {
        setErreur(probleme.message)
      } finally {
        setChargement(false)
      }
    }

    charger()
  }, [id, token])

  if (chargement) return <Chargement />
  if (erreur) return <Message>{erreur}</Message>
  if (!commande) return null

  return (
    <div className="commande-detail">
      <Link to="/mes-commandes" className="lien">
        Retour a mes commandes
      </Link>

      <h1>Commande n°{commande.id}</h1>
      <p className="commande-detail__date">Passee le {dateHeure(commande.date_commande)}</p>

      <div className="commande-detail__grille">
        <section className="bloc">
          <h2>Articles</h2>
          <table className="tableau">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Quantite</th>
                <th>Prix unitaire</th>
                <th>Sous-total</th>
              </tr>
            </thead>
            <tbody>
              {commande.articles.map((article) => (
                <tr key={article.produit_id}>
                  <td>{article.titre}</td>
                  <td>{article.quantite}</td>
                  <td>{prix(article.prix_unitaire)}</td>
                  <td>{prix(article.sous_total)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th colSpan="3">Total</th>
                <th>{prix(commande.total)}</th>
              </tr>
            </tfoot>
          </table>
        </section>

        <section className="bloc">
          <h2>Livraison</h2>
          <p>{commande.nom_destinataire}</p>
          <p>{commande.adresse_livraison}</p>
          <p>{commande.ville}</p>
          <p>{commande.telephone}</p>

          <h2>Paiement</h2>
          <p>{commande.mode_paiement === 'especes' ? 'Paiement a la livraison' : 'Virement bancaire'}</p>

          <h2>Statut</h2>
          <span className={`etiquette etiquette--${commande.statut}`}>{commande.statut_libelle}</span>
        </section>
      </div>
    </div>
  )
}
