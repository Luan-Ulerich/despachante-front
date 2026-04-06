import { useState, useEffect } from 'react'

function Veiculos() {
  const [veiculos, setVeiculos] = useState([])
  const [clientes, setClientes] = useState([])
  const [carregando, setCarregando] = useState(true)

  
  const [idEditando, setIdEditando] = useState(null)
  const [placa, setPlaca] = useState('')
  const [renavam, setRenavam] = useState('')
  const [modeloAno, setModeloAno] = useState('')
  const [clienteId, setClienteId] = useState('')

  const formatarPlaca = (valor) => {
    return valor.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7);
  }

  const formatarRenavam = (valor) => {
    return valor.replace(/\D/g, '').slice(0, 11);
  }

  const carregarDados = () => {
    Promise.all([
      fetch('http://localhost:8080/veiculos').then(res => res.json()),
      fetch('http://localhost:8080/clientes').then(res => res.json())
    ])
    .then(([dadosVeiculos, dadosClientes]) => {
      setVeiculos(dadosVeiculos);
      setClientes(dadosClientes);
      setCarregando(false);
    })
    .catch(erro => {
      console.error("Erro ao buscar dados:", erro);
      setCarregando(false);
    });
  }

  useEffect(() => { carregarDados() }, [])

  const salvarVeiculo = (evento) => {
    evento.preventDefault()
    
    const dadosVeiculo = { 
      placa: placa, 
      renavam: renavam, 
      modelo_ano: modeloAno,
      cliente: { id_cliente: parseInt(clienteId) }
    }

    const url = idEditando ? `http://localhost:8080/veiculos/${idEditando}` : 'http://localhost:8080/veiculos'
    const metodo = idEditando ? 'PUT' : 'POST'

    fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dadosVeiculo)
    })
    .then(resposta => {
      if (resposta.ok) {
        alert(idEditando ? "Veículo atualizado com sucesso! ✏️" : "Veículo cadastrado com sucesso! 🚗")
        limparFormulario()
        carregarDados()
      } else if (resposta.status === 409) {
        alert("❌ Erro: Esta Placa ou Renavam já existem no sistema!")
      } else {
        alert("❌ Erro ao salvar o veículo. Verifique se os dados estão corretos.")
      }
    })
    .catch(erro => console.error("Erro:", erro))
  }

  const preencherParaEdicao = (veiculo) => {
    setIdEditando(veiculo.id_veiculo)
    setPlaca(veiculo.placa)
    setRenavam(veiculo.renavam)
    setModeloAno(veiculo.modelo_ano)
    setClienteId(veiculo.cliente ? veiculo.cliente.id_cliente : '')
  }

  const excluirVeiculo = (id) => {
    if (window.confirm("Atenção! Se este veículo tiver processos abertos, exclua-os primeiro. Deseja continuar? 🗑️")) {
      fetch(`http://localhost:8080/veiculos/${id}`, { method: 'DELETE' })
      .then(resposta => {
        if (resposta.ok) {
          carregarDados()
        } else {
          alert("❌ Erro ao excluir. É provável que ele tenha processos vinculados a ele.")
        }
      })
    }
  }

  const limparFormulario = () => {
    setIdEditando(null)
    setPlaca('')
    setRenavam('')
    setModeloAno('')
    setClienteId('')
  }

  return (
    <div className="row">
      <div className="col-md-4 mb-4">
        <div className="card shadow-sm border-0">
          <div className="card-header bg-danger text-white fw-bold">
            {idEditando ? '✏️ Editar Veículo' : '🚗 Cadastrar Veículo'}
          </div>
          <div className="card-body">
            <form onSubmit={salvarVeiculo}>
              
              <div className="mb-3">
                <label className="form-label text-dark fw-bold">Proprietário (Cliente)</label>
                <select className="form-select" value={clienteId} onChange={(e) => setClienteId(e.target.value)} required>
                  <option value="">-- Selecione o dono --</option>
                  {clientes.map(cli => (
                    <option key={cli.id_cliente} value={cli.id_cliente}>
                      {cli.nome} (CPF: {cli.cpf})
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label text-dark fw-bold">Placa</label>
                <input type="text" className="form-control" placeholder="ABC1234 ou ABC1D23" value={placa} onChange={(e) => setPlaca(formatarPlaca(e.target.value))} required />
              </div>
              <div className="mb-3">
                <label className="form-label text-dark fw-bold">Renavam</label>
                <input type="text" className="form-control" placeholder="00000000000" value={renavam} onChange={(e) => setRenavam(formatarRenavam(e.target.value))} required />
              </div>
              <div className="mb-3">
                <label className="form-label text-dark fw-bold">Marca / Modelo / Ano</label>
                <input type="text" className="form-control" placeholder="Ex: VW Gol 1.0 - 2015" value={modeloAno} onChange={(e) => setModeloAno(e.target.value)} required />
              </div>
              
              <button type="submit" className={idEditando ? "btn btn-dark w-100 fw-bold" : "btn btn-danger w-100 fw-bold"}>
                {idEditando ? 'Atualizar Veículo' : 'Salvar Veículo'}
              </button>
              
              {idEditando && (
                <button type="button" className="btn btn-outline-secondary w-100 mt-2" onClick={limparFormulario}>
                  Cancelar Edição
                </button>
              )}
            </form>
          </div>
        </div>
      </div>

      <div className="col-md-8">
        <div className="card shadow-sm border-0">
          <div className="card-header bg-secondary text-white fw-bold">📋 Frota Registrada</div>
          <div className="card-body p-0">
            {carregando ? (
              <div className="p-4 text-center text-dark">Buscando dados... ⏳</div>
            ) : veiculos.length === 0 ? (
              <div className="p-4 text-center text-muted">Nenhum veículo cadastrado na garagem.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-striped table-hover mb-0 align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Dono</th>
                      <th>Placa</th>
                      <th>Renavam</th>
                      <th>Modelo/Ano</th>
                      <th className="text-end">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {veiculos.map((veiculo) => (
                      <tr key={veiculo.id_veiculo}>
                        <td className="fw-bold text-muted">{veiculo.id_veiculo}</td>
                        <td className="text-primary fw-bold">{veiculo.cliente ? veiculo.cliente.nome : 'Sem dono'}</td>
                        <td className="text-dark fw-bold">{veiculo.placa}</td>
                        <td className="text-dark">{veiculo.renavam}</td>
                        <td className="text-dark">{veiculo.modelo_ano}</td>
                        <td className="text-end">
                          <button onClick={() => preencherParaEdicao(veiculo)} className="btn btn-sm btn-outline-dark me-2" title="Editar">✏️</button>
                          <button onClick={() => excluirVeiculo(veiculo.id_veiculo)} className="btn btn-sm btn-outline-danger" title="Excluir">🗑️</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Veiculos