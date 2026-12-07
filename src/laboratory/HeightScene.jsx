import { useLayoutEffect, useRef, useState } from "react";
import { ArrowsVertical, HandPointing, MagnifyingGlassMinus, MagnifyingGlassPlus } from "@phosphor-icons/react";
import { labArt } from "./art.js";
import { dragHeight, elevationY, ground, heightReading, heightScale, levels, metres, wholeSky } from "./height.js";
import "./height.css";

function Marker({ field, max, auto, value, text, change, children }) {
  const pointer = useRef(null);
  const land = field === "terrain";
  const limit = land ? ground.max : levels.length - 1;
  const step = land ? ground.step : 1;
  const interactive = !!change;
  useLayoutEffect(() => { pointer.current = null; }, [interactive, auto]);
  function move(event) {
    const start = pointer.current;
    if (start?.id !== event.pointerId) return;
    const next = dragHeight(field, start.value, (start.y - event.clientY) / start.height, start.max, auto);
    if (value !== next) change(field, next);
  }
  function finish(event) {
    const start = pointer.current;
    if (start?.id !== event.pointerId) return;
    if (event.type === "pointerup") move(event);
    else change(field, start.value);
    pointer.current = null;
  }
  function key(event) {
    const steps = {
      ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step,
      PageUp: step * 10, PageDown: -step * 10, Home: -limit, End: limit,
    };
    if (!Object.hasOwn(steps, event.key)) return;
    event.preventDefault();
    change(field, Math.max(0, Math.min(limit, value + steps[event.key])));
  }
  const interaction = interactive ? {
    role: "slider", tabIndex: 0, "aria-orientation": "vertical",
    "aria-label": land ? "Podnieś lub opuść klif" : "Wysokość czujnika pod balonem",
    "aria-valuemin": 0, "aria-valuemax": limit, "aria-valuenow": value, "aria-valuetext": text,
    onKeyDown: key, onPointerDown: event => {
      if (!event.isPrimary || event.button !== 0 || pointer.current) return;
      const element = event.currentTarget;
      const { height } = element.parentElement.getBoundingClientRect();
      pointer.current = { id: event.pointerId, value, y: event.clientY, height, max };
      element.setPointerCapture(event.pointerId);
    },
    onPointerMove: move, onPointerUp: finish, onPointerCancel: finish, onLostPointerCapture: finish,
  } : { "aria-hidden": true };
  return <span className={"height-mark height-" + field} {...interaction}>{children}</span>;
}

export function HeightScene({ input, max, auto, onChange, control }) {
  const { altitude, terrain, pressure, agl } = heightReading(input);
  const line = elevationY(altitude, max);
  const edge = elevationY(terrain, max);
  const balloon = !control || control === "level" ? onChange : undefined;
  const cliff = !control || control === "terrain" ? onChange : undefined;
  const style = {
    "--line-y": line + "%", "--edge-y": edge + "%",
    "--ruler-y": Math.min(line, edge) + "%", "--ruler-span": Math.abs(edge - line) + "%",
  };
  return <div className="lab-canvas height-scene" style={style} data-scale={max}
    data-position={agl === 0 ? "same" : agl > 0 ? "above" : "below"}>
    <img alt="" src={labArt("morze")} draggable="false" />
    <img className="height-cliff" alt="" src={labArt("klif")} draggable="false" />
    <span className="height-line" aria-hidden="true"><span>{pressure} hPa</span></span>
    <span className="height-ruler" aria-hidden="true" />
    <span className="height-edge" aria-hidden="true" />
    <Marker field="level" max={max} auto={auto} value={input.level}
      text={metres(altitude) + " n.p.m. · " + pressure + " hPa"} change={balloon}>
      <img alt="" draggable="false" src={labArt("balon")} />
    </Marker>
    {cliff && <Marker field="terrain" max={max} auto={auto} value={terrain} text={metres(terrain) + " n.p.m."} change={cliff}>
      <ArrowsVertical weight="bold" />
    </Marker>}
  </div>;
}

export function HeightBoard({ input, before, preview, locked, control, onChange }) {
  const [wide, setWide] = useState(false);
  const result = heightReading(input);
  const initial = before && heightReading(before);
  const max = wide ? wholeSky : heightScale(input);
  const gesture = control === "terrain" ? "Przeciągnij uchwyt na brzegu klifu."
    : control === "level" ? "Przeciągnij balon w pionie." : "Przesuń balon lub klif.";
  return <figure className="lab-board height-board">
    <HeightScene input={input} max={max} auto={!wide} control={control} onChange={!locked ? onChange : undefined} />
    <figcaption>
      {!locked && <div className="height-gesture">
        <span className="lab-gesture"><HandPointing />{gesture}</span>
        {!control && <button className="lab-text" onClick={() => setWide(!wide)}>
          {wide ? <><MagnifyingGlassPlus />Skala auto</> : <><MagnifyingGlassMinus />Stałe 10 km</>}
        </button>}
      </div>}
      {preview ? <p className="lab-initial"><strong>Na początku:</strong> {result.detail}</p> :
        <div className="lab-finding" aria-live="polite" aria-atomic="true">
          <strong>{result.title}</strong>
          <span>{result.detail}</span>
          {!control && <small>{wide ? "Stała skala" : "Automatyczna skala"} do {(max / 1000).toLocaleString("pl-PL")} km.</small>}
          {result.agl < 0 && <span>Linia wypada {metres(-result.agl)} poniżej gruntu. Nie ma tam swobodnej atmosfery.</span>}
          {result.nearTerrain && <span>Blisko ziemi liczy się nawet niewielka różnica wysokości terenu.</span>}
          {initial && initial.agl !== result.agl && <small>Na początku: {initial.title}.</small>}
        </div>}
    </figcaption>
  </figure>;
}

export function TerrainPresets({ input, onChange }) {
  const { altitude, terrain } = heightReading(input);
  return <div className="height-presets">
    <button aria-pressed={terrain === 0} onClick={() => onChange("terrain", 0)}>Morze</button>
    {altitude <= ground.max &&
      <button aria-pressed={terrain === altitude} onClick={() => onChange("terrain", altitude)}>Równo z linią</button>}
    <button aria-pressed={terrain === 1800} onClick={() => onChange("terrain", 1800)}>Szczyt · 1800 m</button>
  </div>;
}
