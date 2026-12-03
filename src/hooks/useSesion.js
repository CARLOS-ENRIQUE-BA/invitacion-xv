import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useSesion() {
  const [estado, setEstado] = useState({ cargando: true, sesion: null, esAdmin: false })

  useEffect(() => {
    let activo = true

    async function revisar(sesion) {
      if (!sesion) {
        if (activo) setEstado({ cargando: false, sesion: null, esAdmin: false })
        return
      }
      const { data } = await supabase
        .from('admins').select('user_id').eq('user_id', sesion.user.id).maybeSingle()
      if (activo) setEstado({ cargando: false, sesion, esAdmin: Boolean(data) })
    }

    supabase.auth.getSession().then(({ data }) => revisar(data.session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_evento, sesion) => {
      setTimeout(() => revisar(sesion), 0)
    })

    return () => {
      activo = false
      subscription.unsubscribe()
    }
  }, [])

  return estado
}
