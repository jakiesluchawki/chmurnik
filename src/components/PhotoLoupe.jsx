import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { MagnifyingGlassPlus, X } from "@phosphor-icons/react";
import "./photo-loupe.css";

const percent = n => Math.round(Math.min(100, Math.max(0, n)) * 10) / 10;
const middle = { x: 50, y: 50 };

// Use the pixels of the complete image, not the letterboxed figure.
export function photoPoint(rect, x, y) {
  if (rect.width <= 0 || rect.height <= 0) return null;
  return { x: percent(100 * (x - rect.left) / rect.width), y: percent(100 * (y - rect.top) / rect.height) };
}

export function markerStep(mark, key, fine = false) {
  const offset = fine ? 1 : 5;
  const { x, y } = mark || middle;
  switch (key) {
    case "ArrowUp": return { x, y: percent(y - offset) };
    case "ArrowDown": return { x, y: percent(y + offset) };
    case "ArrowLeft": return { x: percent(x - offset), y };
    case "ArrowRight": return { x: percent(x + offset), y };
    case "Home": return middle;
    case "Escape": return null;
    default: return undefined;
  }
}

export function PhotoLoupe({ src, alt, mark, onChange, onStatus, quick = false, number, frame, reference }) {
  const info = useId();
  const photo = useRef(null);
  const target = useRef(null);
  const drag = useRef(null);
  const [aspect, setAspect] = useState(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [zoom, setZoom] = useState(3);
  const [width, setWidth] = useState(0);
  const [dragging, setDragging] = useState(false);
  const interactive = Boolean(onChange);

  useEffect(() => {
    const image = photo.current;
    const report = () => {
      const ready = Boolean(image.naturalWidth && image.naturalHeight);
      setAspect(ready ? image.naturalWidth / image.naturalHeight : null);
      setFailed(!ready);
      onStatus?.(ready ? "ready" : "failed");
    };
    image.addEventListener("load", report);
    image.addEventListener("error", report);
    if (image.complete) report();
    return () => {
      image.removeEventListener("load", report);
      image.removeEventListener("error", report);
    };
  }, [src, onStatus, interactive, retry]);

  // Set the frame proportions first. Resizing the observed image from its
  // own observer can leave WebKit with the initial zero-sized frame.
  useLayoutEffect(() => {
    if (!aspect) return;
    const image = photo.current;
    setWidth(image.getBoundingClientRect().width);
    const resize = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    resize.observe(image);
    return () => resize.disconnect();
  }, [aspect, src, interactive, retry]);

  function reload() {
    setFailed(false);
    setAspect(null);
    setRetry(previous => previous + 1);
    onStatus?.("loading");
  }

  function track(event, end = false, cancel = false) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    if (cancel) onChange(start.original);
    else {
      const point = photoPoint(photo.current.getBoundingClientRect(), event.clientX, event.clientY);
      if (point) onChange(point);
    }
    if (!end) return;
    drag.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }
  function select(point) {
    onChange(point);
    target.current?.focus({ preventScroll: true });
  }
  const photograph = <>
    <img key={retry} ref={photo} src={src} alt={alt} draggable="false" />
    {mark && <span className="lab-photo-mark" style={{ left: mark.x + "%", top: mark.y + "%" }} aria-hidden="true" />}
  </>;

  return <div className="photo-loupe" data-moving={dragging} ref={frame} data-reference={reference ? true : undefined}
    tabIndex={frame ? -1 : undefined} role={frame ? "group" : undefined}
    aria-label={frame ? reference ? "Punkt z atlasu" : "Obserwacja zdjęcia" : undefined}>
    {failed && <div className="photo-loupe-retry" role="status">
      <span>Nie udało się wczytać zdjęcia.</span>
      <button type="button" onClick={reload}>Wczytaj ponownie</button>
    </div>}
    <div className="photo-loupe-pad" hidden={failed} style={aspect ? { "--shape": aspect } : undefined}>
      {onChange ? <button className="lab-photo-pick" type="button" ref={target} disabled={!aspect}
        aria-label="Zaznacz fragment fotografii" aria-describedby={info}
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home Escape"
        onClick={event => { if (!event.detail) onChange(middle); }}
        onKeyDown={event => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          const point = markerStep(mark, event.key, event.shiftKey);
          if (point === undefined || (point === null && !mark)) return;
          event.preventDefault();
          event.stopPropagation();
          onChange(point);
        }}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0 || drag.current || !aspect) return;
          drag.current = { id: event.pointerId, original: mark ?? null };
          event.currentTarget.setPointerCapture(event.pointerId);
          setDragging(true);
        }}
        onPointerMove={event => track(event)}
        onPointerUp={event => track(event, true)}
        onPointerCancel={event => track(event, true, true)}
        onLostPointerCapture={event => track(event, true, true)}>{photograph}</button>
        : <div className="lab-photo-pick">{photograph}</div>}
      {mark && width > 0 && <span className="photo-loupe-glass" data-side={mark.x > 50 ? "left" : "right"} aria-hidden="true">
        <img src={src} alt="" draggable="false" style={{ width: width * zoom,
          transform: "translate(" + -mark.x + "%, " + -mark.y + "%)" }} />
        <b>{zoom}×</b>
      </span>}
    </div>
    {(onChange || reference) && !failed && aspect && <div className="photo-loupe-bar">
      {number && <span className="photo-loupe-number">{number}</span>}
      {quick && <>
        <button type="button" onClick={() => select({ x: 50, y: 22 })}>Zaznacz górną część</button>
        <button type="button" onClick={() => select({ x: 50, y: 72 })}>Zaznacz dolną część</button>
      </>}
      {!mark ? <button type="button" onClick={() => select(middle)}><MagnifyingGlassPlus />Włącz lupę</button> : <>
        <button type="button" onClick={() => setZoom(zoom === 3 ? 5 : 3)}>
          <MagnifyingGlassPlus />Powiększ {zoom === 3 ? 5 : 3}×
        </button>
        {reference ? <button type="button" onClick={reference.back}>
          {reference.hasMark ? "Pokaż mój punkt" : "Wróć do zdjęcia"}
        </button> : <button type="button" onClick={() => select(null)}><X />Usuń znacznik</button>}
      </>}
      <span className="photo-loupe-help" id={info}>
        {reference ? reference.cue : mark ? "Przeciągnij kółko lub użyj strzałek. Z Shift przesuniesz je dokładniej." :
          "Dotknij szczegółu na zdjęciu lub naciśnij Enter, żeby powiększyć środek."}
      </span>
      <span className="photo-loupe-position" role="status">{mark && !dragging
        ? "Od lewej " + Math.round(mark.x) + "%, od góry " + Math.round(mark.y) + "%. Powiększenie " + zoom + " razy." : ""}</span>
    </div>}
  </div>;
}
