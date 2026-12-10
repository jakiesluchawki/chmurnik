import React, { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Eye, TextT } from "@phosphor-icons/react";
import { PhotoLoupe } from "../components/PhotoLoupe.jsx";

export const trialPath = "#/learn/spojrzenia";

export function Heading({ step, label, children }) {
  const title = useRef(null);
  useLayoutEffect(() => {
    title.current.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [step]);
  return <header className="sky-brief">
    <span>{label}</span>
    <h1 ref={title} tabIndex={-1}>{children}</h1>
  </header>;
}

export function Choice({ children, onClick, disabled }) {
  return <button type="button" className="sky-choice" disabled={disabled} onClick={onClick}>
    {children}<ArrowRight size={19} aria-hidden="true" />
  </button>;
}

export function Forward({ children, href, onClick, disabled }) {
  const label = <>{children}<ArrowRight size={19} aria-hidden="true" /></>;
  return href ? <a className="sky-go" href={href}>{label}</a>
    : <button type="button" className="sky-go" disabled={disabled} onClick={onClick}>{label}</button>;
}

export function Source({ href, children }) {
  return <a className="sky-source" target="_blank" rel="noreferrer" href={href}>
    {children}<ArrowUpRight size={14} aria-hidden="true" />
  </a>;
}

export function Credit({ photo, revealed }) {
  const author = "Fot. " + photo.author + " · " + photo.license;
  // Commons URLs include the genus. Don't offer the destination as a clue.
  return revealed ? <Source href={photo.page}>{author}</Source> : <small>{author}</small>;
}

export function Photograph({ photo, description, onStatus, described, onDescribe, point, revealed, initialMark }) {
  const [mark, setMark] = useState(initialMark ?? null);
  const [reference, setReference] = useState(false);
  const frame = useRef(null);
  const showPoint = reference && revealed && point;
  useLayoutEffect(() => {
    if (!revealed) setReference(false);
    else if (showPoint) {
      frame.current.focus({ preventScroll: true });
      frame.current.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }, [revealed, showPoint]);
  return <figure className="sky-frame">
    <PhotoLoupe src={import.meta.env.BASE_URL + photo.src} alt="Niebo do obserwacji. Dostępny jest też opis zdjęcia."
      frame={frame} mark={showPoint || mark} onChange={showPoint ? undefined : setMark} onStatus={onStatus}
      reference={showPoint ? { back: () => { setReference(false); frame.current.focus({ preventScroll: true }); }, cue: point.cue, hasMark: !!mark } : undefined} />
    <figcaption>
      <Credit photo={photo} revealed={revealed} />
      {revealed && point && !showPoint && <button className="sky-text" onClick={() => setReference(true)}>
        <Eye size={17} aria-hidden="true" />Pokaż szczegół
      </button>}
      {!revealed && !described && <button className="sky-text" onClick={onDescribe}>
        <TextT size={16} aria-hidden="true" />Opis zdjęcia
      </button>}
    </figcaption>
    {described && <p className="sky-caption" role="status">{description}</p>}
  </figure>;
}
