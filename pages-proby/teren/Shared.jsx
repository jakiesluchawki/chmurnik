import { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, BookmarkSimple, ArrowsOut, MagnifyingGlassMinus, MagnifyingGlassPlus, X } from "@phosphor-icons/react";
import { toggleSaved } from "./notes.js";
import jezioro from "./art/jezioro.webp";
import zatoka from "./art/zatoka.webp";
import dolina from "./art/dolina.webp";

export const covers = { jezioro, zatoka, dolina };

export function Back({ to, children }) {
  return <a className="tr-link" href={"#/" + to}><ArrowLeft size={18}/>{children}</a>;
}

export function Save({ item, journal, update }) {
  const saved = journal.saved.includes(item);
  return <button className="tr-link tr-save" aria-pressed={saved}
    onClick={() => update(prev => ({ ...prev, saved: toggleSaved(prev.saved, item) }))}>
    <BookmarkSimple size={21} weight={saved ? "fill" : "regular"}/>
    {saved ? "W notesie" : "Do notesu"}
  </button>;
}

export function Modal({ title, children, close, className = "" }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);
  return <dialog className={"tr-modal " + className} aria-label={title} ref={ref}
    onClick={e => { if (e.target === e.currentTarget) close(); }}
    onCancel={e => { e.preventDefault(); e.stopPropagation(); close(); }}>
    <div>
      <header>
        <strong>{title}</strong>
        <button className="tr-icon" onClick={close} aria-label="Zamknij"><X size={21}/></button>
      </header>
      {children}
    </div>
  </dialog>;
}

export function ZoomImage({ src, alt, label, children, title, loaded, size = [] }) {
  const [dialog, open] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [error, fail] = useState(false);
  const pane = useRef(null);
  useLayoutEffect(() => {
    const frame = pane.current;
    if (frame && zoom) {
      frame.scrollTop = (frame.scrollHeight - frame.clientHeight) / 2;
      frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2;
    }
  }, [zoom]);
  if (error) return <div className="tr-error" role="alert">
    <p>Nie udało się otworzyć obrazu.</p>
    <button className="tr-btn" onClick={() => fail(false)}>Spróbuj ponownie</button>
  </div>;
  return <>
    <button className="tr-image" aria-label={label} aria-haspopup="dialog" onClick={() => open(true)}>
      <img src={src} alt={alt} width={size[0]} height={size[1]} onLoad={() => loaded?.(true)} onError={() => { loaded?.(false); fail(true); }}/>
      {children}
      <span className="tr-lens"><ArrowsOut size={20} weight="bold"/></span>
    </button>
    {dialog && <Modal title={title} className="tr-lightbox" close={() => { open(false); setZoom(false); }}>
      <div className="tr-large" ref={pane} data-zoom={zoom} tabIndex={0} role="region" aria-label="Podgląd obrazu">
        <div><img src={src} alt={alt}/>{children}</div>
      </div>
      <button className="tr-link" onClick={() => setZoom(!zoom)}>
        {zoom ? <MagnifyingGlassMinus size={20}/> : <MagnifyingGlassPlus size={20}/>}
        {zoom ? "Pokaż cały obraz" : "Powiększ szczegół"}
      </button>
    </Modal>}
  </>;
}

export function PageTitle({ tag, title, children }) {
  return <div className="tr-heading">
    <div>
      {tag && <span className="tr-kicker">{tag}</span>}
      <h1 className="tr-title">{title}</h1>
    </div>
    {children}
  </div>;
}
