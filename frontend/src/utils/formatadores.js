export function formatarData(iso) {
  if (!iso) return ''
  const [ano, mes, dia] = iso.slice(0, 10).split('-')
  return `${dia}/${mes}/${ano}`
}

export function formatarMoeda(valor) {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function formatarCep(cep) {
  if (!cep) return ''
  const d = String(cep).replace(/\D/g, '')
  return d.length === 8 ? `${d.slice(0, 5)}-${d.slice(5)}` : d
}

// Lê a data de expiração (exp) do JWT sem validar a assinatura (isso é papel do back-end)
export function tokenExpirado(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return !payload.exp || payload.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

// Extrai a mensagem de erro enviada pela API
export function mensagemErro(err, padrao = 'Ocorreu um erro') {
  const data = err?.response?.data
  if (data?.detalhes?.length) return data.detalhes.join('; ')
  if (data?.error) return data.error
  if (data?.erro) return data.erro
  if (err?.code === 'ERR_NETWORK') return 'Não foi possível conectar à API'
  return padrao
}
