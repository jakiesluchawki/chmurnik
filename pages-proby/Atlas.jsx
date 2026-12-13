import { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ArrowLeft, Crosshair, MagnifyingGlassPlus, MagnifyingGlassMinus } from "@phosphor-icons/react";
import { plateFor } from "../src/sky-atlas/plates.js";
import { Source } from "../src/sky-atlas/Illustration.jsx";
import { fieldSource } from "../src/sky-atlas/FieldPhoto.jsx";
import { studyPlate } from "../src/sky-atlas/cechy/studies.js";
import { Study } from "../src/sky-atlas/cechy/Study.jsx";
import { Picture } from "../src/sky-atlas/cechy/Picture.jsx";

const plate = plateFor("incus");
const example = studyPlate(plate);
const title = plate.name + " · " + plate.cloud.code + " · " + plate.cloud.polish;

function Loupe({ point }) {
  // The lens samples the *uncropped* coordinates of the point, including at the frame edges.
  const [x, y] = point;
  return <div className="pin-lens" aria-hidden="true" style={{ aspectRatio: example.photo.width / example.photo.height }}>
    <img alt="" src={fieldSource(example.photo)} style={{ left: 50 - x * 5 + "%", top: 50 - y * 5 + "%" }} />
    <Crosshair size={24} weight="bold"/>
  </div>;
}

function Change({ view }) {
  const album = view === "album";
  const bench = view === "pracownia";
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState(bench ? "mark" : "drawing");
  const [mark, setMark] = useState(null);
  const [zoom, setZoom] = useState(false);
  const point = example.clues[index];
  const drawing = mode === "drawing";
  const trying = mode === "mark";
  const ready = mode === "compare";
  const previous = useRef(mode);
  const target = useRef(null);
  const inspection = useRef(null);
  useLayoutEffect(() => {
    if (!bench) return;
    // The full atlas focuses the photo when the learner starts a challenge.
    // Here it is already open on arrival: keep the illustration in view.
    const handle = requestAnimationFrame(() => {
      if (document.activeElement?.classList.contains("shape-target")) document.activeElement.blur();
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(handle);
  }, [bench]);
  useLayoutEffect(() => {
    if (bench && mark) inspection.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [bench, !!mark, ready]);
  useLayoutEffect(() => {
    if (previous.current !== mode && !trying) {
      target.current?.focus({ preventScroll: true });
      if (!bench) window.scrollTo(0, 0);
    }
    previous.current = mode;
  }, [mode, trying, bench]);
  function change(index, next = bench ? "mark" : "drawing") {
    setIndex(index);
    setMark(null);
    setZoom(false);
    setMode(next);
  }
  const graph = actual => <div className="shape-study">
    <Picture example={example} actual={actual} focus={index} visible={!actual || !trying}
      choose={i => change(i, bench ? "mark" : mode)}
      trying={actual && trying} mark={actual ? mark : null} onMark={setMark} zoom={actual && zoom} />
  </div>;
  const topics = <div className="choices" role="group" aria-label="Wybierz szczegół">
    {example.clues.map((c, i) => <button key={c.title} className="chip" aria-pressed={i === index}
      onClick={() => change(i)}>{i + 1}. {c.title}</button>)}
  </div>;
  const enter = <button className="do" onClick={() => change(index, "mark")}>
    <Crosshair size={20}/> Wskaż na zdjęciu
  </button>;
  const magnify = <button className="plain" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
    {zoom ? <MagnifyingGlassMinus/> : <MagnifyingGlassPlus/>}{zoom ? "Całe zdjęcie" : "Zbliż szczegół"}
  </button>;
  const legend = ready && mark && !zoom && <p className="shape-legend" data-line={!!point.photo.line}>
    <span>Twój punkt</span><span>Przykład z atlasu</span>
  </p>;
  const hint = <p role="status">{mark ? <>Przenieś punkt dotknięciem lub strzałkami.
    <span className="sr-only"> Poziomo {Math.round(mark[0])}%, od góry {Math.round(mark[1])}%.</span></>
    : "Dotknij zdjęcia albo użyj strzałek. Może być więcej niż jedno dobre miejsce."}</p>;
  const check = <button className="do" onClick={() => setMode("compare")}>
    {mark ? "Porównaj z atlasem" : "Pokaż przykład"} <ArrowRight/>
  </button>;
  const result = <>
    <p ref={target} tabIndex={-1} role="status">{point.photo.text}</p>
    <div className="actions">
      {magnify}
      <button className="plain" onClick={() => change(index, "mark")}>Wskaż jeszcze raz</button>
    </div>
    <button className="do" onClick={() => change(1 - index)}>{example.clues[1 - index].title}<ArrowRight/></button>
  </>;
  if (bench) return <>
    <h1 className="display">{plate.cloud.name}</h1>
    {topics}
    <div className="bench-atlas">
      <div className="instrument">
        <div className="model-key">
          {graph(false)}
          <div><h2 className="page-title">{point.title}</h2><p>{point.drawing.text}</p></div>
        </div>
        <p className="find-cue">{point.photo.task}</p>
        {graph(true)}{legend}
      </div>
      <div className="inspection" ref={inspection}>
        {trying ? <>
          {mark && <Loupe point={mark}/>}
          <div>{hint}{check}</div>
        </> : result}
      </div>
    </div>
  </>;
  if (drawing && album) return <>
    <h1 className="display" ref={target} tabIndex={-1}>{plate.cloud.name}</h1>
    <div className="spread-top"><p>{plate.name.slice(plate.cloud.name.length)} · {plate.cloud.polish}</p>{topics}</div>
    <div className="spread plate-spread">
      {graph(false)}
      {graph(true)}
      <section>
        <h2 className="page-title">{point.title}</h2><p>{point.drawing.text}</p>
      </section>
      <section>
        <h2 className="page-title">Nad Krakowem</h2><p>{point.photo.text}</p>
      </section>
    </div>
    <div className="actions">{enter}{magnify}</div>
  </>;
  if (drawing) return <>
    <h1 className="display" ref={target} tabIndex={-1}>Popatrz na kształt</h1>
    <div className="atlas-focus">
      {graph(false)}
      <div>
        <h2 className="page-title">{point.title}</h2>
        <p role="status">{point.drawing.text}</p>
        {enter}
        <button className="plain" onClick={() => change(1 - index)}>
          Zobacz drugi szczegół <ArrowRight/>
        </button>
      </div>
    </div>
  </>;
  return <div className="pin-work">
    <button className="plain" onClick={() => change(index)}><ArrowLeft/>Do ilustracji</button>
    <h1 className="display">{trying ? point.photo.task : point.title}</h1>
    <div className="atlas-focus">
      <div>{graph(true)}{legend}</div>
      <div>{trying ? <>{hint}{check}</> : result}</div>
    </div>
  </div>;
}

export default function Atlas({ view }) {
  return <main className="atlas-case">
    {view === "przed" ? <section className="felt shape-atlas">
      <Study example={example} title={<h2>{title}</h2>}/>
    </section> : <section className="felt sheet"><Change view={view}/></section>}
    <aside className="references"><strong>{title}</strong><p>{plate.field}</p><Source plate={plate}/></aside>
  </main>;
}
