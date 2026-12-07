/**
 * Default document for the demo brand "Maison Vérelle" (fictional).
 * Every text field is localised { es, en }. The editor writes a copy of this
 * structure to localStorage; "Reset" in the editor restores it.
 */
window.Atelier = window.Atelier || {};

window.Atelier.defaultContent = {
  version: 1,

  settings: {
    brand: 'Maison Vérelle',
    tagline: {
      es: 'Alta perfumería y joyería · París',
      en: 'Haute parfumerie & jewellery · Paris'
    },
    description: {
      es: 'Fragancias y joyas creadas a mano en París desde 1924, en ediciones numeradas.',
      en: 'Fragrances and jewellery handcrafted in Paris since 1924, in numbered editions.'
    },
    defaultLang: 'es',
    theme: {
      accent: '#A8844F',
      background: '#F6F2EA',
      ink: '#171411',
      display: 'cormorant'
    },
    contact: {
      address: '12 Rue du Faubourg Saint-Honoré\n75008 París',
      email: 'atelier@maison-verelle.example',
      phone: '+33 1 42 00 19 24',
      instagram: '#'
    }
  },

  nav: [
    { label: { es: 'Colección', en: 'Collection' }, href: '#coleccion' },
    { label: { es: 'La Maison', en: 'The Maison' }, href: '#maison' },
    { label: { es: 'Savoir-faire', en: 'Savoir-faire' }, href: '#savoir-faire' },
    { label: { es: 'Historia', en: 'Heritage' }, href: '#historia' }
  ],

  blocks: [
    {
      id: 'hero',
      type: 'hero',
      surface: 'noir',
      anchor: 'inicio',
      data: {
        layout: 'split',
        eyebrow: { es: 'Colección Otoño — Invierno 2026', en: 'Autumn — Winter 2026 Collection' },
        title: { es: 'El arte de lo *esencial*', en: 'The art of the *essential*' },
        subtitle: {
          es: 'Fragancias y joyas creadas a mano en nuestro atelier parisino, en ediciones numeradas que no se repiten.',
          en: 'Fragrances and jewellery handcrafted in our Parisian atelier, in numbered editions that are never repeated.'
        },
        ctaLabel: { es: 'Descubrir la colección', en: 'Discover the collection' },
        ctaHref: '#coleccion',
        secondaryLabel: { es: 'Reservar cita privada', en: 'Book a private appointment' },
        secondaryHref: '#contacto',
        caption: { es: "N° 07 — Nuit d'Ambre, edición numerada", en: "N° 07 — Nuit d'Ambre, numbered edition" },
        media: { tone: 'bordeaux', shape: 'flacon', image: '', alt: { es: '', en: '' } }
      }
    },
    {
      id: 'marquee',
      type: 'marquee',
      surface: 'ivory',
      data: {
        items: [
          { text: { es: 'Hecho a mano en París', en: 'Handmade in Paris' } },
          { text: { es: 'Desde 1924', en: 'Since 1924' } },
          { text: { es: 'Ediciones numeradas', en: 'Numbered editions' } },
          { text: { es: 'Envío de cortesía', en: 'Complimentary delivery' } },
          { text: { es: 'Grabado personalizado', en: 'Bespoke engraving' } }
        ]
      }
    },
    {
      id: 'manifesto',
      type: 'manifesto',
      surface: 'ivory',
      data: {
        eyebrow: { es: 'Manifiesto', en: 'Manifesto' },
        text: {
          es: 'Creemos que el verdadero lujo no se anuncia: *se reconoce*. En el peso exacto de un frasco, en la luz que atraviesa una piedra, en el silencio de lo bien hecho.',
          en: 'We believe true luxury is never announced: *it is recognised*. In the exact weight of a bottle, in light passing through a stone, in the quiet of things made well.'
        },
        signature: { es: 'Hélène Vérelle — Directora creativa', en: 'Hélène Vérelle — Creative Director' }
      }
    },
    {
      id: 'collection',
      type: 'collection',
      surface: 'ivory',
      anchor: 'coleccion',
      data: {
        eyebrow: { es: 'La colección', en: 'The collection' },
        title: { es: 'Piezas para *permanecer*', en: 'Pieces made to *endure*' },
        intro: {
          es: 'Una selección de creaciones de la temporada, numeradas y producidas en series de no más de cien piezas.',
          en: "A selection of this season's creations, numbered and produced in series of no more than one hundred pieces."
        },
        linkLabel: { es: 'Ver todas las piezas', en: 'View all pieces' },
        linkHref: '#',
        items: [
          {
            name: { es: "Nuit d'Ambre", en: "Nuit d'Ambre" },
            category: { es: 'Eau de Parfum · 100 ml', en: 'Eau de Parfum · 100 ml' },
            price: 320,
            badge: { es: 'Edición limitada', en: 'Limited edition' },
            href: '#',
            media: { tone: 'bordeaux', shape: 'flacon', image: '' }
          },
          {
            name: { es: 'Anneau Lumière', en: 'Anneau Lumière' },
            category: { es: 'Oro 18k · Diamante', en: '18k gold · Diamond' },
            price: 2450,
            badge: { es: '', en: '' },
            href: '#',
            media: { tone: 'gold', shape: 'ring', image: '' }
          },
          {
            name: { es: 'Heure Bleue', en: 'Heure Bleue' },
            category: { es: 'Reloj automático · 38 mm', en: 'Automatic watch · 38 mm' },
            price: 6900,
            badge: { es: 'Nuevo', en: 'New' },
            href: '#',
            media: { tone: 'noir', shape: 'watch', image: '' }
          },
          {
            name: { es: 'Sac Céleste', en: 'Sac Céleste' },
            category: { es: 'Piel de ternera · Hecho a mano', en: 'Calfskin · Handmade' },
            price: 3100,
            badge: { es: '', en: '' },
            href: '#',
            media: { tone: 'sand', shape: 'bag', image: '' }
          }
        ]
      }
    },
    {
      id: 'maison',
      type: 'split',
      surface: 'stone',
      anchor: 'maison',
      data: {
        reverse: false,
        eyebrow: { es: 'La Maison', en: 'The Maison' },
        title: { es: 'Un siglo de *paciencia*', en: 'A century of *patience*' },
        text: {
          es: 'Fundada en París en 1924, Maison Vérelle nació como una pequeña botica de esencias en la Rue Cambon. Cuatro generaciones después, seguimos trabajando con el mismo principio: crear menos, pero crear para siempre.\n\nCada pieza se diseña, se talla y se pule en nuestro atelier, y se numera a mano antes de abandonar la Maison.',
          en: 'Founded in Paris in 1924, Maison Vérelle began as a small essence apothecary on Rue Cambon. Four generations later, we still follow the same principle: create less, but create forever.\n\nEvery piece is designed, carved and polished in our atelier, and numbered by hand before it leaves the Maison.'
        },
        stats: [
          { value: '1924', label: { es: 'Fundación', en: 'Founded' } },
          { value: '38', label: { es: 'Maestros artesanos', en: 'Master artisans' } },
          { value: '212', label: { es: 'Piezas al año', en: 'Pieces a year' } }
        ],
        ctaLabel: { es: 'Nuestra historia', en: 'Our heritage' },
        ctaHref: '#historia',
        media: { tone: 'sand', shape: 'arch', image: '', alt: { es: '', en: '' } }
      }
    },
    {
      id: 'quote',
      type: 'quote',
      surface: 'noir',
      data: {
        text: {
          es: 'Un perfume debe recordarte a un lugar en el que *aún no has estado*.',
          en: 'A perfume should remind you of a place you have *not yet been*.'
        },
        author: { es: 'Hélène Vérelle', en: 'Hélène Vérelle' }
      }
    },
    {
      id: 'savoir-faire',
      type: 'split',
      surface: 'ivory',
      anchor: 'savoir-faire',
      data: {
        reverse: true,
        eyebrow: { es: 'Savoir-faire', en: 'Savoir-faire' },
        title: { es: 'Hecho por *manos*, no por máquinas', en: 'Made by *hands*, not machines' },
        text: {
          es: 'Nuestros perfumistas trabajan con materias primas cosechadas a mano en Grasse; nuestros joyeros, con oro reciclado de 18 quilates y piedras de origen trazable.\n\nUn solo frasco puede requerir tres semanas de maceración. Una sola sortija, más de cuarenta horas de trabajo. No conocemos otra forma de hacerlo.',
          en: 'Our perfumers work with raw materials hand-harvested in Grasse; our jewellers with recycled 18-carat gold and stones of traceable origin.\n\nA single bottle may require three weeks of maceration. A single ring, more than forty hours of work. We know no other way.'
        },
        stats: [],
        ctaLabel: { es: 'Visitar el atelier', en: 'Visit the atelier' },
        ctaHref: '#contacto',
        media: { tone: 'sage', shape: 'ring', image: '', alt: { es: '', en: '' } }
      }
    },
    {
      id: 'services',
      type: 'services',
      surface: 'ivory',
      data: {
        eyebrow: { es: 'Servicios de la Maison', en: 'Maison services' },
        title: { es: 'Una atención *a medida*', en: 'Attention, *made to measure*' },
        items: [
          {
            title: { es: 'Cita privada', en: 'Private appointment' },
            text: {
              es: 'Descubra la colección en nuestro salón de París o por videollamada, acompañado de un asesor personal.',
              en: 'Discover the collection in our Paris salon or by video call, accompanied by a personal advisor.'
            }
          },
          {
            title: { es: 'Grabado y personalización', en: 'Engraving & personalisation' },
            text: {
              es: 'Iniciales, fechas o un mensaje secreto, grabados a mano por nuestros artesanos en cada pieza.',
              en: 'Initials, dates or a secret message, hand-engraved by our artisans on every piece.'
            }
          },
          {
            title: { es: 'Cuidado de por vida', en: 'Lifetime care' },
            text: {
              es: 'Limpieza, ajuste y restauración de todas nuestras piezas, sin importar el año en que fueron creadas.',
              en: 'Cleaning, resizing and restoration of all our pieces, no matter the year they were made.'
            }
          }
        ]
      }
    },
    {
      id: 'heritage',
      type: 'timeline',
      surface: 'stone',
      anchor: 'historia',
      data: {
        eyebrow: { es: 'Historia', en: 'Heritage' },
        title: { es: 'Cuatro momentos, *una firma*', en: 'Four moments, *one signature*' },
        items: [
          {
            year: '1924',
            title: { es: 'La primera botica', en: 'The first apothecary' },
            text: {
              es: 'Augustin Vérelle abre un pequeño taller de esencias en la Rue Cambon, destilando a mano para una clientela discreta.',
              en: 'Augustin Vérelle opens a small essence workshop on Rue Cambon, distilling by hand for a discreet clientele.'
            }
          },
          {
            year: '1958',
            title: { es: 'Nace la joyería', en: 'Jewellery is born' },
            text: {
              es: 'La Maison incorpora a su primer maestro joyero y presenta Lumière, un anillo que aún hoy se fabrica igual.',
              en: 'The Maison welcomes its first master jeweller and unveils Lumière, a ring still made the same way today.'
            }
          },
          {
            year: '1987',
            title: { es: 'Le Grand Atelier', en: 'Le Grand Atelier' },
            text: {
              es: 'Todos los oficios se reúnen bajo un mismo techo en el Faubourg Saint-Honoré, donde la casa sigue trabajando.',
              en: 'Every craft comes together under one roof on the Faubourg Saint-Honoré, where the house still works today.'
            }
          },
          {
            year: '2026',
            title: { es: 'Un siglo después', en: 'A century on' },
            text: {
              es: 'Hélène Vérelle, cuarta generación, firma una colección que mira al próximo centenario sin renunciar al gesto original.',
              en: 'Hélène Vérelle, fourth generation, signs a collection that looks to the next century without abandoning the original gesture.'
            }
          }
        ]
      }
    },
    {
      id: 'newsletter',
      type: 'newsletter',
      surface: 'noir',
      anchor: 'contacto',
      data: {
        eyebrow: { es: 'Círculo privado', en: 'Private circle' },
        title: { es: 'Sea el primero en *descubrir*', en: 'Be the first to *discover*' },
        text: {
          es: 'Únase a nuestro círculo privado y reciba invitaciones a presentaciones, preventas y ediciones reservadas a unos pocos.',
          en: 'Join our private circle and receive invitations to previews, pre-sales and editions reserved for a few.'
        },
        placeholder: { es: 'Su correo electrónico', en: 'Your email address' },
        button: { es: 'Suscribirse', en: 'Subscribe' },
        success: { es: 'Gracias. Le escribiremos muy pronto.', en: 'Thank you. We will be in touch very soon.' },
        note: {
          es: 'Al suscribirse acepta nuestra política de privacidad. Puede darse de baja en cualquier momento.',
          en: 'By subscribing you accept our privacy policy. You may unsubscribe at any time.'
        }
      }
    }
  ]
};
