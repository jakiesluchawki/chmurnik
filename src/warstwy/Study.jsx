import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, ArrowCounterClockwise, Lightbulb, X, CaretDown, ArrowSquareOut } from "@phosphor-icons/react";
import { exercises, grade } from "./cases.js";
import { readings, topics } from "./chapters.js";
import { changeTrial, score } from "./progress.js";
import { Options } from "./Instruments.jsx";

export function Sheet({ name, onClose, children, className = "" }) {
  const box = useRef(null);
  useEffect(() => {
    const node = box.current;
    const opener = document.activeElement;
    if (!node.open) node.showModal();
    return () => {
      node.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    box.current.querySelector(".ws-content").scrollTop = 0;
    box.current.querySelector(".ws-close")?.focus({ preventScroll: true });
  }, [name]);
  function tabWithin(event) {
    // WebKit can skip every button in a native dialog when full keyboard
    // access is off. Keep the sequence explicit, including in the hint sheet.
    if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;
    const items = Array.from(box.current.querySelectorAll("button:not(:disabled), a[href], input:not(:disabled)"))
      .filter(el => el.tabIndex >= 0 && el.getClientRects().length > 0);
    if (!items.length) return;
    const at = items.indexOf(document.activeElement);
    const next = at < 0 ? 0 : (at + (event.shiftKey ? -1 : 1) + items.length) % items.length;
    event.preventDefault();
    items[next].focus({ preventScroll: true });
    items[next].scrollIntoView({ block:"nearest", behavior:"instant" });
  }
  return <dialog ref={box} aria-labelledby="ws-dialog-name" className={"ws-dialog " + className}
    onKeyDown={tabWithin}
    onCancel={e => { e.preventDefault(); onClose(); }}
    onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="ws-pagelet">
      <div className="ws-sheet-head"><h2 id="ws-dialog-name">{name}</h2>
        <button type="button" className="ws-round ws-close" aria-label="Zamknij" onClick={onClose}><X aria-hidden="true" /></button>
      </div>
      <div className="ws-content">{children}</div>
    </div>
  </dialog>;
}

export function Outside({ url, children }) {
  return <a target="_blank" rel="noopener noreferrer" href={url}>{children} <ArrowSquareOut aria-hidden="true" /></a>;
}

export function LessonLink({ inline, path, children }) {
  return inline ? <a href={"#/" + path}>{children} <ArrowRight aria-hidden="true" /></a> :
    <Outside url={"https://chmurnik.cloud/#/" + path}>{children}</Outside>;
}

export function Reveal({ title, children }) {
  const [shown, show] = useState(false);
  return <div className="ws-fold">
    <button type="button" aria-expanded={shown} onClick={() => show(!shown)}>{title}<CaretDown aria-hidden="true" /></button>
    {shown && <div className="ws-fold-body">{children}</div>}
  </div>;
}

export function Explanation({ topic, inline }) {
  const [license, set] = useState(0);
  return <div className="ws-text">
    <h3>{topic.title}</h3>
    {topic.paragraphs.map(p => <p key={p}>{p}</p>)}
    <h3>Z pamięci</h3><p>{topic.recall[0]}</p>
    <Reveal title="Pokaż wyjaśnienie"><p>{topic.recall[1]}</p></Reveal>
    <h3>Jak to sprawdzić w Windy?</h3>
    <p>{topic.windy}</p>
    <h3>Dla kursantów lotniczych</h3>
    <Options title="Poziom szkolenia" value={license} set={set}
      options={[[0, "SPL"],[1, "PPL"],[2, "ATPL"]]} />
    <p>{topic.pro[license]}</p>
    <p className="ws-meta">Scenariusz treningowy. Nie zastępuje aktualnej informacji meteorologicznej ani przygotowania do lotu.</p>
    <h3>Źródła do tej warstwy</h3>
    <ul className="ws-source-links">
      {topic.citations.map(id => <li key={id}><Outside url={readings[id].url}>{readings[id].label}</Outside></li>)}
    </ul>
    <Reveal title="Osiem zasad czytania map">
      <ol className="ws-recap">{topics.map(t => <li key={t.id}>{t.rule}</li>)}</ol>
    </Reveal>
    <p><LessonLink inline={inline} path={"learn/" + topic.route + "/czytaj"}>Przejdź do lekcji w Chmurniku</LessonLink></p>
  </div>;
}

export function PhotoLab({ photos, inline }) {
  const [selected, choose] = useState(null);
  const [verdict, set] = useState(false);
  const captions = ["Biała warstwa wypełnia dolinę otoczoną szczytami.", "Szary jednolity spód rozciąga się nad polem."];
  return <div className="ws-text ws-photos">
    <p>To dwie fotografie chmury Stratus z różnych miejsc i dni. Na której patrzysz na górną powierzchnię chmury?</p>
    <div className="ws-photo-pair" role="group" aria-label="Wybierz zdjęcie">
      {photos.map((item, index) => <button key={item.id} type="button" aria-pressed={selected === index}
        onClick={() => { choose(index); set(false); }}>
        <img src={item.src} alt={captions[index]} />
        <span>Zdjęcie {index === 0 ? "A" : "B"}{selected === index && <Check aria-hidden="true" />}</span>
      </button>)}
    </div>
    <button type="button" className="ws-primary" disabled={selected === null} onClick={() => set(true)}>Sprawdź zdjęcie</button>
    <div role="status">{verdict && <>
      <h3>{selected === 0 ? "Tak, to widok z góry." : "Na zdjęciu B widzisz spód."}</h3>
      <p>Na zdjęciu A z góry Vodno biel wypełnia dolinę. Na zdjęciu B ze Sterling chmura zasłania niebo nad polem. Zdjęcia nie podają dokładnej wysokości warstwy ani widzialności.</p>
      <p><LessonLink path="atlas/plansza/st" inline={inline}>Otwórz Stratus w Atlasie</LessonLink></p>
    </>}</div>
    <h3>Autorzy zdjęć</h3>
    {photos.map((item, index) => <p className="ws-meta" key={item.id}>
      {index === 0 ? "A" : "B"} · <Outside url={item.page}>{item.author} na Wikimedia Commons</Outside>
      {" · "}<Outside url="https://creativecommons.org/licenses/by-sa/4.0/">{item.license}</Outside>
    </p>)}
    <p className="ws-meta">Ujęcia w ćwiczeniu są ilustracjami. Tutaj oglądasz oryginalne fotografie z Atlasu.</p>
  </div>;
}

function Summary({ example, row }) {
  const outcome = grade(example, row.last);
  const first = grade(example, row.first);
  const label = outcome.correct ? "Trafny wybór i uzasadnienie." :
    outcome.choice ? "Wybór trafny. Wróć do uzasadnienia." :
    outcome.why ? "Dobre rozumowanie. Sprawdź sam wybór." : "Sprawdź obie części.";
  return <div className="ws-response" data-ok={outcome.correct}>
    <h2 tabIndex="-1" data-target="verdict">{label}</h2>
    <p><b>{example.decision.choices[example.decision.solution]}</b></p>
    <p>{example.explanation}</p>
    <Reveal title="Porównaj z Twoją odpowiedzią">
      <p>Twój wybór: {example.decision.choices[row.last.decision]}</p>
      <p>Twoje uzasadnienie: {example.reason.choices[row.last.reason]}</p>
      {!outcome.why && <p>Pasujące uzasadnienie: {example.reason.choices[example.reason.solution]}</p>}
    </Reveal>
    <p className="ws-meta">Pierwsza próba{row.first.help ? " ze wskazówką" : " bez wskazówki"}:
      {" "}{first.correct ? "obie części trafne" : first.choice || first.why ? "jedna część trafna" : "obie części do powtórki"}.
      {row.count > 1 && " Teraz powtórka " + (row.count - 1) + (row.last.help ? " ze wskazówką." : ".")}</p>
  </div>;
}

function Choices({ item, locked, handle, heading, confirm }) {
  const [selected, select] = useState(null);
  return <>
    <h2 data-target="list" tabIndex="-1">{heading}</h2>
    <div className="ws-choice-list" role="group" aria-label={locked ? "Uzasadnienie" : "Decyzja"}>
      {item.choices.map((option, i) => <button key={i} type="button" aria-pressed={selected === i} onClick={() => select(i)}>
        <span aria-hidden="true">{String.fromCharCode(i + 65)}</span>{option}</button>)}
    </div>
    <button type="button" className="ws-primary" onClick={() => handle(selected)} disabled={selected === null}>
      {confirm}<ArrowRight aria-hidden="true" /></button>
  </>;
}

export function Test({ topic, record, change, move, openHelp, next }) {
  const { current, trials } = record;
  const items = exercises[topic.id];
  const row = trials[current];
  const example = items[current];
  const locked = row.decision !== null;
  const result = score(record);
  const another = trials.findIndex(t => !t.done && !t.first);
  const missed = result.review.find(i => i !== current);
  function open(index, repeat = false) {
    const restored = { ...record, current: index };
    change(repeat ? changeTrial(restored, "again") : restored);
    move("question");
  }
  function commit(value) {
    change(changeTrial(record, locked ? "justify" : "decide", value));
    move(locked ? "verdict" : "list");
  }
  return <div className="ws-test">
    <div className="ws-brief">
      <div className="ws-progress">Przypadek {current + 1} z {trials.length}
        {row.count > 0 && !row.done ? " · powtórka" : ""}</div>
      <h1 data-target="question" tabIndex="-1">{example.question}</h1>
      <p>{example.data}</p>
      {locked && <p className="ws-commit">Twój wybór: <b>{example.decision.choices[row.decision]}</b></p>}
      <p className="ws-meta">Dane ćwiczeniowe. Najpierw decyzja, potem powód. Wynik poznasz po obu odpowiedziach.</p>
    </div>
    <section className="ws-decide" aria-label="Twoja próba">
      {!row.done ? <>
        <Choices key={example.key + String(locked)} locked={locked} item={locked ? example.reason : example.decision}
          heading={locked ? "2. Dlaczego?" : "1. Co wybierasz?"}
          handle={commit} confirm={locked ? "Sprawdź obie odpowiedzi" : "Zatwierdź i uzasadnij"} />
        {!row.help ? <button className="ws-link" type="button" onClick={openHelp}>
          <Lightbulb aria-hidden="true" />Wskazówka · oznaczy próbę jako wspomaganą
        </button> : <p className="ws-help"><b>Próba ze wskazówką.</b> {topic.rule}</p>}
      </> : <>
        <Summary example={example} row={row} />
        {another !== -1 ? <button className="ws-primary" type="button" onClick={() => open(another)}>
          Następny przypadek <ArrowRight aria-hidden="true" /></button> :
          missed !== undefined ? <button className="ws-primary" type="button" onClick={() => open(missed, true)}>Wróć do trudnej próby {missed + 1}</button> :
          <button type="button" className="ws-primary" onClick={next}>Następna warstwa <ArrowRight aria-hidden="true" /></button>}
        <button type="button" className="ws-link" onClick={() => open(current, true)}>
          <ArrowCounterClockwise aria-hidden="true" />Powtórz ten przypadek</button>
      </>}
    </section>
    <div className="ws-test-foot">
      <p><strong>Pierwsze próby:</strong> {result.answered} z {items.length}. Obie części trafne bez wskazówki: {result.independent}. Prób ze wskazówką: {result.help}.</p>
      <div className="ws-milestones" role="group" aria-label="Wybierz przypadek">
        {items.map((ex, index) => <button key={ex.key} aria-pressed={index === current} type="button"
          aria-label={"Przypadek " + (index + 1) + (trials[index].done ? ", zakończony" : "")}
          onClick={() => { if (current !== index) open(index); }}>{index + 1}
          {trials[index].done && <Check aria-hidden="true" />}</button>)}
      </div>
      {row.done && <p className="ws-meta">Powtórka nie zastępuje pierwszego wyniku.</p>}
    </div>
  </div>;
}
