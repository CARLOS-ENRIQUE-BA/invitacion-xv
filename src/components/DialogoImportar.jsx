import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { leerExcel, descargarPlantilla, claveInvitado } from '../lib/excel'
import { formatearTelefono } from '../lib/telefono'
import Dialogo from './Dialogo'

export default function DialogoImportar({ invitados, onCerrar, onImportado }) {
  const [filas, setFilas] = useState(null)
  const [error, setError] = useState('')
  const [importando, setImportando] = useState(false)

  const validas = filas?.filter((f) => f.estado === 'ok') ?? []
  const conError = filas?.filter((f) => f.estado === 'error').length ?? 0
  const duplicadas = filas?.filter((f) => f.estado === 'duplicado').length ?? 0

  async function elegirArchivo(e) {
    const archivo = e.target.files?.[0]
    if (!archivo) return
    setError('')
    setFilas(null)
    try {
      const existentes = new Set(invitados.map((i) => claveInvitado(i.familia, i.telefono)))
      const { filas } = await leerExcel(archivo, existentes)
      if (!filas.length) setError('El archivo no tiene filas con datos.')
      else setFilas(filas)
    } catch (err) {
      setError(err.message || 'No se pudo leer el archivo. Asegúrate de que sea .xlsx, .xls o .csv.')
    }
  }

  async function importar() {
    setImportando(true)
    const registros = validas.map(({ familia, telefono, lugares, notas }) => ({
      familia, telefono: telefono || null, lugares, notas: notas || null,
    }))
    for (let i = 0; i < registros.length; i += 500) {
      const { error } = await supabase.from('invitados').insert(registros.slice(i, i + 500))
      if (error) {
        setImportando(false)
        return setError(`Se detuvo la importación: ${error.message}`)
      }
    }
    setImportando(false)
    onImportado(`${registros.length} familias importadas`)
  }

  return (
    <Dialogo titulo="Importar lista desde Excel" onCerrar={onCerrar} ancho={760}>
      <div className="importar">
        <p className="texto-2">
          El archivo necesita una columna con el nombre de la familia y otra con el número de invitados.
          El teléfono es opcional pero necesario para enviar por WhatsApp.{' '}
          <button type="button" className="enlace" onClick={descargarPlantilla}>Descargar plantilla</button>
        </p>

        <label className="selector-archivo">
          <input type="file" accept=".xlsx,.xls,.csv" onChange={elegirArchivo} />
          <span>Elegir archivo</span>
        </label>

        {error && <p className="error" role="alert">{error}</p>}

        {filas && (
          <>
            <p className="importar-conteo">
              <strong>{validas.length} listas para importar</strong>
              {duplicadas > 0 && <span>{duplicadas} repetidas se omitirán</span>}
              {conError > 0 && <span className="texto-error">{conError} con errores se omitirán</span>}
            </p>
            <div className="tabla-previa">
              <table>
                <thead>
                  <tr><th>Fila</th><th>Familia</th><th>Teléfono</th><th>Lugares</th><th>Revisión</th></tr>
                </thead>
                <tbody>
                  {filas.map((f) => (
                    <tr key={f.fila} className={`previa-${f.estado}`}>
                      <td>{f.fila}</td>
                      <td>{f.familia || '—'}{f.notas && <span className="nota"> · {f.notas}</span>}</td>
                      <td>{formatearTelefono(f.telefono)}</td>
                      <td>{Number.isNaN(f.lugares) ? '—' : f.lugares}</td>
                      <td>{f.estado === 'ok' ? 'Lista' : f.motivo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="dialogo-acciones">
          <button type="button" className="btn" onClick={onCerrar}>Cancelar</button>
          <button type="button" className="btn btn-primario" onClick={importar}
            disabled={!validas.length || importando}>
            {importando ? 'Importando…' : `Importar ${validas.length || ''} familias`}
          </button>
        </div>
      </div>
    </Dialogo>
  )
}
