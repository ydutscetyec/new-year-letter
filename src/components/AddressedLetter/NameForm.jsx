import { useState } from 'react';
import { LIMITS, tidyName, visitorStore } from '../../lib/letters';
import { useStore } from '../../lib/store';
import { playSound } from '../../audio/engine';

/** Asks who the letter is for. `inputRef` lets the envelope send people here. */
export default function NameForm({ inputRef }) {
  const visitor = useStore(visitorStore);
  const [name, setName] = useState(visitor.name);

  const save = (value) => {
    playSound('paper');
    visitorStore.set({ name: tidyName(value), asked: true });
  };

  return (
    <form
      className="paper mt-5 w-[min(90vw,430px)] p-4 text-center sm:p-5"
      onSubmit={(event) => { event.preventDefault(); if (name.trim()) save(name); }}
    >
      <label className="block text-left">
        <span className="field-label">What is your name?</span>
        <input ref={inputRef} className="field text-lg" value={name} maxLength={LIMITS.name} autoComplete="given-name" enterKeyHint="go" onChange={(event) => setName(event.target.value)} />
      </label>
      <button type="submit" className="btn mt-3 w-full" disabled={!name.trim()}>Address my letter</button>
      <button type="button" className="mt-1.5 min-h-11 font-bold underline underline-offset-4" onClick={() => save('')}>Open it without a name</button>
      <p className="text-sm">Your name is not saved.</p>
    </form>
  );
}
