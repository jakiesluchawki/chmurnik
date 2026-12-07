import { useId, useLayoutEffect, useRef } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Check, CheckCircle, EnvelopeSimple, Question, X, XCircle,
} from "@phosphor-icons/react";
import { labArt } from "../art.js";
import {
  activeCards, checkStamp, deal, getStamps, keepStamps, stampKey, stampUpdate, verdicts,
} from "./stamps.js";
import { usePractice } from "./usePractice.js";
import ReportChoices, { Choice } from "./ReportChoices.jsx";
import "./stamps.css";

const stationHref = "#/laboratorium/metar";
const icons = { yes: Check, no: X, open: Question };
const labels = Object.entries(verdicts);

export function StampLink({ onClick }) {
  const book = getStamps();
  const { entries, index, draft } = book.retry || book.first;
  const count = activeCards(book).length;
  return <a className="met-game stamp-invite" href={stationHref + "/stemple"} onClick={onClick}>
    <img alt="" src={labArt("stempel")} width="100" height="100" />
    <div><h2>Co wiesz na pewno?</h2>
      <p>{index === count ? "Zobacz wynik i otwórz nowy zestaw."
        : entries.length || draft.mark || draft.token || book.retry ? "Wróć do " + (book.retry ? "powtórki" : "gry") + " · kartka " + (index + 1) + "/" + count
        : "Przybij pieczątkę. Kiedy meldunek potwierdza notatkę, a kiedy brakuje danych?"}</p></div>
    <ArrowRight weight="bold" />
  </a>;
}

function StampNote({ task, mark, locked }) {
  return <section className="stamp-note">
    <h1 tabIndex={-1}>Co wiesz na pewno?</h1>
    <div className="stamp-paper">
      <div>
        <span><span className="stamp-origin">Notatka · </span>{task.groups[0]}</span>
        {mark && <strong key={mark} data-ink={mark} aria-hidden="true">{verdicts[mark]}</strong>}
        <img key={mark || "blank"} data-press={!!mark && !locked} src={labArt("stempel")} width="110" height="110" alt="" />
      </div>
      <p>{task.claim}</p>
    </div>
  </section>;
}

function StampBoard({ task, draft, dispatch }) {
  const name = useId();
  return <section className="met-board stamp-board" aria-label="Twoja odpowiedź">
    <p className="stamp-caption"><span className="lab-kicker">METAR szkoleniowy</span> Wskaż fragment.</p>
    <ReportChoices label="Fragment depeszy" codes={task.groups} selected={draft.token}
      onChange={code => dispatch("mark", code)} />
    <p>Czy depesza potwierdza notatkę?</p>
    <div className="stamp-options" role="radiogroup" aria-label="Pieczątka">
      {labels.map(([mark, label]) => {
        const Icon = icons[mark];
        return <Choice key={mark} name={name} value={mark} checked={draft.mark === mark} ink={mark}
          onChange={value => dispatch("stamp", value)}><Icon weight="bold" aria-hidden="true" />{label}</Choice>;
      })}
    </div>
    <button className="lab-primary" disabled={!draft.token || !draft.mark} onClick={() => dispatch("commit")}>
      {draft.token && draft.mark ? <>Sprawdź parę <ArrowRight /></>
        : draft.mark ? "Wskaż fragment" : draft.token ? "Wybierz pieczątkę" : "Wskaż fragment i wybierz pieczątkę"}
    </button>
    <small>Wybierz „Nie”, gdy meldunek przeczy notatce. „Nie wiadomo” oznacza, że nie da się tego ustalić.</small>
  </section>;
}

function StampResult({ task, entry, last, dispatch }) {
  const { right, verdict, evidence } = checkStamp(task, entry);
  return <section className="met-result" data-ok={right}>
    <h2 tabIndex={-1}>{right ? "Pieczątka i fragment pasują" : verdict ? "Dobra pieczątka, inny fragment" :
      evidence ? "Dobry fragment, inna pieczątka" : "Sprawdź oba wybory"}</h2>
    <div className="met-solution"><strong>{task.token}</strong><ArrowRight /><strong>{verdicts[task.mark]}</strong></div>
    <p>{task.why}</p>
    <small>Twój wybór: {entry.token} · {verdicts[entry.mark]}</small>
    <button className="lab-primary" onClick={() => dispatch("next")}>
      {last ? "Zobacz wynik" : "Następna kartka"} <ArrowRight />
    </button>
  </section>;
}

