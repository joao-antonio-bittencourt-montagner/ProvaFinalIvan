import { pool } from '../db/mysql.js'
import { textoObrigatorio, textoOpcional, idValido } from '../utils/validacao.js'

function validar(body) {
  const erros = []
  const { nome, descricao } = body || {}
  textoObrigatorio(nome, 'Nome', 2, 80, erros)
  textoOpcional(descricao, 'Descrição', 255, erros)
  return {
    erros,
    dados: { nome: typeof nome === 'string' ? nome.trim() : nome, descricao: descricao?.trim?.() || null }
  }
}

// GET /categorias?nome=
export async function listar(req, res) {
  try {
    let sql = `SELECT c.id, c.nome, c.descricao, COUNT(e.id) AS total_eventos
               FROM categorias c
               LEFT JOIN eventos e ON e.categoria_id = c.id`
    const params = []
    if (req.query.nome) {
      sql += ' WHERE c.nome LIKE ?'
      params.push(`%${req.query.nome}%`)
    }
    sql += ' GROUP BY c.id, c.nome, c.descricao ORDER BY c.nome'

    const [linhas] = await pool.query(sql, params)
    res.json(linhas)
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao listar categorias' })
  }
}

// GET /categorias/:id
export async function buscarPorId(req, res) {
  try {
    if (!idValido(req.params.id)) return res.status(400).json({ erro: 'Id inválido' })
    const [linhas] = await pool.query('SELECT id, nome, descricao FROM categorias WHERE id = ?', [req.params.id])
    if (!linhas.length) return res.status(404).json({ erro: 'Categoria não encontrada' })
    res.json(linhas[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao buscar categoria' })
  }
}

// POST /categorias
export async function criar(req, res) {
  try {
    const { erros, dados } = validar(req.body)
    if (erros.length) return res.status(400).json({ erro: 'Dados inválidos', detalhes: erros })

    const [resultado] = await pool.query(
      'INSERT INTO categorias (nome, descricao) VALUES (?, ?)',
      [dados.nome, dados.descricao]
    )
    res.status(201).json({ id: resultado.insertId, ...dados })
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ erro: 'Já existe uma categoria com esse nome' })
    console.error(err)
    res.status(500).json({ erro: 'Erro ao cadastrar categoria' })
  }
}

// PUT /categorias/:id
export async function atualizar(req, res) {
  try {
    if (!idValido(req.params.id)) return res.status(400).json({ erro: 'Id inválido' })
    const { erros, dados } = validar(req.body)
    if (erros.length) return res.status(400).json({ erro: 'Dados inválidos', detalhes: erros })

    const [resultado] = await pool.query(
      'UPDATE categorias SET nome = ?, descricao = ? WHERE id = ?',
      [dados.nome, dados.descricao, req.params.id]
    )
    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Categoria não encontrada' })
    res.json({ id: Number(req.params.id), ...dados })
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ erro: 'Já existe uma categoria com esse nome' })
    console.error(err)
    res.status(500).json({ erro: 'Erro ao atualizar categoria' })
  }
}

// DELETE /categorias/:id
export async function excluir(req, res) {
  try {
    if (!idValido(req.params.id)) return res.status(400).json({ erro: 'Id inválido' })
    const [resultado] = await pool.query('DELETE FROM categorias WHERE id = ?', [req.params.id])
    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Categoria não encontrada' })
    res.json({ mensagem: 'Categoria excluída' })
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ erro: 'Não é possível excluir: existem eventos nesta categoria' })
    }
    console.error(err)
    res.status(500).json({ erro: 'Erro ao excluir categoria' })
  }
}
