import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { normalizarTelefono, telefonoValido, formatearTelefono } from '../lib/telefono'
import Dialogo from './Dialogo'

export default function FormularioInvitado({ invitado, onCerrar, onGuardado }) {
  const nuevo = !invitado
  const [datos, setDatos] = useState({
    familia: invitado?.familia ?? '',
    telefono: invitado?.telefono ? formatearTelefono(invitado.telefono) : '',
    lugares: invitado?.lugares ?? 1,
    estado: invitado?.estado ?? 'pendiente',
    confirmados: invitado?.confirmados ?? 0,
    notas: invitado?.notas ?? '',
  })
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  const cambiar = (campo) => (e) => setDatos({ ...datos, [campo]: e.target.value })

  async function guardar(e) {
    e.preventDefault()
    const telefono = normalizarTelefono(datos.telefono)
    const lugares = parseInt(datos.lugares, 10)
    let confirmados = parseInt(datos.confirmados, 10) || 0

    if (!datos.familia.trim()) return setError('Escribe el nombre de la familia.')
    if (!telefonoValido(telefono)) return setError('El teléfono debe tener 10 dígitos.')
    if (!(lugares >= 1)) return setError('Asigna al menos 1 lugar.')
    if (datos.estado !== 'confirmado') confirmados = 0
    if (datos.estado === 'confirmado' && (confirmados < 1 || confirmados > lugares)) {
      return setError(`Los confirmados deben estar entre 1 y ${lugares}.`)
    }

    const registro = {
      familia: datos.familia.trim(),
      telefono: telefono || null,
      lugares,
      estado: datos.estado,
      confirmados,
      notas: datos.notas.trim() || null,
    }
    const cambioRespuesta = datos.estado !== (invitado?.estado ?? 'pendiente')
    if (cambioRespuesta) registro.respondio_en = datos.estado === 'pendiente' ? null : new Date().toISOString()

    setGuardando(true)
    const { error } = nuevo
      ? await supabase.from('invitados').insert(registro)
      : await supabase.from('invitados').update(registro).eq('id', invitado.id)
    setGuardando(false)

    if (error) return setError(`No se pudo guardar: ${error.message}`)
    onGuardado(nuevo ? 'Familia agregada' : 'Cambios guardados')
  }

  return (
    <Dialogo titulo={nuevo ? 'Agregar familia' : 'Editar familia'} onCerrar={onCerrar}>
      <form className="formulario" onSubmit={guardar}>
        <label className="campo">
          <span>Nombre como aparecerá en la invitación</span>
          <input value={datos.familia} onChange={cambiar('familia')} placeholder="Familia Pérez Gómez" autoFocus />
        </label>
        <div className="campos-fila">
          <label className="campo">
            <span>Teléfono (WhatsApp)</span>
            <input type="tel" inputMode="tel" value={datos.telefono} onChange={cambiar('telefono')} placeholder="961 123 4567" />
          </label>
          <label className="campo campo-corto">
            <span>Lugares</span>
            <input type="number" min="1" value={datos.lugares} onChange={cambiar('lugares')} />
          </label>
        </div>
        <div className="campos-fila">
          <label className="campo">
            <span>Respuesta</span>
            <select value={datos.estado} onChange={cambiar('estado')}>
              <option value="pendiente">Pendiente</option>
              <option value="confirmado">Confirmó</option>
              <option value="no_asiste">No asiste</option>
            </select>
          </label>
          {datos.estado === 'confirmado' && (
            <label className="campo campo-corto">
              <span>Asistirán</span>
              <input type="number" min="1" max={datos.lugares} value={datos.confirmados} onChange={cambiar('confirmados')} />
            </label>
          )}
        </div>
        <label className="campo">
          <span>Notas (solo las ves tú)</span>
          <input value={datos.notas} onChange={cambiar('notas')} placeholder="Mesa 5, vienen de Tapachula…" />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="dialogo-acciones">
          <button type="button" className="btn" onClick={onCerrar}>Cancelar</button>
          <button className="btn btn-primario" disabled={guardando}>
            {guardando ? 'Guardando…' : nuevo ? 'Agregar familia' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </Dialogo>
  )
}
