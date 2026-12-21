// Spanish, the default language — and the shape every other dictionary must match.

export const es = {
  meta: {
    title: 'Comprobador de Lotería de Navidad',
    description: 'Apunta tus décimos de la Lotería de Navidad con lo que has jugado y mira en directo qué premio lleva cada número.'
  },
  skipLink: 'Saltar al contenido',
  header: {
    eyebrow: 'Sorteo Extraordinario de Navidad · 22 de diciembre',
    title: 'Tus décimos, comprobados en directo',
    lead: 'Apunta cada número y lo que juegas en él. Tus décimos se guardan solo en este dispositivo.'
  },
  form: {
    legend: 'Añadir un número',
    numberLabel: 'Número',
    numberHint: 'Cinco cifras, con los ceros delante.',
    wagerLabel: 'Importe jugado (€)',
    wagerHint: '20 € es un décimo entero; una participación puede ser menos.',
    submit: 'Añadir décimo',
    errorNumber: 'Escribe un número de cinco cifras, de 00000 a 99999.',
    errorWager: 'Escribe un importe mayor que 0 € y de hasta 10.000 €.'
  },
  board: {
    heading: 'Mis décimos',
    empty: 'Aún no has apuntado ningún número.',
    remove: 'Quitar el número {number}',
    count: '{count} números · {total} jugados',
    removed: 'Has quitado el número {number}.',
    undo: 'Deshacer'
  },
  ticket: {
    draw: 'Lotería Nacional · Sorteo de Navidad',
    date: '22 dic 2026',
    numberLabel: 'Número',
    priceLabel: 'Precio del décimo',
    wagerLabel: 'Jugado'
  },
  footer: {
    privacy: 'Tus números no salen de este dispositivo.'
  }
};

/** The shape every language must fill, key for key: a missing or extra key fails ts:check. */
export type Dictionary = typeof es;
