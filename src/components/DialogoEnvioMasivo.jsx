import { useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { mensajeWhatsApp, mensajeRecordatorio, urlInvitacion } from '../config'
import { formatearTelefono } from '../lib/telefono'
import Dialogo from './Dialogo'

// Envío en serie: recorre la lista de familias una por una. Cada clic abre WhatsApp con el
// mensaje listo para esa familia, la marca como enviada y pasa sola a la siguiente.
// (WhatsApp no permite enviar mensajes sin que la persona presione "Enviar" en cada chat.)

const MODOS = {
  invitacion: {
    nombre: 'Invitaciones sin enviar',
    filtro: (i) => !i.enviada_en,
    mensaje: (i) => mensajeWhatsApp(i, urlInvitacion(i.token)),
  },
  recordatorio: {
    nombre: 'Recordatorio a pendientes',
    filtro: (i) => i.enviada_en && i.estado === 'pendiente',
    mensaje: (i) => mensajeRecordatorio(i, urlInvitacion(i.token)),
  },
}

const esCelular = () => window.matchMedia('(pointer: coarse)').matches

export default function DialogoEnvioMasivo({ invitados, onCerrar }) {
  const [modo, setModo] = useState('invitacion')
  const [destino, setDestino] = useState(esCelular() ? 'app' : 'web')
  const [cola, setCola] = useState(null) // lista fija al empezar
  const [pos, setPos] = useState(0)
  const [enviados, setEnviados] = useState(0)
  const [error, setError] = useState('')

  const candidatos = useMemo(
    () => invitados.filter((i) => i.telefono && MODOS[modo].filtro(i)),
    [invitados, modo]
  )
  const sinTelefono = invitados.filter((i) => !i.telefono && MODOS[modo].filtro(i)).length
  const actual = cola?.[pos]
  const terminado = cola && pos >= cola.length

  function abrirWhatsApp(inv) {
    const texto = encodeURIComponent(MODOS[modo].mensaje(inv))
    if (destino === 'web') {
      // Reutiliza siempre la misma pestaña de WhatsApp Web en lugar de abrir una nueva por familia
      window.open(`https://web.whatsapp.com/send?phone=${inv.telefono}&text=${texto}`, 'whatsapp-xv')
    } else {
      window.open(`https://wa.me/${inv.telefono}?text=${texto}`, '_blank', 'noopener')
    }
  }

  async function enviarActual() {
    setError('')
    abrirWhatsApp(actual)
    const { error } = await supabase
      .from('invitados').update({ enviada_en: new Date().toISOString() }).eq('id', actual.id)
    if (error) setError(`Se abrió WhatsApp, pero no se pudo marcar a ${actual.familia} como enviada.`)
    setEnviados((n) => n + 1)
    setPos((p) => p + 1)
  }

  return (
    <Dialogo titulo="Envío masivo por WhatsApp" onCerrar={onCerrar} ancho={560}>
      {!cola ? (
        <div className="formulario">
          <label className="campo">
            <span>¿Qué quieres enviar?</span>
            <select value={modo} onChange={(e) => setModo(e.target.value)}>
              {Object.entries(MODOS).map(([id, m]) => <option key={id} value={id}>{m.nombre}</option>)}
            </select>
          </label>
          <label className="campo">
            <span>Abrir en</span>
            <select value={destino} onChange={(e) => setDestino(e.target.value)}>
              <option value="web">WhatsApp Web (computadora)</option>
              <option value="app">App de WhatsApp (celular)</option>
            </select>
          </label>

          <p className="texto-2">
            {candidatos.length
              ? <>Se enviará a <strong>{candidatos.length} familias</strong>, una tras otra. En cada una solo presionas
                el botón aquí y después <strong>Enviar</strong> en WhatsApp.</>
              : 'No hay familias por enviar con este filtro.'}
            {sinTelefono > 0 && <> Se omitirán {sinTelefono} sin teléfono.</>}
          </p>
          {destino === 'web' && candidatos.length > 0 && (
            <p className="texto-2">
              Ten abierta tu sesión de WhatsApp Web. La primera vez, si el navegador bloquea la ventana emergente,
              permítela para este sitio.
            </p>
          )}

          <div className="dialogo-acciones">
            <button type="button" className="btn" onClick={onCerrar}>Cancelar</button>
            <button type="button" className="btn btn-primario" disabled={!candidatos.length}
              onClick={() => { setCola(candidatos); setPos(0) }}>
              Empezar envío
            </button>
          </div>
        </div>
      ) : terminado ? (
        <div className="formulario envio-fin">
          <p><strong>Listo.</strong> Abriste WhatsApp para {enviados} {enviados === 1 ? 'familia' : 'familias'}.</p>
          <p className="texto-2">Revisa en WhatsApp que todos los mensajes se hayan enviado.</p>
          <div className="dialogo-acciones">
            <button type="button" className="btn btn-primario" onClick={onCerrar}>Cerrar</button>
          </div>
        </div>
      ) : (
        <div className="formulario">
          <div className="envio-progreso" role="progressbar" aria-valuemin={0} aria-valuemax={cola.length} aria-valuenow={pos}>
            <span style={{ width: `${(pos / cola.length) * 100}%` }} />
          </div>
          <p className="texto-2">{pos + 1} de {cola.length}</p>

          <div className="envio-actual">
            <strong>{actual.familia}</strong>
            <span>{formatearTelefono(actual.telefono)} · {actual.lugares} {actual.lugares === 1 ? 'lugar' : 'lugares'}</span>
          </div>
          <pre className="envio-mensaje">{MODOS[modo].mensaje(actual)}</pre>

          {error && <p className="error" role="alert">{error}</p>}

          <div className="dialogo-acciones">
            <button type="button" className="btn" onClick={() => setPos(cola.length)}>Detener</button>
            <button type="button" className="btn" onClick={() => setPos((p) => p + 1)}>Saltar</button>
            <button type="button" className="btn btn-primario btn-whatsapp-masivo" onClick={enviarActual} autoFocus>
              Abrir WhatsApp ({pos + 1}/{cola.length})
            </button>
          </div>
        </div>
      )}
    </Dialogo>
  )
}
