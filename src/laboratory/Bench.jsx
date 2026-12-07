import { useEffect, useState } from "react";
import { ArrowCounterClockwise, ArrowsOutLineHorizontal, HandPointing, Pause, Play, Plus, Check } from "@phosphor-icons/react";
import { Slider } from "../../weather-preview/Slider.jsx";
import { controls, observe, phaseAt, sameScene, settingsLabel, visibleKeys } from "./model.js";
import { Scene, phaseNames } from "./Scenes.jsx";
import { HeightBoard, HeightScene, TerrainPresets } from "./HeightScene.jsx";
import { heightScale } from "./height.js";

const handles = { sun: "hour", life: "humidity", size: "humidity", wind: "wind", terrain: "terrain" };
const gestures = {
  sun: "Przeciągnij łuk w górę lub w dół.",
  life: "Przeciągnij koniec smugi w górę lub w dół.",
  wind: "Przeciągnij smugę na boki.",
  size: "Przesuń palcem w lewo, by zmniejszyć kropelki.",
  fall: "Przesuwaj płatek wzdłuż pionowej linii.",
};

export function Setting({ id, name, input, onChange }) {
  const control = controls[id][name];
  const value = input[name];
  if (!control.options) {
    return <>
      <Slider {...control} id={"lab-" + name} icon={handles[name]} value={value}
        display={control.format(value)} onChange={v => onChange(name, v)} />
      {name === "terrain" && <TerrainPresets input={input} onChange={onChange} />}
    </>;
  }
  return <fieldset className="lab-switch" data-field={name}>
    <legend>{control.label}</legend>
    <div>{control.options.map((label, index) =>
      <button key={label} aria-pressed={index === value} onClick={() => onChange(name, index)}>{label}</button>
    )}</div>
  </fieldset>;
}

export function Finding({ id, input, before }) {
  const result = observe(id, input);
  const initial = before && !sameScene(id, before, input) ? observe(id, before) : null;
  return <div className="lab-finding" aria-live="polite" aria-atomic="true">
    <strong>{result.title}</strong>
    <span>{result.detail}</span>
    {id === "halo" && input.medium === 2 && <span>Przerywany okrąg: 22°. Po prawej powiększenie ×6.</span>}
    {initial && <small>Na początku: {initial.title === result.title ? initial.detail : initial.title + "."}</small>}
    {id === "tecza" && result.primary > 2 && input.second === 1 &&
      <span>Powiększenie: czerwony brzeg pierwszego łuku jest u góry, a drugiego u dołu.</span>}
  </div>;
}

export function Board(props) {
  const { id, input, locked } = props;
  if (id === "wysokosc") return <HeightBoard {...props} />;
  const route = id === "opad" ? [input.middle, input.bottom, locked].join(":") : id;
  return <FlightBoard key={route} {...props} />;
}

