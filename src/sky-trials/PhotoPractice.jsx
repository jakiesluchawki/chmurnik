import React, { useState } from "react";
import { getCloudImage } from "../data/clouds.js";
import { genusSource } from "../laboratory/photo-pairs.js";
import { assessment, descriptions, photoCases, photoSeries } from "./practice.js";
import { Choice, Credit, Forward, Heading, Photograph, Source, trialPath } from "./Elements.jsx";

const comparison = [
  { photo: photoCases[0].photo, name: "Altocumulus", note: "Wiele małych kłębków. Możesz wskazać brzeg jednego z nich." },
  { photo: getCloudImage("altostratus", "altostratus-wavy-base"), name: "Altostratus", note: "Fale w jednej warstwie. Ciemny pas ciągnie się w poprzek zdjęcia." },
];

function Compare({ next }) {
  return <>
    <Heading label="Dwa zdjęcia z atlasu">Kłębki czy fale?</Heading>
    <div className="trial-pair">
      {comparison.map(({ photo, name, note }) => <figure key={name}>
        <img src={import.meta.env.BASE_URL + photo.src} alt={note} />
        <figcaption>
          <h2>{name}</h2><p>{note}</p>
          <Credit photo={photo} revealed />
          <Source href={genusSource(name.toLowerCase())}>WMO · {name}</Source>
        </figcaption>
      </figure>)}
    </div>
    <div className="sky-conclusion">
      <p>Na obu zdjęciach widać cienie, ale tylko na pierwszym da się obrysować pojedyncze kłębki.</p>
      <Forward onClick={next}>Spróbuj na innym zdjęciu</Forward>
    </div>
  </>;
}

function PhotoTask({ item, index, length, advance }) {
  const [status, setStatus] = useState("loading");
  const [described, setDescribed] = useState(false);
  const [step, setStep] = useState("description");
  const [answers, setAnswers] = useState({});
  const [first, setFirst] = useState(null);
  const result = assessment(item, answers);
  const corrected = first && assessment(item, first).retry && step === "review" && !result.retry;
  const revealed = step === "review";
  const ready = status === "ready" || described;

  function select(key, value) {
    const next = { ...answers, [key]: value };
    setAnswers(next);
    if (!next.detail) return setStep("detail");
    setFirst(current => current || next);
    setStep("review");
  }

  function retry() {
    // A correct observation can contradict the first description. Keep the good part.
    setAnswers({
      description: result.description ? answers.description : null,
      detail: result.detail ? answers.detail : null,
    });
    setStep(result.retry);
  }

  const title = step === "description" ? "Jak wygląda to niebo?"
    : step === "detail" ? "Jaki szczegół widzisz?"
    : result.retry ? result.detail ? "Szczegół pasuje. Zmień opis."
      : result.description ? "Opis pasuje. Sprawdź szczegół." : "Spójrz jeszcze raz"
    : corrected ? "Po poprawce oba wybory pasują" : "Opis i szczegół pasują";

  return <>
    <Heading step={step} label={"Zdjęcie " + (index + 1) + " z " + length + " · " +
      (corrected || (first && !revealed) ? "Po wskazówce" : !index ? "Na początek" : "Twoja próba")}>{title}</Heading>
    <div className="sky-stage">
      <Photograph photo={item.photo} point={status === "ready" ? item.point : null} description={item.description}
        onStatus={setStatus} described={described} onDescribe={() => setDescribed(true)} revealed={revealed} />
      <section className="sky-action">
        {step === "description" && <>
          {answers.detail ? <p>To już wiesz: {answers.detail}</p> : !index && <p>Obrysuj wzrokiem jasną plamę.</p>}
          {item.choices.map(key => <Choice key={key} disabled={!ready} onClick={() => select("description", key)}>
            {descriptions[key]}
          </Choice>)}
        </>}
        {step === "detail" && <>
          <p>Twój opis: <strong>{descriptions[answers.description].toLowerCase()}.</strong></p>
          {item.traceOrder.map(i => <Choice key={i} disabled={!ready} onClick={() => select("detail", item.traces[i])}>
            {item.traces[i]}
          </Choice>)}
          {!first && <button className="sky-text" onClick={() => setStep("description")}>Zmień pierwszy wybór</button>}
        </>}
        {revealed && <>
          <p>{item.lesson}</p>
          <p className="sky-caption">Twój opis: {descriptions[answers.description].toLowerCase()}.<br />Twój szczegół: {answers.detail}</p>
          {result.retry ? <Forward onClick={retry}>{result.detail ? "Popraw opis" :
            result.description ? "Popraw szczegół" : "Spróbuj ponownie"}</Forward> : <>
            <p>W atlasie: <strong>{item.name}</strong>. {!index && "Do wyniku liczą się odpowiedzi, nie położenie lupy."}</p>
            <Forward onClick={() => advance({ item, first, described })}>
              {!index ? "Porównaj dwa zdjęcia" : index < length - 1 ? "Następne zdjęcie" : "Zobacz swoje obserwacje"}
            </Forward>
            <Source href={genusSource(item.genus)}>WMO · {item.name}</Source>
          </>}
        </>}
      </section>
    </div>
  </>;
}

function Recap({ entries, onRestart }) {
  return <>
    <Heading label="Pierwsze próby">Co udało się dostrzec?</Heading>
    <div className="sky-recap">
      {entries.map(({ item, first, described }) => {
        const { detail, description } = assessment(item, first);
        return <article key={item.frame}>
          <img src={import.meta.env.BASE_URL + item.photo.src} alt={item.name} />
          <div>
            <h2>{item.name}</h2>
            <p>{detail && description ? "Oba wybory trafne od razu." :
              detail ? "Trafny szczegół, opis po poprawce." : description ? "Trafny opis, szczegół po poprawce." :
              "Oba wybory po poprawce."} {described && "Z opisem zdjęcia."}</p>
            <Credit photo={item.photo} revealed />
          </div>
        </article>;
      })}
    </div>
    <div className="sky-conclusion">
      <p>Przy następnym spojrzeniu w niebo poszukaj jednej krawędzi. Gdzie się kończy?</p>
      <Forward href={trialPath + "/okno"}>Spójrz za okno</Forward>
      <a className="sky-text" href="#/learn/obserwacja">Lekcja 01 · Obserwacja</a>
      <button className="sky-text" onClick={onRestart}>Powtórz ćwiczenie</button>
    </div>
  </>;
}

export function PhotoPractice() {
  const [series, setSeries] = useState(() => photoSeries());
  const [entries, setEntries] = useState([]);
  const [compare, setCompare] = useState(false);
  if (compare) return <Compare next={() => setCompare(false)} />;
  if (entries.length === series.length) return <Recap entries={entries} onRestart={() => {
    setEntries([]);
    setSeries(photoSeries());
  }} />;
  return <PhotoTask key={entries.length} index={entries.length} item={series[entries.length]} length={series.length}
    advance={attempt => {
      if (!entries.length) setCompare(true);
      setEntries([...entries, attempt]);
    }} />;
}
