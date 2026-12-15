import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'

// Empeche l'acces a une page si le visiteur n'est pas connecte
// (ou pas administrateur quand "adminSeulement" est vrai).
export default function RouteProtegee({ children, adminSeulement = false }) {
  const { estConnecte, estAdmin } = useAuth()
  const emplacement = useLocation()

  if (!estConnecte) {
    return <Navigate to="/connexion" state={{ depuis: emplacement.pathname }} replace />
  }

  if (adminSeulement && !estAdmin) {
    return <Navigate to="/" replace />
  }

  return children
}
