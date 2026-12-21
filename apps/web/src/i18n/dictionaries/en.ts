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
    lead: 'Add each number and what you play on it. Your tickets are kept on this device only.'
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
    count: '{count} numbers · {total} played',
    removed: 'Number {number} removed.',
    undo: 'Undo'
  },
  ticket: {
    draw: 'National Lottery · Christmas Draw',
    date: '22 Dec 2026',
    numberLabel: 'Number',
    priceLabel: 'Décimo price',
    wagerLabel: 'Played'
  },
  footer: {
    privacy: 'Your numbers never leave this device.'
  }
};
