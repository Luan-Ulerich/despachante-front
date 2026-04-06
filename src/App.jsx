import { Routes, Route, Link, useLocation } from 'react-router-dom'
import Clientes from './pages/Clientes'
import Veiculos from './pages/Veiculos'
import Processos from './pages/Processos'
import Inicio from './pages/Inicio'
import logoMF from './assets/logo_mf.png'

function App() {
  const local = useLocation()

  const estiloMenu = {
    linkNormal: { color: '#FF1493', fontWeight: 'bold' },
    linkAtivo: { backgroundColor: '#191970', color: 'white', fontWeight: 'bold' }
  }

  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm py-2">
        <div className="container-fluid px-4">
          
          <Link className="navbar-brand d-flex align-items-center" to="/">
 
  <img src={logoMF} alt="MF Despachante" height="80" />
</Link>
          
          <div className="collapse navbar-collapse justify-content-end">
            <ul className="navbar-nav nav-pills fs-5 gap-2 fw-semibold">
              <li className="nav-item">
                <Link className="nav-link px-4 py-2" style={local.pathname === '/' ? estiloMenu.linkAtivo : estiloMenu.linkNormal} to="/">📊 Início</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link px-4 py-2" style={local.pathname === '/clientes' ? estiloMenu.linkAtivo : estiloMenu.linkNormal} to="/clientes">👥 Clientes</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link px-4 py-2" style={local.pathname === '/veiculos' ? estiloMenu.linkAtivo : estiloMenu.linkNormal} to="/veiculos">🚗 Veículos</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link px-4 py-2" style={local.pathname === '/processos' ? estiloMenu.linkAtivo : estiloMenu.linkNormal} to="/processos">📄 Processos</Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <div className="container mt-5">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/veiculos" element={<Veiculos />} />
          <Route path="/processos" element={<Processos />} />
        </Routes>
      </div>
    </div>
  )
}

export default App