import React, { useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, ArrowSquareOut, Camera, Crosshair, Eye, EyeSlash, MagnifyingGlass,
  MagnifyingGlassMinus, MagnifyingGlassPlus, PencilSimple, Columns, Stack,
} from "@phosphor-icons/react";
import { getTaxonomyTerm } from "../../data/encyclopedia.js";
import { plateFor, plates } from "../plates.js";
import { Illustration, imageFor } from "../Illustration.jsx";
import { Picture, Thumbnail } from "./Picture.jsx";
import { galleryFeatures, illustrates, studyPlate, studyTerm, variantFor } from "./studies.js";
import "./study.css";

const modes = [
  ["drawing", "Ilustracja", PencilSimple],
  ["photo", "Zdjęcie", Camera],
  ["pair", "Oba", Columns],
];

function showControl(node) {
  requestAnimationFrame(() => {
    if (!node?.isConnected) return;
    node.focus({ preventScroll: true });
    node.scrollIntoView({ behavior: "instant", block: "nearest" });
  });
}

function CueText({ example, actual, pair, focus, visible }) {
  const cue = visible && example.clues[focus];
  const intro = actual ? example.photoAlt : example.alt;
  const detail = cue && (actual ? cue.photo : cue.drawing);
  return <div className="shape-reading" role="status" aria-atomic="true">
    <p className="felt-reading">
      {pair && cue && <b>{actual ? "Na zdjęciu" : cue.title}. </b>}
      {detail ? detail.text : intro}
      {visible && !cue && !(pair && actual) && " Wybierz punkt, żeby zobaczyć szczegół."}
    </p>
  </div>;
}

const initialStudy = id => ({ id, view: "drawing", focus: null, visible: true, zoom: false, trying: false, mark: null });

