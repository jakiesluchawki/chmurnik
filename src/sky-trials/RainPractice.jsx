import React, { useState } from "react";
import { getCloudImage } from "../data/clouds.js";
import { Scene } from "../laboratory/Scenes.jsx";
import { Setting } from "../laboratory/Bench.jsx";
import { cloudBase, fallSeconds, fallSpeed, rainTrail } from "../laboratory/model.js";
import { notebook } from "../laboratory/notebook.js";

import { nextDrop } from "./practice.js";
import { Choice, Credit, Forward, Heading, Photograph, Source, trialPath } from "./Elements.jsx";
import "../laboratory/style.css";

const photo = getCloudImage("stratus", "stratus-virga-elko");
const streakEnd = { x: 20, y: 61 };
const landscape = "Nad dachami i górami widać szare niebo. Po lewej ciemniejsze smugi bledną na tle jaśniejszego pasa nad grzbietem.";
const start = 150;
const target = 70;
const settings = life => ({ life, wind: 1 });
const reasons = {
  ground: "Spadanie trwa krócej niż parowanie.",
  air: "Parowanie trwa krócej niż spadanie.",
};

function RainModel({ advance }) {
  const [life, setLife] = useState(start);
  const [paused, setPaused] = useState(false);
  const input = settings(life);
  const result = rainTrail(input);
  const changeLife = (_, value) => setLife(value);
  return <>
    <Heading label="Model, nie pomiar ze zdjęcia">Skróć smugę deszczu</Heading>
    <div className="sky-stage">
      <figure className="sky-simulation" data-still={paused}>
        <Scene id="virga" input={input} gesture="life" onChange={changeLife} />
        <figcaption>
          <strong role="status">{result.title}</strong>
          <button type="button" className="sky-text" onClick={() => setPaused(!paused)}>
            {paused ? "Wznów ruch" : "Wstrzymaj ruch"}
          </button>
        </figcaption>
      </figure>
      <section className="sky-action">
        <p>Spadanie trwa <strong>{fallSeconds} s</strong>. Przeciągnij koniec smugi w górę lub przesuń suwak tak, żeby kropla wyparowała w powietrzu.</p>
        <div className="lab trial-dial">
          <Setting id="virga" name="life" input={input} onChange={changeLife} />
        </div>
        <div className="sky-presets">
          {[target, start].map(value => <button key={value} aria-pressed={life === value}
            onClick={() => setLife(value)}>{value} s{value === start && " · początek"}</button>)}
        </div>
        {life < fallSeconds && <Forward onClick={() => advance(life)}>Sprawdź na innych liczbach</Forward>}
        {life === fallSeconds && <p>To dokładnie tyle, ile trwa spadanie. Skróć czas jeszcze odrobinę.</p>}
        <details>
          <summary>Skąd się bierze {fallSeconds} s?</summary>
          <p>Podstawa chmury jest {cloudBase} m nad gruntem. Przy stałej prędkości {fallSpeed} m/s mamy {cloudBase} : {fallSpeed} = {fallSeconds} s. To założenia do ćwiczenia. {notebook.virga.limits}</p>
        </details>
      </section>
    </div>
  </>;
}

function CaseTest({ item, onFirst, checkAnother, finish }) {
  const { life } = item;
  const [answer, setAnswer] = useState(null);
  const [reason, setReason] = useState(null);
  const result = rainTrail(settings(life));
  const correct = result.reaches ? "ground" : "air";
  const labels = { ground: "Doleci do ziemi", air: "Wyparuje w powietrzu" };
  const title = !answer ? "Czy kropla doleci do ziemi?" : !reason ? "Dlaczego?" :
    reason === correct && answer === correct ? "Tak właśnie jest" :
      reason === correct ? "Dobre porównanie, odwrotny wniosek" :
        answer === correct ? "Wynik pasuje. A powód?" : "Co skończy się pierwsze?";
  return <>
    <Heading step={reason ? "result" : answer} label={reason ? "Wynik doświadczenia" : "Twoja próba · nowa kropla"}>{title}</Heading>
    <div className="sky-stage">
      {reason ? <figure className="sky-simulation" data-still="true">
        <Scene id="virga" input={settings(life)} />
        <figcaption><strong>{result.title}</strong></figcaption>
      </figure> : <dl className="sky-times">
        <div><dt>Czas spadania</dt><dd>{fallSeconds} s</dd></div>
        <div><dt>Do wyparowania</dt><dd>{life} s</dd></div>
      </dl>}
      <section className="sky-action">
        {!answer ? item.answers.map(key => <Choice key={key} onClick={() => setAnswer(key)}>{labels[key]}</Choice>)
          : !reason ? <>
            <p>Twój wybór: {labels[answer].toLowerCase()}.</p>
            {item.reasons.map(key => <Choice key={key} onClick={() => {
              setReason(key);
              onFirst({ life, outcome: answer === correct, reason: key === correct });
            }}>{reasons[key]}</Choice>)}
            <button type="button" className="sky-text" onClick={() => setAnswer(null)}>Zmień wybór</button>
          </> : <>
            <p>{result.reaches ? "Kropla dociera do ziemi po " + fallSeconds + " s, a na wyparowanie potrzebuje " + life + " s. Zostaje jej jeszcze " + (life - fallSeconds) + " s."
              : "Po " + life + " s kropli już nie ma. Na pokonanie całej drogi potrzebowałaby " + fallSeconds + " s."}</p>
            <p className="sky-caption">Twój wybór: {labels[answer].toLowerCase()}.<br />Powód: {reasons[reason].toLowerCase()}</p>
            <Forward onClick={finish}>A co ze smugą na zdjęciu?</Forward>
            <button type="button" className="sky-text" onClick={checkAnother}>Sprawdź inną kroplę</button>
          </>}
      </section>
    </div>
  </>;
}

