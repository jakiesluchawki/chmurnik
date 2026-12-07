import { useId, useLayoutEffect, useRef } from "react";
import { labArt } from "./art.js";
import { cloudBase, controls, fallSpeed, observe, phaseAt } from "./model.js";

const horizon = 308;
const angleScale = 5.3;
const colors = ["#f56858", "#ffa845", "#ffe571", "#91ce70", "#66bffd", "#626ad7", "#9551c5"];

function Bow({ outer, inner, center, secondary }) {
  const gradient = useId();
  const radius = outer * angleScale;
  const sequence = secondary ? colors : [...colors].reverse();
  if (center - radius >= horizon) return null;
  return <g opacity={secondary ? 0.59 : 0.97}>
    <defs>
      <radialGradient id={gradient}>
        <stop offset={inner / outer} stopColor={sequence[0]} stopOpacity="0" />
        {sequence.map((color, i) => <stop key={color} stopColor={color}
          offset={(inner + ((i + 0.5) / sequence.length) * (outer - inner)) / outer} />)}
        <stop offset="1" stopColor={sequence.at(-1)} stopOpacity=".45" />
      </radialGradient>
    </defs>
    <circle cx="320" cy={center} r={radius} fill={"url(#" + gradient + ")"} />
  </g>;
}

function BowLens() {
  const clip = useId();
  return <g transform="translate(95 89)">
    <defs><clipPath id={clip}><circle r="74" /></clipPath></defs>
    <g clipPath={"url(#" + clip + ")"}>
      <circle r="74" fill="#624e74" />
      {colors.map((color, i) => <g key={color} fill="none" stroke={color} strokeWidth="6.5">
        <path d="M-78 0Q0 -24 78 0" transform={"translate(0 " + (-6 * i - 4) + ")"} />
        <path d="M-78 0Q0 -24 78 0" transform={"translate(0 " + (6 * i + 28) + ")"} />
      </g>)}
    </g>
    <circle r="74" stroke="#fff9ee" strokeWidth="4" fill="none" />
  </g>;
}

function RainbowScene({ input, result }) {
  const clip = useId();
  const y = horizon + angleScale * input.sun;
  const top = horizon - angleScale * result.primary;
  return <>
    <defs><clipPath id={clip}><rect width="640" height={horizon} /></clipPath></defs>
    <g clipPath={"url(#" + clip + ")"}>
      {input.rain === 1 && <>
        {Array.from({ length: 44 }, (_, i) =>
          <path key={i} className="lab-shower" d={`M${51 + i * 13} -20v360`} stroke="white" opacity={0.1 + (i % 5) * 0.055}
            strokeDasharray="9 92" style={{ "--phase": (i * 67 + i * i * 19) % 101 }} />)}
        {result.primary > 0 && <circle cx="320" cy={y} r={40 * angleScale} fill="#fffae8" opacity=".19" />}
        <Bow inner={40} outer={42} center={y} />
        {input.second === 1 && <Bow inner={51} outer={54} center={y} secondary />}
        {result.primary > 0 && <g stroke="white" strokeWidth="2.6">
          <path d={`M320 ${top}V${horizon}m-9 0h18`} strokeDasharray="4 4" />
          <circle cx="320" cy={top} r="5" fill="#6c37c4" />
        </g>}
      </>}
      <path d={`M0 ${horizon - 1}h640`} stroke="#fff9e6" strokeWidth="2" strokeDasharray="6 7" opacity=".82" />
    </g>
    {result.primary > 2 && input.second === 1 && <BowLens />}
  </>;
}

const trailTop = 111, field = 328;
const metresScale = (field - trailTop) / cloudBase;

