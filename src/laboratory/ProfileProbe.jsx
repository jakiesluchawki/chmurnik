import { useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, MagnifyingGlassMinus, MagnifyingGlassPlus, PushPin, X } from "@phosphor-icons/react";
import { dewpointSpread, profileIndexAtY, soundingPoint } from "../lib/sounding.js";

export function ProfileViewport({ enabled, children }) {
  const [zoomed, setZoomed] = useState(false);
  const id = useId();
  if (!enabled) return children;
  return <>
    <div className="profile-zoom">
      <button aria-controls={id} onClick={() => setZoomed(value => !value)}>
        {zoomed ? <><MagnifyingGlassMinus /> Dopasuj wykres</> : <><MagnifyingGlassPlus /> Powiększ wykres</>}
      </button>
      {zoomed && <span>Przewiń w bok, by zobaczyć cały profil.</span>}
    </div>
    <div id={id} className="profile-viewport" data-zoomed={zoomed}
      role="group" aria-label="Wykres profilu" tabIndex={zoomed ? 0 : undefined}>
      {children}
    </div>
  </>;
}

export function ProfileCursor({ layout, profile, index, fixed, onIndex, visible }) {
  const pointer = useRef(null);
  const level = profile[index];
  const y = soundingPoint(0, level.pressure, layout).y;
  const edge = layout.left + layout.width;
  const fields = [visible.environment && "temperature", visible.environment && "dewpoint", visible.parcel && "parcel"]
    .filter(field => field && Number.isFinite(level[field]));
  function pick(event) {
    const svg = event.currentTarget.ownerSVGElement;
    const screen = svg.getScreenCTM();
    if (!screen) return;
    const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(screen.inverse());
    const next = profileIndexAtY(profile, local.y, layout);
    if (next !== null) onIndex(next);
  }
  function down(event) {
    if (event.button !== 0 || !event.isPrimary || pointer.current) return;
    const drag = event.pointerType === "mouse" || event.target.closest(".profile-grip");
    pointer.current = { id: event.pointerId, initial: index, drag };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (drag) pick(event);
  }
  function finish(event) {
    const start = pointer.current;
    if (start?.id !== event.pointerId) return;
    pointer.current = null;
    if (event.type === "pointerup") pick(event);
    else if (start.drag) onIndex(start.initial);
  }
  return <g className="profile-cursor" aria-hidden="true" onPointerDown={down}
    onPointerMove={event => {
      if (event.pointerId === pointer.current?.id && pointer.current.drag) pick(event);
    }}
    onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}>
    <rect x={layout.left} y={layout.top - 16} width={layout.width} height={layout.height + 32} fill="transparent" />
    {fixed !== null && fixed !== index && <line className="profile-frozen"
      x1={layout.left} x2={edge} y1={soundingPoint(0, profile[fixed].pressure, layout).y}
      y2={soundingPoint(0, profile[fixed].pressure, layout).y} />}
    <line className="profile-current" x1={layout.left} x2={edge} y1={y} y2={y} />
    {fields.map(field => <circle key={field} data-profile-field={field}
      cx={soundingPoint(level[field], level.pressure, layout).x} cy={y}
      r={field === "temperature" ? 11 : field === "dewpoint" ? 8 : 5} />)}
    <g className="profile-grip" transform={"translate(" + edge + " " + y + ")"}>
      <circle r="51" fill="transparent" />
      <circle r="24" fill="#6735c7" stroke="#fff9ee" strokeWidth="3" />
      <path d="M -9 -5 L 0 -13 L 9 -5 M -9 5 L 0 13 L 9 5" stroke="white" fill="none"
        strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </g>;
}

const temperature = value => Number.isFinite(value) ? String(value).replace("-", "−") + "°C" : "brak";
const wind = row => String(row.windDirection).padStart(3, "0") + "° · " + row.windSpeed + " kt";

export function ProfileReadout({ profile, index, fixed, onIndex, onFixed }) {
  const level = profile[index];
  const comparing = fixed !== null;
  const selected = comparing ? [profile[fixed], level] : [level];
  const rows = [
    ["Temperatura", row => temperature(row.temperature)],
    ["Punkt rosy", row => temperature(row.dewpoint)],
    ["Różnica", row => temperature(dewpointSpread(row))],
    ["Unoszona porcja", row => temperature(row.parcel)],
    ["Wiatr z kierunku", wind],
  ];
  return <figcaption className="profile-readout">
    <div className="profile-step">
      <button disabled={index === 0} onClick={() => onIndex(index - 1)}><ArrowDown weight="bold" /> Niżej</button>
      <select aria-label="Poziom profilu" value={index} onChange={event => onIndex(Number(event.target.value))}>
        {profile.map(({ pressure }, i) => <option key={pressure} value={i}>{pressure} hPa</option>)}
      </select>
      <button disabled={index === profile.length - 1} onClick={() => onIndex(index + 1)}>Wyżej <ArrowUp weight="bold" /></button>
    </div>
    <div aria-live="polite" aria-atomic="true">
      <table aria-label="Odczyt z wybranych poziomów">
        <thead><tr><th scope="col">Profil</th>
          {comparing && <th scope="col">A · {profile[fixed].pressure} hPa</th>}
          <th scope="col">{comparing && "B · "}{level.pressure} hPa</th>
        </tr></thead>
        <tbody>{rows.map(([name, format]) => <tr key={name}>
          <th scope="row">{name}</th>
          {selected.map((sample, i) => <td key={i}>{format(sample)}</td>)}
        </tr>)}</tbody>
      </table>
      {selected.some(sample => !Number.isFinite(sample.parcel)) && <p>Na tym poziomie porcja nie rozpoczęła jeszcze wznoszenia.</p>}
    </div>
    <button className="profile-pin" onClick={() => onFixed(comparing ? null : index)}>
      {comparing ? <><X /> Odepnij poziom A</> :
        <><PushPin weight="duotone" /> Przypnij {level.pressure} hPa do porównania</>}
    </button>
    {comparing && fixed === index && <p>To ten sam poziom. Przesuń linię lub wybierz inny poziom B.</p>}
  </figcaption>;
}