function FlightBoard({ id, input, paused, reduced, onChange, before, preview, locked, control }) {
  const moving = id === "opad" && !locked && !paused && !reduced;
  const [progress, setProgress] = useState(moving ? 0 : 1);
  const [playing, setPlaying] = useState(moving);
  const profile = id === "opad" ? observe(id, input) : null;
  const gesture = locked ? undefined : profile ? "fall" : control
    ? (handles[control] ? control : undefined)
    : id === "tecza" ? (input.rain ? "sun" : undefined) : id === "virga" ? "wind"
      : input.medium === 2 ? "size" : undefined;

  useEffect(() => {
    if (paused || reduced) setPlaying(false);
  }, [paused, reduced]);

  useEffect(() => {
    if (!playing || paused || reduced) return;
    let frame;
    let last = performance.now();
    let value = progress;
    function tick(now) {
      value = Math.min(1, value + Math.max(0, now - last) / 4200);
      last = now;
      setProgress(value);
      if (value === 1) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, paused, reduced]);

  function change(key, value) {
    if (key === "fall") {
      setPlaying(false);
      setProgress(value);
    } else onChange(key, value);
  }

  return <figure className="lab-board">
    <Scene id={id} input={input} gesture={gesture} progress={progress} onChange={change} />
    <figcaption>
      {gesture && <span className="lab-gesture"><HandPointing size={18} />{gestures[gesture]}</span>}
      {gesture === "fall" && <div className="lab-playback">
        {!reduced && !paused && <button className="lab-round" aria-label={playing ? "Zatrzymaj płatek" :
          progress === 1 ? "Odtwórz drogę płatka" : "Wznów drogę płatka"} onClick={() => {
          if (progress === 1) setProgress(0);
          setPlaying(!playing);
        }}>{playing ? <Pause weight="fill" /> : <Play weight="fill" />}</button>}
        <div>
          <label htmlFor="lab-fall">Droga do ziemi <strong>{phaseNames[phaseAt(profile, progress)]}</strong></label>
          <input type="range" min="0" max="100" step="1" id="lab-fall" value={Math.round(progress * 100)}
            aria-valuetext={Math.round(progress * 100) + "% · " + phaseNames[phaseAt(profile, progress)]}
            onChange={e => change("fall", Number(e.target.value) / 100)} />
        </div>
      </div>}
      {preview ? <p className="lab-initial"><strong>Na początku:</strong> {settingsLabel(id, input)}</p>
        : <Finding id={id} input={input} before={before} />}
    </figcaption>
  </figure>;
}

function Comparison({ id, samples, dispatch }) {
  const [position, setPosition] = useState(50);
  const [a, b] = samples;
  const same = sameScene(id, a, b);
  const picture = input => id === "wysokosc"
    ? <HeightScene input={input} max={heightScale(a, b)} />
    : <Scene id={id} input={input} />;
  return <section className="lab-comparison" aria-labelledby="lab-comparison-title" data-paused="true">
    <h2 id="lab-comparison-title">Porównanie prób</h2>
    {!a || !b ? <p>Zmień warunki i zapisz próbę {a ? "B" : "A"}. Zobaczysz oba wyniki na jednym obrazie.</p>
      : same ? <p>Widoczne warunki są takie same. Zmień jeden z nich i zastąp próbę B.</p>
        : <div className="lab-wipe">
          <div className="lab-divider" style={{ "--position": position + "%" }}>
            {picture(b)}
            <div className="lab-left">{picture(a)}</div>
            <b hidden={position < 15}>A</b><b hidden={position > 85}>B</b>
            <span className="lab-handle"><ArrowsOutLineHorizontal weight="bold" size={20} /></span>
            <input type="range" min="0" max="100" value={position} aria-label="Granica między próbą A i B"
              aria-valuetext={"Próba A: " + position + "% obrazu, próba B: " + (100 - position) + "%"}
              onChange={event => setPosition(Number(event.target.value))} />
          </div>
          <p>Przesuń pionową linię, żeby odsłonić lewą lub prawą próbę.</p>
        </div>}
    <div className="lab-pair">{samples.map((sample, i) => {
      const letter = i ? "B" : "A";
      const result = sample && observe(id, sample);
      return sample && <div key={i}>
        <strong>{letter} · {result.title}</strong>
        <span>{result.detail}</span>
        <small>{settingsLabel(id, sample)}</small>
        <button className="lab-text" onClick={() => {
          dispatch({ type: "restore", value: i });
          const bench = document.getElementById("lab-free");
          bench.focus({ preventScroll: true });
          bench.scrollIntoView({ block: "start" });
        }}><ArrowCounterClockwise />Przywróć {letter}</button>
      </div>;
    })}</div>
  </section>;
}

export function FreeBench({ state, dispatch, reduced }) {
  const { id, free, samples, paused } = state;
  const saved = samples.findIndex(sample => sameScene(id, sample, free));
  function change(key, value) {
    if (free[key] !== value) dispatch({ type: "set", key, value });
  }
  return <>
    <div className="lab-grid" id="lab-free" role="region" aria-label="Swobodne doświadczenie" tabIndex={-1}>
      <Board id={id} input={free} paused={paused} reduced={reduced} onChange={change} />
      <div className="lab-settings">
        <div className="lab-row"><h2>Warunki</h2>
          <button className="lab-text" onClick={() => dispatch({ type: "reset" })}><ArrowCounterClockwise />Od początku</button>
        </div>
        {visibleKeys(id, free).map(key =>
          <Setting key={key} id={id} name={key} input={free} onChange={change} />)}
        <div className="lab-save">
          {samples.map((sample, value) => {
            const letter = value ? "B" : "A";
            const match = value === saved;
            return <button key={letter} aria-disabled={saved >= 0} onClick={() => {
              if (saved < 0) dispatch({ type: "save", value });
            }}>{match ? <Check /> : <Plus />}{match ? "Zapisano " : sample ? "Zastąp " : "Zapisz "}{letter}</button>;
          })}
        </div>
        <p className="lab-note" role="status">{samples.every(Boolean) ? "Porównaj zapisane próby poniżej."
          : samples.some(Boolean) ? "Zmień jeden warunek i zapisz drugą próbę." : "Zapisz dwie próby, żeby nałożyć na siebie obrazy."}</p>
      </div>
    </div>
    {samples.some(Boolean) && <Comparison id={id} samples={samples} dispatch={dispatch} />}
  </>;
}