// Keep the chooser and variant buttons mounted for keyboard users. Each new
// cloud starts on its illustration, but switching media keeps the same clue.
export function Study({ example, title, above, children, cue = null }) {
  const [state, setState] = useState(() => ({ ...initialStudy(example.id), focus: cue }));
  const { view, focus, visible, zoom, trying, mark } = state;
  if (state.id !== example.id) setState(initialStudy(example.id));
  const update = changes => setState(prev => ({ ...prev, ...changes }));
  const board = useRef(null);
  const { clues } = example;
  const choose = index => update({ visible: true, focus: index, zoom: false, mark: null });
  const display = mode => update({ view: mode, trying: false, mark: null, zoom: false });
  const pair = view === "pair";
  const caption = actual => <CueText {...{ example, actual, pair, focus, visible }} />;
  const selectors = !trying && <div className="felt-cues" role="group" aria-label="Zobacz, gdzie patrzeć">
    {clues.map((point, i) => <button key={i} type="button" aria-pressed={visible && i === focus}
      onClick={() => choose(i)}><span>{i + 1}</span>{point.title}</button>)}
  </div>;
  const legend = !trying && mark && !zoom && <p className="shape-legend" role="status" data-line={!!clues[focus]?.photo.line}>
    <span>Twój punkt</span><span>Przykład z atlasu</span>
  </p>;
  const begin = () => {
    update({ view: "photo", focus: focus ?? 0, zoom: false, mark: null, trying: true });
  };
  const finish = mode => {
    update({ view: mode, trying: false, visible: true, mark: mode === "photo" ? mark : null });
    requestAnimationFrame(() => showControl(board.current?.querySelector(
      ".shape-pin[aria-pressed=true], .felt-pin[aria-pressed=true], .shape-missing button, .felt-missing button"
    ) || board.current?.querySelector(".shape-tabs [aria-pressed=true]")));
  };
  const picture = { example, focus, choose, visible: visible && !trying, zoom, trying, mark, onMark: point => update({ mark: point }) };
  return <div className="shape-study" data-study={example.id} data-view={view} data-try={trying}>
    {above}
    <div className="shape-media" ref={board}>
      {trying ? <p className="shape-instruction"><Crosshair size={22} />
        <span>{clues[focus].photo.task}</span></p>
        : <div className="shape-tabs" role="group" aria-label="Wybierz widok chmury">
          {modes.map(([mode, label, Icon]) => <button key={mode} type="button" aria-pressed={view === mode}
            onClick={() => display(mode)}><Icon aria-hidden="true" size={18} />{label}</button>)}
        </div>}
      {pair && selectors}
      <div className="shape-pictures" key={example.id}>
        {view !== "photo" && <Picture key="drawing" {...picture} actual={false}>{pair && caption(false)}</Picture>}
        {view !== "drawing" && <Picture key="photo" {...picture} actual>{pair ? caption(true) : legend}</Picture>}
      </div>
      {trying ? <div className="shape-correct">
        <p role="status">{mark ? <>Przesuń punkt, dotykając innego miejsca.
          <span className="sr-only"> Poziomo {Math.round(mark[0])}%, od góry {Math.round(mark[1])}%.</span></>
          : "Dotknij kadru albo użyj strzałek. Może być więcej niż jedno dobre miejsce."}</p>
        <div>
          <button type="button" className="felt-primary" onClick={() => finish("photo")}>
            {mark ? "Porównaj z atlasem" : "Pokaż przykład"}<Eye aria-hidden="true" size={20} />
          </button>
          <button type="button" className="felt-link" onClick={() => finish("drawing")}>
            <ArrowLeft size={17} />Do ilustracji
          </button>
        </div>
      </div> : <div className="shape-options">
        <button type="button" className="felt-link" onClick={() => update({ visible: !visible, zoom: false, mark: null })}>
          {visible ? <><EyeSlash aria-hidden="true" size={18} />Ukryj punkty</> : <><Eye aria-hidden="true" size={18} />Pokaż punkty</>}
        </button>
        {view !== "drawing" && <button type="button" className="felt-link" aria-pressed={zoom}
          onClick={() => update({ focus: focus ?? 0, zoom: !zoom, visible: true })}>
          {zoom ? <><MagnifyingGlassMinus size={18} />Całe zdjęcie</> : <><MagnifyingGlassPlus size={18} />Zbliż szczegół</>}
        </button>}
      </div>}
    </div>
    <div className="shape-copy">
      {!trying && title}
      {!trying && <>
        {!pair && selectors}
        {!pair && caption(view === "photo")}
        <button type="button" className="shape-try" onClick={begin}>
          <Crosshair size={21} aria-hidden="true" />{mark ? "Wskaż jeszcze raz" : "Spróbuj bez podpowiedzi"}
        </button>
      </>}
      {!trying && children}
    </div>
  </div>;
}

export function TermStudy({ term, cue, onOther }) {
  const example = studyTerm(term);
  return <section className="felt shape-lesson" aria-label={"Przykład: " + term.name}>
    <Study key={term.id} example={example} cue={cue} title={<h3>{example.label}</h3>} />
    <div className="shape-contrast">
      <div>
        <strong>Na co uważać</strong>
        <p>{example.contrast}</p>
      </div>
      <div className="shape-difference">
        <figure>
          <Thumbnail id={term.id} />
          <figcaption>{term.name}</figcaption>
        </figure>
        <button type="button" onClick={() => onOther(example.other)}>
          <Thumbnail id={example.other} />
          <span>Zobacz: {example.related.name}<ArrowRight aria-hidden="true" size={16} /></span>
        </button>
      </div>
    </div>
    <div className="shape-references">
      <a href={example.wmo} target="_blank" rel="noreferrer">Atlas WMO: {term.name}<ArrowSquareOut size={15} /></a>
      {example.photo.study && <a href={example.photo.study} target="_blank" rel="noreferrer">
        NOAA: burza nad Teksasem<ArrowSquareOut size={15} /></a>}
      {term.id === "homogenitus" && <a href="https://cloudatlas.wmo.int/en/explanatory-remarks-and-special-clouds-cirrus.html"
        target="_blank" rel="noreferrer">WMO: trwałość smug</a>}
      {term.id === "mutatus" && <a href="https://cloudatlas.wmo.int/en/stratocumulus-may-form.html"
        target="_blank" rel="noreferrer">WMO: jak powstaje Stratocumulus</a>}
      {term.id === "cataractagenitus" && <a href="https://www.theweathernetwork.com/en/news/science/earth-science/international-cloud-atlas-digital-update-adds-11-new-cloud-types"
        target="_blank" rel="noreferrer">The Weather Network: chmura nad Niagarą</a>}
    </div>
  </section>;
}

