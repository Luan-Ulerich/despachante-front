import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

function Inicio() {
  const [totais, setTotais] = useState({ clientes: 0, veiculos: 0, processos: 0 })
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    
    Promise.all([
      fetch('http://localhost:8080/clientes').then(res => res.json()),
      fetch('http://localhost:8080/veiculos').then(res => res.json()),
      fetch('http://localhost:8080/processos').then(res => res.json())
    ])
    .then(([dadosClientes, dadosVeiculos, dadosProcessos]) => {
      setTotais({
        clientes: dadosClientes.length,
        veiculos: dadosVeiculos.length,
        processos: dadosProcessos.length
      })
      setCarregando(false)
    })
    .catch(erro => {
      console.error("Erro ao carregar o dashboard:", erro)
      setCarregando(false)
    })
  }, [])

  return (
    <div>
      <div className="text-center mb-5">
        <h1 className="fw-bold text-dark">Painel Geral 📊</h1>
        <p className="text-muted fs-5">Resumo das atividades da MF despachante</p>
      </div>

      {carregando ? (
        <div className="text-center fs-4">Carregando dados... ⏳</div>
      ) : (
        <div className="row g-4">
          
          
          <div className="col-md-4">
            <div className="card bg-primary text-white shadow border-0 h-100">
              <div className="card-body text-center p-4">
                <h1 className="display-3 fw-bold">{totais.clientes}</h1>
                <h4 className="card-title">Clientes Registrados</h4>
              </div>
              <div className="card-footer bg-transparent border-0 text-center pb-4">
                <Link to="/clientes" className="btn btn-light text-primary fw-bold w-75">Gerenciar 👥</Link>
              </div>
            </div>
          </div>

          
          <div className="col-md-4">
            <div className="card bg-danger text-white shadow border-0 h-100">
              <div className="card-body text-center p-4">
                <h1 className="display-3 fw-bold">{totais.veiculos}</h1>
                <h4 className="card-title">Veículos na Frota</h4>
              </div>
              <div className="card-footer bg-transparent border-0 text-center pb-4">
                <Link to="/veiculos" className="btn btn-light text-danger fw-bold w-75">Gerenciar 🚗</Link>
              </div>
            </div>
          </div>

          
          <div className="col-md-4">
            <div className="card bg-warning text-dark shadow border-0 h-100">
              <div className="card-body text-center p-4">
                <h1 className="display-3 fw-bold">{totais.processos}</h1>
                <h4 className="card-title">Processos Abertos</h4>
              </div>
              <div className="card-footer bg-transparent border-0 text-center pb-4">
                <Link to="/processos" className="btn btn-dark text-warning fw-bold w-75">Gerenciar 📄</Link>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  )
}

export default Inicio