# Invitación XV años: panel de invitados

React (Vite) + Supabase. Incluye el panel de administración completo y una invitación provisional para probar el flujo de confirmación de principio a fin.

## Rutas

| Ruta | Qué es |
| --- | --- |
| `/admin/login` | Inicio de sesión |
| `/admin` | Panel de invitados |
| `/i/:token` | Invitación personalizada de cada familia (provisional) |

## 1. Crear la base de datos en Supabase

1. Crea un proyecto gratis en [supabase.com](https://supabase.com).
2. Ve a **SQL Editor**, pega el contenido de `supabase/schema.sql` y ejecútalo.
3. Ve a **Authentication → Users → Add user** y crea tu usuario con correo y contraseña (marca *Auto confirm user*).
4. De vuelta en el SQL Editor, date permiso de administradora:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'tu-correo@ejemplo.com';
   ```
5. En **Authentication → Sign In / Providers**, desactiva *Allow new users to sign up* para que nadie más pueda crear cuentas.

## 2. Correr el proyecto

```bash
npm install
cp .env.example .env
```

Llena `.env` con los datos de **Project Settings → API**: la *Project URL* y la *anon public key*. La anon key puede ir en el frontend sin problema: la seguridad la dan las políticas de la base de datos.

```bash
npm run dev
```

Abre `http://localhost:5173/admin`.

## 3. Personalizar

En `src/config.js` cambia el nombre de la quinceañera, la fecha y el texto del mensaje de WhatsApp.

## Tu Excel

La importación detecta las columnas por su nombre, así que no importa el orden:

- **Nombre:** "Familia", "Nombre" o "Invitado". Escríbelo como quieras que aparezca en la invitación: "Familia Pérez Gómez", "Tía Lupe".
- **Lugares:** "Invitados", "Lugares", "Pases", "Cantidad" o "Personas".
- **Teléfono** (opcional): "Teléfono", "Celular" o "WhatsApp". A 10 dígitos, con o sin espacios; se le agrega el 52 automáticamente.

Antes de importar verás una vista previa con las filas que tienen errores o están repetidas (mismo teléfono). Desde el diálogo de importación puedes descargar una plantilla.

## Cómo funciona la seguridad

- Cada familia recibe un código aleatorio de 12 caracteres en su enlace (`/i/3f9a1c7e2b4d`).
- Los invitados nunca leen la tabla directamente: solo pueden llamar a dos funciones que reciben su código y regresan o actualizan **únicamente su propio registro**, sin teléfonos ni datos de otras familias.
- Solo los usuarios en la tabla `admins` pueden ver y editar la lista completa.
- La base de datos valida que nadie confirme más lugares de los asignados.

## Publicar en Vercel

1. Sube el proyecto a GitHub.
2. En [vercel.com](https://vercel.com), importa el repositorio.
3. Agrega las variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en *Environment Variables*.
4. Despliega. `vercel.json` ya incluye la configuración para que las rutas `/admin` e `/i/...` funcionen al recargar la página.

Los enlaces de WhatsApp usan la dirección donde esté abierto el panel, así que **envía las invitaciones desde el sitio publicado**, no desde `localhost`.

## La invitación

El diseño de Figma está en `src/invitacion/`. Los textos, fechas y direcciones se editan en `src/config.js`.

1. Descarga las imágenes del diseño (una sola vez, antes del 9 de diciembre de 2026, cuando caducan los enlaces de Figma):
   ```bash
   npm run imagenes
   ```
   Quedan en `public/invitacion/`.
2. Revisa el diseño sin base de datos en `http://localhost:5173/vista-previa`.
3. Cada familia ve su invitación en `/i/su-codigo`, con su nombre y lugares en el pase de acceso.

Para cambiar las fotos del carrusel, edita `GALERIA` en `src/invitacion/imagenes.js`.

## Música de fondo

1. Copia tu canción a `public/musica/` y renómbrala `cancion.mp3` (o cambia el nombre en `cancion` de `src/config.js`).
2. Suena con el primer toque en la página; el botón flotante de la esquina la pausa o la reproduce.

El tamaño de los textos se ajusta en `AUMENTO_TEXTO` de `src/invitacion/piezas.jsx`.
