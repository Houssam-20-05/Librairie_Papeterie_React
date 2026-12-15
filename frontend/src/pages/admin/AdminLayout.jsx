import { NavLink, Outlet } from 'react-router-dom'

// Mise en page de l'administration : menu a gauche, contenu a droite.
export default function AdminLayout() {
  return (
    <div className="admin">
      <aside className="admin__menu">
        <h1 className="admin__titre">Administration</h1>

        <nav className="admin__liens">
          <NavLink to="/admin" end>
            Tableau de bord
          </NavLink>
          <NavLink to="/admin/produits">Produits</NavLink>
          <NavLink to="/admin/categories">Categories</NavLink>
          <NavLink to="/admin/commandes">Commandes</NavLink>
        </nav>
      </aside>

      <section className="admin__contenu">
        <Outlet />
      </section>
    </div>
  )
}
