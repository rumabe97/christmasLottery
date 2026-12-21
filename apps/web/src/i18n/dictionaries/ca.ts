import type { Dictionary } from './es';

export const ca: Dictionary = {
  meta: {
    title: 'Comprovador de la Loteria de Nadal',
    description: 'Apunta els teus dècims de la Loteria de Nadal amb el que hi has jugat i mira en directe quin premi porta cada número.'
  },
  skipLink: 'Salta al contingut',
  header: {
    eyebrow: 'Sorteig Extraordinari de Nadal · 22 de desembre',
    title: 'Els teus dècims, comprovats en directe',
    lead: 'Apunta cada número i el que hi jugues. Els teus dècims es guarden només en aquest dispositiu.'
  },
  form: {
    legend: 'Afegeix un número',
    numberLabel: 'Número',
    numberHint: 'Cinc xifres, amb els zeros al davant.',
    wagerLabel: 'Import jugat (€)',
    wagerHint: '20 € és un dècim sencer; una participació pot ser menys.',
    submit: 'Afegeix el dècim',
    errorNumber: 'Escriu un número de cinc xifres, de 00000 a 99999.',
    errorWager: 'Escriu un import més gran que 0 € i de fins a 10.000 €.'
  },
  board: {
    heading: 'Els meus dècims',
    empty: 'Encara no has apuntat cap número.',
    remove: 'Treu el número {number}',
    count: '{count} números · {total} jugats',
    removed: 'Has tret el número {number}.',
    undo: 'Desfés'
  },
  ticket: {
    draw: 'Loteria Nacional · Sorteig de Nadal',
    date: '22 des. 2026',
    numberLabel: 'Número',
    priceLabel: 'Preu del dècim',
    wagerLabel: 'Jugat'
  },
  footer: {
    privacy: 'Els teus números no surten d’aquest dispositiu.'
  }
};