function RainScene({ result }) {
  const fade = useId();
  const dx = result.drift * metresScale, end = field - result.height * metresScale;
  const path = (x, shortened = 0) => {
    const fraction = 1 - shortened;
    return `M${x} ${trailTop}l${dx * fraction} ${(end - trailTop) * fraction}`;
  };
  return <>
    <defs>
      <linearGradient id={fade} x1="0" x2="0" y1={trailTop} y2={end} gradientUnits="userSpaceOnUse">
        <stop stopColor="#30174a" stopOpacity=".84" />
        <stop offset=".62" stopColor="#5a418c" stopOpacity=".72" />
        <stop offset="1" stopColor="#3b539c" stopOpacity={result.reaches ? 0.95 : 0} />
      </linearGradient>
    </defs>
    <g stroke={"url(#" + fade + ")"} fill="none">
      {Array.from({ length: 52 }, (_, i) => {
        const x = 216 + i * 4 + Math.sin(i * 3.8) * 2;
        const length = 9 + i * 13 % 20;
        const softEdge = Math.sin(Math.PI * (i + 1) / 53);
        return <g key={i} opacity={0.23 + softEdge * .77}>
          <path d={path(x)} strokeWidth={4 + i % 5} opacity={0.12 + i % 3 * 0.07} />
          <path d={path(x, result.reaches ? 0 : (i % 5) * .025)} strokeWidth={1 + (i % 3) * .65}
            strokeLinecap="round" strokeDasharray={length + " " + (46 - length)} className="lab-rain"
            style={{ "--phase": (i * 17 + i * i * 7) % 46 }} />
        </g>;
      })}
    </g>
    {result.reaches ? <g transform={`translate(${320 + dx} ${field})`}>
      <ellipse rx="101" ry="7" fill="#6464ad" opacity=".7" />
      {[-77, -39, 3, 37, 72].map((x, i) => <ellipse key={x} className="lab-ripple" cx={x} cy={i % 2 ? 3 : -1} rx={10 + i * 7 % 11} ry="3"
        fill="none" stroke="#fffaf4" strokeWidth="2.5" style={{ animationDelay: -i * .27 + "s" }} />)}
    </g> : <g transform={`translate(${320 + dx} ${end})`} stroke="#593d68" strokeWidth="2">
      <path d="M-65 0h130" strokeDasharray="5 6" />
      {end < field && <path d={`M0 0v${field - end}m-9 0h18`} fill="none" />}
    </g>}
  </>;
}

function MoonScene({ input, result }) {
  const disc = useId(), ice = useId(), corona = useId();
  const iceRing = input.medium === 1, droplets = input.medium === 2;
  const radius = (result.radius || 0) * 6;
  function moon(scale) {
    return <g transform={"scale(" + scale + ")"}>
      {droplets && <circle r={radius * 1.15} fill={`url(#${corona})`} />}
      <circle r="10" fill={`url(#${disc})`} />
      <circle r="1.6" fill="#fffdf3" />
    </g>;
  }
  return <>
    <defs>
      <radialGradient id={disc}>
        <stop stopColor="#fffbea" /><stop offset=".22" stopColor="#fff4c9" stopOpacity=".66" />
        <stop offset="1" stopColor="white" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={ice}>
        <stop offset=".78" stopColor="#060325" stopOpacity=".36" />
        <stop offset=".805" stopColor="#ffa091" stopOpacity=".66" />
        <stop offset=".835" stopColor="#fffcf6" stopOpacity=".8" />
        <stop offset=".9" stopColor="#dbdcff" stopOpacity=".22" />
        <stop offset="1" stopColor="#d0d6ff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={corona}>
        <stop stopColor="#ffffec" />
        <stop offset=".33" stopColor="#fffbe0" stopOpacity=".82" />
        <stop offset=".54" stopColor="#aedaff" stopOpacity=".9" />
        <stop offset=".75" stopColor="#f4da86" stopOpacity=".78" />
        <stop offset=".87" stopColor="#e57754" stopOpacity=".87" />
        <stop offset="1" stopColor="#ffdada" stopOpacity="0" />
      </radialGradient>
    </defs>
    <g transform="translate(320 161)">
      {iceRing && <circle r={132 / 0.805} fill={`url(#${ice})`} />}
      {droplets && <circle r="132" stroke="#e9eaff" strokeWidth="2" strokeDasharray="4 8" fill="none" opacity=".6" />}
      {moon(1)}
      {iceRing && <g transform="rotate(-24)" stroke="#fffaf2" strokeWidth="2.2">
        <path d="M6 0H132" strokeDasharray="5 5" /><circle cx="132" r="4" fill="white" />
      </g>}
    </g>
    {droplets && <>
      <path d="M346 153L472 90M346 169L472 232" fill="none" stroke="#f6dee9" strokeWidth="1.5" opacity=".65" />
      <g transform="translate(521 161)">
        <circle r="96" fill="#171432" stroke="#f3d9e8" strokeWidth="2.5" />
        {moon(6)}
        <text y="127" fill="white" fontSize="22" textAnchor="middle">×6</text>
      </g>
    </>}
  </>;
}

export const phaseNames = { snow: "Śnieg", water: "Kropla", ice: "Ziarno lodu", cold: "Przechłodzona kropla", glaze: "Lód na ziemi" };

