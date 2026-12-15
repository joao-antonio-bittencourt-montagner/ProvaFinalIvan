import db from '../db/mysql.js'
import { textoObrigatorio, textoOpcional, dataValida, idValido } from '../utils/validacao.js'

const SELECT_BASE = `
    select e.id, e.titulo, e.descricao, e.data_evento, e.preco, e.capacidade,
           e.inscricoes_abertas, e.cep, e.cidade, e.uf, e.categoria_id,
           c.nome as categoria_nome
    from eventos e
    inner join categorias c on c.id = e.categoria_id`

// Converte tipos vindos do MySQL (DECIMAL vem como texto e BOOLEAN como 0/1)
const formatar = (row) => ({
    ...row,
    preco: Number(row.preco),
    inscricoes_abertas: Boolean(row.inscricoes_abertas)
})

const validar = (body) => {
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

const categoriaExiste = async (id) => {
    const [rows] = await db.query('select id from categorias where id = ?', [id])
    return rows.length > 0
}

// GET /eventos?titulo=&categoriaId=&inscricoesAbertas=&dataInicio=&dataFim=
const listar = async (req, res) => {
    const { titulo, categoriaId, inscricoesAbertas, dataInicio, dataFim } = req.query
    const condicoes = []
    const params = []

    if (titulo) {
        condicoes.push('e.titulo like ?')
        params.push(`%${titulo}%`)
    }
    if (categoriaId) {
        if (!idValido(categoriaId)) return res.status(400).json({ error: 'categoriaId inválido' })
        condicoes.push('e.categoria_id = ?')
        params.push(Number(categoriaId))
    }
    if (inscricoesAbertas === 'true' || inscricoesAbertas === 'false') {
        condicoes.push('e.inscricoes_abertas = ?')
        params.push(inscricoesAbertas === 'true')
    }
    if (dataInicio) {
        if (!dataValida(dataInicio)) return res.status(400).json({ error: 'dataInicio inválida' })
        condicoes.push('e.data_evento >= ?')
        params.push(dataInicio)
    }
    if (dataFim) {
        if (!dataValida(dataFim)) return res.status(400).json({ error: 'dataFim inválida' })
        condicoes.push('e.data_evento <= ?')
        params.push(dataFim)
    }

    let sql = SELECT_BASE
    if (condicoes.length) sql += ' where ' + condicoes.join(' and ')
    sql += ' order by e.data_evento'

    try {
        const [rows] = await db.query(sql, params)
        res.status(200).json(rows.map(formatar))
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Erro ao buscar eventos' })
    }
}

// GET /eventos/:id
const buscar = async (req, res) => {
    const id = req.params.id
    if (!idValido(id)) return res.status(400).json({ error: 'Id inválido' })
    try {
        const [rows] = await db.query(`${SELECT_BASE} where e.id = ?`, [id])
        if (rows.length === 0) return res.status(404).json({ error: 'Evento não encontrado' })
        res.status(200).json(formatar(rows[0]))
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Erro ao buscar evento' })
    }
}

// POST /eventos
const cadastrar = async (req, res) => {
    const { erros, dados } = validar(req.body)
    if (erros.length) return res.status(400).json({ error: 'Dados inválidos', detalhes: erros })
    try {
        if (!(await categoriaExiste(dados.categoria_id))) {
            return res.status(400).json({ error: 'Categoria informada não existe' })
        }
        const [result] = await db.query(
            `insert into eventos
               (titulo, descricao, data_evento, preco, capacidade, inscricoes_abertas, cep, cidade, uf, categoria_id)
             values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [dados.titulo, dados.descricao, dados.data_evento, dados.preco, dados.capacidade,
                dados.inscricoes_abertas, dados.cep, dados.cidade, dados.uf, dados.categoria_id]
        )
        res.status(201).json({ id: result.insertId, ...dados })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Erro ao cadastrar evento' })
    }
}

// PUT /eventos/:id
const atualizar = async (req, res) => {
    const id = req.params.id
    if (!idValido(id)) return res.status(400).json({ error: 'Id inválido' })
    const { erros, dados } = validar(req.body)
    if (erros.length) return res.status(400).json({ error: 'Dados inválidos', detalhes: erros })
    try {
        if (!(await categoriaExiste(dados.categoria_id))) {
            return res.status(400).json({ error: 'Categoria informada não existe' })
        }
        const [result] = await db.query(
            `update eventos set titulo = ?, descricao = ?, data_evento = ?, preco = ?, capacidade = ?,
               inscricoes_abertas = ?, cep = ?, cidade = ?, uf = ?, categoria_id = ?
             where id = ?`,
            [dados.titulo, dados.descricao, dados.data_evento, dados.preco, dados.capacidade,
                dados.inscricoes_abertas, dados.cep, dados.cidade, dados.uf, dados.categoria_id, id]
        )
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Evento não encontrado' })
        res.status(200).json({ id: Number(id), ...dados })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Erro ao atualizar evento' })
    }
}

// DELETE /eventos/:id
const remover = async (req, res) => {
    const id = req.params.id
    if (!idValido(id)) return res.status(400).json({ error: 'Id inválido' })
    try {
        const [result] = await db.query('delete from eventos where id = ?', [id])
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Evento não encontrado' })
        res.status(200).json({ message: 'Evento removido com sucesso' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Erro ao remover evento' })
    }
}

export { listar, buscar, cadastrar, atualizar, remover }