function tally(cards, packet) {
  return cards.map((task, i) => ({ task, entry: packet.entries[i], ...checkStamp(task, packet.entries[i]) }));
}

function Receipt({ rows, title }) {
  return <div className="met-log">
    <h2>{title}</h2>
    {rows.map(({ task, entry, right }) => <details key={task.id}>
      <summary>
        {right ? <CheckCircle weight="fill" /> : <XCircle weight="fill" data-wrong="true" />}
        <span>{task.token}<small>{right ? "Para trafiona" : "Sprawdź wyjaśnienie"}</small></span>
        <strong>{verdicts[task.mark]}</strong>
      </summary>
      <p>„{task.claim}”</p>
      <p>Twój wybór: {entry.token} · {verdicts[entry.mark]}.</p>
      <p>{task.why}</p>
    </details>)}
  </div>;
}

function StampSummary({ cards, book, dispatch }) {
  const first = tally(deal(book.series), book.first);
  const rows = book.retry ? tally(cards, book.retry) : first;
  const missed = rows.filter(row => !row.right).length;
  return <section className="met-summary stamp-summary">
    <div>
      <img src={labArt("stempel")} width="110" height="110" alt="" />
      <span className="lab-kicker">Co wiesz na pewno? · {book.retry ? "powtórka" : "zestaw " + (book.series + 1)}</span>
      <h1 tabIndex={-1}>{missed ? "Koniec rundy" : "Wszystkie pary trafione!"}</h1>
      <div className="det-score">
        <p>Pieczątki <strong>{rows.filter(row => row.verdict).length}/{cards.length}</strong></p>
        <p>Fragmenty <strong>{rows.filter(row => row.evidence).length}/{cards.length}</strong></p>
      </div>
      {book.retry && <p>W pierwszej rundzie: {first.filter(row => row.right).length}/{first.length} trafnych par. Powtórkę liczymy osobno.</p>}
      <div className="met-actions">
        {!book.retry && missed > 0 && <button className="lab-primary" onClick={() => dispatch("retry")}>
          Sprawdź te same zapisy z innymi zdaniami ({missed}) <ArrowRight />
        </button>}
        <button className={!book.retry && missed ? "met-quiet" : "lab-primary"} onClick={() => dispatch("again")}>
          Nowe rozdanie <ArrowRight />
        </button>
        <a className="lab-text" href={stationHref}>Wróć na stację</a>
      </div>
    </div>
    <div className="stamp-history">
      {book.retry && <Receipt rows={rows} title="Po powtórce" />}
      <Receipt rows={first} title="Pierwsze odpowiedzi" />
    </div>
  </section>;
}

export default function StampGame({ children }) {
  const [book, dispatch, durable] = usePractice(stampKey, getStamps, keepStamps, stampUpdate);
  const { index, entries, draft } = book.retry || book.first;
  const cards = activeCards(book);
  const task = cards[index];
  const entry = entries[index];
  const root = useRef(null);
  useLayoutEffect(() => {
    root.current.querySelector(entry ? ".met-result h2" : "h1")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [index, !!entry, book.series, !!book.retry]);
  return <main className="lab lab-station met-station stamp-game" ref={root}>
    <nav className="lab-top" aria-label="Co wiesz na pewno?">
      <a href={stationHref}><ArrowLeft />Stacja METAR</a>
      <a href="#/laboratorium">Laboratorium <ArrowUpRight /></a>
    </nav>
    {!durable && <p className="lab-storage" role="status">Nie można zapisać wyniku. Postęp zostanie tylko do przeładowania strony.</p>}
    {!task ? <StampSummary cards={cards} book={book} dispatch={dispatch} /> : <>
      <div className="met-progress">
        <span>{book.retry ? "Powtórka · " : ""}Kartka {index + 1}/{cards.length}</span>
        <div className="det-stamps" aria-hidden="true">
          {cards.map((item, i) => entries[i] ? checkStamp(item, entries[i]).right
            ? <CheckCircle key={i} weight="fill" /> : <XCircle key={i} weight="fill" />
            : <EnvelopeSimple key={i} weight={i === index ? "fill" : "regular"} />)}
        </div>
      </div>
      <div className="met-layout" key={task.id}>
        <StampNote task={task} mark={entry ? task.mark : draft.mark} locked={!!entry} />
        {entry ? <StampResult task={task} entry={entry} last={index === cards.length - 1} dispatch={dispatch} />
          : <StampBoard task={task} draft={draft} dispatch={dispatch} />}
      </div>
    </>}
    {children}
  </main>;
}
