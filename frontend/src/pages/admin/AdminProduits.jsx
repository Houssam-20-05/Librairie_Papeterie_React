import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { requete } from '../../api.js'
import Chargement from '../../composants/Chargement.jsx'
import Message from '../../composants/Message.jsx'
import Pagination from '../../composants/Pagination.jsx'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { prix } from '../../utils/format.js'

// Liste des produits dans l'administration.
export default function AdminProduits() {
  const { token } = useAuth()
  const [parametres, setParametres] = useSearchParams()

  const [produits, setProduits] = useState([])
  const [meta, setMeta] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [info, setInfo] = useState('')

  const recherche = parametres.get('recherche') || ''
  const stockBas = parametres.get('stock_bas') || ''
  const page = parametres.get('page') || '1'

  async function charger() {
    setChargement(true)
    setErreur('')

    const filtres = new URLSearchParams()
    if (recherche) filtres.set('recherche', recherche)
    if (stockBas) filtres.set('stock_bas', '1')
    if (page) filtres.set('page', page)

    try {
      const reponse = await requete(`/admin/produits?${filtres.toString()}`, { token })
      setProduits(reponse.data)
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
  }, [recherche, stockBas, page])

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

  async function supprimer(produit) {
    const confirme = window.confirm(`Supprimer le produit "${produit.titre}" ?`)
    if (!confirme) return

    setInfo('')
    setErreur('')

    try {
      const reponse = await requete(`/admin/produits/${produit.id}`, { methode: 'DELETE', token })
      setInfo(reponse.message)
      charger()
    } catch (probleme) {
      setErreur(probleme.message)
    }
  }

  return (
    <>
      <div className="admin__entete">
        <h2 className="admin__sous-titre">Produits</h2>
        <Link to="/admin/produits/nouveau" className="bouton bouton--principal">
          Ajouter un produit
        </Link>
      </div>

      <div className="admin__outils">
        <input
          type="search"
          placeholder="Rechercher un produit"
          value={recherche}
          onChange={(evenement) => changerFiltre('recherche', evenement.target.value)}
        />

        <label className="champ--case">
          <input
            type="checkbox"
            checked={stockBas === '1'}
            onChange={(evenement) => changerFiltre('stock_bas', evenement.target.checked ? '1' : '')}
          />
          <span>Stock bas uniquement</span>
        </label>
      </div>

      <Message>{erreur}</Message>
      <Message type="succes">{info}</Message>

      {chargement ? (
        <Chargement />
      ) : (
        <table className="tableau">
          <thead>
            <tr>
              <th>Produit</th>
              <th>Categorie</th>
              <th>Prix</th>
              <th>Stock</th>
              <th>Etat</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {produits.map((produit) => (
              <tr key={produit.id}>
                <td>
                  <div className="cellule-produit">
                    <span className="cellule-produit__image">
                      {produit.image_url ? (
                        <img src={produit.image_url} alt="" />
                      ) : (
                        produit.titre.charAt(0)
                      )}
                    </span>
                    <span>{produit.titre}</span>
                  </div>
                </td>
                <td>{produit.categorie?.nom}</td>
                <td>{prix(produit.prix)}</td>
                <td>
                  <span className={produit.stock_bas ? 'stock stock--bas' : 'stock'}>
                    {produit.stock}
                  </span>
                </td>
                <td>{produit.est_actif ? 'En vente' : 'Desactive'}</td>
                <td>
                  <div className="actions">
                    <Link to={`/admin/produits/${produit.id}`} className="bouton bouton--petit">
                      Modifier
                    </Link>
                    <button
                      type="button"
                      className="bouton bouton--petit bouton--danger"
                      onClick={() => supprimer(produit)}
                    >
                      Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Pagination meta={meta} onChanger={(numero) => changerFiltre('page', String(numero))} />
    </>
  )
}
