import { useId, useRef, useState } from "react";
import { ArrowClockwise, ArrowRight, ArrowsLeftRight, HandPointing, PaperPlaneTilt, Wind } from "@phosphor-icons/react";
import { compassDirections } from "../lib/wind.js";
import { windCaveats } from "../data/layers-copy.js";
import { weatherLessonLinks } from "../lib/weather-lesson-links.js";
import { describeDrift, driftAt, driftKey, editDrift, loadDrift, saveDrift, skyLevels } from "./drift.js";
import { usePractice } from "./metar/usePractice.js";
import { getBook } from "./metar/duty.js";
import { labArt } from "./art.js";
import "./drift.css";

const directions = compassDirections.map((label, index) => {
  const rad = index * Math.PI / 4;
  return { label, style: { top: 50 - Math.cos(rad) * 42 + "%", left: 50 + Math.sin(rad) * 42 + "%" } };
});
const workshop = weatherLessonLinks("wiatr", import.meta.env.BASE_URL)[0]?.href;
const examples = [
  ["Zobacz soczewkę", "#/atlas/encyclopedia/lenticularis"],
  ["Sprawdź, gdzie znika deszcz", "#/laboratorium/virga"],
  ["Poznaj Cumulonimbus", "#/atlas/compare/cumulonimbus"],
  ["Zobacz układ radiatus", "#/atlas/encyclopedia/radiatus"],
];

function Compass({ motion, selected, onPreview, onCommit }) {
  const drag = useRef(null);
  function point(event) {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - left;
    const y = event.clientY - top;
    if (Math.hypot(x / width - 0.5, y / height - 0.5) > 0.58) return null;
    return driftAt(x, y, width, height);
  }
  function finish(event, commit) {
    if (event.pointerId !== drag.current) return;
    drag.current = null;
    const last = commit ? point(event) : null;
    onPreview(null);
    if (last !== null) onCommit(last);
  }
  const reading = describeDrift(motion);
  return <div className="drift-dial" aria-hidden="true"
    style={{ "--flow": motion + "deg", "--backdrop": "url(" + labArt("morze") + ")" }}
    onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0 || drag.current !== null) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = event.pointerId;
      onPreview(point(event));
    }}
    onPointerMove={event => {
      if (drag.current === event.pointerId) onPreview(point(event));
    }}
    onPointerUp={event => finish(event, true)}
    onPointerCancel={event => finish(event, false)}
    onLostPointerCapture={event => finish(event, false)}>
    <div className="drift-sky">
      <div className="drift-flow">
        <i className="drift-origin" />
        <i className="drift-tip" />
        <span className="drift-travel" key={selected}>
          <img alt="" draggable="false" width="800" height="501" src={import.meta.env.BASE_URL + "pogoda-preview/cloud.webp"} />
        </span>
      </div>
    </div>
    {directions.map(({ label, style }) =>
      <span key={label} style={style} className={label === reading.fromLabel ? "drift-from" :
        label === reading.towardLabel ? "drift-to" : undefined}>{label}</span>)}
  </div>;
}

export default function CloudDrift() {
  const [returning] = useState(() => {
    const book = getBook();
    const run = book[book.active];
    return run?.order[run.index] === "direction" && run.entries.length > run.index;
  });
  const [{ active, motions }, dispatch, durable] = usePractice(driftKey, loadDrift, saveDrift, editDrift);
  const [preview, setPreview] = useState(null);
  const id = useId();
  const motion = preview ?? motions[active];
  const { cloud, wind, fromLabel, towardLabel } = describeDrift(motion);
  return <section className="lab drift" aria-label="Ruch chmury i kierunek wiatru"
    style={{ "--drift-handle": "url(" + import.meta.env.BASE_URL + "pogoda-preview/cloud.webp)" }}>
    <div className="drift-console">
      <div className="drift-instrument">
        <Compass motion={motion} selected={active + ":" + motions[active]} onPreview={setPreview}
          onCommit={value => dispatch("set", value)} />
        <p><HandPointing aria-hidden="true" /> Przesuń chmurę lub dotknij kierunku.</p>
      </div>
      <div className="drift-controls">
        <div className="drift-pair">
          <div><span>Chmura na</span><strong>{towardLabel}</strong></div>
          <div><span>Wiatr z</span><strong>{fromLabel}</strong></div>
        </div>
        <label htmlFor={id}>Dokąd płynie chmura?</label>
        <input id={id} type="range" min="0" max="315" step="45" value={motion}
          aria-valuetext={cloud + " (" + towardLabel + "). Wiatr " + wind + " (" + fromLabel + ")."}
          onChange={event => dispatch("set", Number(event.target.value))} />
        <div className="drift-levels" role="group" aria-label="Obserwowane piętro chmur">
          {skyLevels.map((name, i) => <button key={name} aria-pressed={i === active}
            aria-label={name + ": chmura " + describeDrift(i === active ? motion : motions[i]).cloud}
            onClick={() => dispatch("level", i)}>
            {name}
            <span><ArrowRight style={{ transform: "rotate(" + ((i === active ? motion : motions[i]) - 90) + "deg)" }} weight="bold" />
              {i === active ? towardLabel : describeDrift(motions[i]).towardLabel}</span>
          </button>)}
        </div>
        <div className="lab-inline">
          <button className="lab-text" onClick={() => dispatch("reverse")}><ArrowsLeftRight /> Odwróć ruch</button>
          <button className="lab-text" onClick={() => dispatch("reset")}><ArrowClockwise /> Przywróć przykłady</button>
        </div>
        {returning && <a className="lab-pill" href="#/laboratorium/metar">
          Wróć do odczytu METAR <ArrowRight />
        </a>}
        <p className="drift-outcome" role="status" aria-atomic="true">
          Chmura płynie <strong>{cloud}</strong>. Jeśli niesie ją wiatr, na jej wysokości wieje <strong>{wind}</strong>.
        </p>
        <p>Każde piętro ma własny przykład. Zmień kierunek na jednym i przełącz piętro, żeby porównać ruch.</p>
        {!durable && <p role="status">Przeglądarka zablokowała zapis. Ustawienia zostaną tylko do przeładowania strony.</p>}
      </div>
    </div>
    <div className="drift-reading">
      <div>
        <h2>Dokąd płynie, skąd wieje?</h2>
        <p>Strzałka pokazuje cel ruchu. W obserwacji zapisujesz kierunek, z którego nadciąga chmura.
          Odszukaj kropkę po przeciwnej stronie tarczy, o 180° dalej.</p>
        <p>To przybliżenie dla wybranego piętra, nie pomiar wiatru przy ziemi. Wybór piętra nie wyznacza
          wysokości chmury ani prędkości wiatru. Schemat nie korzysta z czujników telefonu.</p>
      </div>
      <div>
        {workshop && <a className="lab-pill" href={workshop}><Wind /> Prześledź ruch dwóch warstw</a>}
        {!returning && <a className="lab-text" href="#/laboratorium/metar"><PaperPlaneTilt /> Odczytaj wiatr w METAR <ArrowRight /></a>}
      </div>
    </div>
    <h2>Kiedy ruch może mylić?</h2>
    <div className="drift-cases">
      {windCaveats.map(([title, copy], i) => <article key={title}>
        <h3>{title}</h3>
        <p>{copy}</p>
        <a className="lab-text" href={examples[i][1]}>{examples[i][0]} <ArrowRight /></a>
      </article>)}
    </div>
  </section>;
}
