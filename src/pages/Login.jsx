import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useSesion } from '../hooks/useSesion'

export default function Login() {
  const { sesion } = useSesion()
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  if (sesion) return <Navigate to="/admin" replace />

  async function entrar(e) {
    e.preventDefault()
    setError('')
    setEnviando(true)
    const { error } = await supabase.auth.signInWithPassword({ email: correo, password: clave })
    setEnviando(false)
    if (error) setError('Correo o contraseña incorrectos. Revísalos e intenta de nuevo.')
  }

  return (
    <main className="acceso">
      <form className="acceso-caja" onSubmit={entrar}>
        <span className="monograma" aria-hidden="true">XV</span>
        <h1>Panel de invitados</h1>
        <label className="campo">
          <span>Correo</span>
          <input type="email" autoComplete="email" required value={correo}
            onChange={(e) => setCorreo(e.target.value)} placeholder="tu-correo@gmail.com" />
        </label>
        <label className="campo">
          <span>Contraseña</span>
          <input type="password" autoComplete="current-password" required value={clave}
            onChange={(e) => setClave(e.target.value)} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn btn-primario" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  )
}
