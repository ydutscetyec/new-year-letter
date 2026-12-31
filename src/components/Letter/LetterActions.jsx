import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Download, Link2, Printer, RotateCcw, Share2 } from 'lucide-react';
import Dialog from '../Dialog/Dialog';
import { letterLink } from '../../lib/letters';
import { notify } from '../../lib/toasts';
import { LetterIcon } from '../../illustrations/objects';

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older in-app browsers have no clipboard API.
    const area = document.createElement('textarea');
    area.value = text;
    area.style.cssText = 'position:fixed;opacity:0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand?.('copy') ?? false;
    area.remove();
    return ok;
  }
}

export default function LetterActions({ letter, onReplay }) {
  const [card, setCard] = useState(null); // { url, file }
  const [busy, setBusy] = useState(null);
  const [showCard, setShowCard] = useState(false);
  const [link, setLink] = useState(null);
  const canShare = typeof navigator.share === 'function';

  useEffect(() => { setCard(null); setLink(null); }, [letter]);
  useEffect(() => () => { if (card) URL.revokeObjectURL(card.url); }, [card]);

  const makeCard = async () => {
    if (card) return card;
    const { canvasToBlob, renderCard } = await import('../../lib/renderCard');
    const blob = await canvasToBlob(await renderCard(letter));
    const next = { url: URL.createObjectURL(blob), file: new File([blob], 'new-year-letter.jpg', { type: 'image/jpeg' }) };
    setCard(next);
    return next;
  };

  const run = (name, job) => async () => {
    setBusy(name);
    try {
      await job();
    } catch (error) {
      if (error?.name !== 'AbortError') notify({ kind: 'info', title: 'That did not work', text: 'Please try once more.' });
    } finally {
      setBusy(null);
    }
  };

  const save = run('save', async () => { await makeCard(); setShowCard(true); });
  const print = run('print', async () => {
    await makeCard();
    // Give the print sheet a moment to load the picture.
    await new Promise((resolve) => { window.setTimeout(resolve, 250); });
    window.print();
  });
  const copyLink = run('link', async () => {
    const url = letterLink(letter);
    if (await copyText(url)) notify({ kind: 'info', title: 'Link copied', text: 'Paste it in Messenger or anywhere else.', Art: LetterIcon });
    else setLink(url);
  });
  const shareLink = run('share', () => navigator.share({ title: 'A New Year letter for you', text: letter.to ? `${letter.to}, a New Year letter is waiting for you.` : 'A New Year letter is waiting for you.', url: letterLink(letter) }));
  const shareCard = run('shareCard', () => navigator.share({ files: [card.file] }));

  return (
    <>
      <div className="flex flex-wrap justify-center gap-3">
        {canShare && <button type="button" className="btn" onClick={shareLink} disabled={busy !== null}><Share2 size={19} aria-hidden="true" />Send the letter</button>}
        <button type="button" className={canShare ? 'btn btn-paper' : 'btn'} onClick={copyLink} disabled={busy !== null}><Link2 size={19} aria-hidden="true" />Copy the link</button>
        <button type="button" className="btn btn-paper" onClick={save} disabled={busy !== null}><Download size={19} aria-hidden="true" />{busy === 'save' ? 'Drawing the card' : 'Save as a card'}</button>
        <button type="button" className="btn btn-paper" onClick={print} disabled={busy !== null}><Printer size={19} aria-hidden="true" />Print</button>
        <button type="button" className="btn btn-navy" onClick={onReplay}><RotateCcw size={19} aria-hidden="true" />Open it again</button>
      </div>
      <p className="mx-auto mt-4 max-w-md text-center text-[0.95rem]">
        The link holds the whole letter and opens as a sealed envelope.
      </p>

      <Dialog open={showCard && Boolean(card)} onClose={() => setShowCard(false)} title="Your New Year card">
        {card && <img src={card.url} alt="Your letter as a card" className="mx-auto max-h-[52vh] rounded shadow-md" />}
        <p className="my-3 text-center">If the button does nothing in your app, press and hold the picture to save it.</p>
        <div className="flex flex-wrap justify-center gap-3">
          {card && <a href={card.url} download="new-year-letter.jpg" className="btn"><Download size={19} aria-hidden="true" />Download</a>}
          {card && navigator.canShare?.({ files: [card.file] }) && <button type="button" className="btn btn-navy" onClick={shareCard}><Share2 size={19} aria-hidden="true" />Share the picture</button>}
          <button type="button" className="btn btn-paper" onClick={() => setShowCard(false)}><Check size={19} aria-hidden="true" />Done</button>
        </div>
      </Dialog>

      <Dialog open={Boolean(link)} onClose={() => setLink(null)} title="Copy this link">
        <p className="mb-2">Your browser blocked automatic copying. Select the text and copy it.</p>
        <textarea readOnly className="field h-32 text-sm" value={link || ''} onFocus={(event) => event.target.select()} aria-label="Letter link" />
      </Dialog>

      {card && createPortal(<div className="print-card"><img src={card.url} alt="" /></div>, document.body)}
    </>
  );
}
