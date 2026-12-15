import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { requete } from '../../api.js'
import Chargement from '../../composants/Chargement.jsx'
import Message from '../../composants/Message.jsx'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { dateCourte, prix } from '../../utils/format.js'

// Tableau de bord : chiffres cles, dernieres commandes, produits a reapprovisionner.
export default function TableauDeBord() {
  const { token } = useAuth()
  const [donnees, setDonnees] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    async function charger() {
      try {
        const reponse = await requete('/admin/tableau-de-bord', { token })
        setDonnees(reponse)
      } catch (probleme) {
        setErreur(probleme.message)
      } finally {
        setChargement(false)
      }
    }

    charger()
  }, [token])

  if (chargement) return <Chargement />
  if (erreur) return <Message>{erreur}</Message>

  const { statistiques, dernieres_commandes, produits_stock_bas } = donnees

  return (
    <>
      <h2 className="admin__sous-titre">Tableau de bord</h2>

      <div className="statistiques">
        <div className="statistique">
          <span className="statistique__valeur">{statistiques.produits}</span>
          <span className="statistique__libelle">Produits</span>
        </div>
        <div className="statistique">
          <span className="statistique__valeur">{statistiques.clients}</span>
          <span className="statistique__libelle">Clients</span>
        </div>
        <div className="statistique">
          <span className="statistique__valeur">{statistiques.commandes}</span>
          <span className="statistique__libelle">Commandes</span>
        </div>
        <div className="statistique">
          <span className="statistique__valeur">{statistiques.commandes_en_attente}</span>
          <span className="statistique__libelle">En attente</span>
        </div>
        <div className="statistique statistique--or">
          <span className="statistique__valeur">{prix(statistiques.chiffre_affaires)}</span>
          <span className="statistique__libelle">Chiffre d'affaires</span>
        </div>
        <div className="statistique">
          <span className="statistique__valeur">{statistiques.produits_stock_bas}</span>
          <span className="statistique__libelle">Stock bas</span>
        </div>
      </div>

      <div className="admin__deux-colonnes">
        <section className="bloc">
          <div className="bloc__entete">
            <h3>Dernieres commandes</h3>
            <Link to="/admin/commandes" className="lien">
              Tout voir
            </Link>
          </div>

          <table className="tableau">
            <thead>
              <tr>
                <th>N°</th>
                <th>Client</th>
                <th>Date</th>
                <th>Total</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {dernieres_commandes.map((commande) => (
                <tr key={commande.id}>
                  <td>#{commande.id}</td>
                  <td>{commande.client?.nom || '-'}</td>
                  <td>{dateCourte(commande.date_commande)}</td>
                  <td>{prix(commande.total)}</td>
                  <td>
                    <span className={`etiquette etiquette--${commande.statut}`}>
                      {commande.statut_libelle}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="bloc">
          <div className="bloc__entete">
            <h3>Stock a surveiller</h3>
            <Link to="/admin/produits?stock_bas=1" className="lien">
              Voir
            </Link>
          </div>

          {produits_stock_bas.length === 0 ? (
            <p className="vide">Aucun produit sous le seuil d'alerte.</p>
          ) : (
            <ul className="liste-simple">
              {produits_stock_bas.map((produit) => (
                <li key={produit.id}>
                  <span>{produit.titre}</span>
                  <span className="liste-simple__valeur">{produit.stock} en stock</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}
