import { useId, useRef } from "react";
import { CaretDown, Minus, Plus, Compass, Cloud, Eye, Clock, Wind, Thermometer, Gauge } from "@phosphor-icons/react";
import { labArt } from "../art.js";
import { angle, changeIndex, instrumentIndex, positionFor } from "./geometry.js";
import { scales, readout, skillNames } from "./reports.js";

export const symbols = {
  direction: Compass, sky: Cloud, visibility: Eye, time: Clock, speed: Wind, temperature: Thermometer, pressure: Gauge,
};
const divisions = { direction: 3, time: 6, speed: 5, pressure: 10 };
const dialLabel = (id, value) => {
  if (id === "time") return String(value / 60).padStart(2, "0");
  if (id === "direction") return ({ 360: "N", 90: "E", 180: "S", 270: "W" })[value] || value;
  return value;
};
const axis = { direction: "SKĄD", time: "UTC", speed: "kt", pressure: "hPa" };

function Dial({ id, index }) {
  const rim = useId();
  return <>
    <defs>
      <linearGradient id={rim} x1="0%" y1="0%" x2="95%" y2="100%">
        <stop stopColor="#ffedbf" /><stop offset=".38" stopColor="#e9a953"/>
        <stop offset=".78" stopColor="#b76837"/><stop offset="1" stopColor="#ffdf95"/>
      </linearGradient>
    </defs>
    <circle cx="100" cy="102" r="95" fill="#402937" />
    <circle cx="100" cy="99" r="95" fill={"url(#" + rim + ")"} />
    <circle cx="100" cy="100" r="88" fill="#fff5df" stroke="#975937" strokeWidth="2" />
    <circle cx="100" cy="100" r={id === "pressure" ? 41 : 49} fill="#f2e3c9" />
    {scales[id].values.map((n, i) => {
      const major = i % divisions[id] === 0;
      const rotation = angle(id, i);
      const y = id === "pressure" ? 44 : 37;
      return <g key={n} transform={"rotate(" + rotation + " 100 100)"}>
        <path d={major ? "M100 16v10" : "M100 16v5"} stroke="#553641" strokeWidth={major ? 2 : 1} />
        {major && <text x="100" y={y} transform={"rotate(" + -rotation + " 100 " + y + ")"}
          fill={id === "direction" && n === 360 ? "#ab362e" : "#462c39"}
          textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="600">{dialLabel(id, n)}</text>}
      </g>;
    })}
    <text x="100" y={scales[id].circular ? 130 : 157} textAnchor="middle" fill="#6c5540"
      fontSize="11" letterSpacing="1.5">{axis[id]}</text>
    {index >= 0 ? <g transform={"rotate(" + angle(id, index) + " 100 100)"}>
      <path d="M100 15l-5 11h10Z" fill="#b63629" />
      <path d="M100 53l-6 44 6 23 6-23Z" fill="#883832" opacity=".23" transform="translate(2 2)" />
      <path d="M100 53l-5 45 5 22 5-22Z" fill="#c23d30" />
      <circle cx="100" cy="100" r="8" fill={"url(#" + rim + ")"} stroke="#723830" strokeWidth="2" />
    </g> : <circle cx="100" cy="100" r="10" fill={"url(#" + rim + ")"} stroke="#723830" strokeWidth="2" />}
  </>;
}

function Vertical({ id, index }) {
  const sky = id === "sky";
  const values = scales[id].values;
  const y = positionFor(id, index)[1];
  return <>
    <rect x="14" y="12" width="72" height="172" rx="14" fill="#fff7e9" opacity=".93" />
    {values.map((n, i) => {
      const major = sky ? i % 10 === 0 : i % 6 === 0;
      const height = positionFor(id, i)[1];
      return <g key={n}>
        <path d={"M82 " + height + (major ? "h-14" : "h-5")} stroke="#553641" strokeWidth={major ? 1.8 : .7} />
        {major && <text x="62" y={height} textAnchor="end" dominantBaseline="central" fill="#4a3732"
          fontSize="14" fontWeight="500">{n}</text>}
      </g>;
    })}
    {!sky && <>
      <rect x="92" y="15" width="27" height="169" rx="14" fill="#fff2d6" />
      <path d="M105 169V29" stroke="#d4c3b4" strokeWidth="9" strokeLinecap="round" />
      {index >= 0 && <>
        <path d={"M105 169V" + y} stroke="#bf3527" strokeWidth="9" strokeLinecap="round" />
        <circle cx="105" cy="173" r="10" fill="#bf3527" />
      </>}
      <text x="151" y="49" fill="#fff5db" fontSize="23">°C</text>
    </>}
    {index >= 0 && <>
      {sky && <image x="99" y={y - 66} width="175" height="80" preserveAspectRatio="none"
        href={import.meta.env.BASE_URL + "pogoda-preview/cloud.webp"} />}
      <path d={"M79 " + y + (sky ? "H263" : "H134")} stroke="#4f249d" strokeWidth="2.5" strokeDasharray={sky ? "4 3" : "none"} />
      <circle cx={sky ? 91 : 135} cy={y} r="7" stroke="#fff9ed" strokeWidth="2" fill="#622aaa" />
    </>}
  </>;
}