function Particle({ phase, scale = 1 }) {
  if (phase === "snow") return <g transform={"scale(" + scale + ")"}>
    {Array.from({ length: 6 }, (_, i) => <path key={i} transform={"rotate(" + 60 * i + ")"}
      d="M0 0V-24M-7 -18L0 -12L7 -18M-5 -24L0 -19L5 -24" fill="none" stroke="white" strokeWidth="3.3" strokeLinecap="round" />)}
  </g>;
  if (phase === "glaze") return <path d="M-60 0 Q-50 -6 -37 -5 Q-17 -12 7 -5 Q41 -10 60 0Q15 6 -60 0Z" fill="#c6f6ff" stroke="#446db9" strokeWidth="3" />;
  return <g transform={"scale(" + scale + ")"} stroke="white" strokeWidth="2.8">
    {phase === "ice" ? <circle r="16" fill="#94def1" /> :
      <path d="M0 -25 C-7 -12 -17 -4 -16 6A16 16 0 1 0 16 6 C17 -4 7 -12 0 -25Z"
        fill={phase === "cold" ? "#775fcf" : "#2869c4"} />}
    <path d="M-8 5q0 5 5 6" strokeLinecap="round" fill="none" />
  </g>;
}

const snowTop = 22, snowFall = 307;
function WinterScene({ result, progress }) {
  const { middle, bottom, middleStart, lowerStart } = result;
  const y = fraction => snowTop + fraction * snowFall;
  const layers = [[0, middleStart, false], [middleStart, lowerStart, middle === 1], [lowerStart, 1, bottom === 0]];
  return <>
    {layers.map(([start, finish, warm], index) => {
      const cy = y((start + finish) / 2);
      return <g key={index}>
        <rect x="0" y={y(start)} width="640" height={y(finish) - y(start)} fill={warm ? "#ffac80" : "#5c69b6"} opacity={warm ? .63 : .22} />
        {index > 0 && <path d={`M0 ${y(start)}h640`} stroke="white" strokeDasharray="6 5" strokeWidth="2" />}
        <rect x="24" y={cy - 22} width="138" height="44" rx="22" fill={warm ? "#ffe9d0" : "#e6f4ff"} />
        <text x="93" y={cy + 8} fontSize="23" textAnchor="middle" fill={warm ? "#8f390d" : "#363575"}>{warm ? "Powyżej 0°" : "Mróz"}</text>
        <g transform={`translate(448 ${y(finish - .06)})`} className="lab-particle"><Particle phase={phaseAt(result, finish - .06)} scale={.65} /></g>
      </g>;
    })}
    <path d={`M320 ${snowTop}v${snowFall}`} stroke="white" strokeWidth="3" strokeDasharray="6 8" />
    <g transform={`translate(320 ${y(progress)})`} className="lab-particle">
      {progress !== 1 && <circle r="33" fill="#3c335b" fillOpacity=".42" stroke="#fff" strokeWidth="2" />}
      <Particle phase={phaseAt(result, progress)} scale={progress === 1 ? .85 : 1} />
    </g>
  </>;
}

const renderers = { tecza: RainbowScene, virga: RainScene, halo: MoonScene, opad: WinterScene };

export function Scene({ id, input, progress = 1, gesture, onChange }) {
  const drag = useRef(null);
  // A keyboard choice or a second tab can remove the dragged object before release.
  useLayoutEffect(() => { drag.current = null; }, [id, gesture]);
  const result = observe(id, input);
  const Layer = renderers[id];
  const horizontal = gesture === "wind" || gesture === "size";
  function point(event) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = (event.clientX - start.x) / start.box.width * 640;
    const dy = (event.clientY - start.y) / start.box.height * 360;
    if (gesture === "fall") {
      const y = (event.clientY - start.box.top) / start.box.height * 360;
      onChange("fall", Math.max(0, Math.min(1, (y - snowTop) / snowFall)));
      return;
    }
    const control = controls[id][gesture];
    const delta = gesture === "sun" ? dy / angleScale : gesture === "wind"
      ? dx / (result.time * metresScale) : gesture === "life" ? dy / (fallSpeed * metresScale) : dx / 54;
    const value = start.value + Math.round(delta / control.step) * control.step;
    onChange(gesture, Math.min(control.max, Math.max(control.min, value)));
  }
  function finish(event, cancelled) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    if (cancelled) onChange(gesture, start.value);
    else point(event);
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }
  return <div className="lab-canvas" data-drag={gesture ? (horizontal ? "x" : "y") : undefined}
    onPointerDown={event => {
      if (!gesture || !event.isPrimary || event.button !== 0 || drag.current) return;
      const box = event.currentTarget.getBoundingClientRect();
      drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, box, value: gesture === "fall" ? progress : input[gesture] };
      event.currentTarget.setPointerCapture(event.pointerId);
      if (gesture === "fall") point(event);
    }}
    onPointerMove={event => { if (gesture) point(event); }}
    onPointerUp={event => finish(event, false)}
    onPointerCancel={event => finish(event, true)}
    onLostPointerCapture={event => finish(event, true)}>
    <img alt="" src={labArt(id + "-scene")} width="1280" height="720" draggable="false" />
    <svg viewBox="0 0 640 360" aria-hidden="true" focusable="false">
      <Layer input={input} result={result} progress={progress} />
    </svg>
  </div>;
}
