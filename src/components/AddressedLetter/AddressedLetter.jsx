import { useMemo, useRef } from 'react';
import LetterExperience from '../Letter/LetterExperience';
import NameForm from './NameForm';
import { askAgain, houseLetterFor, visitorStore } from '../../lib/letters';
import { prefersReducedMotion } from '../../lib/settings';
import { useStore } from '../../lib/store';

/**
 * The letter every visitor gets. It asks for their name, puts it on the letter, and
 * opens the personal letter instead if one was written for them.
 */
export default function AddressedLetter({ as: Title = 'h1', titleClass = '', ...experience }) {
  const visitor = useStore(visitorStore);
  const letter = useMemo(() => houseLetterFor(visitor.name), [visitor.name]);
  const input = useRef(null);
  const asking = !visitor.asked;

  /** The envelope was tapped before a name was given: point to the name box. */
  const askFirst = () => {
    input.current?.focus();
    if (!prefersReducedMotion()) input.current?.form.animate?.([0, -8, 8, -5, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), 380);
  };

  let title = letter.to ? `A letter for ${letter.to}` : 'A letter for you';
  let text = 'It is sealed and ready.';
  if (asking) {
    title = 'A letter is waiting for you';
    text = null;
  } else if (letter.origin === 'personal') {
    text = `${letter.from} wrote this one for you, and only you.`;
  }

  return (
    <LetterExperience
      // Asking again puts an open letter back in its envelope.
      key={`${asking}:${letter.origin}:${letter.to}`}
      letter={letter}
      heading={(
        <div className="px-2 text-center">
          <Title className={`font-extrabold [overflow-wrap:anywhere] [text-shadow:0_2px_12px_#080d26] ${titleClass}`}>{title}</Title>
          {text && <p className="mt-1 text-lg [text-shadow:0_1px_8px_#080d26]">{text}</p>}
        </div>
      )}
      onLocked={asking ? askFirst : undefined}
      footer={asking
        ? <NameForm inputRef={input} />
        : !letter.to && <button type="button" className="min-h-11 font-bold text-gold underline underline-offset-4" onClick={askAgain}>Add your name</button>}
      {...experience}
    />
  );
}
