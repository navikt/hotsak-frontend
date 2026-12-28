export const UmamiTaksonomi = {
  CLIENT_INFO: 'client info',
  KNAPP_KLIKKET: 'knapp klikket',
  SKJEMA_FULLFØRT: 'skjema fullført',
  TEMA_BYTTET: 'tema byttet',

  // oppgave
  OPPGAVE_SATT_PÅ_VENT: 'oppgave satt på vent',
  OPPGAVE_GJENOPPTATT: 'oppgave gjenopptatt',
  OPPGAVE_GJELDER_ENDRET: 'oppgave gjelder endret',
  OPPGAVE_OVERFØRT_TIL_MEDARBEIDER: 'oppgave overført til medarbeider',
  OPPGAVE_LAGT_TILBAKE: 'oppgave lagt tilbake',
  OPPGAVE_ÅPNET_I_GOSYS: 'oppgave åpnet i gosys',
  OPPGAVE_KOMMENTAR_LAGRET: 'oppgave kommentar lagret',

  // oppgaveliste
  OPPGAVELISTE_FILTRERT: 'oppgaveliste filtrert',
  OPPGAVELISTE_SORTERT: 'oppgaveliste sortert',
  OPPGAVELISTE_TILPASSET: 'oppgaveliste tilpasset',

  UTFALL_LAVERE_RANGERT: 'utfall lavere rangert',
  POSTBEGRUNNELSE_ENDRET: 'postbegrunnelse endret',
  PROBLEMSAMMENDRAG_ENDRET: 'problemsammendrag endret',

  // Modia
  PERSONOVERSIKT_ÅPNET_I_MODIA: 'personoversikt åpnet i modia',
  LANDINGPAGE_ÅPNET_I_MODIA: 'landingpage åpnet i modia',
} as const
export type UmamiTaksonomi = Enum<typeof UmamiTaksonomi>
