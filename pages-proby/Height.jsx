import { useState } from "react";
import { ArrowCounterClockwise, ArrowRight, ArrowsVertical } from "@phosphor-icons/react";
import { HeightBoard, HeightScene } from "../src/laboratory/HeightScene.jsx";
import { Setting } from "../src/laboratory/Bench.jsx";
import { heightReading, heightScale, metres, levels, wholeSky } from "../src/laboratory/height.js";
import { defaults } from "../src/laboratory/model.js";
import { notebook } from "../src/laboratory/notebook.js";

const start = defaults.wysokosc;
const note = notebook.wysokosc;

function Reading({ input }) {
  const { title, agl, altitude, terrain, nearTerrain } = heightReading(input);
  return <div className="difference" role="status" aria-atomic="true">
    <strong key={Math.sign(agl)}>{title}</strong>
    <p>{metres(altitude)} − {metres(terrain)} = {metres(agl)}</p>
    {agl < 0 && <p>Linia wypada {metres(-agl)} poniżej gruntu. Nie ma tam swobodnej atmosfery.</p>}
    {nearTerrain && <p>Blisko ziemi liczy się nawet niewielka różnica wysokości terenu.</p>}
  </div>;
}

function Simulator({ view }) {
  const [input, setInput] = useState(start);
  const [step, setStep] = useState(0);
  const [wide, setWide] = useState(false);
  const change = (key, value) => setInput(prev => ({ ...prev, [key]: value }));
  function reset() { setInput(start); setStep(0); setWide(false); }
  const restart = <button className="plain" onClick={reset}><ArrowCounterClockwise />Od początku</button>;
  const setting = name => <Setting id="wysokosc" name={name} input={input} onChange={change}/>;
  if (view === "przed") return <div className="lab-grid">
    <HeightBoard input={input} onChange={change}/>
    <div className="lab-settings">
      <div className="lab-row"><h2>Warunki</h2><button className="lab-text" onClick={reset}>
        <ArrowCounterClockwise/>Od początku</button></div>
      {setting("terrain")}{setting("level")}
    </div>
  </div>;

  const reading = heightReading(input);
  const max = wide ? wholeSky : heightScale(input);
  const scale = <button className="plain" onClick={() => setWide(!wide)} aria-pressed={wide}>
    <ArrowsVertical/>{wide ? "Skala auto" : "Stałe 10 km"}
  </button>;
  const scene = <HeightScene input={input} max={max} auto={!wide} onChange={change}
    control={view === "kroki" ? (step ? "level" : "terrain") : undefined}/>;
  if (view === "album") {
    const compare = { ...input, terrain: 0 };
    return <>
      <h1 className="display">Nad morzem i nad lądem</h1>
      <p className="lead">Linia {reading.pressure} hPa jest wspólna. Zmień wysokość klifu na drugiej planszy.</p>
      <div className="spread">
        <section>
          <h2 className="page-title">Poziom morza</h2>
          <HeightScene input={compare} max={max} auto={!wide} onChange={change} control="level"/>
          <Reading input={compare}/>
        </section>
        <section>
          <h2 className="page-title">Twój klif · {metres(input.terrain)}</h2>
          {scene}
          <Reading input={input}/>
        </section>
      </div>
      <div className="shared-level">{setting("terrain")}{setting("level")}</div>
      <div className="actions">{scale}{restart}</div>
    </>;
  }
  if (view === "kroki") return <>
    <h1 className="display">{step ? "2. Przesuń balon" : "1. Podnieś klif"}</h1>
    <p className="lead">{step ? "Klif zostaje na 1800 m. Przeciągnij balon albo wybierz poziom. Kiedy linia znów będzie nad gruntem?" :
      "Czujnik pod balonem zostaje na 850 hPa. Ustaw teren na 1800 m."}</p>
    {scene}
    {setting(step ? "level" : "terrain")}
    <Reading input={input}/>
    {step ? <div className="actions">{restart}{scale}</div>
      : input.terrain === 1800 && <button className="do" onClick={() => setStep(1)}>Teraz przesuń balon <ArrowRight/></button>}
  </>;
  return <div className="bench-flight">
    <div>
      <h1 className="display">Balon i klif</h1>
      <p className="lead">Przeciągnij balon lub uchwyt na klifie.</p>
      {scene}
      <div className="actions">{scale}{restart}</div>
    </div>
    <div className="console">
      <Reading input={input}/>
      {setting("terrain")}
      <div>
          <p>Poziom ciśnienia i wysokość nad gruntem</p>
        <div className="choices" role="group" aria-label="Poziom ciśnienia">
            {levels.map((level, i) => {
              const { agl } = heightReading({ ...input, level: i });
              return <button key={level} className="chip" aria-pressed={input.level === i}
                onClick={() => change("level", i)}>
                {level} hPa
                <span>{agl < 0 ? "pod ziemią" : metres(agl)}</span>
              </button>;
            })}
        </div>
          <p className="elevation">{reading.pressure} hPa ≈ {metres(reading.altitude)} n.p.m. · teren {metres(input.terrain)} n.p.m.</p>
      </div>
    </div>
  </div>;
}

export default function Height({ view }) {
  return <main className="height-case">
    <div className={view === "przed" ? "lab height-workspace" : "lab sheet"}>
      <Simulator view={view}/>
    </div>
    <aside className="references"><p>Atmosfera standardowa · schemat, nie prognoza.</p>
      <details>
        <summary>Jak to działa? Model i źródła</summary>
        <p>{note.explanation}</p><p>{note.rule}</p><p>{note.limits}</p>
        {note.sources.map(([label, url]) => <a key={url} href={url} target="_blank" rel="noreferrer">{label}</a>)}
      </details>
    </aside>
  </main>;
}
