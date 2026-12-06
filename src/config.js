// Datos del evento. Todo lo que cambie de la invitación se edita aquí.
const mapa = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`

export const EVENTO = {
  quinceanera: 'Lía',
  // Canción de fondo: copia el archivo a public/musica/ y pon aquí su nombre
  cancion: '/musica/cancion.mp3',
  // Se usa en el mensaje de WhatsApp
  fecha: 'sábado 9 de enero de 2027',
  // Inicio del evento para la cuenta regresiva (hora de Tuxtla, UTC-6)
  inicioISO: '2027-01-09T17:00:00-06:00',
  fechaTarjeta: { diaSemana: 'SÁBADO', dia: '9', mes: 'ENERO', anio: '2027' },

  dedicatoria:
    'Agradezco a Dios por cada bendición en mi vida, a mi mami y a mi abuelis por hacer este sueño realidad, ' +
    'por estar a mi lado en cada momento. A partir de hoy comienzan nuevos caminos por recorrer, nuevas etapas ' +
    'para mi vida. Este día tan anhelado ha llegado y hoy quiero compartir contigo un día inolvidable para mí.',
  madre: 'Diana Laura García Mendez',
  // Escribe aquí el nombre de la abuela. Si lo dejas vacío (''), no aparece.
  abuela: 'Ana Irene Méndez Pérez',
  padrinos: ['Israel Rosas Guerrero', 'María del Socorro Alfaro Castro'],

  // Fecha límite para confirmar (aparece en la sección de confirmación)
  fechaLimite: '20 de diciembre del 2026',

  vestimenta: 'Con mucho cariño, te pido reservar estos colores para mí: plata y azul cielo.',
  regaloTexto:
    'Tu compañía en este día tan especial es el mejor regalo, pero si deseas darme un obsequio, aquí tienes algunas opciones:',
  // Frase final, debajo de la fecha límite. Déjala vacía ('') para no mostrar nada.
  fraseFinal: 'Los mejores recuerdos se crean con personas especiales, gracias por acompañarnos.',

  misa: {
    hora: '5:00 PM',
    lugar: ['Parroquia de la', 'Santa Cruz de Terán'],
    direccion: 'Avenida 1, Norte Oriente S/N, Terán, 29052 Tuxtla Gutiérrez, Chis.',
    mapa: mapa('Parroquia de la Santa Cruz de Terán, Tuxtla Gutiérrez, Chiapas'),
  },
  recepcion: {
    hora: '6:30 PM',
    lugar: 'GALAS DEL SOL',
    direccion: 'Carr. Chicoasen, Zona Sin Asignación de Nombre de Col 30, 29020 Tuxtla Gutiérrez, Chis.',
    mapa: mapa('Galas del Sol, Carretera Chicoasén, Tuxtla Gutiérrez, Chiapas'),
  },
}

export const urlInvitacion = (token) => `${window.location.origin}/i/${token}`

export function mensajeWhatsApp(invitado, url) {
  const lugares = invitado.lugares === 1 ? '1 lugar' : `${invitado.lugares} lugares`
  return [
    `¡Hola, ${invitado.familia}!`,
    '',
    `Con mucho cariño te invito a celebrar mis XV años el ${EVENTO.fecha}.`,
    '',
    `He reservado ${lugares} para ustedes. Aquí está tu invitación, donde también puedes confirmar tu asistencia:`,
    url,
    '',
    `Con cariño, ${EVENTO.quinceanera}`,
  ].join('\n')
}

// Mensaje para recordar a quienes ya recibieron la invitación pero no han respondido
export function mensajeRecordatorio(invitado, url) {
  return [
    `¡Hola, ${invitado.familia}!`,
    '',
    `Te recuerdo con mucho cariño mi fiesta de XV años el ${EVENTO.fecha}. Me encantaría saber si podrán acompañarme.`,
    '',
    'Puedes confirmar tu asistencia aquí:',
    url,
    '',
    `Con cariño, ${EVENTO.quinceanera}`,
  ].join('\n')
}