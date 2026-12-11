import { useId, useRef } from "react";
import { Minus, Plus } from "@phosphor-icons/react";
import { clamp } from "./model.js";

export function Options({ title, options, value, set, className = "" }) {
  return <div className={"ws-options " + className} role="group" aria-label={title}>
    {options.map(([key, label, full]) => (
      <button key={key} type="button" aria-pressed={key === value} onClick={() => set(key)}
        aria-label={full} data-option={String(key)}>{label}</button>
    ))}
  </div>;
}

export function Gauge({ label, min, max, step = 1, value, set, display, handle, kind = "" }) {
  const identity = useId();
  return <div className="ws-gauge">
    <label htmlFor={identity}>{label} <strong>{display}</strong></label>
    <div className="ws-gauge-row">
      <button className="ws-round" type="button" onClick={() => set(Math.max(min, value - step))}
        disabled={value === min} aria-label={label + ": zmniejsz o " + step}><Minus aria-hidden="true" /></button>
      <div className={"ws-gauge-slider " + kind} style={{ "--ws-value": ((value - min) / (max - min)) * 100 + "%" }}>
        <div className="ws-gauge-bed" aria-hidden="true">
          <div className="ws-gauge-fill" />
          <span className="ws-gauge-fob">{handle && <img alt="" src={handle} draggable="false" />}</span>
        </div>
        <input id={identity} type="range" min={min} max={max} step={step} value={value}
          onChange={event => set(event.currentTarget.valueAsNumber)} aria-valuetext={display} />
      </div>
      <button className="ws-round" type="button" onClick={() => set(Math.min(max, value + step))}
        disabled={value === max} aria-label={label + ": zwiększ o " + step}><Plus aria-hidden="true" /></button>
    </div>
  </div>;
}

// The same actions are always available on labelled native controls.
// A vertical finger scroll on a map must not silently change the chosen site.
export function useDrag(pick, vertical = false) {
  const start = useRef(null);
  function select(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    pick(clamp(x, 0, 1), clamp(y, 0, 1), start.current, e);
  }
  return {
    onPointerDown(e) {
      if (!e.isPrimary || e.button !== 0 || e.target.closest("button, a, input")) return;
      const grip = e.target.closest("[data-grip]");
      if (grip && !vertical) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      start.current = { id: e.pointerId, x: e.clientX, y: e.clientY, grip: !!grip,
        tapOnly: vertical && !grip && e.pointerType === "touch" };
    },
    onPointerMove(e) {
      const o = start.current;
      if (!o || e.pointerId !== o.id) return;
      const dx = Math.abs(e.clientX - o.x), dy = Math.abs(e.clientY - o.y);
      if (!o.tapOnly && (vertical ? dy > dx && dy >= 3 : dx > dy && dx >= 3)) select(e);
    },
    onPointerUp(e) {
      const o = start.current;
      if (!o || e.pointerId !== o.id) return;
      const dx = Math.abs(e.clientX - o.x), dy = Math.abs(e.clientY - o.y);
      if (Math.max(dx, dy) < 6 || (!o.tapOnly && (vertical ? dy > dx : dx > dy))) select(e);
      start.current = null;
    },
    onLostPointerCapture() { start.current = null; },
    onPointerCancel() { start.current = null; },
  };
}

export function Readout({ icon: Icon, title, extra, children }) {
  return <div className="ws-readout" role="status" aria-atomic="true">
    <span className="ws-sigil" aria-hidden="true"><Icon /></span>
    <div><div className="ws-figure"><strong>{title}</strong>{extra && <span>{extra}</span>}</div>
      <p>{children}</p></div>
  </div>;
}

export function Board({ art, tools, reading }) {
  return <>
    <div className="ws-board"><div className="ws-art">{art}</div>
    {tools && <div className="ws-tools">{tools}</div>}</div>
    <div className="ws-reading">{reading}</div>
  </>;
}
