import React, { useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowClockwise } from "@phosphor-icons/react";
import { Illustration, imageFor } from "../Illustration.jsx";
import { fieldSource, PhotoCredit } from "../FieldPhoto.jsx";
import { examples } from "./examples.js";
import { placePins, studyArt, zoomFor } from "./studies.js";

const scenes = import.meta.env?.MODE
  ? import.meta.glob("./art/lab-detal-*.webp", { eager: true, import: "default", query: "?url" }) : {};

function Print({ art, alt, ...props }) {
  const { row, key, width, height } = art;
  const full = row === undefined;
  const src = full ? imageFor(key) : scenes["./art/lab-detal-" + key + ".webp"];
  return <img {...props} className="shape-print" alt={alt} src={src} width={width}
    height={full ? height : height * 3} style={full ? undefined : { height: "300%", top: -row * 100 + "%" }} />;
}

export function Thumbnail({ id }) {
  const art = studyArt(examples[id].art);
  return <span aria-hidden="true" className="shape-mini" data-strip={art.row !== undefined}
    style={{ aspectRatio: art.width + "/" + art.height }}>
    <Print art={art} alt="" loading="lazy" decoding="async" onError={e => { e.currentTarget.parentElement.hidden = true; }} />
  </span>;
}

function Trace({ area, line, width, height }) {
  const [x, y, w, h, angle = 0] = area;
  return <svg className="shape-trace" aria-hidden="true" viewBox={"0 0 " + width + " " + height}>
    {line ? <g transform={"scale(" + width / 100 + " " + height / 100 + ")"}>
      {[0, 1].map(n => <path key={n} d={line} pathLength="1" vectorEffect="non-scaling-stroke" />)}
    </g> : <g transform={"translate(" + x * width / 100 + " " + y * height / 100 + ") rotate(" + angle + ")"}>
      {[0, 1].map(n => <ellipse key={n} rx={w * width / 200} ry={h * height / 200} vectorEffect="non-scaling-stroke" />)}
    </g>}
  </svg>;
}

function Markers({ points, clues, focus, choose, kind }) {
  const frame = useRef(null);
  const [size, setSize] = useState(null);
  useLayoutEffect(() => {
    const node = frame.current;
    const measure = () => setSize([node.clientWidth, node.clientHeight]);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const pins = size && placePins(points, ...size);
  return <div className="shape-markers" ref={frame}>
    {pins && <svg aria-hidden="true" width="100%" height="100%">
      {points.map(([x, y], i) => <g key={i}>
        <line x1={x + "%"} y1={y + "%"} x2={pins[i].x} y2={pins[i].y} />
        <line x1={x + "%"} y1={y + "%"} x2={pins[i].x} y2={pins[i].y} />
        <circle cx={x + "%"} cy={y + "%"} r="3" />
      </g>)}
    </svg>}
    {pins?.map((pin, i) => <button key={i} type="button" className={kind ? "shape-pin" : "shape-pin felt-pin"}
      style={{ left: pin.x, top: pin.y }} aria-pressed={i === focus}
      aria-label={(kind ? kind + ", punkt " : "Punkt ") + (i + 1) + ": " + clues[i].title} onClick={() => choose(i)}>
      <span>{i + 1}</span>
    </button>)}
  </div>;
}

const limit = n => Math.min(100, Math.max(0, Math.round(n * 10) / 10));

function MarkSurface({ mark, onMark, task, control }) {
  const hint = useId();
  function keyDown(event) {
    const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const delta = arrows[event.key];
    if (!delta) return;
    event.preventDefault();
    const step = event.shiftKey ? 1 : 5;
    onMark(delta.map((direction, i) => limit((mark?.[i] ?? 50) + direction * step)));
  }
  return <>
    <button ref={control} className="shape-target" type="button" onKeyDown={keyDown}
      aria-label="Wskaż na zdjęciu" aria-describedby={hint}
      onClick={event => {
        if (!event.detail) return onMark(mark || [50, 50]);
        const bounds = event.currentTarget.getBoundingClientRect();
        onMark([limit((event.clientX - bounds.left) * 100 / bounds.width),
          limit((event.clientY - bounds.top) * 100 / bounds.height)]);
      }} />
    <span className="sr-only" id={hint}>{task} Enter zaznacza środek. Przesuwaj punkt strzałkami, przytrzymaj Shift dla mniejszych kroków.</span>
  </>;
}

function Board({ example, actual, focus, choose, visible, zoom, trying, mark, onMark }) {
  const [failed, setFailed] = useState(false);
  const control = useRef(null);
  useLayoutEffect(() => {
    if (!actual || !trying) return;
    // The target and Retry replace one another; keep keyboard focus inside the exercise.
    const handle = requestAnimationFrame(() => {
      control.current?.focus({ preventScroll: true });
      control.current?.scrollIntoView({ behavior: "instant", block: "nearest" });
    });
    return () => cancelAnimationFrame(handle);
  }, [actual, trying, failed]);
  const { plate, photo, clues } = example;
  if (!actual && plate) {
    return <Illustration plate={plate} numbered={visible} focus={focus}>
      <Markers points={clues.map(c => c.drawing.area)} clues={clues} focus={focus} choose={choose} />
    </Illustration>;
  }
  const art = studyArt(example.art);
  const { width, height } = actual ? photo : art;
  const details = clues.map(c => actual ? c.photo : c.drawing);
  const areas = details.map(c => c.area);
  const area = areas[focus];
  const enlarged = actual && zoom && area;
  const { left, top, scale } = enlarged ? zoomFor(area) : { left: 0, top: 0, scale: 1 };
  const description = actual ? example.photoAlt : example.alt;
  if (failed) return <div className="felt-missing shape-missing">
    <span role="alert">{actual ? "Nie udało się otworzyć zdjęcia. " : "Nie udało się otworzyć ilustracji. "}{!trying && description}</span>
    <button ref={control} type="button" onClick={() => setFailed(false)}><ArrowClockwise aria-hidden="true" size={18} />Spróbuj ponownie</button>
  </div>;
  return <div className="shape-frame" style={{ "--ratio": width / height }}
    data-strip={!actual && art.row !== undefined} data-photo={actual}>
    <div className="shape-transform" style={{ "--magnification": scale, transform: "translate(" + left + "%," + top + "%) scale(" + scale + ")" }}>
      {actual ? <img src={fieldSource(photo)} alt={trying ? "Zdjęcie do samodzielnej obserwacji" : description}
        className="shape-print" width={width} height={height} draggable="false" onError={() => setFailed(true)} />
        : <Print art={art} alt={description} onError={() => setFailed(true)} />}
      {visible && area && <Trace key={focus} area={area} line={details[focus].line} width={width} height={height} />}
    </div>
    {visible && !enlarged && <Markers points={areas} clues={clues} focus={focus} choose={choose}
      kind={actual ? "Zdjęcie" : "Ilustracja"} />}
    {actual && trying && <MarkSurface control={control} task={clues[focus].photo.task} mark={mark} onMark={onMark} />}
    {actual && mark && !enlarged && <span className="shape-mark" aria-hidden="true" style={{ left: mark[0] + "%", top: mark[1] + "%" }} />}
  </div>;
}

export function Picture({ example, actual, children, ...props }) {
  return <figure className={actual ? "shape-sheet felt-photo" : "shape-sheet"}>
    <Board example={example} actual={actual} {...props} />
    {children}
    {actual && <PhotoCredit className="shape-byline" photo={example.photo} />}
  </figure>;
}
