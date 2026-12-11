import React, { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "@phosphor-icons/react";
import { imageFor } from "./Illustration.jsx";
import { decks, flightCases } from "./flights.js";

function References({ links }) {
  return <div className="felt-follow">
    {links.map(([name, url]) => <a key={url} className="felt-source" href={url} target="_blank" rel="noreferrer">{name}</a>)}
  </div>;
}

function Views({ item, locked, unlock }) {
  const [frame, setFrame] = useState(0);
  const [failed, setFailed] = useState(false);
  const key = item.views?.[frame][0] || item.art;
  const [describe, setDescribe] = useState(false);
  const captions = {
    humilis: "Pod płytkimi wypukłościami ciągnie się długa podstawa.",
    mediocris: "Na prawie równym spodzie wyrasta kilka wyraźnych, wyższych kopuł.",
    congestus: "Wysoka wieża ma ostro zarysowane wypukłości aż do czubka.",
    incus: "Nad wieżą pojawił się szerszy, płaski i włóknisty szczyt.",
    blank: "Błękit nad jeziorem. Na niebie nie widać chmur.",
    rotor: "Za grzbietem pod gładką soczewką wisi niski, postrzępiony wał.",
  };
  return <div className="flight-views">
    {!failed && <img className="flight-art" key={key} src={imageFor(key)} alt={captions[key]} onError={() => setFailed(true)} />}
    {!failed && <button className="felt-link" aria-expanded={describe} onClick={() => setDescribe(!describe)}>Opis ilustracji</button>}
    {failed && <p role="status">Ilustracja niedostępna. Skorzystaj z opisu.</p>}
    {(describe || failed) && <p>{captions[key]}</p>}
    {item.views && <div className="felt-trio" role="group" aria-label="Chwila obserwacji">
      {item.views.map(([id, time], i) => <button key={id} aria-pressed={i === frame} onClick={() => {
        setFrame(i);
        if (i) unlock();
      }}>{time}</button>)}
    </div>}
    {locked && <p className="flight-hint">Sprawdź też szkic z godziny {item.views[1][1]}.</p>}
  </div>;
}

function Bulletin({ item, reviewed, assisted, requestHelp }) {
  const [selected, setSelected] = useState(null);
  const reveal = assisted || reviewed;
  return <div className="flight-telegram">
    <strong>{item.kind}</strong>
    <div>{item.lines.map((line, i) => <div key={i}>
      {line.map(group => group[0] === "…" ? <span key="gap">… </span>
        : <React.Fragment key={group[0]}><button aria-pressed={selected === group}
          onClick={() => setSelected(selected === group ? null : group)}>{group[0]}</button>{" "}</React.Fragment>)}
    </div>)}</div>
    {reveal ? <p role="status" className="flight-meaning">
      {selected ? <><strong>{selected[0]}</strong> {selected[1]}</> : "Dotknij grupy, żeby odczytać jej znaczenie."}
    </p> : selected ? <button className="felt-link" type="button" onClick={requestHelp}>
      Wyjaśnij: {selected[0]} (z pomocą)
    </button> : <span>Dotknij grupy, żeby ją zaznaczyć. Możesz potem poprosić o podpowiedź.</span>}
    {assisted && <small>Z podpowiedzią. Ten przypadek liczymy osobno.</small>}
  </div>;
}

function Summary({ rows }) {
  const score = group => group.filter(row => row.inference && row.evidence).length + " z " + group.length;
  const independent = rows.filter(row => !row.assisted);
  const assisted = rows.filter(row => row.assisted);
  return <p>
    {independent.length ? <><strong>Samodzielnie:</strong> {score(independent)}. </> : "Wszystkie przypadki z podpowiedzią. "}
    {assisted.length > 0 && <><strong>Z pomocą:</strong> {score(assisted)}. </>}
    Liczą się trafny wniosek i jego uzasadnienie.
  </p>;
}

function Training({ deck, navigate, lessonHref }) {
  const [items, setItems] = useState(() => flightCases(deck.id));
  const [step, setStep] = useState(-1);
  const [selection, select] = useState("");
  const [reason, explain] = useState("");
  const [viewed, setViewed] = useState(false);
  const [assisted, setAssisted] = useState(false);
  const [session, setSession] = useState([]);
  const [first, setFirst] = useState([]);
  const title = useRef(null);
  const item = items[step];
  const result = session[step];
  const locked = Boolean(item?.views && !viewed);
  const practice = first.length > 0;
  useLayoutEffect(() => {
    title.current.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [step, !!result, !!selection]);
  const next = () => {
    if (!practice && session.length === items.length) setFirst(session);
    setStep(step + 1);
    setViewed(false);
    setAssisted(false);
    select("");
    explain("");
  };
  const again = () => {
    setItems(flightCases(deck.id));
    setSession([]);
    setStep(0);
  };
  const submit = () => {
    if (!selection || !reason || result || locked) return;
    setSession(rows => [...rows, { selection, reason, item, assisted,
      inference: selection === item.correct, evidence: reason === item.reason }]);
  };
  const heading = step < 0 ? deck.lesson : !item ? "Omówienie serii" :
    result ? "Sprawdź wniosek" : selection ? "Co za tym przemawia?" : "Co wynika z danych?";
  return <>
    <nav aria-label="Ścieżka lotnicza">
      <button className="felt-link" onClick={() => navigate(lessonHref ? "atlas/loty/lekcja" : "atlas/loty")}><ArrowLeft size={17} />Dla pilotów</button>
      <span>{deck.title}{item && " · " + (step + 1) + " z " + items.length}{practice && item && " · powtórka"}</span>
    </nav>
    <h1 tabIndex={-1} ref={title}>{heading}</h1>
    {step < 0 ? <section className="felt-canvas flight-intro">
      <img className="flight-cover" width="1536" height="1024" alt="" src={imageFor(deck.plane)} />
      <div className="night-notes">
        <h2>{deck.lead}</h2>
        <p>{deck.lessonText}</p>
        <p>{deck.guide}</p>
        <button className="felt-primary" onClick={next}>Rozwiąż cztery przypadki <ArrowRight size={18} /></button>
        <References links={deck.sources} />
      </div>
    </section> : !item ? <section className="flight-debrief">
      <Summary rows={session} />
      {session.map((row, i) => <details key={row.item.key}>
        <summary>{i + 1}. {row.item.ask} <span>{row.inference && row.evidence ? "Oba trafne" : "Do powtórki"}{row.assisted && " · z pomocą"}</span></summary>
        {row.item.code && <p>{row.item.code}</p>}
        <p>Twój wybór: {row.selection} {row.reason}</p>
        {(!row.inference || !row.evidence) && <p><strong>Poprawne odczytanie:</strong> {row.item.correct} {row.item.reason}</p>}
        {first[i] !== row && <p>Pierwsza seria{first[i].assisted ? " z pomocą" : " bez pomocy"}: {first[i].inference ? "trafny wniosek" : "nietrafny wniosek"}, {first[i].evidence ? "trafny argument" : "nietrafny argument"}.</p>}
        <p>{row.item.explain}</p>
        <References links={row.item.sources} />
        {row.item.more && <button className="felt-link" onClick={() => navigate(row.item.more[1])}>{row.item.more[0]} <ArrowRight size={17} /></button>}
      </details>)}
      <div className="felt-actions">
        <button className="felt-primary" onClick={again}>Powtórz serię</button>
        <button className="felt-secondary" onClick={() => navigate(deck.further[1])}>{deck.further[0]}</button>
      </div>
    </section> : <section className="felt-canvas flight-case">
      <div className="felt-paper" key={item.key}>
        <span className="flight-warning">Przykład szkoleniowy · dane fikcyjne</span>
        {item.code ? <Bulletin item={item} reviewed={Boolean(result)} assisted={assisted} requestHelp={() => setAssisted(true)} /> : <>
          <Views item={item} locked={locked} unlock={() => setViewed(true)} />
          <p>{item.briefing}</p>
        </>}
      </div>
      <div className="night-notes">
        {result ? <div role="status" className="night-outcome">
          <h2>{result.inference ? result.evidence ? "Wniosek i argument pasują" : "Wniosek pasuje, argument nie"
            : result.evidence ? "Trafny argument, błędny wniosek" : "Sprawdź obie odpowiedzi"}</h2>
          <p>Twój wybór: {result.selection} {result.reason}</p>
          {(!result.inference || !result.evidence) && <p><strong>Poprawne odczytanie:</strong> {item.correct} {item.reason}</p>}
          <p>{item.explain}</p>
        </div> : !selection ? <>
          <h2>{item.ask}</h2>
          <div className="felt-answers">{item.options.map(text =>
            <button disabled={locked} key={text} onClick={() => select(text)}>{text}</button>)}
          </div>
        </> : <>
          <strong>Twój wybór: {selection}</strong>
          <div className="felt-answers">{item.evidence.map(text =>
            <button aria-pressed={reason === text} key={text} onClick={() => explain(text)}>{text}</button>)}
          </div>
          <button className="felt-primary" disabled={!reason} onClick={submit}>Sprawdź odpowiedzi <Check size={18} /></button>
          <button className="felt-link" onClick={() => { select(""); explain(""); }}>Zmień wniosek</button>
        </>}
        {result && <>
          <button className="felt-primary" onClick={next}>
            {step === items.length - 1 ? "Zobacz omówienie" : "Następny przypadek"} <ArrowRight size={18} />
          </button>
          <References links={item.sources} />
        </>}
      </div>
    </section>}
    <Limits />
  </>;
}

function Limits() {
  return <div className="felt-note">
    <span>Materiał do nauki, nie do planowania lotu. Nie zastępuje szkolenia, aktualnych komunikatów ani odprawy meteorologicznej.</span>
  </div>;
}

export function FlightDeck({ ids, navigate, lessonHref }) {
  const deck = decks.find(d => d.id === ids);
  const title = useRef(null);
  useLayoutEffect(() => {
    if (!deck) {
      title.current.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [deck]);
  return <main className="felt felt-drawing felt-flights">
    {deck ? <Training deck={deck} navigate={navigate} lessonHref={lessonHref} key={deck.id} /> : <>
      <nav aria-label="Lotnictwo">
        <button className="felt-link" onClick={() => navigate("atlas")}><ArrowLeft size={17} />Atlas chmur</button>
        {lessonHref
          ? <a className="felt-link" href={lessonHref}>Wróć do lekcji <ArrowRight size={17} /></a>
          : <button className="felt-link" onClick={() => navigate("learn/lotnictwo")}>Lekcja 06 · METAR i TAF <ArrowRight size={17} /></button>}
      </nav>
      <h1 ref={title} tabIndex={-1}>Pogoda dla pilotów</h1>
      <div className="flight-catalog">
        {decks.map(item => <a href={"#/atlas/loty/" + item.id + (lessonHref ? "/lekcja" : "")} key={item.id}>
          <img width="1536" height="1024" src={imageFor(item.plane)} alt="" />
          <span>{item.title} · {item.subtitle} <ArrowRight size={22} /></span>
          <h2>{item.lesson}</h2>
          <p>{item.lead}</p>
        </a>)}
      </div>
      <Limits />
    </>}
  </main>;
}
