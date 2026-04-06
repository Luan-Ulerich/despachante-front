import { useState, useEffect } from 'react'

function Processos() {
  const [processos, setProcessos] = useState([])
  const [veiculos, setVeiculos] = useState([])
  const [carregando, setCarregando] = useState(true)

 
  const [idEditando, setIdEditando] = useState(null) // <--- Nova gaveta para saber se estamos editando!
  const [veiculoId, setVeiculoId] = useState('')
  const [tipo, setTipo] = useState('')
  const [status, setStatus] = useState('Aguardando Documentação')

  const carregarDados = () => {
    fetch('http://localhost:8080/veiculos')
      .then(res => res.json())
      .then(dadosVeiculos => {
        setVeiculos(dadosVeiculos)
        return fetch('http://localhost:8080/processos').catch(() => [])
      })
      .then(res => (res instanceof Response ? res.json() : res))
      .then(dadosProcessos => {
        setProcessos(dadosProcessos || [])
        setCarregando(false)
      })
      .catch(erro => {
        console.error("Erro ao buscar:", erro)
        setCarregando(false)
      })
  }

  useEffect(() => { carregarDados() }, [])

 
  const salvarProcesso = (evento) => {
    evento.preventDefault()
    
    const dadosProcesso = { 
      tipo: tipo, 
      status: status,
      veiculo: { id_veiculo: parseInt(veiculoId) }
    }

    
    const url = idEditando ? `http://localhost:8080/processos/${idEditando}` : 'http://localhost:8080/processos'
    const metodo = idEditando ? 'PUT' : 'POST'

    fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dadosProcesso)
    })
    .then(resposta => {
      if (resposta.ok) {
        alert(idEditando ? "Processo atualizado com sucesso! ✏️" : "Processo aberto com sucesso! 📄")
        limparFormulario()
        carregarDados()
      } else {
        alert("❌ Erro ao salvar processo.")
      }
    })
    .catch(erro => console.error("Erro:", erro))
  }

  
  const preencherParaEdicao = (proc) => {
    setIdEditando(proc.id_processo)
    setVeiculoId(proc.veiculo ? proc.veiculo.id_veiculo : '')
    setTipo(proc.tipo)
    setStatus(proc.status)
  }

  
  const excluirProcesso = (id) => {
    if (window.confirm("Tem certeza que deseja excluir este processo? 🗑️")) {
      fetch(`http://localhost:8080/processos/${id}`, { method: 'DELETE' })
      .then(resposta => {
        if (resposta.ok) {
          carregarDados()
        } else {
          alert("❌ Erro ao excluir.")
        }
      })
    }
  }

  const limparFormulario = () => {
    setIdEditando(null)
    setTipo('')
    setVeiculoId('')
    setStatus('Aguardando Documentação')
  }

  return (
    <div className="row">
      <div className="col-md-4 mb-4">
        <div className="card shadow-sm border-0">
          <div className="card-header bg-warning text-dark fw-bold">
            {idEditando ? '✏️ Editar Processo' : '📄 Abrir Novo Processo'}
          </div>
          <div className="card-body">
            <form onSubmit={salvarProcesso}>
              
              <div className="mb-3">
                <label className="form-label text-dark fw-bold">Veículo / Cliente</label>
                <select className="form-select" value={veiculoId} onChange={(e) => setVeiculoId(e.target.value)} required>
                  <option value="">-- Selecione o Veículo --</option>
                  {veiculos.map(v => (
                    <option key={v.id_veiculo} value={v.id_veiculo}>
                      {v.placa} ({v.modelo_ano}) - Dono: {v.cliente ? v.cliente.nome : 'Sem dono'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label text-dark fw-bold">Serviço / Tipo</label>
                <select className="form-select" value={tipo} onChange={(e) => setTipo(e.target.value)} required>
                  <option value="">-- Escolha o Serviço --</option>
                  <option value="Transferência de Propriedade">Transferência de Propriedade</option>
                  <option value="Primeiro Emplacamento">Primeiro Emplacamento</option>
                  <option value="Renovação de CNH">Renovação de CNH</option>
                  <option value="Segunda Via de CRV">Segunda Via de CRV</option>
                  <option value="Licenciamento Anual">Licenciamento Anual</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label text-dark fw-bold">Status Atual</label>
                <select className="form-select border-warning" value={status} onChange={(e) => setStatus(e.target.value)} required>
                  <option value="Aguardando Documentação">Aguardando Documentação</option>
                  <option value="Em Análise no Detran">Em Análise no Detran</option>
                  <option value="Pendência Financeira">Pendência Financeira</option>
                  <option value="Concluído">✅ Concluído</option>
                </select>
              </div>
              
              <button type="submit" className={idEditando ? "btn btn-dark w-100 fw-bold" : "btn btn-warning w-100 fw-bold text-dark"}>
                {idEditando ? 'Atualizar Processo' : 'Salvar Processo'}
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
          <div className="card-header bg-secondary text-white fw-bold">🗂️ Andamento dos Processos</div>
          <div className="card-body p-0">
            {carregando ? (
              <div className="p-4 text-center text-dark">Buscando dados... ⏳</div>
            ) : processos.length === 0 ? (
              <div className="p-4 text-center text-muted">Nenhum processo aberto no momento.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-striped table-hover mb-0 align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Placa</th>
                      <th>Serviço</th>
                      <th>Status</th>
                      <th className="text-end">Ações</th> {/* Nova Coluna! */}
                    </tr>
                  </thead>
                  <tbody>
                    {processos.map((proc) => (
                      <tr key={proc.id_processo}>
                        <td className="fw-bold text-muted">{proc.id_processo}</td>
                        <td className="text-dark fw-bold">{proc.veiculo ? proc.veiculo.placa : 'N/A'}</td>
                        <td className="text-dark">{proc.tipo}</td>
                        <td>
                          <span className={`badge ${proc.status === 'Concluído' ? 'bg-success' : proc.status === 'Em Análise no Detran' ? 'bg-primary' : 'bg-warning text-dark'}`}>
                            {proc.status}
                          </span>
                        </td>
                        <td className="text-end">
                          <button onClick={() => preencherParaEdicao(proc)} className="btn btn-sm btn-outline-dark me-2" title="Editar">
                            ✏️
                          </button>
                          <button onClick={() => excluirProcesso(proc.id_processo)} className="btn btn-sm btn-outline-danger" title="Excluir">
                            🗑️
                          </button>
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

export default Processos