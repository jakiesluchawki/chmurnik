import React, { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Camera, Check, Stack } from "@phosphor-icons/react";
import { Illustration } from "./Illustration.jsx";
import { dusk, eveningRound, nightScenes } from "./night.js";
import { FieldPhoto } from "./FieldPhoto.jsx";

function References({ scene }) {
  return <div className="felt-follow">
    {scene.sources.map(([name, url]) => <a key={url} className="felt-source" href={url} target="_blank" rel="noreferrer">{name}</a>)}
  </div>;
}

function NightPage({ scene, openRound, showPhoto, photoSeen }) {
  const [focus, setFocus] = useState(null);
  const [view, setView] = useState("drawing");
  return <section className="felt-canvas night-page">
    <div className="felt-paper">
      {view === "photo" ? <FieldPhoto photo={scene.photo} onReady={ok => { if (ok) showPhoto(scene.key); }} />
        : <Illustration plate={view === "dusk" ? dusk : scene} numbered={view === "drawing"} focus={focus} onFocus={setFocus} />}
      <div className="felt-trio" role="group" aria-label="Wybierz widok nieba">
        <button aria-pressed={view === "drawing"} onClick={() => setView("drawing")}>Ilustracja</button>
        <button aria-pressed={view === "dusk"} onClick={() => setView("dusk")}>Dla porównania</button>
        <button aria-pressed={view === "photo"} onClick={() => setView("photo")}>Zdjęcie</button>
      </div>
      <p className="night-caption" role="status">{view === "dusk"
        ? "Inny wieczór. Zwykłe chmury wyglądają jak ciemne sylwetki. Same nie emitują widzialnego światła."
        : view === "photo" ? scene.place + ". " + scene.transfer
        : scene.clues[focus]?.text || "Dotknij punktu na ilustracji, aby przyjrzeć się szczegółom."}</p>
    </div>
    <div className="night-notes">
      <span>{scene.time}</span>
      <h2>{scene.title}</h2>
      <p>{scene.why}</p>
      <details>
        <summary>Gdzie i kiedy patrzeć?</summary>
        <p>{scene.field}</p>
      </details>
      <details>
        <summary>Co może zmylić?</summary>
        <p>{scene.mistake}</p>
      </details>
      <button className="felt-primary" onClick={openRound}>
        <Camera size={19} />{photoSeen ? "Ćwicz na zdjęciach" : "Rozpoznaj na zdjęciach"} <ArrowRight size={17} />
      </button>
      <References scene={scene} />
    </div>
  </section>;
}

