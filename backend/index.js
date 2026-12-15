import express from 'express'
import cors from 'cors'
import routes from './routes/index.js'

const app = express()

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }))
app.use(express.json())

app.get('/', (req, res) => {
  res.json({ api: 'Agenda de Eventos', status: 'ok' })
})

app.use(routes)

// Rota inexistente
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' })
})

// JSON mal formado e erros não tratados
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição' })
  }
  console.error(err)
  res.status(500).json({ erro: 'Erro interno do servidor' })
})

export default app
