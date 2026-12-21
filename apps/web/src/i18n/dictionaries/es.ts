// Spanish, the default language — and the shape every other dictionary must match.

import type { PrizeCategory } from '@christmas-lottery/lottery-engine';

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
    count: { one: '{count} número · {total} jugados', other: '{count} números · {total} jugados' },
    removed: 'Has quitado el número {number}.',
    undo: 'Deshacer'
  },
  ticket: {
    draw: 'Lotería Nacional · Sorteo de Navidad',
    date: '22 dic 2026',
    numberLabel: 'Número',
    priceLabel: 'Precio del décimo',
    wagerLabel: 'Jugado',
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
  totals: {
    gross: 'Premios',
    net: 'Neto',
    won: { one: '{count} número premiado', other: '{count} números premiados' },
    mayGrow: 'Puede subir mientras siga el sorteo.'
  },
  footer: {
    privacy: 'Tus números no salen de este dispositivo.'
  }
};

/** The shape every language must fill, key for key: a missing or extra key fails ts:check. */
export type Dictionary = typeof es;
