// Descarga las imágenes del diseño de Figma a public/invitacion/
// Uso:  npm run imagenes
// Los enlaces de Figma caducan unos 7 días después de generarse (hasta el 9 de diciembre de 2026).
import { mkdir, writeFile } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const A = 'https://www.figma.com/api/mcp/asset/'
const IMAGENES = {
  'fondo-marmol.png': 'b33dbecf-7a25-46b7-8b1a-8424acf10253.png',
  'acuarela.png': '6f3e3de0-4b3e-49ce-b0dc-944de81023a6.png',
  'flor-ramo.png': '70cead73-3de9-422f-81bc-6d1a50bb1952.png',
  'flores-esquina.png': '35e6a505-67fa-4a41-add2-6a4c6be807c8.png',
  'hoja.png': '5b823a83-0725-47ea-85db-9274cb3dd050.png',
  'rama.png': '04a80e03-8483-46ca-941e-eafb932f205f.png',
  'flor-abierta.png': 'cc2f4ea5-ed19-4d3c-ab3f-a18d741ac6c9.png',
  'flores-arreglo.png': '27a6e6f0-e669-40b8-90e1-cc40fb1946cb.png',
  'flor-36.png': '2ef2a88f-18ff-4457-921b-206c39f3eb38.png',
  'flor-28.png': '468c9fa7-6e41-4be5-9dd4-5efa0f6bab39.png',
  'icono-misa.png': '6bae105a-5039-45b1-9385-682292332905.png',
  'foto-recepcion.png': '9d761b57-fd28-4790-b8d1-f9b783ad67bd.png',
  'icono-recepcion.png': '8ac30a27-c6e3-47e6-9633-393e37e90638.png',
  'rama-larga.png': '2d9ae4b9-931b-4a47-b6c3-b633d3bd1229.png',
  'flor-52.png': 'f36d4c83-e75c-4a6e-b76e-0f4a6ff4ae2e.png',
  'flor-57.png': 'df36bbdb-5ba0-4dab-a62f-95420383e2d6.png',
  'vestido.png': 'c55a0226-17d1-4e53-b2ae-eb765c8d5792.png',
  'foto-sala.png': '788e452f-1979-48f4-9a5e-8867f6f3b7b6.png',
  'foto-vestido.png': '5c066326-4ccb-4654-8d6c-54b3cb86c27c.png',
  'galeria-1.png': '66cdd9f0-7e4c-42b5-87c0-fa267fb470ba.png',
  'galeria-2.png': '3ed12ba6-5500-440d-887e-a6ee84e9c756.png',
  'galeria-3.png': 'cb944bff-f1c5-4049-b864-362531fba4e9.png',
  'icono-sobre.png': 'b8705798-9107-47ec-acb8-d7747700d7c1.png',
  'foto-retrato.png': '055baa51-322e-4045-919b-62f9edc9466c.png',
  'boleto.png': 'a71af30f-311a-4de8-8134-b283a16f2268.png',
  'icono-baile.png': 'dff3ce82-b2b7-4142-8b4a-7da5e70646ab.png',
  'icono-cena.png': 'c14969e4-3818-497c-9889-347b80f237df.png',
  'icono-vals.png': 'd844f3be-5894-40ee-be44-606ae3d4dabc.png',
  'foto-parroquia.png': '74c569d8-01b0-4ff9-98f7-8a1572e42e68.png',
  'foto-portada.png': '78f81141-c470-4b13-a049-08454055e3af.png',
  'marco-hexagono-girado.svg': '784a5de4-0290-423b-a6ec-d77f52348cf6.svg',
  'marco-hexagono.svg': '47e6e819-5e0a-4d5b-8346-abddeb04b56d.svg',
  'linea-fecha.svg': '6f7a86d0-6a13-4fdb-9712-051cb831f040.svg',
  'mascara-sala.svg': 'ed788d5b-3d45-4c05-8413-8f027f9c7a2d.svg',
  'mascara-vestido.svg': 'ae0bf606-79b8-407b-af03-737ded729de3.svg',
  'flecha-izq.svg': 'af8e8fe9-c608-48e5-bb77-3c42b41ca3a7.svg',
  'flecha-der.svg': '855084be-393f-4719-a5a8-b62a1a45d807.svg',
  'mascara-retrato.svg': '8116727d-ca3b-4ac4-8544-d743355a9e5e.svg',
  'icono-x.svg': 'dcf2ecc8-ce62-4d2d-977b-14ace7cc63e8.svg',
  'icono-check.svg': '4976ad07-92dd-4105-942c-d5b6c447974b.svg',
  'linea-itinerario.svg': 'ee8c6e42-cf28-4c94-8da2-e405e9028c27.svg',
  'punto-itinerario.svg': '7e57c377-98c0-4018-ad87-ed780f24453f.svg',
  'corazon.svg': '915556c1-fdad-4697-9020-a24289cc13d8.svg',
  'pin.svg': 'd27ac332-71e3-45e5-a0ab-43e721751bd5.svg',
  'mascara-portada.svg': '792f23f3-6ee6-49d4-a866-bcc043646b74.svg',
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
