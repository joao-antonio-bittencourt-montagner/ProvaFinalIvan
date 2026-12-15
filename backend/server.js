import express from 'express';
import dotenv from 'dotenv';
import index from './index.js'
import cors from 'cors';
dotenv.config();
const app = express();

// Middlewares
app.use(cors()); // enable CORS
app.use(express.json()); // converter request body to JSON
app.use('/', index); // use index.js for routing

// Rota inexistente
app.use((req, res) => {
    res.status(404).json({ error: 'Rota não encontrada' });
});

// JSON mal formado no corpo da requisição e erros não tratados
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'JSON inválido no corpo da requisição' });
    }
    console.error(err);
    res.status(500).json({ error: 'Erro interno do servidor' });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Server is running on port ${port}`)
})
