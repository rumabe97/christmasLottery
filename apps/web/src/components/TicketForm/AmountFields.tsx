import type { Dictionary } from '@/i18n/dictionaries/es';
import { FormField } from './FormField';

interface AmountFieldsProps {
  /** The form's id: each field's is this plus its name. */
  id: string;
  text: Pick<Dictionary['form'], 'wagerLabel' | 'wagerHint' | 'errorWager' | 'donationLabel' | 'donationHint' | 'errorDonation'>;
  wager: string;
  donation: string;
  wagerError: boolean;
  donationError: boolean;
  onWager: (value: string) => void;
  onDonation: (value: string) => void;
}

/**
 * What a participation slip prints: the amount played, which the prize follows, and the optional
 * donation beside it, which counts only in what was spent.
 */
export function AmountFields({ id, text, wager, donation, wagerError, donationError, onWager, onDonation }: AmountFieldsProps) {
  return (
    <>
      <FormField
        id={`${id}-wager`}
        inputMode="decimal"
        label={text.wagerLabel}
        hint={text.wagerHint}
        error={wagerError ? text.errorWager : undefined}
        value={wager}
        onValue={onWager}
      />
      <FormField
        id={`${id}-donation`}
        inputMode="decimal"
        label={text.donationLabel}
        hint={text.donationHint}
        error={donationError ? text.errorDonation : undefined}
        value={donation}
        onValue={onDonation}
      />
    </>
  );
}
