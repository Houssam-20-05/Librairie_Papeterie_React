import { useEffect, useState } from 'react'
import { requete } from '../../api.js'
import Chargement from '../../composants/Chargement.jsx'
import Message from '../../composants/Message.jsx'
import Pagination from '../../composants/Pagination.jsx'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { dateCourte, prix } from '../../utils/format.js'

// Suivi des commandes : filtre par statut et changement de statut.
const STATUTS = [
  { valeur: 'en_attente', libelle: 'En attente' },
  { valeur: 'confirmee', libelle: 'Confirmee' },
  { valeur: 'expediee', libelle: 'Expediee' },
  { valeur: 'livree', libelle: 'Livree' },
  { valeur: 'annulee', libelle: 'Annulee' },
]

export default function AdminCommandes() {
  const { token } = useAuth()
  const [commandes, setCommandes] = useState([])
  const [meta, setMeta] = useState(null)
  const [statut, setStatut] = useState('')
  const [recherche, setRecherche] = useState('')
  const [page, setPage] = useState(1)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [info, setInfo] = useState('')

  async function charger() {
    setChargement(true)
    setErreur('')

    const filtres = new URLSearchParams()
    if (statut) filtres.set('statut', statut)
    if (recherche) filtres.set('recherche', recherche)
    filtres.set('page', String(page))

    try {
      const reponse = await requete(`/admin/commandes?${filtres.toString()}`, { token })
      setCommandes(reponse.data)
      setMeta(reponse.meta)
    } catch (probleme) {
      setErreur(probleme.message)
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    charger()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statut, recherche, page])

  async function changerStatut(commande, nouveauStatut) {
    setErreur('')
    setInfo('')

    try {
      const reponse = await requete(`/admin/commandes/${commande.id}/statut`, {
        methode: 'PUT',
        token,
        corps: { statut: nouveauStatut },
      })
      setInfo(`${reponse.message} (commande n°${commande.id})`)
      charger()
    } catch (probleme) {
      setErreur(probleme.message)
    }
  }

  return (
    <>
      <h2 className="admin__sous-titre">Commandes</h2>

      <div className="admin__outils">
        <input
          type="search"
          placeholder="Nom du destinataire ou ville"
          value={recherche}
          onChange={(evenement) => {
            setPage(1)
            setRecherche(evenement.target.value)
          }}
        />

        <select
          value={statut}
          onChange={(evenement) => {
            setPage(1)
            setStatut(evenement.target.value)
          }}
        >
          <option value="">Tous les statuts</option>
          {STATUTS.map((element) => (
            <option key={element.valeur} value={element.valeur}>
              {element.libelle}
            </option>
          ))}
        </select>
      </div>

      <Message>{erreur}</Message>
      <Message type="succes">{info}</Message>

      {chargement ? (
        <Chargement />
      ) : (
        <table className="tableau">
          <thead>
            <tr>
              <th>N°</th>
              <th>Client</th>
              <th>Date</th>
              <th>Livraison</th>
              <th>Total</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {commandes.map((commande) => (
              <tr key={commande.id}>
                <td>#{commande.id}</td>
                <td>
                  {commande.client?.nom}
                  <br />
                  <small>{commande.client?.email}</small>
                </td>
                <td>{dateCourte(commande.date_commande)}</td>
                <td>
                  {commande.nom_destinataire}
                  <br />
                  <small>
                    {commande.adresse_livraison}, {commande.ville}
                  </small>
                </td>
                <td>{prix(commande.total)}</td>
                <td>
                  <select
                    value={commande.statut}
                    onChange={(evenement) => changerStatut(commande, evenement.target.value)}
                  >
                    {STATUTS.map((element) => (
                      <option key={element.valeur} value={element.valeur}>
                        {element.libelle}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Pagination meta={meta} onChanger={setPage} />
    </>
  )
}
