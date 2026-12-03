import * as XLSX from 'xlsx'
import { normalizarTelefono, telefonoValido, formatearTelefono } from './telefono'
import { sinAcentos } from './texto'
import { urlInvitacion } from '../config'

// Nombres de columna que reconocemos (sin acentos y en minúsculas), en orden de prioridad.
// Se busca primero la columna de lugares para que "Total por invitado" gane sobre "Invitados".
const PISTAS = {
  telefono: ['telefono', 'celular', 'whatsapp', 'movil', 'tel', 'numero de telefono', 'numero'],
  lugares: ['total por invitado', 'total', 'lugares', 'pases', 'numero de invitados', 'no. de invitados',
    'num invitados', 'cantidad de invitados', 'cantidad', 'personas', 'boletos', 'invitados'],
  familia: ['familia', 'nombre de la familia', 'nombre', 'invitado', 'invitados'],
}

function detectarColumnas(encabezados) {
  const normal = encabezados.map((h) => ({ original: h, n: sinAcentos(h) }))
  const columnas = {}

  for (const campo of ['telefono', 'lugares', 'familia']) {
    // 1) Coincidencia exacta, respetando la prioridad de las pistas
    let h
    for (const pista of PISTAS[campo]) {
      h = normal.find((x) => !x.usada && x.n === pista)
      if (h) break
    }
    // 2) Coincidencia parcial ("Teléfono celular", "Nombre completo"…)
    if (!h) {
      const pistas = PISTAS[campo].filter((p) => p.length > 3 && !p.startsWith('invitad'))
      h = normal.find((x) => !x.usada && pistas.some((p) => x.n.includes(p)))
    }
    if (h) { columnas[campo] = h.original; h.usada = true }
  }
  return columnas
}

const MINUSCULAS = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'e'])

// "ANA MENDEZ (MAMI SUEGRA)" → nombre "Ana Mendez", nota "MAMI SUEGRA" (las notas solo las ve el panel)
export function limpiarNombre(texto) {
  const crudo = String(texto ?? '').replace(/\s+/g, ' ').trim()
  const parentesis = [...crudo.matchAll(/\(([^)]*)\)/g)].map((m) => m[1].trim()).filter(Boolean)
  const sinNota = crudo.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim()
  const esMayusculas = sinNota === sinNota.toUpperCase()
  const nombre = esMayusculas
    ? sinNota.toLowerCase().split(' ').map((p, i) =>
        i > 0 && MINUSCULAS.has(p) ? p : p.replace(/(^|[\/\-.])(\p{L})/gu, (_, a, b) => a + b.toUpperCase())
      ).join(' ')
    : sinNota
  const nota = parentesis.join(', ')
  return { nombre, nota }
}

// Dos familias pueden compartir teléfono; un duplicado es mismo nombre y mismo teléfono.
export const claveInvitado = (familia, telefono) => `${sinAcentos(familia)}|${telefono ?? ''}`

/**
 * Lee la primera hoja del Excel y regresa filas listas para revisar.
 * Cada fila: { fila, familia, notas, telefono, lugares, estado: 'ok'|'error'|'duplicado', motivo }
 */
export async function leerExcel(archivo, clavesExistentes = new Set()) {
  const libro = XLSX.read(await archivo.arrayBuffer())
  const hoja = libro.Sheets[libro.SheetNames[0]]
  const datos = XLSX.utils.sheet_to_json(hoja, { defval: '', raw: false })

  if (!datos.length) throw new Error('La primera hoja del archivo está vacía.')

  const encabezados = Object.keys(datos[0])
  const col = detectarColumnas(encabezados)
  const faltan = []
  if (!col.familia) faltan.push('nombre o familia')
  if (!col.lugares) faltan.push('número de invitados')
  if (faltan.length) {
    throw new Error(
      `No encontramos la columna de ${faltan.join(' ni la de ')}. ` +
      `Columnas del archivo: ${encabezados.filter((h) => !h.startsWith('__EMPTY')).join(', ')}.`
    )
  }

  const vistos = new Set()
  const filas = datos
    .map((d, i) => {
      const { nombre, nota } = limpiarNombre(d[col.familia])
      const lugaresTxt = String(d[col.lugares]).trim()
      return {
        fila: i + 2,
        familia: nombre,
        notas: nota,
        telefono: col.telefono ? normalizarTelefono(d[col.telefono]) : '',
        lugares: /^\d+$/.test(lugaresTxt) ? parseInt(lugaresTxt, 10) : NaN,
      }
    })
    // Omite filas vacías, subtítulos y la fila de totales
    .filter((f) => (f.familia || f.telefono) && !/^total\b/i.test(f.familia))

  for (const f of filas) {
    const clave = claveInvitado(f.familia, f.telefono)
    if (!f.familia) { f.estado = 'error'; f.motivo = 'Falta el nombre' }
    else if (!(f.lugares >= 1)) { f.estado = 'error'; f.motivo = 'Falta el total de invitados' }
    else if (!telefonoValido(f.telefono)) { f.estado = 'error'; f.motivo = 'El teléfono debe tener 10 dígitos' }
    else if (clavesExistentes.has(clave)) { f.estado = 'duplicado'; f.motivo = 'Ya está en tu lista' }
    else if (vistos.has(clave)) { f.estado = 'duplicado'; f.motivo = 'Repetido en el archivo' }
    else { f.estado = 'ok'; f.motivo = '' }
    vistos.add(clave)
  }

  return { filas, columnas: col }
}

const ESTADOS = { pendiente: 'Pendiente', confirmado: 'Confirmado', no_asiste: 'No asiste' }
const fecha = (iso) => (iso ? new Date(iso).toLocaleString('es-MX') : '')

export function exportarExcel(invitados) {
  const todos = invitados.map((i) => ({
    Familia: i.familia,
    'Teléfono': formatearTelefono(i.telefono),
    Lugares: i.lugares,
    Confirmados: i.estado === 'confirmado' ? i.confirmados : 0,
    Estado: ESTADOS[i.estado],
    'Invitación enviada': fecha(i.enviada_en),
    'Respondió': fecha(i.respondio_en),
    Notas: i.notas ?? '',
    Enlace: urlInvitacion(i.token),
  }))

  const confirmados = invitados
    .filter((i) => i.estado === 'confirmado')
    .map((i) => ({ Familia: i.familia, Personas: i.confirmados, Notas: i.notas ?? '' }))

  const libro = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(libro, XLSX.utils.json_to_sheet(todos), 'Todos')
  XLSX.utils.book_append_sheet(libro, XLSX.utils.json_to_sheet(confirmados), 'Confirmados')
  XLSX.writeFile(libro, 'invitados-xv.xlsx')
}

export function descargarPlantilla() {
  const hoja = XLSX.utils.json_to_sheet([
    { Familia: 'Familia Pérez Gómez', 'Teléfono': '961 123 4567', Invitados: 4 },
    { Familia: 'Tía Lupe', 'Teléfono': '961 765 4321', Invitados: 2 },
  ])
  const libro = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(libro, hoja, 'Invitados')
  XLSX.writeFile(libro, 'plantilla-invitados.xlsx')
}
