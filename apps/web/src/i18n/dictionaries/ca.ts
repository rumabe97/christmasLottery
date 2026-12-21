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
    lead: 'Apunta cada número i el que hi jugues. Els teus dècims es guarden només en aquest dispositiu.',
    language: 'Idioma',
    theme: 'Tema'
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
    count: { one: '{count} número · {total} jugats', other: '{count} números · {total} jugats' },
    removed: 'Has tret el número {number}.',
    undo: 'Desfés'
  },
  ticket: {
    draw: 'Loteria Nacional · Sorteig de Nadal',
    date: '22 des. 2026',
    numberLabel: 'Número',
    priceLabel: 'Preu del dècim',
    wagerLabel: 'Jugat',
    prizesLabel: 'Premis per dècim',
    share: 'Et correspon',
    net: 'Net, després de la retenció',
    nothing: 'Sense premi',
    pending: 'Encara sense premi',
    waiting: 'Esperant el sorteig',
    unknown: 'S’està comprovant aquest número…'
  },
  draw: {
    checking: 'Consultant el sorteig…',
    status: {
      notStarted: 'El sorteig comença el {date} a les {time}',
      inProgress: 'El sorteig està en marxa',
      finished: 'El sorteig ha acabat · llista provisional',
      final: 'El sorteig ha acabat · llista completa'
    },
    updated: 'Actualitzat a les {time}',
    provisional: 'Resultats provisionals, no oficials. Comprova’ls amb la llista oficial de Loterías y Apuestas del Estado.',
    unavailable: 'Ara mateix no podem llegir els resultats. Ho continuem intentant.',
    won: 'El {number} ha guanyat {amount}',
    enterByHand: 'Apunta els premis a mà'
  },
  manual: {
    legend: 'Premis apuntats a mà',
    intro:
      'Si el sorteig va per davant dels nostres resultats, apunta aquí els premis que ja han sortit. Quan arribin els resultats, manen ells.',
    hint: 'Cinc xifres a cada premi. Deixa buit el que encara no ha sortit.',
    groups: { top: 'Premis principals', fourth: 'Quarts premis', fifth: 'Cinquens premis' },
    labels: {
      first: 'Primer premi',
      second: 'Segon premi',
      third: 'Tercer premi',
      fourth: 'Quart premi {n}',
      fifth: 'Cinquè premi {n}'
    },
    save: 'Desa',
    clear: 'Esborra el que has apuntat',
    saved: 'Premis desats. Els teus dècims ja estan comprovats amb aquests premis.',
    cleared: 'Has esborrat els premis apuntats a mà.',
    enteredByHand: 'Apuntat a mà',
    replaced: 'Els resultats han substituït el que vas apuntar a: {slots}.',
    errorFormat: 'Escriu un número de cinc xifres, de 00000 a 99999, o deixa-ho buit.',
    errorDuplicate: 'Aquest número ja és en un altre premi. Cada número surt una sola vegada.'
  },
  prize: {
    first: 'Primer premi',
    second: 'Segon premi',
    third: 'Tercer premi',
    fourth: 'Quart premi',
    fifth: 'Cinquè premi',
    pedrea: 'Pedrea',
    approx_first: 'Aproximació al primer premi',
    approx_second: 'Aproximació al segon premi',
    approx_third: 'Aproximació al tercer premi',
    hundred_first: 'Centena del primer premi',
    hundred_second: 'Centena del segon premi',
    hundred_third: 'Centena del tercer premi',
    hundred_fourth: 'Centena d’un quart premi',
    ending_first: 'Dues últimes xifres del primer premi',
    ending_second: 'Dues últimes xifres del segon premi',
    ending_third: 'Dues últimes xifres del tercer premi',
    refund: 'Reintegrament'
  },
  theme: {
    auto: 'Automàtic',
    light: 'Clar',
    dark: 'Fosc',
    christmas: 'Nadal'
  },
  balance: {
    heading: 'El teu balanç',
    played: 'Jugat',
    gross: 'Premis abans d’impostos',
    net: 'Premis després d’impostos',
    grossBalance: 'Balanç abans d’impostos',
    netBalance: 'Balanç després d’impostos',
    recovered: 'Recuperat',
    recoveredValue: '{percent} del que has jugat',
    gain: 'Guanyes',
    loss: 'Perds',
    even: 'Ni guanyes ni perds',
    won: { one: '{count} número premiat', other: '{count} números premiats' },
    provisional: 'Provisional',
    mayGrow: 'Pot augmentar mentre continuï el sorteig.',
    notKnownTag: 'Encara no se sap',
    notKnown: 'Els premis encara no se saben: quan comenci el sorteig, aquí veuràs si guanyes o perds.'
  },
  footer: {
    privacy: 'Els teus números no surten d’aquest dispositiu.',
    device: 'El tema i l’historial es guarden només en aquest dispositiu.'
  }
};
