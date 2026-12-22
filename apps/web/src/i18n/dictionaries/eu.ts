import type { Dictionary } from './es';

export const eu: Dictionary = {
  meta: {
    title: 'Gabonetako Loteriaren egiaztatzailea',
    description: 'Idatzi zure Gabonetako Loteriako txartelak eta jokatutakoa, eta ikusi zuzenean zenbaki bakoitzak zer sari duen.'
  },
  skipLink: 'Joan edukira',
  header: {
    eyebrow: 'Gabonetako Zozketa Berezia · abenduak 22',
    title: 'Zure txartelak, zuzenean egiaztatuta',
    lead: 'Idatzi zenbaki bakoitza eta bertan jokatzen duzuna. Zure txartelak gailu honetan bakarrik gordetzen dira.',
    language: 'Hizkuntza',
    theme: 'Gaia'
  },
  form: {
    legend: 'Gehitu zenbaki bat',
    numberLabel: 'Zenbakia',
    numberHint: 'Bost zifra, aurreko zeroak barne.',
    wagerLabel: 'Jokatutako zenbatekoa (€)',
    wagerHint: '20 € dezimo oso bat da; partaidetza bat gutxiago izan daiteke.',
    submit: 'Gehitu dezimoa',
    errorNumber: 'Idatzi bost zifrako zenbaki bat, 00000tik 99999ra.',
    errorWager: 'Idatzi 0 € baino gehiagoko eta 10.000 € arteko zenbatekoa.',
    donationLabel: 'Dohaintza (€)',
    donationHint: 'Aukerakoa. Zure partaidetzak dohaintza bat badu, jarri hemen: gastatutakoan zenbatzen da, ez sarian.',
    errorDonation: 'Idatzi 1 edo 0,50 bezalako zenbateko bat, edo utzi hutsik.',
    copiesLabel: 'Aldiz',
    copiesHint: 'Zenbaki honen zenbat partaidetza berdin dituzun.',
    errorCopies: 'Idatzi 1etik 100era arteko zenbaki oso bat.',
    added: '{number} zenbakia zure dezimoetara gehitu duzu.',
    again: '{number} zenbakia berriro gehitzeko prest dago: aukeratu zenbatekoa.'
  },
  board: {
    heading: 'Nire dezimoak',
    empty: 'Oraindik ez duzu zenbakirik idatzi.',
    remove: 'Kendu {number} zenbakia',
    removeShort: 'Kendu',
    edit: 'Editatu',
    editLabel: 'Editatu {number} zenbakia',
    save: 'Gorde aldaketak',
    saveShort: 'Gorde',
    cancel: 'Utzi',
    saved: 'Aldaketak gorde dira {number} zenbakian.',
    again: 'Gehitu berriro',
    againLabel: 'Gehitu berriro {number} zenbakia',
    count: { one: '{count} zenbaki · {total} gastatuta', other: '{count} zenbaki · {total} gastatuta' },
    removed: '{number} zenbakia kendu duzu.',
    undo: 'Desegin',
    ordered: 'Sari handienetik txikienera ordenatuta'
  },
  ticket: {
    draw: 'Loteria Nazionala · Gabonetako Zozketa',
    date: '2026 abe. 22',
    numberLabel: 'Zenbakia',
    priceLabel: 'Dezimoaren prezioa',
    wagerLabel: 'Jokatuta',
    donationLabel: 'Dohaintza',
    copiesLabel: 'Aldiz',
    copiesValue: '×{count}',
    totalLabel: 'Gastatuta guztira',
    prizesLabel: 'Sariak dezimo bakoitzeko',
    share: 'Dagokizuna',
    net: 'Garbia, atxikipenaren ondoren',
    nothing: 'Saririk ez',
    pending: 'Oraindik saririk ez',
    waiting: 'Zozketaren zain',
    unknown: 'Zenbaki hau egiaztatzen…'
  },
  draw: {
    checking: 'Zozketa kontsultatzen…',
    status: {
      notStarted: 'Zozketaren hasiera: {date}, {time}',
      inProgress: 'Zozketa martxan dago',
      finished: 'Zozketa amaitu da · behin-behineko zerrenda',
      final: 'Zozketa amaitu da · zerrenda osoa'
    },
    updated: 'Eguneratuta: {time}',
    provisional: 'Behin-behineko emaitzak, ez ofizialak. Egiaztatu Loterías y Apuestas del Estadoren zerrenda ofizialarekin.',
    unavailable: 'Une honetan ezin ditugu emaitzak irakurri. Saiatzen jarraitzen dugu.',
    won: '{number} zenbakiak {amount} irabazi ditu',
    enterByHand: 'Idatzi sariak eskuz'
  },
  prizes: {
    heading: 'Sari nagusiak',
    caption: 'Sari nagusi bakoitzak dezimoko ordaintzen duena eta haren zenbakia, ateratzen den unetik.',
    prize: 'Saria',
    amount: 'Dezimoko',
    number: 'Zenbakia',
    pending: 'Zain',
    unknown: 'Oraindik daturik ez',
    unread: 'Sari nagusiak hemen agertuko dira zozketa irakurri ahal dugunean.',
    mine: 'Zurea da',
    pedrea: 'Pedrea, {amount} dezimoko: {total} zenbakietatik {count} atera dira.'
  },
  manual: {
    legend: 'Eskuz idatzitako sariak',
    intro:
      'Zozketa gure emaitzak baino aurrerago badoa, idatzi hemen jada atera diren sariak. Emaitzak iristen direnean, horiek nagusitzen dira.',
    hint: 'Bost zifra sari bakoitzean. Utzi hutsik oraindik atera ez dena.',
    groups: { top: 'Sari nagusiak', fourth: 'Laugarren sariak', fifth: 'Bosgarren sariak' },
    labels: {
      first: 'Lehen saria',
      second: 'Bigarren saria',
      third: 'Hirugarren saria',
      fourth: 'Laugarren saria {n}',
      fifth: 'Bosgarren saria {n}'
    },
    save: 'Gorde',
    clear: 'Ezabatu idatzitakoa',
    saved: 'Sariak gordeta. Zure dezimoak sari horiekin egiaztatu dira.',
    cleared: 'Eskuz idatzitako sariak ezabatu dituzu.',
    enteredByHand: 'Eskuz idatzia',
    replaced: 'Emaitzek ordezkatu dute hemen idatzi zenuena: {slots}.',
    errorFormat: 'Idatzi bost zifrako zenbaki bat, 00000 eta 99999 artekoa, edo utzi hutsik.',
    errorDuplicate: 'Zenbaki hau beste sari batean dago jada. Zenbaki bakoitza behin ateratzen da.'
  },
  prize: {
    first: 'Lehen saria',
    second: 'Bigarren saria',
    third: 'Hirugarren saria',
    fourth: 'Laugarren saria',
    fifth: 'Bosgarren saria',
    pedrea: 'Pedrea',
    approx_first: 'Lehen sariaren hurbilketa',
    approx_second: 'Bigarren sariaren hurbilketa',
    approx_third: 'Hirugarren sariaren hurbilketa',
    hundred_first: 'Lehen sariaren zentena',
    hundred_second: 'Bigarren sariaren zentena',
    hundred_third: 'Hirugarren sariaren zentena',
    hundred_fourth: 'Laugarren sari baten zentena',
    ending_first: 'Lehen sariaren azken bi zifrak',
    ending_second: 'Bigarren sariaren azken bi zifrak',
    ending_third: 'Hirugarren sariaren azken bi zifrak',
    refund: 'Itzulketa'
  },
  theme: {
    auto: 'Automatikoa',
    light: 'Argia',
    dark: 'Iluna',
    christmas: 'Gabonak'
  },
  balance: {
    heading: 'Zure balantzea',
    played: 'Jokatuta',
    donated: 'Dohaintzak',
    spent: 'Gastatuta',
    gross: 'Sariak zergen aurretik',
    net: 'Sariak zergen ondoren',
    grossBalance: 'Balantzea zergen aurretik',
    netBalance: 'Balantzea zergen ondoren',
    recovered: 'Berreskuratuta',
    recoveredValue: 'gastatutakoaren {percent}',
    gain: 'Irabazten duzu',
    loss: 'Galtzen duzu',
    even: 'Ez duzu ez irabazten ez galtzen',
    won: { one: '{count} zenbaki saridun', other: '{count} zenbaki saridun' },
    provisional: 'Behin-behinekoa',
    mayGrow: 'Gehiago izan daiteke zozketak dirauen bitartean.',
    notKnownTag: 'Oraindik ez da ezagutzen',
    notKnown: 'Sariak oraindik ez dira ezagutzen: zozketa hasten denean, hemen ikusiko duzu irabazten edo galtzen duzun.'
  },
  charts: {
    heading: 'Zure grafikoak',
    notYet:
      'Zozketa hasten denean, zure grafikoak ikusiko dituzu hemen: gastatutakoa eta irabazitakoa, zenbaki bakoitza, sari motak eta zure sariak goizean zehar nola hazten diren.',
    unread: 'Zure grafikoak hemen agertuko dira zozketa irakurri ahal dugunean.',
    showTable: 'Ikusi taula gisa',
    ring: {
      title: 'Gastatutakoa eta irabazitakoa',
      concept: 'Kontzeptua',
      amount: 'Zenbatekoa',
      spent: 'Gastatuta',
      gross: 'Irabazita zergen aurretik',
      net: 'Irabazita zergen ondoren',
      recovered: 'Berreskuratuta'
    },
    tickets: {
      title: 'Zenbaki bakoitza',
      hint: 'Sakatu zenbaki bat bere xehetasunak ikusteko.',
      number: 'Zenbakia',
      spent: 'Gastatuta',
      won: 'Irabazita',
      net: 'Garbia, zergen ondoren',
      balance: 'Balantzea',
      prizes: 'Sariak',
      noPrize: 'Saririk ez oraingoz.',
      detail: '{number} zenbakia'
    },
    types: {
      title: 'Sari motaren arabera',
      type: 'Sari mota',
      amount: 'Irabazita zergen aurretik',
      share: 'Guztiaren zatia',
      empty:
        'Zure zenbakietako batek ere ez du oraindik irabazi. Irabazten duenean, euro bakoitza zer sari motatatik datorren ikusiko duzu hemen.',
      names: {
        direct: 'Sari nagusiak',
        pedrea: 'Pedrea',
        approximations: 'Hurbilketak',
        hundreds: 'Zentenak',
        endings: 'Amaierak',
        refund: 'Itzulketak'
      }
    },
    history: {
      title: 'Goizean zehar',
      time: 'Ordua',
      gross: 'Zergen aurretik',
      net: 'Zergen ondoren',
      waiting: 'Grafikoa tokatzen zaizun sari bakoitzarekin marrazten da, orri hau irekita duzun bitartean.',
      none: 'Gailu honek ez du goiza gorde: zozketan orria irekita dagoen bitartean bakarrik erregistratzen da.'
    }
  },
  footer: {
    privacy: 'Zure zenbakiak ez dira gailu honetatik ateratzen.',
    device: 'Aukeratutako gaia eta zozketaren historia gailu honetan bakarrik gordetzen dira.'
  }
};