function GallerySketch({ plate }) {
  const [large, setLarge] = useState(false);
  const [missing, setMissing] = useState(false);
  if (missing) return null;
  const Icon = large ? MagnifyingGlassMinus : MagnifyingGlassPlus;
  return <button type="button" className="shape-sketch" aria-expanded={large}
    aria-label={(large ? "Zmniejsz" : "Powiększ") + " ilustrację wzorcową: " + plate.cloud.name}
    onClick={() => setLarge(!large)}>
    <img alt="" width="1536" height="1024" src={imageFor(plate.key)} onError={() => setMissing(true)} />
    <Icon size={22} aria-hidden="true" />
  </button>;
}

export function GalleryFeature({ imageId, onShow }) {
  const match = galleryFeatures[imageId];
  if (!match) return null;
  const [key, focus] = match;
  const plate = plateFor(key);
  if (!onShow) return <GallerySketch plate={plate} />;
  const title = plate.clues[focus].title;
  return <div className="felt shape-field-guide">
    <Illustration numbered plate={plate} focus={focus}>{false}</Illustration>
    <div>
      <span>Na ilustracji</span>
      <strong>{title}</strong>
      <button type="button" className="felt-link" onClick={onShow} aria-label={"Pokaż w kadrze: " + title}>
        <MagnifyingGlass size={18} aria-hidden="true" />Pokaż w kadrze
      </button>
    </div>
  </div>;
}

export function Variants({ plate, onChange }) {
  const options = plates.filter(p => p.cloudId === plate.cloudId);
  return options.length > 1 && <div className="felt-variants" role="group" aria-label="Inne postacie tego rodzaju">
    {options.map(p => <button type="button" key={p.key} aria-pressed={plate === p} onClick={() => onChange(p)}>{p.label}</button>)}
  </div>;
}

export function GenusStudy({ cloud, fromTerm, initialPlate, cue, photoId, onGallery, onOpenTerm, onCompare }) {
  const [plate, setPlate] = useState(() => variantFor(cloud, fromTerm, photoId, initialPlate));
  const other = plateFor(plate.pair);
  const origin = fromTerm && getTaxonomyTerm(fromTerm);
  const matches = illustrates(plate, fromTerm);
  const back = origin && <button type="button" className="shape-back" onClick={() => onOpenTerm(fromTerm)}>
    <ArrowLeft size={17} /> Wróć do hasła: {origin.name}
  </button>;
  return <section className="felt shape-lesson" aria-label={"Kształt chmury: " + cloud.name}>
    {origin && !matches && <div className="shape-origin">
      <span>Tu oglądasz inną postać tego rodzaju: <b>{plate.name}</b>.</span>{back}
    </div>}
    <Study example={studyPlate(plate)} cue={cue} title={<h3 aria-live="polite">{plate.name}</h3>}>
      <Variants plate={plate} onChange={setPlate} />
      <div className="felt-actions">
        <button type="button" className="felt-primary" onClick={() => onCompare(plate.key + "," + other.key)}>
          <Stack size={19} aria-hidden="true" />Porównaj z {other.name}
        </button>
        <button type="button" className="felt-secondary" onClick={() => onGallery(plate.photo, plate.key)}>
          <Camera size={19} aria-hidden="true" />Galeria i lupa · {cloud.images.length} zdjęcia
        </button>
      </div>
    </Study>
    <div className="felt-note">
      <span><strong>W terenie. </strong>{plate.field}</span>
      <a className="felt-source" href={plate.url} target="_blank" rel="noreferrer">Atlas WMO: {plate.name}</a>
    </div>
    {matches && back}
  </section>;
}
