/* ==========================================================================
   CONFIGURACIÓN DE LA INVITACIÓN
   --------------------------------------------------------------------------
   ✏️  Este es el ÚNICO archivo que necesitas editar para personalizar los datos.
   Todo lo que aparece [entre corchetes] es un TEXTO PROVISIONAL: reemplázalo
   por la información real (y quita los corchetes).
   ========================================================================== */

window.INVITACION = {

  /* Mientras sea true, se muestra un aviso discreto de "vista previa", se
     resaltan los datos provisionales y se marcan los espacios para fotos.
     Cámbialo a false cuando todo esté listo. */
  modoBorrador: false,

  /* ✏️ NOMBRE DE LA QUINCEAÑERA */
  quinceanera: {
    nombre: "Jessica Nicole",       // Se muestra en letra caligráfica
    apellidos: "Bram Cruz",         // Se muestra debajo, en mayúsculas finas
    monograma: "JN",                // Iniciales del sello de cera y del menú
  },

  /* FECHA Y HORA DEL EVENTO (alimenta la cuenta regresiva y el calendario)
     Sábado 16 de enero de 2027, 6:00 p. m., hora del centro de México. */
  fechaEvento: "2027-01-16T18:00:00-06:00",
  zonaHoraria: "America/Mexico_City",
  duracionHoras: 8,                   // De la misa (6:00 p. m.) al cierre aprox. (2:00 a. m.)

  /* ✏️ TEXTOS PRINCIPALES (puedes reescribirlos con tus palabras) */
  textos: {
    fraseBienvenida:
      "Toda mi vida he mirado las luces desde mi ventana… esta noche, por fin, iré a verlas.",
    invitacion:
      "Con la bendición de Dios y el amor de mi familia, tengo el honor de invitarte a celebrar conmigo el día en que mi sueño se hace realidad: mis quince años.",
    invitacionCierre: "Acompáñame a vivirla",   // Línea caligráfica debajo del texto de inicio
    historiaTitulo: "Érase una vez…",
    historia:
      "…una niña que soñaba despierta, que pintaba sus anhelos en las paredes y contaba las luces que cada año iluminaban el cielo. Hoy esa niña cumple quince años y quiere vivir su propio cuento de hadas rodeada de las personas que más quiere. Tú eres parte de esta historia.",
    frase: "Y en ese instante, bajo el cielo lleno de luces, todo se volvió claro.",
    fraseLuces:
      "Cada globo de cantoya lleva un deseo hacia el cielo. Toca el cielo o el botón para soltar el tuyo y regálale a Jessica tus mejores deseos.",
    agradecimiento:
      "Gracias por ser parte de mi historia. Tu presencia es el regalo más bonito que puedo recibir en esta noche en la que, por fin, veré las luces brillar para mí.",
    firma: "Con todo mi cariño,",
  },

  /* ✏️ MIS PADRINOS
     Agrega o quita nombres. Si quieres indicar el tipo de padrino, usa
     { nombre: "…", rol: "Padrinos de velación" } en lugar del texto solo. */
  padrinos: {
    titulo: "Mis padrinos",
    nombres: [
      "Erika Cruz Monroy",
      "Lilia Blanca Monroy",
    ],
  },

  /* MISA
     ✏️ Dirección tomada de mapas públicos: verifícala con el enlace de Google Maps. */
  ceremonia: {
    lugar: "Parroquia Redemptoris Mater",
    hora: "6:00 p. m.",
    direccion: "Circuito Fundadores, Ciudad Satélite, Naucalpan, Edo. de Méx.",
    mapa: "https://maps.app.goo.gl/9cjD81TULpxPJwoUA",
  },

  /* RECEPCIÓN
     ✏️ Dirección tomada de mapas públicos: verifícala con el enlace de Google Maps. */
  recepcion: {
    lugar: "Salón Coronado Lomas Verdes",
    hora: "7:45 p. m.",
    direccion: "Súper Av. Lomas Verdes, Santiago Occipaco, Naucalpan, Edo. de Méx.",
    mapa: "https://maps.app.goo.gl/p9oQRUNzTJQSESki9",
  },

  /* ✏️ CÓDIGO DE VESTIMENTA
     Las ilustraciones están en assets/img/decor/vestido.svg y traje.svg.
     Puedes cambiar los textos y la paleta de colores sugeridos. */
  vestimenta: {
    tipo: "Black Tie · Etiqueta",
    damas: "Vestido largo de gala o cóctel elegante",
    caballeros: "Traje oscuro",
    /* Aviso que aparece debajo de la paleta */
    notaReservado: "Los colores lila, rosa (en todos sus tonos) y plateado están reservados para la quinceañera.",
    coloresSugeridos: [
      { nombre: "Azul noche", color: "#1f2a4d" },
      { nombre: "Vino", color: "#6d1f33" },
      { nombre: "Esmeralda", color: "#1f5e4a" },
      { nombre: "Champaña", color: "#e8d3b0" },
    ],
    /* "color" acepta un color o un degradado CSS */
    reservado: [
      { nombre: "Lila", color: "#b79bdc" },
      { nombre: "Rosa, todos sus tonos", color: "conic-gradient(from 200deg, #f7c6d9, #e98fb3, #c94f86, #f2a7c3, #fbe0ea, #f7c6d9)" },
      { nombre: "Plateado", color: "linear-gradient(135deg, #f4f5f8 0%, #b9bdc7 38%, #eef0f4 55%, #8f949f 100%)" },
    ],
  },

  /* 🎁 MESA DE REGALOS
     - sobres: la lluvia de sobres (efectivo en sobre el día del evento).
     - liverpool: escribe el NÚMERO DE EVENTO de tu mesa (lo ves en tu cuenta de Liverpool,
       sección Mesa de regalos). Si Liverpool te da un enlace para compartir la mesa,
       pégalo en "enlace". Mientras ambos estén vacíos, la tarjeta dice "muy pronto". */
  regalos: {
    sobres: "Si deseas obsequiarme algo, podrás entregarme tu regalo en un sobre.",
    liverpool: {
      numeroEvento: "60100453",
      enlace: "",
    },
  },

  /* ✏️ CONFIRMACIÓN DE ASISTENCIA (RSVP)
     El invitado solo escribe su nombre y lo envía por WhatsApp.
     Los lugares reservados se indican en el enlace de cada familia: ?para=Familia%20López&pases=4
     (usa la página pases.html para generar esos enlaces).
     metodo: "whatsapp"      → abre WhatsApp con el mensaje listo para enviar.
             "google-forms"  → envía las respuestas a un formulario de Google.
             "formspree"     → envía a un servicio como Formspree (https://formspree.io). */
  confirmacion: {
    metodo: "whatsapp",
    /* ✏️ NÚMERO DE WHATSAPP: código de país + número, solo dígitos, sin "+" ni espacios.
       Ej. México: 52 + 10 dígitos → "525512345678" */
    whatsapp: "525513773203",
    fechaLimite: "10 de enero de 2027",       // ✏️ Fecha límite para confirmar
    /* ✏️ Leyenda de la confirmación (déjala vacía "" para quitarla) */
    soloAdultos: "Aunque adoramos a los peques, esta vez la celebración será solo para adultos",

    /* Solo si usas Google Forms: abre tu formulario → vista previa → copia la URL,
       cambia "viewform" por "formResponse" y anota los "entry.XXXX" de cada pregunta
       (ver README.md, sección "Google Forms"). */
    googleForms: {
      accion: "https://docs.google.com/forms/d/e/[ID_DEL_FORMULARIO]/formResponse",
      campos: {
        nombre: "entry.[0000000001]",
        pases: "entry.[0000000002]",   // opcional: lugares reservados del enlace
      },
    },

    /* Solo si usas Formspree u otro servicio que reciba JSON por POST. */
    endpoint: "https://formspree.io/f/[TU_ID]",
  },

  /* 🎵 MÚSICA
     assets/audio/cancion.mp3      → "Veo en ti la luz" (Enredados), elegida por la familia.
     assets/audio/vals-original.mp3 → vals instrumental original, sin derechos de terceros.
     Para usar el vals, cambia "archivo" a "assets/audio/vals-original.mp3".
     Usa una canción solo si cuentas con los permisos necesarios. */
  musica: {
    archivo: "assets/audio/cancion.mp3",
    volumen: 0.6,
  },

  /* 📷 FOTOS DE JESSICA (espacios de fondo)
     Las fotos están en assets/img/jessica/. Una misma foto puede usarse en varios espacios.
     - archivo: ruta de la foto. Déjalo "" para que ese espacio use su fondo ilustrado.
     - posicion: qué parte de la foto queda al centro ("50% 30%" = centro, un poco arriba).
       Súbelo o bájalo si en algún espacio se le corta la cara.
     - alt: descripción breve para lectores de pantalla. */
  fotosJessica: [
    { archivo: "assets/img/jessica/nicole-retrato-ovalo.webp", posicion: "50% 45%",
      lugar: "1 · Foto principal, dentro del espejo mágico al inicio",
      alt: "Jessica Nicole sonriendo, con un castillo iluminado y un jardín de rosas de fondo." },
    { archivo: "assets/img/jessica/nicole-jardin.webp", posicion: "50% 12%",
      lugar: "2 · Fondo de \"Érase una vez…\"",
      alt: "" },
    { archivo: "assets/img/jessica/nicole-espejo.webp", posicion: "18% 8%",
      lugar: "3 · Fondo de la frase, después de los regalos",
      alt: "" },
    { archivo: "", posicion: "50% 30%",
      lugar: "4 · Fondo del agradecimiento final (vacío: se ve el cielo nocturno con globos)",
      alt: "" },
  ],
};
