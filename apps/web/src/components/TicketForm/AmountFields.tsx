import type { Dictionary } from '@/i18n/dictionaries/es';
import type { TicketField } from '@/lib/ticket-input';
import { FormField } from './FormField';

interface AmountFieldsProps {
  /** The form's id: each field's is this plus its name. */
  id: string;
  text: Pick<
    Dictionary['form'],
    | 'wagerLabel'
    | 'wagerHint'
    | 'errorWager'
    | 'donationLabel'
    | 'donationHint'
    | 'errorDonation'
    | 'copiesLabel'
    | 'copiesHint'
    | 'errorCopies'
  >;
  wager: string;
  donation: string;
  copies: string;
  /** The fields refused at the last submit: each says why under itself. */
  errors: ReadonlySet<TicketField>;
  onWager: (value: string) => void;
  onDonation: (value: string) => void;
  onCopies: (value: string) => void;
}

/**
 * What a participation slip prints — the amount played, which the prize follows, and the optional
 * donation beside it, which counts only in what was spent — and how many identical slips are held.
 * The add form and a ticket's edit share it, so both ask the same way.
 */
export function AmountFields({ id, text, wager, donation, copies, errors, onWager, onDonation, onCopies }: AmountFieldsProps) {
  return (
    <>
      <FormField
        id={`${id}-wager`}
        inputMode="decimal"
        label={text.wagerLabel}
        hint={text.wagerHint}
        error={errors.has('wager') ? text.errorWager : undefined}
        value={wager}
        onValue={onWager}
      />
      <FormField
        id={`${id}-donation`}
        inputMode="decimal"
        label={text.donationLabel}
        hint={text.donationHint}
        error={errors.has('donation') ? text.errorDonation : undefined}
        value={donation}
        onValue={onDonation}
      />
      <FormField
        id={`${id}-copies`}
        inputMode="numeric"
        label={text.copiesLabel}
        hint={text.copiesHint}
        error={errors.has('copies') ? text.errorCopies : undefined}
        value={copies}
        onValue={onCopies}
      />
    </>
  );
}
