import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { EVENTO } from '../config'
import { IMG } from '../invitacion/imagenes'
import InvitacionXV from '../invitacion/InvitacionXV'
import PantallaCarga from '../invitacion/PantallaCarga'
import '../invitacion/invitacion.css'

function Aviso({ titulo, children }) {
  return (
    <main className="xv-aviso" style={{ backgroundImage: `url("${IMG.fondo}")` }}>
      <div>
        <h1>{titulo}</h1>
        {children && <p>{children}</p>}
      </div>
    </main>
  )
}

// Invitación personalizada: /i/:token
export default function Invitacion() {
  const { token } = useParams()
  const [inv, setInv] = useState(null)
  const [estado, setEstado] = useState('cargando') // cargando | lista | no_existe | error

  useEffect(() => {
    document.title = `Mis XV años · ${EVENTO.quinceanera}`
    supabase.rpc('obtener_invitacion', { p_token: token }).then(({ data, error }) => {
      if (error) return setEstado('error')
      if (!data?.length) return setEstado('no_existe')
      setInv(data[0])
      setEstado('lista')
    })
  }, [token])

  async function responder(confirmados) {
    const { data, error } = await supabase.rpc('responder_invitacion', { p_token: token, p_confirmados: confirmados })
    if (error) throw error
    setInv(data[0])
  }

  if (estado === 'cargando') return <PantallaCarga avance={0.05} />
  if (estado === 'no_existe') {
    return <Aviso titulo="Invitación no encontrada">Revisa que el enlace esté completo o pide uno nuevo a quien te lo envió.</Aviso>
  }
  if (estado === 'error') {
    return <Aviso titulo="Algo salió mal">No pudimos cargar tu invitación. Revisa tu conexión y vuelve a intentarlo.</Aviso>
  }
  return <InvitacionXV inv={inv} onResponder={responder} />
}

// Vista previa para revisar el diseño sin base de datos: /vista-previa
export function VistaPrevia() {
  const [inv, setInv] = useState({ familia: 'Familia Pérez Gómez', lugares: 4, confirmados: 0, estado: 'pendiente' })

  useEffect(() => { document.title = `Vista previa · Mis XV años` }, [])

  async function responder(n) {
    await new Promise((r) => setTimeout(r, 500))
    setInv((v) => ({ ...v, confirmados: n, estado: n === 0 ? 'no_asiste' : 'confirmado' }))
  }

  return <InvitacionXV inv={inv} onResponder={responder} />
}

// Página principal (sin enlace personal): la invitación completa sin botones de confirmación
export function InvitacionGeneral() {
  useEffect(() => { document.title = `Mis XV años · ${EVENTO.quinceanera}` }, [])
  return <InvitacionXV inv={null} />
}
