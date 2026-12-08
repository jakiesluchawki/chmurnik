import { useState } from "react";
import { ArrowRight, CheckCircle, XCircle } from "@phosphor-icons/react";
import { labArt } from "../art.js";
import { readout } from "./reports.js";
import Codebook from "./Codebook.jsx";
import { completePair, handoverFor, handoverScore, signals } from "./handover.js";
import "./handover.css";

export function HandoverLink({ run, dispatch }) {
  if (run.correction) return null;
  const { handover: pair } = run;
  const points = pair?.submitted ? handoverScore(pair, handoverFor(run.number, run.deck, run.lesson).answer) : null;
  return <button className="hand-start" onClick={() => dispatch("compare")}>
    <img alt="" src={labArt("pulap")} />
    <span><small>Dogrywka{points !== null && " · " + points + "/2"}</small>
      {pair?.submitted ? "Zobacz zmianę na lotnisku" : pair ? "Dokończ porównanie" : "Co się zmieniło po pół godzinie?"}</span>
    <ArrowRight weight="bold" />
  </button>;
}

const time = frame => frame.stamp.slice(2, 4) + ":" + frame.stamp.slice(4, 6);
const name = index => index ? "B" : "A";

function Reports({ frames, submitted }) {
  return <div className="hand-reports">
    {frames.map((frame, i) => <div key={frame.stamp}>
      <strong>{name(i)}</strong>
      <span>{frame.stamp}</span>
      <span data-active={submitted}>{frame.code}</span>
      {frame.clouds.map(token => <span key={token} data-active={submitted && token === frame.ceiling}>{token}</span>)}
    </div>)}
  </div>;
}

function SignalQuestion({ field, pair, dispatch }) {
  const { name, choices } = signals[field];
  return <fieldset className="hand-field">
    <legend>{name} <span>· {field === "visibility" ? "jak daleko widać" : "jak wysoko zaczyna się warstwa zasłaniająca ponad pół nieba"}</span></legend>
    {choices.map((text, index) => <button key={text} aria-pressed={pair[field] === index}
      onClick={() => dispatch("signal", { field, index })}>{text}</button>)}
  </fieldset>;
}

function Replay({ frames }) {
  const [index, setIndex] = useState(0);
  const frame = frames[index];
  // The drawing uses two independent scales. The cloud's flat base is at
  // 76% of its transparent texture and is anchored to the ceiling line.
  const ceiling = 63 - frame.sky / 5000 * 54;
  const distance = frame.visibility / 10000;
  return <figure className="hand-replay">
    <div className="hand-scene" aria-hidden="true">
      <img alt="" src={labArt("lotnisko")} />
      <div className="hand-haze" style={{ opacity: (1 - distance) * .86 }} />
      <div className="hand-layer" style={{ top: ceiling + "%" }}>
        <img alt="" src={labArt("pulap")} />
        <span>{readout("sky", frame.sky)}</span>
      </div>
      <div className="hand-distance">
        <i><b style={{ width: distance * 100 + "%" }} /></i>
        <span>{readout("visibility", frame.visibility)}</span>
      </div>
    </div>
    <div className="hand-switch" role="group" aria-label="Pora obserwacji">
      {frames.map((item, i) => <button key={item.stamp} aria-pressed={i === index}
        onClick={() => setIndex(i)}>{name(i)} · {time(item)} UTC</button>)}
    </div>
    <figcaption>
      <strong aria-live="polite">{name(index)} · Pułap {readout("sky", frame.sky)} · Widzialność {readout("visibility", frame.visibility)}</strong>
      Przełączaj A i B. Położenie chmury pokazuje pułap, długość paska widzialność przeważającą.
      To schemat, nie widok rzeczywistej pogody ani zasięg widzenia wzdłuż pasa.
    </figcaption>
  </figure>;
}

function Explanation({ task, pair, field }) {
  const [a, b] = task.frames;
  const correct = task.answer[field];
  const right = pair[field] === correct;
  const { name, choices } = signals[field];
  return <section className="hand-evidence" data-ok={right}>
    <h2>{right ? <CheckCircle weight="fill" /> : <XCircle weight="fill" />}
      {name}: {choices[correct].toLocaleLowerCase("pl")}</h2>
    {!right && <small>Twój wybór: {choices[pair[field]]}.</small>}
    {field === "visibility" ? <p>{correct === 2 ?
      "Dwa razy 9999 to dwa razy co najmniej 10 km. To samo oznaczenie nie mówi, czy widzialność wzrosła, zmalała czy się nie zmieniła."
      : a.code + " to " + readout(field, a.visibility) + ", a " + b.code + " to " + readout(field, b.visibility) + "."}</p> :
      <p>{a.ceiling} to {readout(field, a.sky)}, a {b.ceiling} to {readout(field, b.sky)}.
        {" "}Porównaj najniższe warstwy BKN lub OVC, nie pierwsze napotkane chmury.</p>}
  </section>;
}

export default function Handover({ run, dispatch, children }) {
  const task = handoverFor(run.number, run.deck, run.lesson);
  const pair = run.handover;
  const result = handoverScore(pair, task.answer);
  return <section className="hand-round">
    <div>
      <span className="lab-kicker">Dogrywka · {task.station} · 30 minut odstępu</span>
      <h1 tabIndex={-1}>{pair.submitted ? "Porównanie: " + result + "/2" : "Co się zmieniło?"}</h1>
      <p>{pair.submitted ? "Wynik dogrywki nie zmienia wyniku dyżuru." :
        "A to pierwsza obserwacja pogody. B to to samo lotnisko pół godziny później. Porównaj widzialność i pułap."}</p>
      <Reports frames={task.frames} submitted={pair.submitted} />
      {pair.submitted ? <Replay frames={task.frames} /> : <Codebook topics={["visibility", "sky"]} />}
    </div>
    {pair.submitted ? <div className="hand-verdict">
      {Object.keys(signals).map(field => <Explanation key={field} field={field} pair={pair} task={task} />)}
      <button className="lab-primary" onClick={() => dispatch("summary")}>Wróć do wyniku dyżuru <ArrowRight /></button>
      {children}
    </div> : <div className="hand-play">
      {Object.keys(signals).map(field => <SignalQuestion key={field} field={field} pair={pair} dispatch={dispatch} />)}
      <button className="lab-primary" disabled={!completePair(pair)} onClick={() => dispatch("seal")}>
        {completePair(pair) ? <>Sprawdź obie odpowiedzi <ArrowRight /></>
          : pair.visibility === null ? "Wybierz zmianę widzialności" : "Wybierz zmianę pułapu"}
      </button>
      <small>To dodatkowe zadanie. Wynik dyżuru zostaje bez zmian.</small>
    </div>}
  </section>;
}
