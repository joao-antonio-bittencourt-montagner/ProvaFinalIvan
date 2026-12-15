import { pool } from '../db/mysql.js'
import { textoObrigatorio, textoOpcional, dataValida, idValido } from '../utils/validacao.js'

const SELECT_BASE = `
  SELECT e.id, e.titulo, e.descricao, e.data_evento, e.preco, e.capacidade,
         e.inscricoes_abertas, e.cep, e.cidade, e.uf, e.categoria_id,
         c.nome AS categoria_nome
  FROM eventos e
  INNER JOIN categorias c ON c.id = e.categoria_id`

// Converte tipos vindos do MySQL (DECIMAL vem como string, BOOLEAN como 0/1)
function formatar(linha) {
  return {
    ...linha,
    preco: Number(linha.preco),
    inscricoes_abertas: Boolean(linha.inscricoes_abertas)
  }
}

function validar(body) {
  const b = body || {}
  const erros = []

  textoObrigatorio(b.titulo, 'Título', 3, 120, erros)
  textoOpcional(b.descricao, 'Descrição', 2000, erros)

  if (!dataValida(b.data_evento)) erros.push('Data do evento inválida (use AAAA-MM-DD)')

  const preco = Number(b.preco)
  if (b.preco === undefined || b.preco === '' || Number.isNaN(preco) || preco < 0) {
    erros.push('Preço deve ser um número maior ou igual a zero')
  }

  const capacidade = Number(b.capacidade)
  if (!Number.isInteger(capacidade) || capacidade < 1) {
    erros.push('Capacidade deve ser um número inteiro maior que zero')
  }

  if (typeof b.inscricoes_abertas !== 'boolean') {
    erros.push('Inscrições abertas deve ser verdadeiro ou falso')
  }

  const cep = b.cep ? String(b.cep).replace(/\D/g, '') : null
  if (cep && cep.length !== 8) erros.push('CEP deve ter 8 dígitos')
  textoOpcional(b.cidade, 'Cidade', 100, erros)
  if (b.uf && !/^[A-Za-z]{2}$/.test(b.uf)) erros.push('UF deve ter 2 letras')

  if (!idValido(b.categoria_id)) erros.push('Categoria é obrigatória')

  return {
    erros,
    dados: {
      titulo: b.titulo?.trim?.(),
      descricao: b.descricao?.trim?.() || null,
      data_evento: b.data_evento,
      preco,
      capacidade,
      inscricoes_abertas: b.inscricoes_abertas,
      cep,
      cidade: b.cidade?.trim?.() || null,
      uf: b.uf ? String(b.uf).toUpperCase() : null,
      categoria_id: Number(b.categoria_id)
    }
  }
}

async function categoriaExiste(id) {
  const [linhas] = await pool.query('SELECT id FROM categorias WHERE id = ?', [id])
  return linhas.length > 0
}

// GET /eventos?titulo=&categoriaId=&inscricoesAbertas=&dataInicio=&dataFim=
export async function listar(req, res) {
  try {
    const { titulo, categoriaId, inscricoesAbertas, dataInicio, dataFim } = req.query
    const condicoes = []
    const params = []

    if (titulo) {
      condicoes.push('e.titulo LIKE ?')
      params.push(`%${titulo}%`)
    }
    if (categoriaId) {
      if (!idValido(categoriaId)) return res.status(400).json({ erro: 'categoriaId inválido' })
      condicoes.push('e.categoria_id = ?')
      params.push(Number(categoriaId))
    }
    if (inscricoesAbertas === 'true' || inscricoesAbertas === 'false') {
      condicoes.push('e.inscricoes_abertas = ?')
      params.push(inscricoesAbertas === 'true')
    }
    if (dataInicio) {
      if (!dataValida(dataInicio)) return res.status(400).json({ erro: 'dataInicio inválida' })
      condicoes.push('e.data_evento >= ?')
      params.push(dataInicio)
    }
    if (dataFim) {
      if (!dataValida(dataFim)) return res.status(400).json({ erro: 'dataFim inválida' })
      condicoes.push('e.data_evento <= ?')
      params.push(dataFim)
    }

    let sql = SELECT_BASE
    if (condicoes.length) sql += ' WHERE ' + condicoes.join(' AND ')
    sql += ' ORDER BY e.data_evento'

    const [linhas] = await pool.query(sql, params)
    res.json(linhas.map(formatar))
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao listar eventos' })
  }
}

// GET /eventos/:id
export async function buscarPorId(req, res) {
  try {
    if (!idValido(req.params.id)) return res.status(400).json({ erro: 'Id inválido' })
    const [linhas] = await pool.query(`${SELECT_BASE} WHERE e.id = ?`, [req.params.id])
    if (!linhas.length) return res.status(404).json({ erro: 'Evento não encontrado' })
    res.json(formatar(linhas[0]))
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao buscar evento' })
  }
}

// POST /eventos
export async function criar(req, res) {
  try {
    const { erros, dados } = validar(req.body)
    if (erros.length) return res.status(400).json({ erro: 'Dados inválidos', detalhes: erros })
    if (!(await categoriaExiste(dados.categoria_id))) {
      return res.status(400).json({ erro: 'Categoria informada não existe' })
    }

    const [resultado] = await pool.query(
      `INSERT INTO eventos
        (titulo, descricao, data_evento, preco, capacidade, inscricoes_abertas, cep, cidade, uf, categoria_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [dados.titulo, dados.descricao, dados.data_evento, dados.preco, dados.capacidade,
        dados.inscricoes_abertas, dados.cep, dados.cidade, dados.uf, dados.categoria_id]
    )
    res.status(201).json({ id: resultado.insertId, ...dados })
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao cadastrar evento' })
  }
}

// PUT /eventos/:id
export async function atualizar(req, res) {
  try {
    if (!idValido(req.params.id)) return res.status(400).json({ erro: 'Id inválido' })
    const { erros, dados } = validar(req.body)
    if (erros.length) return res.status(400).json({ erro: 'Dados inválidos', detalhes: erros })
    if (!(await categoriaExiste(dados.categoria_id))) {
      return res.status(400).json({ erro: 'Categoria informada não existe' })
    }

    const [resultado] = await pool.query(
      `UPDATE eventos SET titulo = ?, descricao = ?, data_evento = ?, preco = ?, capacidade = ?,
         inscricoes_abertas = ?, cep = ?, cidade = ?, uf = ?, categoria_id = ?
       WHERE id = ?`,
      [dados.titulo, dados.descricao, dados.data_evento, dados.preco, dados.capacidade,
        dados.inscricoes_abertas, dados.cep, dados.cidade, dados.uf, dados.categoria_id, req.params.id]
    )
    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Evento não encontrado' })
    res.json({ id: Number(req.params.id), ...dados })
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao atualizar evento' })
  }
}

// DELETE /eventos/:id
export async function excluir(req, res) {
  try {
    if (!idValido(req.params.id)) return res.status(400).json({ erro: 'Id inválido' })
    const [resultado] = await pool.query('DELETE FROM eventos WHERE id = ?', [req.params.id])
    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Evento não encontrado' })
    res.json({ mensagem: 'Evento excluído' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao excluir evento' })
  }
}
