import db from '../db/mysql.js'
import { textoObrigatorio, textoOpcional, idValido } from '../utils/validacao.js'

const validar = (body) => {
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
const listar = async (req, res) => {
    try {
        let sql = `select c.id, c.nome, c.descricao, count(e.id) as total_eventos
                   from categorias c
                   left join eventos e on e.categoria_id = c.id`
        const params = []
        if (req.query.nome) {
            sql += ' where c.nome like ?'
            params.push(`%${req.query.nome}%`)
        }
        sql += ' group by c.id, c.nome, c.descricao order by c.nome'
        const [rows] = await db.query(sql, params)
        res.status(200).json(rows)
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Erro ao buscar categorias' })
    }
}

// GET /categorias/:id
const buscar = async (req, res) => {
    const id = req.params.id
    if (!idValido(id)) return res.status(400).json({ error: 'Id inválido' })
    try {
        const [rows] = await db.query('select id, nome, descricao from categorias where id = ?', [id])
        if (rows.length === 0) return res.status(404).json({ error: 'Categoria não encontrada' })
        res.status(200).json(rows[0])
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Erro ao buscar categoria' })
    }
}

// POST /categorias
const cadastrar = async (req, res) => {
    const { erros, dados } = validar(req.body)
    if (erros.length) return res.status(400).json({ error: 'Dados inválidos', detalhes: erros })
    try {
        const [result] = await db.query(
            'insert into categorias (nome, descricao) values (?, ?)',
            [dados.nome, dados.descricao]
        )
        res.status(201).json({ id: result.insertId, ...dados })
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Já existe uma categoria com esse nome' })
        console.error(error)
        res.status(500).json({ error: 'Erro ao cadastrar categoria' })
    }
}

// PUT /categorias/:id
const atualizar = async (req, res) => {
    const id = req.params.id
    if (!idValido(id)) return res.status(400).json({ error: 'Id inválido' })
    const { erros, dados } = validar(req.body)
    if (erros.length) return res.status(400).json({ error: 'Dados inválidos', detalhes: erros })
    try {
        const [result] = await db.query(
            'update categorias set nome = ?, descricao = ? where id = ?',
            [dados.nome, dados.descricao, id]
        )
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Categoria não encontrada' })
        res.status(200).json({ id: Number(id), ...dados })
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Já existe uma categoria com esse nome' })
        console.error(error)
        res.status(500).json({ error: 'Erro ao atualizar categoria' })
    }
}

// DELETE /categorias/:id
const remover = async (req, res) => {
    const id = req.params.id
    if (!idValido(id)) return res.status(400).json({ error: 'Id inválido' })
    try {
        const [result] = await db.query('delete from categorias where id = ?', [id])
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Categoria não encontrada' })
        res.status(200).json({ message: 'Categoria removida com sucesso' })
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({ error: 'Não é possível excluir: existem eventos nesta categoria' })
        }
        console.error(error)
        res.status(500).json({ error: 'Erro ao remover categoria' })
    }
}

export { listar, buscar, cadastrar, atualizar, remover }
