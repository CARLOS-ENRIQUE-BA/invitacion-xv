import { Navigate, Route, Routes } from 'react-router-dom'
import { useSesion } from './hooks/useSesion'
import { supabase } from './lib/supabase'
import Login from './pages/Login'
import Panel from './pages/Panel'
import Invitacion, { InvitacionGeneral, VistaPrevia } from './pages/Invitacion'

function RutaAdmin({ children }) {
  const { cargando, sesion, esAdmin } = useSesion()

  if (cargando) return <p className="cargando">Cargando…</p>
  if (!sesion) return <Navigate to="/admin/login" replace />
  if (!esAdmin) {
    return (
      <main className="acceso">
        <div className="acceso-caja">
          <h1>Sin permiso</h1>
          <p>La cuenta {sesion.user.email} no está registrada como administradora. Agrégala a la tabla admins en Supabase.</p>
          <button className="btn" onClick={() => supabase.auth.signOut()}>Cerrar sesión</button>
        </div>
      </main>
    )
  }
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<InvitacionGeneral />} />
      <Route path="/i/:token" element={<Invitacion />} />
      <Route path="/vista-previa" element={<VistaPrevia />} />
      <Route path="/admin/login" element={<Login />} />
      <Route path="/admin" element={<RutaAdmin><Panel /></RutaAdmin>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
