import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { requete } from '../api.js'
import CarteProduit from '../composants/CarteProduit.jsx'
import Chargement from '../composants/Chargement.jsx'
import Message from '../composants/Message.jsx'

// Page d'accueil : presentation de la boutique et derniers produits.
export default function Accueil() {
  const [produits, setProduits] = useState([])
  const [categories, setCategories] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    async function charger() {
      try {
        const [reponseProduits, reponseCategories] = await Promise.all([
          requete('/produits'),
          requete('/categories'),
        ])
        setProduits(reponseProduits.data.slice(0, 8))
        // On n'affiche que les rayons qui contiennent au moins un produit.
        setCategories(reponseCategories.data.filter((categorie) => categorie.produits_count > 0))
      } catch (probleme) {
        setErreur(probleme.message)
      } finally {
        setChargement(false)
      }
    }

    charger()
  }, [])

  return (
    <>
      <section className="hero">
        <div className="hero__texte">
          <p className="hero__surtitre">Librairie de quartier, en ligne</p>
          <h1 className="hero__titre">
            Les bons livres et les bonnes fournitures, au bon moment.
          </h1>
          <p className="hero__resume">
            Romans, livres jeunesse, manuels scolaires, cahiers et stylos : tout ce qu'il
            faut pour la rentree, choisi par nos libraires.
          </p>
          <div className="hero__actions">
            <Link to="/catalogue" className="bouton bouton--principal bouton--grand">
              Voir le catalogue
            </Link>
            <Link to="/catalogue?categorie=papeterie" className="bouton bouton--contour bouton--grand">
              Fournitures scolaires
            </Link>
          </div>
          <ul className="hero__atouts">
            <li>Livraison a Marrakech en 24 h</li>
            <li>Paiement a la livraison</li>
            <li>Conseil d'un libraire</li>
          </ul>
        </div>

        <div className="hero__illustration" aria-hidden="true">
          <div className="livre livre--1">
            <span>Romans</span>
          </div>
          <div className="livre livre--2">
            <span>Jeunesse</span>
          </div>
          <div className="livre livre--3">
            <span>Scolaire</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section__entete">
          <h2>Nos rayons</h2>
          <Link to="/catalogue" className="lien">
            Tout le catalogue
          </Link>
        </div>

        <div className="rayons">
          {categories.map((categorie) => (
            <Link key={categorie.id} to={`/catalogue?categorie=${categorie.slug}`} className="rayon">
              <span className="rayon__nom">{categorie.nom}</span>
              <span className="rayon__nombre">{categorie.produits_count} articles</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section__entete">
          <h2>Derniers arrives</h2>
          <Link to="/catalogue" className="lien">
            Voir plus
          </Link>
        </div>

        {chargement && <Chargement />}
        <Message>{erreur}</Message>

        {!chargement && !erreur && (
          <div className="grille-produits">
            {produits.map((produit) => (
              <CarteProduit key={produit.id} produit={produit} />
            ))}
          </div>
        )}
      </section>

      <section className="bandeau">
        <div className="bandeau__case">
          <h3>Commande simple</h3>
          <p>Choisissez vos articles, validez, on prepare le colis.</p>
        </div>
        <div className="bandeau__case">
          <h3>Stock verifie</h3>
          <p>Le stock se met a jour automatiquement apres chaque commande.</p>
        </div>
        <div className="bandeau__case">
          <h3>Suivi des commandes</h3>
          <p>Retrouvez l'etat de chaque commande depuis votre espace client.</p>
        </div>
      </section>
    </>
  )
}
