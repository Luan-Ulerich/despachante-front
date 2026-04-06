import { useState, useEffect } from 'react'

function Clientes() {
  const [clientes, setClientes] = useState([])
  const [carregando, setCarregando] = useState(true)

  
  const [idEditando, setIdEditando] = useState(null)
  const [nome, setNome] = useState('')
  const [cpf, setCpf] = useState('')
  const [telefone, setTelefone] = useState('')

  
  const formatarCPF = (valor) => {
    return valor.replace(/\D/g, '').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4").slice(0, 14)
  }

  const formatarTelefone = (valor) => {
    let num = valor.replace(/\D/g, '').slice(0, 11)
    if (num.length > 10) return num.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3")
    return num.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3")
  }

  const carregarDados = () => {
    fetch('http://localhost:8080/clientes')
      .then(res => res.json())
      .then(dados => {
        setClientes(dados)
        setCarregando(false)
      })
      .catch(erro => {
        console.error("Erro ao buscar:", erro)
        setCarregando(false)
      })
  }

  useEffect(() => { carregarDados() }, [])

  const salvarCliente = (evento) => {
    evento.preventDefault()
    
    const dadosCliente = { nome, cpf, telefone }
    const url = idEditando ? `http://localhost:8080/clientes/${idEditando}` : 'http://localhost:8080/clientes'
    const metodo = idEditando ? 'PUT' : 'POST'

    fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dadosCliente)
    })
    .then(resposta => {
      if (resposta.ok) {
        alert(idEditando ? "Cliente atualizado com sucesso! ✏️" : "Cliente cadastrado com sucesso! 👤")
        limparFormulario()
        carregarDados()
      } else {
        alert("❌ Erro ao salvar. Verifique se o CPF é válido ou se já está cadastrado.")
      }
    })
    .catch(erro => console.error("Erro:", erro))
  }

  const preencherParaEdicao = (cli) => {
    setIdEditando(cli.id_cliente)
    setNome(cli.nome)
    setCpf(cli.cpf)
    setTelefone(cli.telefone)
  }

  const excluirCliente = (id) => {
    if (window.confirm("Atenção! Se este cliente tiver veículos, você precisa excluí-los primeiro. Deseja continuar? 🗑️")) {
      fetch(`http://localhost:8080/clientes/${id}`, { method: 'DELETE' })
      .then(resposta => {
        if (resposta.ok) {
          carregarDados()
        } else {
          alert("❌ Erro ao excluir. Provavelmente ele possui veículos cadastrados na garagem.")
        }
      })
    }
  }

  const limparFormulario = () => {
    setIdEditando(null)
    setNome('')
    setCpf('')
    setTelefone('')
  }

  return (
    <div className="row">
      <div className="col-md-4 mb-4">
        <div className="card shadow-sm border-0">
          <div className="card-header bg-primary text-white fw-bold">
            {idEditando ? '✏️ Editar Cliente' : '👤 Cadastrar Cliente'}
          </div>
          <div className="card-body">
            <form onSubmit={salvarCliente}>
              <div className="mb-3">
                <label className="form-label text-dark fw-bold">Nome Completo</label>
                <input type="text" className="form-control" value={nome} onChange={(e) => setNome(e.target.value)} required />
              </div>
              <div className="mb-3">
                <label className="form-label text-dark fw-bold">CPF</label>
                <input type="text" className="form-control" placeholder="000.000.000-00" value={cpf} onChange={(e) => setCpf(formatarCPF(e.target.value))} required />
              </div>
              <div className="mb-3">
                <label className="form-label text-dark fw-bold">Telefone (WhatsApp)</label>
                <input type="text" className="form-control" placeholder="(00) 00000-0000" value={telefone} onChange={(e) => setTelefone(formatarTelefone(e.target.value))} required />
              </div>
              
              <button type="submit" className={idEditando ? "btn btn-dark w-100 fw-bold" : "btn btn-primary w-100 fw-bold"}>
                {idEditando ? 'Atualizar Cliente' : 'Salvar Cliente'}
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
          <div className="card-header bg-secondary text-white fw-bold">📋 Clientes Registrados</div>
          <div className="card-body p-0">
            {carregando ? (
              <div className="p-4 text-center text-dark">Buscando dados... ⏳</div>
            ) : clientes.length === 0 ? (
              <div className="p-4 text-center text-muted">Nenhum cliente cadastrado.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-striped table-hover mb-0 align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Nome</th>
                      <th>CPF</th>
                      <th>Telefone</th>
                      <th className="text-end">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clientes.map((cli) => (
                      <tr key={cli.id_cliente}>
                        <td className="fw-bold text-muted">{cli.id_cliente}</td>
                        <td className="text-primary fw-bold">{cli.nome}</td>
                        <td className="text-dark">{cli.cpf}</td>
                        <td className="text-dark">{cli.telefone}</td>
                        <td className="text-end">
                          <button onClick={() => preencherParaEdicao(cli)} className="btn btn-sm btn-outline-dark me-2" title="Editar">✏️</button>
                          <button onClick={() => excluirCliente(cli.id_cliente)} className="btn btn-sm btn-outline-danger" title="Excluir">🗑️</button>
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

export default Clientes