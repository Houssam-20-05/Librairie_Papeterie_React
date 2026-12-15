import { Route, Routes } from 'react-router-dom'
import Entete from './composants/Entete.jsx'
import PiedDePage from './composants/PiedDePage.jsx'
import RouteProtegee from './composants/RouteProtegee.jsx'
import Accueil from './pages/Accueil.jsx'
import Catalogue from './pages/Catalogue.jsx'
import FicheProduit from './pages/FicheProduit.jsx'
import Panier from './pages/Panier.jsx'
import Connexion from './pages/Connexion.jsx'
import Inscription from './pages/Inscription.jsx'
import Commande from './pages/Commande.jsx'
import MesCommandes from './pages/MesCommandes.jsx'
import CommandeDetail from './pages/CommandeDetail.jsx'
import PageIntrouvable from './pages/PageIntrouvable.jsx'
import AdminLayout from './pages/admin/AdminLayout.jsx'
import TableauDeBord from './pages/admin/TableauDeBord.jsx'
import AdminProduits from './pages/admin/AdminProduits.jsx'
import AdminProduitForm from './pages/admin/AdminProduitForm.jsx'
import AdminCategories from './pages/admin/AdminCategories.jsx'
import AdminCommandes from './pages/admin/AdminCommandes.jsx'

// Toutes les adresses du site.
export default function App() {
  return (
    <div className="page">
      <Entete />

      <main className="contenu">
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/catalogue" element={<Catalogue />} />
          <Route path="/produit/:id" element={<FicheProduit />} />
          <Route path="/panier" element={<Panier />} />
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/inscription" element={<Inscription />} />

          {/* Pages reservees aux clients connectes */}
          <Route
            path="/commande"
            element={
              <RouteProtegee>
                <Commande />
              </RouteProtegee>
            }
          />
          <Route
            path="/mes-commandes"
            element={
              <RouteProtegee>
                <MesCommandes />
              </RouteProtegee>
            }
          />
          <Route
            path="/mes-commandes/:id"
            element={
              <RouteProtegee>
                <CommandeDetail />
              </RouteProtegee>
            }
          />

          {/* Pages reservees a l'administrateur */}
          <Route
            path="/admin"
            element={
              <RouteProtegee adminSeulement>
                <AdminLayout />
              </RouteProtegee>
            }
          >
            <Route index element={<TableauDeBord />} />
            <Route path="produits" element={<AdminProduits />} />
            <Route path="produits/nouveau" element={<AdminProduitForm />} />
            <Route path="produits/:id" element={<AdminProduitForm />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="commandes" element={<AdminCommandes />} />
          </Route>

          <Route path="*" element={<PageIntrouvable />} />
        </Routes>
      </main>

      <PiedDePage />
    </div>
  )
}
