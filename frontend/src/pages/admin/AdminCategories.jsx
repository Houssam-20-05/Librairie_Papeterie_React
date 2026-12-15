import { useEffect, useState } from 'react'
import { requete } from '../../api.js'
import Chargement from '../../composants/Chargement.jsx'
import Message from '../../composants/Message.jsx'
import { useAuth } from '../../contexts/AuthContext.jsx'

// Gestion des categories : ajouter, renommer, supprimer.
export default function AdminCategories() {
  const { token } = useAuth()
  const [categories, setCategories] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [info, setInfo] = useState('')

  const [nom, setNom] = useState('')
  const [description, setDescription] = useState('')
  const [envoi, setEnvoi] = useState(false)

  async function charger() {
    setChargement(true)
    try {
      const reponse = await requete('/admin/categories', { token })
      setCategories(reponse.data)
    } catch (probleme) {
      setErreur(probleme.message)
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    charger()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function ajouter(evenement) {
    evenement.preventDefault()
    setErreur('')
    setInfo('')
    setEnvoi(true)

    try {
      const reponse = await requete('/admin/categories', {
        methode: 'POST',
        token,
        corps: { nom, description },
      })
      setInfo(reponse.message)
      setNom('')
      setDescription('')
      charger()
    } catch (probleme) {
      setErreur(probleme.message)
    } finally {
      setEnvoi(false)
    }
  }

  async function renommer(categorie) {
    const nouveauNom = window.prompt('Nouveau nom de la categorie', categorie.nom)
    if (!nouveauNom) return

    setErreur('')
    setInfo('')

    try {
      const reponse = await requete(`/admin/categories/${categorie.id}`, {
        methode: 'PUT',
        token,
        corps: { nom: nouveauNom, description: categorie.description },
      })
      setInfo(reponse.message)
      charger()
    } catch (probleme) {
      setErreur(probleme.message)
    }
  }

  async function supprimer(categorie) {
    if (!window.confirm(`Supprimer la categorie "${categorie.nom}" ?`)) return

    setErreur('')
    setInfo('')

    try {
      const reponse = await requete(`/admin/categories/${categorie.id}`, {
        methode: 'DELETE',
        token,
      })
      setInfo(reponse.message)
      charger()
    } catch (probleme) {
      setErreur(probleme.message)
    }
  }

  return (
    <>
      <h2 className="admin__sous-titre">Categories</h2>

      <Message>{erreur}</Message>
      <Message type="succes">{info}</Message>

      <form className="formulaire formulaire--ligne" onSubmit={ajouter}>
        <label className="champ">
          <span>Nom de la categorie</span>
          <input value={nom} onChange={(e) => setNom(e.target.value)} required />
        </label>

        <label className="champ">
          <span>Description (optionnel)</span>
          <input value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>

        <button type="submit" className="bouton bouton--principal" disabled={envoi}>
          {envoi ? 'Ajout...' : 'Ajouter'}
        </button>
      </form>

      {chargement ? (
        <Chargement />
      ) : (
        <table className="tableau">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Slug</th>
              <th>Produits</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((categorie) => (
              <tr key={categorie.id}>
                <td>{categorie.nom}</td>
                <td>{categorie.slug}</td>
                <td>{categorie.produits_count}</td>
                <td>
                  <div className="actions">
                    <button
                      type="button"
                      className="bouton bouton--petit"
                      onClick={() => renommer(categorie)}
                    >
                      Renommer
                    </button>
                    <button
                      type="button"
                      className="bouton bouton--petit bouton--danger"
                      onClick={() => supprimer(categorie)}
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
    </>
  )
}