function NightRound({ first, record, finish, seen }) {
  const [round] = useState(() => eveningRound());
  const [index, setIndex] = useState(0);
  const [name, setName] = useState(null);
  const [clue, setClue] = useState(null);
  const [ready, setReady] = useState(false);
  const [answer, setAnswer] = useState(null);
  const title = useRef(null);
  useLayoutEffect(() => {
    title.current.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [index, answer, Boolean(name)]);
  const { scene, names, evidence } = round[index];
  const check = () => {
    const attempt = { name, clue, seen: seen.includes(scene.key) };
    setAnswer(attempt);
    record(scene.key, attempt);
  };
  const again = () => {
    setIndex(i => i + 1);
    setReady(false);
    setName(null);
    setClue(null);
    setAnswer(null);
  };
  const isReview = !!first[scene.key] && first[scene.key] !== answer;
  const result = answer && name === scene && clue === scene;
  return <>
    <h1 tabIndex={-1} ref={title}>{answer ? scene.title : name ? "Co to podpowiada?" : "Co widzisz?"}</h1>
    <section className="felt-canvas">
      <div className="felt-paper">
        <FieldPhoto photo={scene.photo} key={scene.key} description={answer ? null : scene.description} onReady={setReady} />
      </div>
      <div className="night-notes">
        <span>Zdjęcie {index + 1} z {round.length} {isReview ? "· powtórka" : seen.includes(scene.key) ? "· po obejrzeniu" : ""}</span>
        {answer ? <>
          <div className="night-outcome" role="status">
            <h2>{result ? "Pasują nazwa i szczegół" : name === scene ? "Nazwa pasuje. Spójrz na szczegół."
              : clue === scene ? "Dobry szczegół, inna nazwa" : "Przyjrzyj się jeszcze raz"}</h2>
            <p>Twój wybór: {name.title.toLocaleLowerCase("pl")}. {clue.evidence}.</p>
            <p><strong>{scene.place}.</strong> {scene.transfer}</p>
            {!result && <p>Na zdjęciu: {scene.evidence.toLocaleLowerCase("pl")}. {scene.mistake}</p>}
            {isReview && <p>Za pierwszym razem: {first[scene.key].name.title.toLocaleLowerCase("pl")}. {first[scene.key].clue.evidence}.</p>}
          </div>
          <button className="felt-primary" onClick={index + 1 === round.length ? finish : again}>
            {index + 1 === round.length ? "Zobacz pierwsze odpowiedzi" : "Kolejne zdjęcie"} <ArrowRight size={18} />
          </button>
          <References scene={scene} />
        </> : !name ? <div className="felt-answers">
          {names.map(item => <button key={item.key} disabled={!ready} onClick={() => setName(item)}>{item.title}</button>)}
        </div> : <>
          <div className="felt-answers">
            {evidence.map(item => <button key={item.key} aria-pressed={clue === item}
              onClick={() => setClue(item)}>{item.evidence}</button>)}
          </div>
          <button className="felt-primary" disabled={!clue || !ready} onClick={check}>Sprawdź obie odpowiedzi <Check size={18} /></button>
          <button className="felt-link" onClick={() => { setName(null); setClue(null); }}>Zmień nazwę: {name.title}</button>
        </>}
      </div>
    </section>
  </>;
}

export function Night({ ids, navigate, lessonHref }) {
  const current = nightScenes.find(item => item.key === ids) || nightScenes[0];
  const [screen, setScreen] = useState("page");
  const [seen, setSeen] = useState([]);
  const [first, setFirst] = useState({});
  const title = useRef(null);
  useLayoutEffect(() => {
    title.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [screen]);
  const choose = scene => {
    setScreen("page");
    navigate("atlas/noc/" + scene.key + (lessonHref ? "/lekcja" : ""), { replace: true });
  };
  return <main className="felt felt-drawing felt-night">
    <nav aria-label="Po zmroku">
      {lessonHref
        ? <a className="felt-link" href={lessonHref}><ArrowLeft size={17} />Wróć do lekcji</a>
        : <button className="felt-link" onClick={() => navigate("atlas")}><ArrowLeft size={17} />Atlas chmur</button>}
      {screen === "page" ? <button className="felt-link" onClick={() => navigate("atlas/loty/atpl")}>Pogoda kosmiczna i lot <ArrowRight size={17} /></button>
        : <button className="felt-link" onClick={() => setScreen("page")}><Stack size={17} />Wróć do plansz</button>}
    </nav>
    {screen === "round" ? <NightRound seen={seen} first={first} record={(key, attempt) =>
      setFirst(old => old[key] ? old : { ...old, [key]: attempt })} finish={() => setScreen("review")} />
      : screen === "review" ? <>
        <h1 ref={title} tabIndex={-1}>Pierwsze spojrzenie</h1>
        <div className="night-recap">
          {nightScenes.map(scene => {
            const answer = first[scene.key];
            return <article key={scene.key}>
              <FieldPhoto photo={scene.photo} />
              <h2>{scene.title}</h2>
              <p>{answer.seen ? "Po obejrzeniu zdjęcia" : "Pierwsza próba"}: {answer.name === scene ? "nazwa trafna" : "wybrano: " + answer.name.title.toLocaleLowerCase("pl")}, {answer.clue === scene ? "szczegół trafny" : "szczegół do poprawy"}.</p>
              <p>{scene.evidence}.</p>
              <button className="felt-link" onClick={() => choose(scene)}>Wróć do wyjaśnienia <ArrowRight size={18} /></button>
            </article>;
          })}
        </div>
        <button className="felt-primary" onClick={() => setScreen("round")}>Powtórz trzy zdjęcia</button>
      </> : <>
        <header className="night-title">
          <h1 ref={title} tabIndex={-1}>Po zmroku</h1>
          <div className="night-strip" role="group" aria-label="Zjawiska na niebie">
            {nightScenes.map(scene => <button key={scene.key} aria-pressed={current === scene}
              onClick={() => choose(scene)}>{scene.title}</button>)}
          </div>
        </header>
        <NightPage key={current.key} scene={current} openRound={() => setScreen("round")}
          photoSeen={!!seen.length || Object.keys(first).length > 0}
          showPhoto={key => setSeen(list => list.includes(key) ? list : [...list, key])} />
        <div className="felt-note">
          <span>Obłoki srebrzyste i chmury perłowe powstają powyżej troposfery. Zorza to światło, nie kolejny rodzaj chmury.</span>
          <button className="felt-link" onClick={() => navigate("atlas/encyclopedia/noctilucent")}>Indeks WMO <ArrowRight size={17} /></button>
        </div>
      </>}
  </main>;
}
