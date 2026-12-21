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
    lead: 'Idatzi zenbaki bakoitza eta bertan jokatzen duzuna. Zure txartelak gailu honetan bakarrik gordetzen dira.'
  },
  form: {
    legend: 'Gehitu zenbaki bat',
    numberLabel: 'Zenbakia',
    numberHint: 'Bost zifra, aurreko zeroak barne.',
    wagerLabel: 'Jokatutako zenbatekoa (€)',
    wagerHint: '20 € dezimo oso bat da; partaidetza bat gutxiago izan daiteke.',
    submit: 'Gehitu dezimoa',
    errorNumber: 'Idatzi bost zifrako zenbaki bat, 00000tik 99999ra.',
    errorWager: 'Idatzi 0 € baino gehiagoko eta 10.000 € arteko zenbatekoa.'
  },
  board: {
    heading: 'Nire dezimoak',
    empty: 'Oraindik ez duzu zenbakirik idatzi.',
    remove: 'Kendu {number} zenbakia',
    count: '{count} zenbaki · {total} jokatuta',
    removed: '{number} zenbakia kendu duzu.',
    undo: 'Desegin'
  },
  ticket: {
    draw: 'Loteria Nazionala · Gabonetako Zozketa',
    date: '2026 abe. 22',
    numberLabel: 'Zenbakia',
    priceLabel: 'Dezimoaren prezioa',
    wagerLabel: 'Jokatuta'
  },
  footer: {
    privacy: 'Zure zenbakiak ez dira gailu honetatik ateratzen.'
  }
};
