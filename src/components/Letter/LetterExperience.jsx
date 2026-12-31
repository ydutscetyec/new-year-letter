import { useCallback, useEffect, useState } from 'react';
import Envelope from '../Envelope/Envelope';
import LetterPaper from './LetterPaper';
import LetterActions from './LetterActions';
import { playSound, startMusic } from '../../audio/engine';

/**
 * Envelope, then letter, then what to do with it.
 *
 * heading      above the envelope
 * footer       below the envelope (a name form, a "change the name" link)
 * onLocked     if given, tapping the envelope calls this instead of opening it
 * lead         the main next step, right after the letter
 * onReading    called with true when the letter is out, false when it is sealed again
 */
export default function LetterExperience({ letter, heading, footer, onLocked, envelopeWidth, lead, children, onReading }) {
  const [round, setRound] = useState(0);
  const [stage, setStage] = useState('envelope');

  // A new letter always starts sealed.
  useEffect(() => { onReading?.(false); }, [onReading]);

  const opened = useCallback(() => {
    setStage('writing');
    onReading?.(true);
    playSound('boom');
    startMusic();
    window.scrollTo(0, 0);
  }, [onReading]);
  const written = useCallback(() => setStage('read'), []);
  const replay = () => {
    setRound((n) => n + 1);
    setStage('envelope');
    onReading?.(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (stage === 'envelope' || stage === 'breaking') {
    return (
      <div className="flex flex-col items-center gap-6" key={round}>
        {/* The heading steps aside for the opening flap. */}
        <div className={`transition-opacity duration-500 ${stage === 'breaking' ? 'opacity-0' : ''}`}>{heading}</div>
        <Envelope letter={letter} width={envelopeWidth} footer={footer} onLocked={onLocked} onBreak={() => setStage('breaking')} onOpened={opened} />
      </div>
    );
  }
  return (
    <div key={round}>
      <LetterPaper letter={letter} onWritten={written} />
      <div className="mt-7" aria-live="polite">
        {stage === 'writing'
          ? <p className="text-center font-hand text-2xl font-semibold [text-shadow:0_1px_8px_#080d26]">Tap the page to see it all at once</p>
          : <>{lead && <div className="mb-7 text-center">{lead}</div>}<LetterActions letter={letter} onReplay={replay} />{children}</>}
      </div>
    </div>
  );
}
