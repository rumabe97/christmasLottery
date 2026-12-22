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
    lead: 'Anota cada número e o que xogas nel. Os teus décimos gárdanse só neste dispositivo.',
    language: 'Idioma',
    theme: 'Tema'
  },
  form: {
    legend: 'Engadir un número',
    numberLabel: 'Número',
    numberHint: 'Cinco cifras, cos ceros diante.',
    wagerLabel: 'Importe xogado (€)',
    wagerHint: '20 € é un décimo enteiro; unha participación pode ser menos.',
    submit: 'Engadir décimo',
    errorNumber: 'Escribe un número de cinco cifras, de 00000 a 99999.',
    errorWager: 'Escribe un importe maior ca 0 € e de ata 10.000 €.',
    donationLabel: 'Donativo (€)',
    donationHint: 'Opcional. Se a túa participación leva un donativo, ponlo aquí: conta no gastado, non no premio.',
    errorDonation: 'Escribe un importe como 1 ou 0,50, ou déixao baleiro.',
    copiesLabel: 'Veces',
    copiesHint: 'Cantas participacións iguais tes deste número.',
    errorCopies: 'Escribe un número enteiro de 1 a 100.',
    added: 'Engadiches o {number} aos teus décimos.',
    again: 'O {number} está listo para engadilo outra vez: escolle o importe.'
  },
  board: {
    heading: 'Os meus décimos',
    empty: 'Aínda non anotaches ningún número.',
    remove: 'Quitar o número {number}',
    removeShort: 'Quitar',
    edit: 'Editar',
    editLabel: 'Editar o número {number}',
    save: 'Gardar os cambios',
    saveShort: 'Gardar',
    cancel: 'Cancelar',
    saved: 'Cambios gardados no número {number}.',
    again: 'Engadir outra vez',
    againLabel: 'Engadir outra vez o número {number}',
    count: { one: '{count} número · {total} gastados', other: '{count} números · {total} gastados' },
    removed: 'Quitaches o número {number}.',
    undo: 'Desfacer',
    ordered: 'Ordenados de máis a menos premio'
  },
  ticket: {
    draw: 'Lotaría Nacional · Sorteo de Nadal',
    date: '22 dec. 2026',
    numberLabel: 'Número',
    priceLabel: 'Prezo do décimo',
    wagerLabel: 'Xogado',
    donationLabel: 'Donativo',
    copiesLabel: 'Veces',
    copiesValue: '×{count}',
    totalLabel: 'Total gastado',
    prizesLabel: 'Premios por décimo',
    share: 'Correspóndeche',
    net: 'Neto, despois da retención',
    nothing: 'Sen premio',
    pending: 'Aínda sen premio',
    waiting: 'Agardando polo sorteo',
    unknown: 'Comprobando este número…'
  },
  draw: {
    checking: 'Consultando o sorteo…',
    status: {
      notStarted: 'O sorteo comeza o {date} ás {time}',
      inProgress: 'O sorteo está en marcha',
      finished: 'O sorteo rematou · lista provisional',
      final: 'O sorteo rematou · lista completa'
    },
    updated: 'Actualizado ás {time}',
    provisional: 'Resultados provisionais, non oficiais. Compróbaos coa lista oficial de Loterías y Apuestas del Estado.',
    unavailable: 'Agora mesmo non podemos ler os resultados. Seguimos a intentalo.',
    won: 'O {number} gañou {amount}',
    enterByHand: 'Apuntar premios a man'
  },
  prizes: {
    heading: 'Grandes premios',
    caption: 'O que paga cada gran premio por décimo e o seu número en canto sae.',
    prize: 'Premio',
    amount: 'Por décimo',
    number: 'Número',
    pending: 'Pendente',
    unknown: 'Aínda sen datos',
    unread: 'Os grandes premios aparecerán aquí en canto poidamos ler o sorteo.',
    mine: 'É teu',
    pedrea: 'Pedrea, {amount} por décimo: saíron {count} de {total} números.'
  },
  manual: {
    legend: 'Premios apuntados a man',
    intro:
      'Se o sorteo vai por diante dos nosos resultados, apunta aquí os premios que xa saíron. Cando cheguen os resultados, mandan eles.',
    hint: 'Cinco cifras en cada premio. Deixa baleiro o que aínda non saíu.',
    groups: { top: 'Premios principais', fourth: 'Cuartos premios', fifth: 'Quintos premios' },
    labels: {
      first: 'Primeiro premio',
      second: 'Segundo premio',
      third: 'Terceiro premio',
      fourth: 'Cuarto premio {n}',
      fifth: 'Quinto premio {n}'
    },
    save: 'Gardar',
    clear: 'Borrar o apuntado',
    saved: 'Premios gardados. Os teus décimos xa están comprobados con eles.',
    cleared: 'Borraches os premios apuntados a man.',
    enteredByHand: 'Apuntado a man',
    replaced: 'Os resultados substituíron o que apuntaches en: {slots}.',
    errorFormat: 'Escribe un número de cinco cifras, de 00000 a 99999, ou déixao baleiro.',
    errorDuplicate: 'Este número xa está noutro premio. Cada número sae unha soa vez.'
  },
  prize: {
    first: 'Primeiro premio',
    second: 'Segundo premio',
    third: 'Terceiro premio',
    fourth: 'Cuarto premio',
    fifth: 'Quinto premio',
    pedrea: 'Pedrea',
    approx_first: 'Aproximación ao primeiro premio',
    approx_second: 'Aproximación ao segundo premio',
    approx_third: 'Aproximación ao terceiro premio',
    hundred_first: 'Centena do primeiro premio',
    hundred_second: 'Centena do segundo premio',
    hundred_third: 'Centena do terceiro premio',
    hundred_fourth: 'Centena dun cuarto premio',
    ending_first: 'Dúas últimas cifras do primeiro premio',
    ending_second: 'Dúas últimas cifras do segundo premio',
    ending_third: 'Dúas últimas cifras do terceiro premio',
    refund: 'Reintegro'
  },
  theme: {
    auto: 'Automático',
    light: 'Claro',
    dark: 'Escuro',
    christmas: 'Nadal'
  },
  balance: {
    heading: 'O teu balance',
    played: 'Xogado',
    donated: 'Donativos',
    spent: 'Gastado',
    gross: 'Premios antes de impostos',
    net: 'Premios despois de impostos',
    grossBalance: 'Balance antes de impostos',
    netBalance: 'Balance despois de impostos',
    recovered: 'Recuperado',
    recoveredValue: '{percent} do que gastaches',
    gain: 'Gañas',
    loss: 'Perdes',
    even: 'Nin gañas nin perdes',
    won: { one: '{count} número premiado', other: '{count} números premiados' },
    provisional: 'Provisional',
    mayGrow: 'Pode aumentar mentres siga o sorteo.',
    notKnownTag: 'Aínda non se sabe',
    notKnown: 'Os premios aínda non se coñecen: cando comece o sorteo, verás aquí se gañas ou perdes.'
  },
  charts: {
    heading: 'As túas gráficas',
    notYet:
      'Cando comece o sorteo, aquí verás as túas gráficas: o gastado fronte ao gañado, cada número, os tipos de premio e como medran os teus premios durante a mañá.',
    unread: 'As túas gráficas aparecerán aquí en canto poidamos ler o sorteo.',
    showTable: 'Ver como táboa',
    ring: {
      title: 'Gastado fronte a gañado',
      concept: 'Concepto',
      amount: 'Importe',
      spent: 'Gastado',
      gross: 'Gañado antes de impostos',
      net: 'Gañado despois de impostos',
      recovered: 'Recuperado'
    },
    tickets: {
      title: 'Cada número',
      hint: 'Toca un número para ver o seu detalle.',
      number: 'Número',
      spent: 'Gastado',
      won: 'Gañado',
      net: 'Neto, despois de impostos',
      balance: 'Balance',
      prizes: 'Premios',
      noPrize: 'Sen premio polo de agora.',
      detail: 'Número {number}'
    },
    types: {
      title: 'Por tipo de premio',
      type: 'Tipo de premio',
      amount: 'Gañado antes de impostos',
      share: 'Parte do total',
      empty: 'Ningún dos teus números gañou aínda. Cando gañe, aquí verás de que tipo de premio vén cada euro.',
      names: {
        direct: 'Premios maiores',
        pedrea: 'Pedrea',
        approximations: 'Aproximacións',
        hundreds: 'Centenas',
        endings: 'Terminacións',
        refund: 'Reintegros'
      }
    },
    history: {
      title: 'Durante a mañá',
      time: 'Hora',
      gross: 'Antes de impostos',
      net: 'Despois de impostos',
      waiting: 'A gráfica debúxase con cada premio que che toque mentres teñas esta páxina aberta.',
      none: 'Este dispositivo non gardou a mañá: só se rexistra mentres a páxina está aberta durante o sorteo.'
    }
  },
  footer: {
    privacy: 'Os teus números non saen deste dispositivo.',
    device: 'O tema escollido e o historial do sorteo gárdanse só neste dispositivo.'
  }
};
