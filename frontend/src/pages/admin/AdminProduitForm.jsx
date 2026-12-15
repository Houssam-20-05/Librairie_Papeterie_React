import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { requete } from '../../api.js'
import Chargement from '../../composants/Chargement.jsx'
import Message from '../../composants/Message.jsx'
import { useAuth } from '../../contexts/AuthContext.jsx'

// Formulaire d'ajout / modification d'un produit.
// Le fichier image est envoye avec FormData (multipart).
export default function AdminProduitForm() {
  const { id } = useParams()
  const { token } = useAuth()
  const navigate = useNavigate()
  const modification = Boolean(id)

  const [categories, setCategories] = useState([])
  const [chargement, setChargement] = useState(modification)
  const [erreur, setErreur] = useState('')
  const [details, setDetails] = useState({})
  const [envoi, setEnvoi] = useState(false)
  const [image, setImage] = useState(null)

  const [formulaire, setFormulaire] = useState({
    titre: '',
    description: '',
    prix: '',
    stock: '0',
    seuil_alerte: '5',
    categorie_id: '',
    type: 'livre',
    isbn: '',
    auteur: '',
    editeur: '',
    annee_publication: '',
    marque: '',
    est_actif: true,
  })

  useEffect(() => {
    requete('/categories')
      .then((reponse) => setCategories(reponse.data))
      .catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    if (!modification) return

    async function charger() {
      try {
        const reponse = await requete(`/produits/${id}`)
        const produit = reponse.data

        setFormulaire({
          titre: produit.titre,
          description: produit.description || '',
          prix: String(produit.prix),
          stock: String(produit.stock),
          seuil_alerte: String(produit.seuil_alerte),
          categorie_id: String(produit.categorie?.id || ''),
          type: produit.livre ? 'livre' : 'papeterie',
          isbn: produit.livre?.isbn || '',
          auteur: produit.livre?.auteur || '',
          editeur: produit.livre?.editeur || '',
          annee_publication: produit.livre?.annee_publication || '',
          marque: produit.papeterie?.marque || '',
          est_actif: produit.est_actif,
        })
      } catch (probleme) {
        setErreur(probleme.message)
      } finally {
        setChargement(false)
      }
    }

    charger()
  }, [id, modification])

  function changer(nom, valeur) {
    setFormulaire({ ...formulaire, [nom]: valeur })
  }

  async function valider(evenement) {
    evenement.preventDefault()
    setErreur('')
    setDetails({})
    setEnvoi(true)

    const donnees = new FormData()
    Object.entries(formulaire).forEach(([cle, valeur]) => {
      if (cle === 'est_actif') {
        donnees.append(cle, valeur ? '1' : '0')
      } else if (valeur !== '' && valeur !== null) {
        donnees.append(cle, valeur)
      }
    })
    if (image) {
      donnees.append('image', image)
    }

    try {
      if (modification) {
        await requete(`/admin/produits/${id}`, { methode: 'POST', token, formulaire: donnees })
      } else {
        await requete('/admin/produits', { methode: 'POST', token, formulaire: donnees })
      }

      navigate('/admin/produits')
    } catch (probleme) {
      setErreur(probleme.message)
      setDetails(probleme.erreurs || {})
    } finally {
      setEnvoi(false)
    }
  }

  if (chargement) return <Chargement />

  return (
    <>
      <h2 className="admin__sous-titre">
        {modification ? 'Modifier un produit' : 'Ajouter un produit'}
      </h2>

      <Message>{erreur}</Message>

      <form className="formulaire" onSubmit={valider}>
        <div className="formulaire__grille">
          <label className="champ">
            <span>Titre</span>
            <input value={formulaire.titre} onChange={(e) => changer('titre', e.target.value)} required />
            {details.titre && <small className="champ__erreur">{details.titre[0]}</small>}
          </label>

          <label className="champ">
            <span>Categorie</span>
            <select
              value={formulaire.categorie_id}
              onChange={(e) => changer('categorie_id', e.target.value)}
              required
            >
              <option value="">Choisir une categorie</option>
              {categories.map((categorie) => (
                <option key={categorie.id} value={categorie.id}>
                  {categorie.nom}
                </option>
              ))}
            </select>
            {details.categorie_id && <small className="champ__erreur">{details.categorie_id[0]}</small>}
          </label>

          <label className="champ">
            <span>Prix (DH)</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formulaire.prix}
              onChange={(e) => changer('prix', e.target.value)}
              required
            />
            {details.prix && <small className="champ__erreur">{details.prix[0]}</small>}
          </label>

          <label className="champ">
            <span>Stock</span>
            <input
              type="number"
              min="0"
              value={formulaire.stock}
              onChange={(e) => changer('stock', e.target.value)}
              required
            />
            {details.stock && <small className="champ__erreur">{details.stock[0]}</small>}
          </label>

          <label className="champ">
            <span>Seuil d'alerte</span>
            <input
              type="number"
              min="0"
              value={formulaire.seuil_alerte}
              onChange={(e) => changer('seuil_alerte', e.target.value)}
            />
          </label>

          <label className="champ">
            <span>Type de produit</span>
            <select value={formulaire.type} onChange={(e) => changer('type', e.target.value)}>
              <option value="livre">Livre</option>
              <option value="papeterie">Article de papeterie</option>
            </select>
          </label>
        </div>

        <label className="champ">
          <span>Description</span>
          <textarea
            rows="4"
            value={formulaire.description}
            onChange={(e) => changer('description', e.target.value)}
          />
        </label>

        {formulaire.type === 'livre' ? (
          <div className="formulaire__grille">
            <label className="champ">
              <span>ISBN</span>
              <input value={formulaire.isbn} onChange={(e) => changer('isbn', e.target.value)} />
              {details.isbn && <small className="champ__erreur">{details.isbn[0]}</small>}
            </label>

            <label className="champ">
              <span>Auteur</span>
              <input value={formulaire.auteur} onChange={(e) => changer('auteur', e.target.value)} />
              {details.auteur && <small className="champ__erreur">{details.auteur[0]}</small>}
            </label>

            <label className="champ">
              <span>Editeur</span>
              <input value={formulaire.editeur} onChange={(e) => changer('editeur', e.target.value)} />
            </label>

            <label className="champ">
              <span>Annee de publication</span>
              <input
                type="number"
                value={formulaire.annee_publication}
                onChange={(e) => changer('annee_publication', e.target.value)}
              />
            </label>
          </div>
        ) : (
          <label className="champ">
            <span>Marque</span>
            <input value={formulaire.marque} onChange={(e) => changer('marque', e.target.value)} />
          </label>
        )}

        <label className="champ">
          <span>Image du produit (jpg ou png, 2 Mo maximum)</span>
          <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} />
        </label>

        <label className="champ--case">
          <input
            type="checkbox"
            checked={formulaire.est_actif}
            onChange={(e) => changer('est_actif', e.target.checked)}
          />
          <span>Produit visible dans la boutique</span>
        </label>

        <div className="formulaire__actions">
          <button type="submit" className="bouton bouton--principal" disabled={envoi}>
            {envoi ? 'Enregistrement...' : 'Enregistrer'}
          </button>
          <button
            type="button"
            className="bouton bouton--contour"
            onClick={() => navigate('/admin/produits')}
          >
            Annuler
          </button>
        </div>
      </form>
    </>
  )
}
