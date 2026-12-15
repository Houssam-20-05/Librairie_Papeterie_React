import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './contexts/AuthContext.jsx'
import { PanierProvider } from './contexts/PanierContext.jsx'
import './styles/global.css'
// Mode sombre : un seul import, tout est dans src/mode-sombre/
import { initialiserModeSombre } from './mode-sombre'

// On applique le theme avant le premier affichage (choix garde, sinon preference systeme).
initialiserModeSombre()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      {/* AuthProvider : savoir qui est connecte. PanierProvider : le panier du client. */}
      <AuthProvider>
        <PanierProvider>
          <App />
        </PanierProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