function Runway({ index }) {
  const x = positionFor("visibility", index)[0];
  return <>
    <rect x="10" y="80" width="260" height="40" rx="15" fill="#fff5e3" opacity=".92" />
    <path d="M22 100H258" strokeWidth="2" stroke="#685142" />
    {scales.visibility.values.map((n, i) => <path key={n} d={"M" + positionFor("visibility", i)[0] + " 94v12"}
      stroke="#685142" strokeWidth={i % 5 === 0 ? 2 : 1} />)}
    {index >= 0 && <circle cx={x} cy="100" r="10" fill="#6b32bf" stroke="#fff" strokeWidth="3" />}
    <text x="20" y="74" fill="#35213d" fontSize="14" fontWeight="600">500 m</text>
    <text x="261" y="74" textAnchor="end" fill="#35213d" fontSize="14" fontWeight="600">≥ 10 km</text>
  </>;
}

export default function Instrument({ skill, value, onChange, options }) {
  const { values, circular, vertical } = scales[skill];
  const index = values.indexOf(value);
  const contact = useRef(null);
  const landscape = skill === "sky" || skill === "visibility";
  const width = landscape ? 280 : 200;
  const tick = i => { if (i !== null && i !== index) onChange(values[i]); };
  const drag = event => {
    if (event.pointerId !== contact.current?.pointerId) return;
    const screen = event.currentTarget.getScreenCTM();
    if (!screen) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(screen.inverse());
    tick(instrumentIndex(skill, point.x, point.y));
  };
  const down = event => {
    if (!event.isPrimary || event.button !== 0 || contact.current) return;
    contact.current = { pointerId: event.pointerId, initial: value };
    event.currentTarget.setPointerCapture(event.pointerId);
    drag(event);
  };
  const finish = event => {
    if (event.pointerId !== contact.current?.pointerId) return;
    if (event.type === "pointerup") drag(event);
    else onChange(contact.current.initial);
    contact.current = null;
  };
  const display = readout(skill, value);
  return <div className={"met-instrument met-" + skill + (options ? " met-easy" : "")}>
    <div className="met-face" style={{ aspectRatio: width + " / 200" }}>
      {landscape && <img alt="" src={labArt("lotnisko")} />}
      {skill === "visibility" && <div className="met-mist" style={{ opacity: index < 0 ? .22 : .84 * (1 - value / 10000) }} />}
      <svg viewBox={"0 0 " + width + " 200"} aria-hidden="true"
        onPointerDown={down} onPointerMove={drag} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}>
        {skill === "visibility" ? <Runway index={index} /> : vertical ?
          <Vertical id={skill} index={index} /> : <Dial id={skill} index={index} />}
      </svg>
      <input type="range" min={0} max={values.length - 1} step={1} value={Math.max(0, index)}
        aria-label={skillNames[skill]} aria-valuetext={value === null ? "Jeszcze nie ustawiono" : display}
        onKeyDown={event => {
          const step = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: 1, ArrowDown: -1 }[event.key];
          if (step) { event.preventDefault(); tick(changeIndex(skill, index, step)); }
          if (event.key === "Home" || event.key === "End") {
            event.preventDefault(); tick(event.key === "Home" ? 0 : values.length - 1);
          }
        }} onChange={event => tick(Number(event.target.value))} />
    </div>
    {options ? <div className="met-presets" role="group" aria-label={skillNames[skill]}>
      {options.map(n => <button key={n} type="button" aria-pressed={value === n}
        onClick={event => onChange(n, event.detail > 0)}>{readout(skill, n)}</button>)}
      <output>{value === null ? "Wybierz" : display}</output>
    </div> : <div className="met-reading">
      <label className="met-precise">
        <span>{skillNames[skill]}</span>
        <strong aria-live="polite" aria-atomic="true">{display}<CaretDown weight="bold" aria-hidden="true" /></strong>
        <select value={index} aria-label={"Wybierz dokładny odczyt: " + skillNames[skill]}
          onChange={event => tick(Number(event.target.value))}>
          <option value="-1" disabled>Ustaw</option>
          {values.map((n, i) => <option key={n} value={i}>{readout(skill, n)}</option>)}
        </select>
      </label>
      <div>
        {[-1, 1].map(step => <button key={step} type="button" aria-label={step < 0 ? "Cofnij o jeden krok" : "Przesuń o jeden krok"}
          disabled={!circular && index >= 0 && (step < 0 ? index === 0 : index === values.length - 1)}
          onClick={() => tick(changeIndex(skill, index, step))}>
          {step < 0 ? <Minus weight="bold" /> : <Plus weight="bold" />}
        </button>)}
      </div>
    </div>}
  </div>;
}
