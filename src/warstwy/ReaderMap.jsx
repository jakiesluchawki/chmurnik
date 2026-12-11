import { useId, useState } from "react";
import { ArrowRight, Clock, MapPin, Stack } from "@phosphor-icons/react";
import { cloudBands } from "../data/weather-layers.js";
import { art } from "./art.js";
import { Options } from "./Instruments.jsx";
import { fields, points, readMap, legend, hours, models, clock } from "./reader-model.js";

const zones = [
  "M0 0 H33 C51 53 24 52 34 100 H0 Z",
  "M33 0 H65 C52 39 80 57 65 100 H34 C24 52 51 53 33 0Z",
  "M65 0 H100 V100 H65 C80 57 52 39 65 0Z",
];

function Forecast({ rows, hidden }) {
  const pattern = useId();
  return <svg className="ws-drawing wr-overlay" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
    <defs>
      <pattern id={pattern} patternUnits="userSpaceOnUse" width="3" height="7.5" patternTransform="skewX(-20)">
        <rect width="3" height="7.5" fill="#36294b" opacity=".48" />
        <path d="M1 0V7.5" stroke="#fff9ee" strokeWidth=".55" opacity=".68" />
      </pattern>
    </defs>
    {rows.map((entry, i) => <path key={i} d={zones[i]} fill={entry.color || "url(#" + pattern + ")"}
      opacity={hidden(i) ? 0 : entry.color ? .29 : 1} />)}
    <path d="M33 0 C51 53 24 52 34 100 M65 0 C52 39 80 57 65 100"
      stroke="#fff5df" strokeWidth="2" fill="none" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" />
  </svg>;
}

function Swatch({ index, color }) {
  return <i data-swatch={index >= 0 ? index : undefined} style={{ backgroundColor:color }} aria-hidden="true">
    {index >= 0 && Array.from({ length:index + 1 }, (_, i) => <span key={i} />)}
  </i>;
}

const stitches = ["jedna kreska", "dwie kreski", "trzy kreski", "cztery kreski"];

function Key({ id, index, masked, choose, selection }) {
  return <div className="wr-legend">
    <p>Skala · <b>{fields[id].units}</b></p>
    <ul aria-label="Legenda">
      {legend(id).map((bin, i) => {
        const label = <><Swatch index={i} color={bin.color} />{bin.label}</>;
        return <li key={i} aria-current={!choose && index === i ? "true" : undefined}>
          {choose ? <button type="button" aria-label={bin.label + " " + fields[id].units + ", " + stitches[i]}
            aria-pressed={i === selection} onClick={() => choose(i)}>{label}</button> : label}
        </li>;
      })}
      {masked && <li aria-current={index === -1 ? "true" : undefined}><i />Brak</li>}
    </ul>
  </div>;
}

function changeLabel(field, reading) {
  switch (field) {
    case "place": return reading.site.name;
    case "model": return "Model " + reading.model;
    case "hour": return reading.time;
    default: return reading.reference;
  }
}

function Contrast({ id, scene, task }) {
  const before = readMap(id, task.scene);
  const after = readMap(id, scene);
  return <p className="wr-contrast">
    <span>{changeLabel(task.field, before)}<b>{before.label}</b></span>
    <ArrowRight aria-label="po zmianie" />
    <span>{changeLabel(task.field, after)}<b>{after.label}</b></span>
  </p>;
}

export function adjustment(id, field, target) {
  switch (field) {
    case "model": return ["Model", models.map(name => [name, "Model " + name])];
    case "hour": return ["Czas prognozy (UTC)", hours.map(h => [h, clock(h)])];
    case "band": return ["Piętro chmur", Object.values(cloudBands).map(b => [b.id, b.label])];
    case "level": return ["Poziom", [["surface", fields[id].near + " m nad ziemią"], [target, target + " hPa"]]];
    default: return null;
  }
}

export function ReaderMap({ id, scene, task, stage, point, choose, inspect, change }) {
  const rows = points.map((_, i) => readMap(id, scene, i));
  const free = !task;
  const moving = task?.field === "place" && stage === "change";
  const selecting = !free && !task.choices && stage === "predict";
  const hidden = i => task?.field === "place" && !["reason","result"].includes(stage) && i !== scene.place;
  const scale = task?.scale && stage !== "result";
  const [detail, detailAt] = useState(null);
  const browse = !free && !moving && !selecting && !scale && task.choices && stage === "predict" && task.field !== "place";
  const current = selecting ? point : browse && detail != null ? detail : scene.place;
  const reading = rows[current ?? scene.place];
  const interactive = moving || selecting || free || browse;
  const masked = rows.some((r,i) => !hidden(i) && r.value === null);
  const adjustmentField = stage === "change" && adjustment(id, task.field, task.target);

  return <section className="wr-board" aria-label="Mapa ćwiczeniowa">
    <div className="wr-atlas">
      <div className="wr-stamp">
        <b><Clock aria-hidden="true" />{reading.time}</b>
        <span>Model {scene.model}</span>
        <b><Stack aria-hidden="true" />{reading.reference}</b>
      </div>
      <div className="wr-valley" role="group" aria-label={interactive ? "Wybierz punkt na mapie" : "Odczyty dla trzech miejsc"}>
        <img src={art["warstwy-dolina"]} draggable="false" alt="" />
        <Forecast rows={rows} hidden={hidden} />
        {rows.map(({ site, label, value, color, index }, i) => {
          const pin = <>
            <span className="wr-site">{site.name}</span>
            {scale ? <span className="wr-code">{stitches[index]}</span> :
              <strong>{hidden(i) ? "?" : value === null ? "Brak" : label}</strong>}
            {!hidden(i) && <Swatch color={color} index={index} />}
          </>;
          const style = { "--wr-x":site.x + "%", "--wr-y":site.y + "%" };
          return interactive
            ? <button type="button" className="wr-pin" key={i} data-point={i} aria-pressed={i === current}
                style={style} onClick={() => selecting ? choose(i) : moving ? change(i) : free ? inspect(i) : detailAt(i)}>{pin}</button>
            : <span className="wr-pin" key={i} data-point={i} data-current={i === current} style={style}>{pin}</span>;
        })}
      </div>
      <Key id={id} index={current == null || scale ? null : reading.index} masked={masked}
        choose={scale && stage === "predict" ? choose : null} selection={point} />
    </div>
    {adjustmentField && <Options title={adjustmentField[0]} className="wr-adjust" value={scene[task.field]}
      options={adjustmentField[1]} set={change} />}
    <div className="wr-observation" role="status" aria-atomic="true">
      {task?.field && ["reason","result"].includes(stage)
        ? <Contrast id={id} scene={scene} task={task} />
        : current != null && !scale && <p className="wr-place">
          <MapPin aria-hidden="true" weight="duotone" /><span>{reading.site.name} · {reading.ground} m n.p.m.</span>
          <b>{reading.label}</b>
        </p>}
    </div>
    <p className="wr-caption">{fields[id].meaning} · Dane ćwiczeniowe</p>
  </section>;
}
