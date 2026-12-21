import type { Dictionary } from './es';

export const en: Dictionary = {
  meta: {
    title: 'Christmas Lottery Checker',
    description: 'Note down your Spanish Christmas Lottery tickets with what you played and see live which prize each number wins.'
  },
  skipLink: 'Skip to content',
  header: {
    eyebrow: 'Christmas Extraordinary Draw · 22 December',
    title: 'Your tickets, checked live',
    lead: 'Add each number and what you play on it. Your tickets are kept on this device only.',
    language: 'Language',
    theme: 'Theme'
  },
  form: {
    legend: 'Add a number',
    numberLabel: 'Number',
    numberHint: 'Five digits, leading zeros included.',
    wagerLabel: 'Amount played (€)',
    wagerHint: '€20 is a full décimo; a share can be less.',
    submit: 'Add ticket',
    errorNumber: 'Enter a five-digit number, from 00000 to 99999.',
    errorWager: 'Enter an amount above €0 and up to €10,000.'
  },
  board: {
    heading: 'My tickets',
    empty: 'You have not added any number yet.',
    remove: 'Remove number {number}',
    count: { one: '{count} number · {total} played', other: '{count} numbers · {total} played' },
    removed: 'Number {number} removed.',
    undo: 'Undo'
  },
  ticket: {
    draw: 'National Lottery · Christmas Draw',
    date: '22 Dec 2026',
    numberLabel: 'Number',
    priceLabel: 'Décimo price',
    wagerLabel: 'Played',
    prizesLabel: 'Prizes per décimo',
    share: 'Your share',
    net: 'Net, after withholding',
    nothing: 'No prize',
    pending: 'No prize yet',
    waiting: 'Waiting for the draw',
    unknown: 'Checking this number…'
  },
  draw: {
    checking: 'Checking the draw…',
    status: {
      notStarted: 'The draw starts on {date} at {time}',
      inProgress: 'The draw is under way',
      finished: 'The draw is over · provisional list',
      final: 'The draw is over · full list'
    },
    updated: 'Updated at {time}',
    provisional: 'Provisional, unofficial results. Check them against the official list from Loterías y Apuestas del Estado.',
    unavailable: 'We cannot read the results right now. We keep trying.',
    won: '{number} has won {amount}',
    enterByHand: 'Enter prizes by hand'
  },
  manual: {
    legend: 'Prizes entered by hand',
    intro: 'If the draw is ahead of our results, enter the prizes that have come out here. As soon as the results arrive, they take over.',
    hint: 'Five digits for each prize. Leave empty any that has not come out yet.',
    groups: { top: 'Top prizes', fourth: 'Fourth prizes', fifth: 'Fifth prizes' },
    labels: {
      first: 'First prize',
      second: 'Second prize',
      third: 'Third prize',
      fourth: 'Fourth prize {n}',
      fifth: 'Fifth prize {n}'
    },
    save: 'Save',
    clear: 'Clear what I entered',
    saved: 'Prizes saved. Your tickets are now checked against them.',
    cleared: 'The prizes you entered by hand are cleared.',
    enteredByHand: 'Entered by hand',
    replaced: 'The results have replaced what you entered in: {slots}.',
    errorFormat: 'Enter a five-digit number, from 00000 to 99999, or leave it empty.',
    errorDuplicate: 'This number is already in another prize. Each number is drawn once.'
  },
  prize: {
    first: 'First prize',
    second: 'Second prize',
    third: 'Third prize',
    fourth: 'Fourth prize',
    fifth: 'Fifth prize',
    pedrea: 'Pedrea',
    approx_first: 'Next to the first prize',
    approx_second: 'Next to the second prize',
    approx_third: 'Next to the third prize',
    hundred_first: 'Same hundred as the first prize',
    hundred_second: 'Same hundred as the second prize',
    hundred_third: 'Same hundred as the third prize',
    hundred_fourth: 'Same hundred as a fourth prize',
    ending_first: 'Last two digits of the first prize',
    ending_second: 'Last two digits of the second prize',
    ending_third: 'Last two digits of the third prize',
    refund: 'Refund'
  },
  theme: {
    auto: 'Automatic',
    light: 'Light',
    dark: 'Dark',
    christmas: 'Christmas'
  },
  balance: {
    heading: 'Your balance',
    played: 'Played',
    gross: 'Prizes before tax',
    net: 'Prizes after tax',
    grossBalance: 'Balance before tax',
    netBalance: 'Balance after tax',
    recovered: 'Recovered',
    recoveredValue: '{percent} of what you played',
    gain: 'You win',
    loss: 'You lose',
    even: 'You break even',
    won: { one: '{count} number won', other: '{count} numbers won' },
    provisional: 'Provisional',
    mayGrow: 'May still grow while the draw goes on.',
    notKnownTag: 'Not known yet',
    notKnown: 'The prizes are not known yet: once the draw starts, you will see here whether you win or lose.'
  },
  footer: {
    privacy: 'Your numbers never leave this device.',
    device: 'Your theme and history are kept on this device only.'
  }
};
