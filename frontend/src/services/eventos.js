import api from './api'

export default {
  listar: (filtros = {}) => api.get('/eventos', { params: filtros }).then((r) => r.data),
  buscar: (id) => api.get(`/eventos/${id}`).then((r) => r.data),
  criar: (dados) => api.post('/eventos', dados).then((r) => r.data),
  atualizar: (id, dados) => api.put(`/eventos/${id}`, dados).then((r) => r.data),
  excluir: (id) => api.delete(`/eventos/${id}`).then((r) => r.data)
}
