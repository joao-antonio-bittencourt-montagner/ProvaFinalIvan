// API pública externa: ViaCEP (consumida com fetch, sem token)
export async function buscarCep(cep) {
  const digitos = String(cep || '').replace(/\D/g, '')
  if (digitos.length !== 8) throw new Error('CEP deve ter 8 dígitos')

  const resposta = await fetch(`https://viacep.com.br/ws/${digitos}/json/`)
  if (!resposta.ok) throw new Error('Falha ao consultar o ViaCEP')

  const dados = await resposta.json()
  if (dados.erro) throw new Error('CEP não encontrado')

  return { cidade: dados.localidade, uf: dados.uf, logradouro: dados.logradouro, bairro: dados.bairro }
}
