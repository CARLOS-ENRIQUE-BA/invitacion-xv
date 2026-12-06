// Descarga las imágenes del diseño de Figma a public/invitacion/
// Uso:  npm run imagenes
// Los enlaces de Figma caducan unos 7 días después de generarse (hasta el 12 de diciembre de 2026).
import { mkdir, writeFile } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const A = 'https://www.figma.com/api/mcp/asset/'
const IMAGENES = {
  'fondo-marmol.png': 'cee7d519-fa21-47ac-b5fb-580e5f4cbdaa.png',
  'acuarela.png': 'a1c612cd-c302-4ad9-91ac-cff70dd49636.png',
  'flor-ramo.png': '73b8387c-fdca-4482-a89c-cc1e4e74f8ae.png',
  'flores-esquina.png': '50e818c4-151e-40c7-a36e-73cf292f17fd.png',
  'hoja.png': '5953c799-d3c6-4bcd-8229-cefcf13d285d.png',
  'rama.png': 'c5b35d68-e1f7-474c-9c29-e3f9bfe0559e.png',
  'flor-abierta.png': '7422e92f-9469-4350-b117-c82b8c320130.png',
  'flores-arreglo.png': '0e92ae39-48a5-4b8e-99dd-fe7158f16a79.png',
  'flor-36.png': '0ae8b31f-96a5-46ec-92e4-d903f74a45f3.png',
  'flor-28.png': '499e1b44-5fb5-4623-b716-ec2bb8759c6f.png',
  'icono-misa.png': 'e58f3c3e-7016-4a9a-854c-f5543c21fd50.png',
  'foto-recepcion.png': 'cf968d7d-64c5-4861-b7c2-eae6790738e7.png',
  'icono-recepcion.png': '0db4e412-fc06-4dce-aaa6-1769b0a63df5.png',
  'rama-larga.png': 'd7d69f01-e6e7-4f16-9a63-91895d64ccb0.png',
  'flor-52.png': 'b42a257f-2b01-46dd-a4d5-d4449b47e124.png',
  'flor-57.png': '854c40f1-f2cd-4df9-bccf-4ee2a3e0c993.png',
  'vestido.png': '1fa4f456-ec64-4759-8c3e-8f9345df8ca4.png',
  'foto-vestido.png': 'b2db9787-0d3e-41ac-bd0e-5810c4000dec.png',
  'foto-retrato.png': 'b732d7f6-3851-4fb6-b873-1f8d781112ac.png',
  'boleto.png': '7b17f6e1-15f7-4329-bc72-10e106d7ef34.png',
  'icono-baile.png': '659cf5aa-e965-49dc-8134-66bd83fe3170.png',
  'icono-cena.png': '741ba29a-2273-4442-826e-5002567147da.png',
  'icono-vals.png': 'ab1f3b7b-1d98-4159-bf93-37ba7cb0fd75.png',
  'foto-parroquia.png': 'b45bb4f6-979f-41fe-8f73-8d177f096676.png',
  'foto-portada.png': '2f90c80f-5fe9-4d1a-9020-9440c68a5bd5.png',
  'linea-fecha.svg': '95cd8651-a3d7-41a9-adc6-30ef3fc83e56.svg',
  'mascara-vestido.svg': '7f2e0ca4-420a-424d-b83b-53ecea5c63d7.svg',
  'flecha-izq.svg': 'a3a21252-c1c9-4658-8f77-8a62563e4a82.svg',
  'flecha-der.svg': '458953b3-66fe-4e5a-afe2-28cc21349e68.svg',
  'mascara-retrato.svg': '12081e7e-ab44-4b5d-a245-104ff95f6c03.svg',
  'icono-x.svg': '89af603b-1016-4615-8e43-b32c0ff5df0a.svg',
  'icono-check.svg': '24f0b1ea-ade5-4303-810c-ab09a7e4bf55.svg',
  'linea-itinerario.svg': 'e33a78a5-61ae-4615-a858-c3bfbdb69301.svg',
  'punto-itinerario.svg': 'd19278ad-895b-4c5d-b1f4-24b30f9d10b0.svg',
  'corazon.svg': 'c53bcdd9-121c-4e56-b2f2-0de734de16f8.svg',
  'pin.svg': '52b2fddc-cd17-4556-9c06-7fbc98742f43.svg',
  'mascara-portada.svg': '2c2a27ed-c796-43ce-8d5b-c5a70bb85f17.svg',
  // Nuevos del diseño actualizado
  'marco-hexagonos.svg': 'a7417bff-4c19-4bdd-92c0-2b77dfea1157.svg',
  'foto-dedicatoria.png': '6f44715f-2ba8-4760-9219-59faebab4c60.png',
  'mascara-dedicatoria.svg': 'dbc1f4d0-40a3-4f54-b270-80f3aacf6d51.svg',
  'icono-lluvia-sobres.png': 'ccf8ee15-7017-4d0c-8df9-cdcbdaf5cee1.png',
  'icono-regalo.png': 'a5054e3d-3b32-4e0c-b61a-c55de8c0fe29.png',
  'icono-hora-loca.png': 'b576b9fa-a686-4745-9a30-5bb4255cc437.png',
}

const destino = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'invitacion')
await mkdir(destino, { recursive: true })

let fallas = 0
for (const [nombre, id] of Object.entries(IMAGENES)) {
  try {
    const r = await fetch(A + id)
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    await writeFile(join(destino, nombre), Buffer.from(await r.arrayBuffer()))
    console.log('✓', nombre)
  } catch (e) {
    fallas++
    console.log('✗', nombre, '-', e.message)
  }
}
console.log(fallas ? `\nTerminó con ${fallas} errores.` : '\nListo: todas las imágenes están en public/invitacion/')
