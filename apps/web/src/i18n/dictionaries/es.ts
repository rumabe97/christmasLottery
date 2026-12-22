// Spanish, the default language — and the shape every other dictionary must match.

import type { PrizeCategory, PrizeType } from '@christmas-lottery/lottery-engine';

export const es = {
  meta: {
    title: 'Comprobador de Lotería de Navidad',
    description: 'Apunta tus décimos de la Lotería de Navidad con lo que has jugado y mira en directo qué premio lleva cada número.'
  },
  skipLink: 'Saltar al contenido',
  header: {
    eyebrow: 'Sorteo Extraordinario de Navidad · 22 de diciembre',
    title: 'Tus décimos, comprobados en directo',
    lead: 'Apunta cada número y lo que juegas en él. Tus décimos se guardan solo en este dispositivo.',
    language: 'Idioma',
    theme: 'Tema'
  },
  form: {
    legend: 'Añadir un número',
    numberLabel: 'Número',
    numberHint: 'Cinco cifras, con los ceros delante.',
    wagerLabel: 'Importe jugado (€)',
    wagerHint: '20 € es un décimo entero; una participación puede ser menos.',
    submit: 'Añadir décimo',
    errorNumber: 'Escribe un número de cinco cifras, de 00000 a 99999.',
    errorWager: 'Escribe un importe mayor que 0 € y de hasta 10.000 €.',
    donationLabel: 'Donativo (€)',
    donationHint: 'Opcional. Si tu participación lleva un donativo, ponlo aquí: cuenta en lo gastado, no en el premio.',
    errorDonation: 'Escribe un importe como 1 o 0,50, o déjalo vacío.',
    copiesLabel: 'Veces',
    copiesHint: 'Cuántas participaciones iguales tienes de este número.',
    errorCopies: 'Escribe un número entero de 1 a 100.',
    added: 'Has añadido el {number} a tus décimos.',
    again: 'El {number} está listo para añadirlo otra vez: elige el importe.'
  },
  board: {
    heading: 'Mis décimos',
    empty: 'Aún no has apuntado ningún número.',
    remove: 'Quitar el número {number}',
    removeShort: 'Quitar',
    edit: 'Editar',
    editLabel: 'Editar el número {number}',
    save: 'Guardar cambios',
    saveShort: 'Guardar',
    cancel: 'Cancelar',
    saved: 'Cambios guardados en el número {number}.',
    again: 'Añadir otra vez',
    againLabel: 'Añadir otra vez el número {number}',
    count: { one: '{count} número · {total} gastados', other: '{count} números · {total} gastados' },
    removed: 'Has quitado el número {number}.',
    undo: 'Deshacer',
    ordered: 'Ordenados de más a menos premio'
  },
  ticket: {
    draw: 'Lotería Nacional · Sorteo de Navidad',
    date: '22 dic 2026',
    numberLabel: 'Número',
    priceLabel: 'Precio del décimo',
    wagerLabel: 'Jugado',
    donationLabel: 'Donativo',
    copiesLabel: 'Veces',
    copiesValue: '×{count}',
    totalLabel: 'Total gastado',
    prizesLabel: 'Premios por décimo',
    share: 'Te corresponde',
    net: 'Neto, tras la retención',
    nothing: 'Sin premio',
    pending: 'Aún sin premio',
    waiting: 'Esperando al sorteo',
    unknown: 'Comprobando este número…'
  },
  draw: {
    checking: 'Consultando el sorteo…',
    status: {
      notStarted: 'El sorteo empieza el {date} a las {time}',
      inProgress: 'El sorteo está en marcha',
      finished: 'El sorteo ha terminado · lista provisional',
      final: 'El sorteo ha terminado · lista completa'
    },
    updated: 'Actualizado a las {time}',
    provisional: 'Resultados provisionales, no oficiales. Compruébalos con la lista oficial de Loterías y Apuestas del Estado.',
    unavailable: 'Ahora mismo no podemos leer los resultados. Lo seguimos intentando.',
    won: 'El {number} ha ganado {amount}',
    enterByHand: 'Apuntar premios a mano'
  },
  prizes: {
    heading: 'Grandes premios',
    caption: 'Lo que paga cada gran premio al décimo y su número en cuanto sale.',
    prize: 'Premio',
    amount: 'Al décimo',
    number: 'Número',
    pending: 'Pendiente',
    unknown: 'Aún sin datos',
    unread: 'Los grandes premios aparecerán aquí en cuanto podamos leer el sorteo.',
    mine: 'Es tuyo',
    pedrea: 'Pedrea, {amount} al décimo: han salido {count} de {total} números.'
  },
  manual: {
    legend: 'Premios apuntados a mano',
    intro:
      'Si el sorteo va por delante de nuestros resultados, apunta aquí los premios que ya han salido. En cuanto lleguen los resultados, mandan ellos.',
    hint: 'Cinco cifras en cada premio. Deja vacío el que aún no ha salido.',
    groups: { top: 'Premios principales', fourth: 'Cuartos premios', fifth: 'Quintos premios' },
    labels: {
      first: 'Primer premio',
      second: 'Segundo premio',
      third: 'Tercer premio',
      fourth: 'Cuarto premio {n}',
      fifth: 'Quinto premio {n}'
    },
    save: 'Guardar',
    clear: 'Borrar lo apuntado',
    saved: 'Premios guardados. Tus décimos ya están comprobados con ellos.',
    cleared: 'Has borrado los premios apuntados a mano.',
    enteredByHand: 'Apuntado a mano',
    replaced: 'Los resultados han sustituido lo que apuntaste en: {slots}.',
    errorFormat: 'Escribe un número de cinco cifras, de 00000 a 99999, o déjalo vacío.',
    errorDuplicate: 'Este número ya está en otro premio. Cada número sale una sola vez.'
  },
  prize: {
    first: 'Primer premio',
    second: 'Segundo premio',
    third: 'Tercer premio',
    fourth: 'Cuarto premio',
    fifth: 'Quinto premio',
    pedrea: 'Pedrea',
    approx_first: 'Aproximación al primer premio',
    approx_second: 'Aproximación al segundo premio',
    approx_third: 'Aproximación al tercer premio',
    hundred_first: 'Centena del primer premio',
    hundred_second: 'Centena del segundo premio',
    hundred_third: 'Centena del tercer premio',
    hundred_fourth: 'Centena de un cuarto premio',
    ending_first: 'Dos últimas cifras del primer premio',
    ending_second: 'Dos últimas cifras del segundo premio',
    ending_third: 'Dos últimas cifras del tercer premio',
    refund: 'Reintegro'
  } satisfies Record<PrizeCategory, string>,
  theme: {
    auto: 'Automático',
    light: 'Claro',
    dark: 'Oscuro',
    christmas: 'Navidad'
  },
  balance: {
    heading: 'Tu balance',
    played: 'Jugado',
    donated: 'Donativos',
    spent: 'Gastado',
    gross: 'Premios antes de impuestos',
    net: 'Premios tras impuestos',
    grossBalance: 'Balance antes de impuestos',
    netBalance: 'Balance tras impuestos',
    recovered: 'Recuperado',
    recoveredValue: '{percent} de lo gastado',
    gain: 'Ganas',
    loss: 'Pierdes',
    even: 'Ni ganas ni pierdes',
    won: { one: '{count} número premiado', other: '{count} números premiados' },
    provisional: 'Provisional',
    mayGrow: 'Puede subir mientras siga el sorteo.',
    notKnownTag: 'Aún no se conoce',
    notKnown: 'Los premios aún no se conocen: cuando empiece el sorteo verás aquí si ganas o pierdes.'
  },
  charts: {
    heading: 'Tus gráficos',
    notYet:
      'Cuando empiece el sorteo, aquí verás tus gráficos: lo gastado frente a lo ganado, cada número, los tipos de premio y cómo crecen tus premios durante la mañana.',
    unread: 'Tus gráficos aparecerán aquí en cuanto podamos leer el sorteo.',
    showTable: 'Ver como tabla',
    ring: {
      title: 'Gastado frente a ganado',
      concept: 'Concepto',
      amount: 'Importe',
      spent: 'Gastado',
      gross: 'Ganado antes de impuestos',
      net: 'Ganado tras impuestos',
      recovered: 'Recuperado'
    },
    tickets: {
      title: 'Cada número',
      hint: 'Toca un número para ver su detalle.',
      number: 'Número',
      spent: 'Gastado',
      won: 'Ganado',
      net: 'Neto, tras impuestos',
      balance: 'Balance',
      prizes: 'Premios',
      noPrize: 'Sin premio por ahora.',
      detail: 'Número {number}'
    },
    types: {
      title: 'Por tipo de premio',
      type: 'Tipo de premio',
      amount: 'Ganado antes de impuestos',
      share: 'Parte del total',
      empty: 'Ninguno de tus números ha ganado todavía. Cuando gane, aquí verás de qué tipo de premio viene cada euro.',
      names: {
        direct: 'Premios mayores',
        pedrea: 'Pedrea',
        approximations: 'Aproximaciones',
        hundreds: 'Centenas',
        endings: 'Terminaciones',
        refund: 'Reintegros'
      } satisfies Record<PrizeType, string>
    },
    history: {
      title: 'Durante la mañana',
      time: 'Hora',
      gross: 'Antes de impuestos',
      net: 'Tras impuestos',
      waiting: 'La gráfica se dibuja con cada premio que te toque mientras tengas esta página abierta.',
      none: 'Este dispositivo no guardó la mañana: se registra solo mientras la página está abierta durante el sorteo.'
    }
  },
  footer: {
    privacy: 'Tus números no salen de este dispositivo.',
    device: 'El tema elegido y el historial del sorteo se guardan solo en este dispositivo.'
  }
};

/** The shape every language must fill, key for key: a missing or extra key fails ts:check. */
export type Dictionary = typeof es;
