import React, { useState } from "react";
import { ArrowClockwise } from "@phosphor-icons/react";

const art = import.meta.env?.BASE_URL === "/chmurnik/" || import.meta.env?.MODE === "testflight"
  ? import.meta.glob("./art/lab-plate-*.webp", { eager: true, import: "default", query: "?url" })
  : {};

export function imageFor(key) {
  return art["./art/lab-plate-" + key + ".webp"];
}

export function Illustration({ plate, numbered = false, focus, onFocus }) {
  const [unavailable, setUnavailable] = useState(null);
  const [retry, setRetry] = useState(0);
  const key = plate?.key || "blank";
  const clue = plate?.clues?.[focus];
  const description = plate?.view || "Błękitne niebo nad jeziorem czeka na pierwszą chmurę.";
  return <div className="felt-scene">
    {unavailable === key ? <div className="felt-missing">
      <span role="alert">Brakuje ilustracji. {description}</span>
      <button onClick={() => { setUnavailable(null); setRetry(retry + 1); }}><ArrowClockwise size={18} />Spróbuj ponownie</button>
    </div> : <>
      <img className="felt-print" key={key + retry} alt={description} src={imageFor(key)}
        width="1536" height="1024" onError={() => setUnavailable(key)} />
      {numbered && clue && <svg key={key + "-" + focus} viewBox="0 0 300 200" className="felt-trace" aria-hidden="true">
        <path pathLength="1" d={clue.line} />
        <path pathLength="1" d={clue.line} />
      </svg>}
      {numbered && plate?.clues?.map((point, index) => <button key={index} className="felt-pin"
        style={{ left: (point.x / 3) + "%", top: (point.y / 2) + "%" }}
        aria-label={"Punkt " + (index + 1) + ": " + point.title}
        aria-pressed={focus === index} onClick={() => onFocus(focus === index ? null : index)}>
        <span>{index + 1}</span>
      </button>)}
    </>}
  </div>;
}

export function Source({ plate }) {
  return <a className="felt-source" href={plate.url} target="_blank" rel="noreferrer">Atlas WMO: {plate.cloud.name}</a>;
}