function Elko({ guess, first, repeat }) {
  return <>
    <Heading label="Powrót nad góry w Elko">Pod smugą bywa sucho</Heading>
    <div className="sky-stage">
      <figure className="sky-landscape">
        <img src={import.meta.env.BASE_URL + photo.src} alt={landscape} />
        <figcaption><Credit photo={photo} revealed /></figcaption>
      </figure>
      <section className="sky-action">
        <p className="sky-caption">Pierwsza myśl przy zdjęciu: „{guess}”.</p>
        <p>Autor zdjęcia opisał smugę jako <strong>virgę</strong>. To opad, który nie dociera do ziemi. W suchym powietrzu krople mogą wyparować po drodze.</p>
        <p>Spójrz jeszcze raz na domy. Samo zdjęcie nie wystarczy, żeby stwierdzić, czy tam padało.</p>
        <p className="sky-caption">Pierwsza próba w modelu ({first.life} s): {first.outcome
          ? first.reason ? "trafny wynik i wyjaśnienie." : "trafny wynik, ale inny powód."
          : first.reason ? "trafne porównanie czasów, ale odwrotny wniosek." : "wróć do porównania obu czasów."}</p>
        <Forward href="#/laboratorium/virga/procesy">Sprawdź też wpływ wiatru</Forward>
        <button type="button" className="sky-text" onClick={repeat}>Przejdź zagadkę jeszcze raz</button>
        <a className="sky-text" href="#/learn/procesy">Lekcja 03 · Dlaczego chmura powstaje</a>
        <a className="sky-text" href={trialPath}>Wróć do trzech spojrzeń</a>
        <div className="sky-refs">
          <Source href={notebook.virga.sources[0][1]}>WMO · Virga</Source>
          <Source href="https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/clouds/unusual-cloud-formations">Met Office · Parowanie opadu</Source>
        </div>
      </section>
    </div>
  </>;
}

export function RainPractice() {
  const [guess, setGuess] = useState(null);
  const [test, setTest] = useState(null);
  const [done, setDone] = useState(false);
  const [first, setFirst] = useState(null);
  const [status, setStatus] = useState("loading");
  const [described, setDescribed] = useState(false);
  if (done) return <Elko guess={guess} first={first} repeat={() => {
    setDone(false);
    setFirst(null);
    setTest(null);
    setDescribed(false);
    setStatus("loading");
    setGuess(null);
  }} />;
  if (test) return <CaseTest key={test.life} item={test} finish={() => setDone(true)}
    onFirst={entry => setFirst(previous => previous ?? entry)} checkAnother={() => setTest(nextDrop(test.life))} />;
  if (guess) return <RainModel advance={life => setTest(nextDrop(life))} />;
  return <>
    <Heading label="Elko, Nevada · fotografia">Czy musi tam padać?</Heading>
    <div className="sky-stage">
      <Photograph photo={photo} onStatus={setStatus} described={described} onDescribe={() => setDescribed(true)}
        initialMark={streakEnd} description={landscape} />
      <section className="sky-action">
        <p>Spójrz pod smugę po lewej.</p>
        {["Tak, na dole musi padać", "Nie, na dole może być sucho", "Jeszcze nie wiem"].map(choice =>
          <Choice key={choice} disabled={status !== "ready" && !described} onClick={() => setGuess(choice)}>{choice}</Choice>)}
      </section>
    </div>
  </>;
}
