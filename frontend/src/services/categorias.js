import api from './api'

export default {
  listar: (filtros = {}) => api.get('/categorias', { params: filtros }).then((r) => r.data),
  buscar: (id) => api.get(`/categorias/${id}`).then((r) => r.data),
  criar: (dados) => api.post('/categorias', dados).then((r) => r.data),
  atualizar: (id, dados) => api.put(`/categorias/${id}`, dados).then((r) => r.data),
  excluir: (id) => api.delete(`/categorias/${id}`).then((r) => r.data)
}
