import { createContext, useContext, useEffect, useState } from 'react'

// Le panier vit dans le navigateur (localStorage) : aucune table en base pour le panier.
// Il est envoye a l'API d'un seul coup quand le client valide sa commande.
const PanierContext = createContext(null)

export function PanierProvider({ children }) {
  const [articles, setArticles] = useState(() => {
    const sauvegarde = localStorage.getItem('panier')
    return sauvegarde ? JSON.parse(sauvegarde) : []
  })

  useEffect(() => {
    localStorage.setItem('panier', JSON.stringify(articles))
  }, [articles])

  function ajouter(produit, quantite = 1) {
    setArticles((actuels) => {
      const dejaLa = actuels.find((article) => article.produit_id === produit.id)

      if (dejaLa) {
        return actuels.map((article) =>
          article.produit_id === produit.id
            ? { ...article, quantite: article.quantite + quantite }
            : article,
        )
      }

      return [
        ...actuels,
        {
          produit_id: produit.id,
          titre: produit.titre,
          prix: produit.prix,
          image_url: produit.image_url,
          stock: produit.stock,
          quantite,
        },
      ]
    })
  }

  function changerQuantite(produitId, quantite) {
    if (quantite < 1) {
      retirer(produitId)
      return
    }
    setArticles((actuels) =>
      actuels.map((article) =>
        article.produit_id === produitId ? { ...article, quantite } : article,
      ),
    )
  }

  function retirer(produitId) {
    setArticles((actuels) => actuels.filter((article) => article.produit_id !== produitId))
  }

  function vider() {
    setArticles([])
  }

  const nombreArticles = articles.reduce((total, article) => total + article.quantite, 0)
  const total = articles.reduce((somme, article) => somme + article.prix * article.quantite, 0)

  const valeur = {
    articles,
    nombreArticles,
    total,
    ajouter,
    changerQuantite,
    retirer,
    vider,
  }

  return <PanierContext.Provider value={valeur}>{children}</PanierContext.Provider>
}

export function usePanier() {
  return useContext(PanierContext)
}
