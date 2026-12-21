import type { Dictionary } from './es';

export const gl: Dictionary = {
  meta: {
    title: 'Comprobador da Lotaría de Nadal',
    description: 'Anota os teus décimos da Lotaría de Nadal co que xogaches e mira en directo que premio leva cada número.'
  },
  skipLink: 'Saltar ao contido',
  header: {
    eyebrow: 'Sorteo Extraordinario de Nadal · 22 de decembro',
    title: 'Os teus décimos, comprobados en directo',
    lead: 'Anota cada número e o que xogas nel. Os teus décimos gárdanse só neste dispositivo.'
  },
  form: {
    legend: 'Engadir un número',
    numberLabel: 'Número',
    numberHint: 'Cinco cifras, cos ceros diante.',
    wagerLabel: 'Importe xogado (€)',
    wagerHint: '20 € é un décimo enteiro; unha participación pode ser menos.',
    submit: 'Engadir décimo',
    errorNumber: 'Escribe un número de cinco cifras, de 00000 a 99999.',
    errorWager: 'Escribe un importe maior ca 0 € e de ata 10.000 €.'
  },
  board: {
    heading: 'Os meus décimos',
    empty: 'Aínda non anotaches ningún número.',
    remove: 'Quitar o número {number}',
    count: '{count} números · {total} xogados',
    removed: 'Quitaches o número {number}.',
    undo: 'Desfacer'
  },
  ticket: {
    draw: 'Lotaría Nacional · Sorteo de Nadal',
    date: '22 dec. 2026',
    numberLabel: 'Número',
    priceLabel: 'Prezo do décimo',
    wagerLabel: 'Xogado'
  },
  footer: {
    privacy: 'Os teus números non saen deste dispositivo.'
  }
};
