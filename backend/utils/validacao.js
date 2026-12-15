// Funções auxiliares de validação usadas pelos controllers

export function textoObrigatorio(valor, campo, min, max, erros) {
  if (typeof valor !== 'string' || valor.trim().length < min) {
    erros.push(`${campo} é obrigatório e deve ter pelo menos ${min} caracteres`)
  } else if (valor.trim().length > max) {
    erros.push(`${campo} deve ter no máximo ${max} caracteres`)
  }
}

export function textoOpcional(valor, campo, max, erros) {
  if (valor === undefined || valor === null || valor === '') return
  if (typeof valor !== 'string') erros.push(`${campo} deve ser um texto`)
  else if (valor.length > max) erros.push(`${campo} deve ter no máximo ${max} caracteres`)
}

export function dataValida(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false
  const d = new Date(`${valor}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === valor
}

export function idValido(valor) {
  const n = Number(valor)
  return Number.isInteger(n) && n > 0
}
