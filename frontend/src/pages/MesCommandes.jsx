import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { requete } from '../api.js'
import Chargement from '../composants/Chargement.jsx'
import Message from '../composants/Message.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'
import { date, prix } from '../utils/format.js'

// Espace client : la liste de ses commandes.
export default function MesCommandes() {
  const { token } = useAuth()
  const emplacement = useLocation()
  const [commandes, setCommandes] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    async function charger() {
      try {
        const reponse = await requete('/mes-commandes', { token })
        setCommandes(reponse.data)
      } catch (probleme) {
        setErreur(probleme.message)
      } finally {
        setChargement(false)
      }
    }

    charger()
  }, [token])

  return (
    <div className="mes-commandes">
      <h1>Mes commandes</h1>

      {emplacement.state?.commandePassee && (
        <Message type="succes">Votre commande a bien ete enregistree.</Message>
      )}

      {chargement && <Chargement />}
      <Message>{erreur}</Message>

      {!chargement && commandes.length === 0 && (
        <p className="vide">
          Vous n'avez pas encore de commande. <Link to="/catalogue">Voir le catalogue</Link>
        </p>
      )}

      <div className="commandes">
        {commandes.map((commande) => (
          <article className="commande" key={commande.id}>
            <header className="commande__entete">
              <div>
                <h2>Commande n°{commande.id}</h2>
                <p className="commande__date">{date(commande.date_commande)}</p>
              </div>
              <span className={`etiquette etiquette--${commande.statut}`}>{commande.statut_libelle}</span>
            </header>

            <ul className="commande__articles">
              {commande.articles.map((article) => (
                <li key={article.produit_id}>
                  <span>
                    {article.titre} x {article.quantite}
                  </span>
                  <span>{prix(article.sous_total)}</span>
                </li>
              ))}
            </ul>

            <footer className="commande__pied">
              <span className="commande__total">Total : {prix(commande.total)}</span>
              <Link to={`/mes-commandes/${commande.id}`} className="bouton bouton--contour">
                Voir le detail
              </Link>
            </footer>
          </article>
        ))}
      </div>
    </div>
  )
}
