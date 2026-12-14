import { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ArrowLeft, ArrowCounterClockwise, Check, CheckCircle, Circle, MapPin, MagnifyingGlassMinus, MagnifyingGlassPlus, Eye } from "@phosphor-icons/react";
import { Picture } from "../../src/sky-atlas/cechy/Picture.jsx";
import { PhotoCredit, fieldSource } from "../../src/sky-atlas/FieldPhoto.jsx";
import { Source } from "../../src/sky-atlas/Illustration.jsx";
import { stages } from "./routes.js";
import { completed, inspected, judge, nextTrip, revise, submit, summarize, tripState } from "./notes.js";
import { Back, Save, ZoomImage } from "./Shared.jsx";

function Trail({ trip, progress, jump }) {
  const { stage } = progress;
  const count = completed(progress);
  return <div className="tr-trail">
    <Back to="wyprawy">{trip.place}</Back>
    <nav aria-label="Etapy wyprawy">
      {stages.map((label, index) => <button key={label} onClick={() => jump(index)}
        aria-current={index === stage ? "step" : undefined} disabled={index > count}
        aria-label={label + (index < count ? ", gotowe" : "")}>
        <span>{index < count ? <Check size={16} weight="bold"/> : index + 1}</span>
        <b>{label}</b>
      </button>)}
    </nav>
    <span className="tr-count">{stage + 1} z {stages.length}</span>
  </div>;
}

function Title({ title, guide, result = false }) {
  return <div className="tr-instruction">
    <h1 className="tr-title">{title}</h1>
    <p className={result ? "tr-result" : undefined}>{guide}</p>
  </div>;
}

// A control below a tall illustration can move the changed detail out of sight.
function showBoard(board) {
  if (board.current.getBoundingClientRect().top < 0) {
    board.current.scrollIntoView({ block: "start", behavior: "instant" });
  }
}

function Sheets({ trip, progress, change, jump, ...props }) {
  const { selected, focus } = progress;
  const example = trip.sheets[selected];
  const { plate, clues } = example;
  const point = focus[selected];
  const clue = clues[point];
  const done = completed(progress) > 0;
  const board = useRef(null);
  const switchTo = i => {
    change({ ...progress, selected: i });
    showBoard(board);
  };
  const choose = i => {
    change(inspected(progress, selected, i));
    showBoard(board);
  };
  return <>
    <Title title={trip.prompt} guide={trip.watch}/>
    <div className="tr-work">
      <div ref={board}>
        <div className="tr-switch" role="group" aria-label="Przełącz ilustrację">
          {trip.sheets.map(({ plate: p }, i) => <button key={p.key} aria-pressed={i === selected} onClick={() => switchTo(i)}>
            {focus[i] !== null && <Check size={17} weight="bold"/>}{p.cloud.name}
          </button>)}
        </div>
        <div className="felt"><div className="shape-study">
          <Picture example={example} actual={false} focus={point} visible choose={choose}/>
        </div></div>
      </div>
      <div className="tr-side">
        <p className="tr-kicker">Ilustracja {selected + 1} z 2</p>
        <h2 className="tr-caption">{plate.name}</h2>
        <div className="tr-cues" role="group" aria-label="Cechy na ilustracji">
          {clues.map((c, i) => <button key={c.title} aria-pressed={point === i} onClick={() => choose(i)}>
            <b>{i + 1}</b>{c.title}
          </button>)}
        </div>
        <div className="tr-read" role="status">{clue ? <p>{clue.drawing.text}</p>
          : <p>Wybierz numer na ilustracji albo nazwę cechy. Przyjrzyj się co najmniej jednej cesze na każdej planszy.</p>}</div>
        {done && <p className="tr-finding">{trip.contrast}</p>}
        {done ? <button className="tr-btn" onClick={() => jump(1)}>Sprawdź na zdjęciu <ArrowRight size={20}/></button>
          : clue ? <button className="tr-btn" onClick={() => switchTo(1 - selected)}>
            Obejrzyj {trip.sheets[1 - selected].plate.cloud.name} <ArrowRight size={20}/></button>
          : <button className="tr-btn" onClick={() => choose(trip.cues[selected])}><Eye size={21}/>Pokaż ważny szczegół</button>}
        <div className="tr-pair">
          <Source plate={plate}/><Save item={"plansza/" + plate.key} {...props}/>
        </div>
      </div>
    </div>
  </>;
}

function Locate({ trip, progress, change, jump, ...props }) {
  const example = trip.sheets[trip.practice];
  const key = trip.cues[trip.practice];
  const [detail, focus] = useState(key);
  const [zoom, enlarge] = useState(false);
  const { compared, mark } = progress;
  const { photo } = example.clues[detail];
  const board = useRef(null);
  const choose = i => {
    focus(i);
    showBoard(board);
  };
  return <>
    <Title title={trip.exercise} guide={example.clues[key].photo.task}/>
    <div className="tr-work">
      <div className="felt" ref={board}>
        <div className="shape-study">
          <Picture actual example={example} focus={detail} choose={choose} visible={compared}
            trying={!compared} mark={mark} onMark={position => change({ ...progress, mark: position })} zoom={zoom}>
            {compared && !zoom && <div className="shape-legend" data-line={!!photo.line}>
              <span>Twój punkt</span><span>Przykład z atlasu</span>
            </div>}
          </Picture>
        </div>
      </div>
      <div className="tr-side">
        {compared ? <>
          <span className="tr-kicker">Porównanie z atlasem</span>
          <h2 className="tr-caption">{example.plate.name}</h2>
          <div className="tr-cues" role="group" aria-label="Na co patrzeć na zdjęciu">
            {example.clues.map((c, i) => <button key={i} onClick={() => choose(i)} aria-pressed={detail === i}>
              <b>{i + 1}</b>{c.title}
            </button>)}
          </div>
          <p role="status">{photo.text}</p>
          <p className="tr-hint">Atlas wskazuje jedno z możliwych miejsc. Porównaj ten kształt z tym, co widać przy Twoim punkcie.</p>
          <button className="tr-link" aria-pressed={zoom} onClick={() => { enlarge(!zoom); showBoard(board); }}>
            {zoom ? <MagnifyingGlassMinus size={20}/> : <MagnifyingGlassPlus size={20}/>}
            {zoom ? "Pokaż cały kadr" : "Przybliż szczegół"}
          </button>
          <button className="tr-btn" onClick={() => jump(2)}>Rozpoznaj nowy kadr <ArrowRight size={20}/></button>
          <div className="tr-pair">
            <Source plate={example.plate}/><Save item={"plansza/" + example.plate.key} {...props}/>
          </div>
        </> : <>
          <span className="tr-kicker"><MapPin size={20}/> Obserwacja</span>
          <h2 className="tr-caption">Postaw punkt na zdjęciu</h2>
          <p>Dotknij wybranego miejsca. Możesz przesunąć punkt kolejnym dotknięciem albo strzałkami na klawiaturze.</p>
          <p role="status" className="tr-hint">{mark ? "Zaznaczono: " + Math.round(mark[0]) + "% od lewej, " + Math.round(mark[1]) + "% od góry." : "Jeszcze nie ma zaznaczenia."}</p>
          <button className="tr-btn" disabled={!mark} onClick={() => { change({ ...progress, compared: true }); showBoard(board); }}>Porównaj z atlasem <ArrowRight size={20}/></button>
        </>}
        <button className="tr-link" onClick={() => jump(0)}><ArrowLeft size={18}/>Wróć do ilustracji</button>
      </div>
    </div>
  </>;
}

function Options({ label, items, onSelect, value, compact }) {
  return <fieldset className="tr-options">
    <legend className={compact ? "tr-pick" : undefined}>{label}</legend>
    {items.map(({ id, text }) => <button key={id} aria-pressed={id === value} onClick={() => onSelect(id)}>
      {id === value ? <CheckCircle size={23} weight="fill" /> : <Circle size={23} />}{text}
    </button>)}
  </fieldset>;
}

function verdict({ right, name, evidence }) {
  if (right) return "Zgadzają się rodzaj i cecha.";
  if (name) return "Rodzaj się zgadza. Przyjrzyj się zaznaczonej cesze.";
  if (evidence) return "Dobrze widzisz cechę. Pasuje tu jednak inny rodzaj.";
  return "Porównaj jeszcze raz rodzaj i cechę.";
}

function Feedback({ trip, check, answer, retry, advance, right, ...props }) {
  const chosen = trip.choices.find(c => c.id === answer.last.name);
  return <>
    <p><strong>{check.note}. </strong>{check.detail}</p>
    {!right && <div className="tr-response">
      <strong>Twój wybór: {chosen.name}</strong>
      <p>{check.reasons[answer.last.reason]}</p>
    </div>}
    {answer.first && !judge(check, answer.first).right && right && <p className="tr-hint">Po powtórce. Pierwsza odpowiedź zostaje w notesie.</p>}
    <button className="tr-btn" onClick={advance}>{check === trip.checks[0] ? "Drugi kadr" : "Zbierz wnioski"}<ArrowRight size={19}/></button>
    <div className="tr-pair">
      <button className="tr-link" onClick={retry}><ArrowCounterClockwise size={19}/>Powtórz kadr</button>
      <Save item={"plansza/" + check.sheet.key} {...props}/>
    </div>
    <div className="tr-pair">
      <Source plate={check.sheet}/>
      <a className="tr-link" href={"#/atlas/plansza/" + check.sheet.key}>Ilustracja <ArrowRight size={17}/></a>
    </div>
  </>;
}

function Identify({ trip, progress, change, jump, ...props }) {
  const { stage, answers } = progress;
  const index = stage - 2;
  const check = trip.checks[index];
  const answer = answers[index];
  const { draft, retry, last } = answer;
  const result = last && !retry;
  const [ready, loaded] = useState(false);
  const [hint, showHint] = useState(true);
  const nameStep = !answer.choosingClue;
  const outcome = result ? judge(check, last) : null;
  const { photo, spot } = check;
  const [x, y, w, h] = spot;
  const ref = useRef(null);
  const action = useRef(null);
  function selectDraft(draft) {
    put({ ...answer, draft });
    if (action.current.getBoundingClientRect().bottom > window.innerHeight - 80) {
      action.current.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }
  function put(next) {
    change({ ...progress, answers: answers.map((a, i) => i === index ? next : a) });
  }
  function reset() {
    showHint(true);
    put(revise(answer));
  }
  useLayoutEffect(() => {
    ref.current.focus({ preventScroll: true });
    if (result || nameStep || window.innerWidth > 800) window.scrollTo({ top: 0, behavior: "instant" });
    else ref.current.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [result, nameStep]);
  return <>
    <Title title={result ? check.sheet.cloud.name : "Jaka to chmura?"} guide={result ? verdict(outcome) : check.look} result={result}/>
    <div className="tr-work tr-check">
      <figure>
        <ZoomImage src={fieldSource(photo)} size={check.size} label="Powiększ zdjęcie" title={"Kadr " + (index + 1)} loaded={loaded}
          alt={result ? photo.note : "Zdjęcie do samodzielnego rozpoznania. " + check.look}>
          {result && hint && <span className="tr-outline" style={{ left: (x - w / 2) + "%", top: (y - h / 2) + "%", width: w + "%", height: h + "%" }} />}
        </ZoomImage>
        <PhotoCredit className="tr-credit" photo={photo} original={!!result}/>
        {result && <button className="tr-link" aria-pressed={hint} onClick={() => showHint(!hint)}>
          <Eye size={19}/>{hint ? "Ukryj zaznaczenie" : "Pokaż szczegół na zdjęciu"}
        </button>}
      </figure>
      <div className="tr-side" ref={ref} tabIndex={-1} role="group" aria-label={result ? check.sheet.cloud.name + ". " + verdict(outcome) : nameStep ? "Wybierz rodzaj" : "Uzasadnij wybór"}>
        {result ? <Feedback {...props} trip={trip} check={check} answer={answer} right={outcome.right} retry={reset} advance={() => jump(stage + 1)}/> : <>
          {!nameStep && <button className="tr-link tr-amend" onClick={() => put({ ...answer, choosingClue: false })}>
            <ArrowLeft size={18}/>Zmień wybór: {trip.choices.find(c => c.id === draft.name).name}
          </button>}
          {nameStep ? <Options compact label={(retry ? "Powtórka" : "Kadr " + (index + 1) + " z 2") + " · Wybierz rodzaj"} items={trip.choices.map(c => ({ id: c.id, text: c.name }))}
            value={draft.name} onSelect={name => selectDraft({ name, reason: null })}/>
          : <Options label="Po czym ją poznajesz?" items={check.reasons.map((text, id) => ({ id, text }))}
            value={draft.reason} onSelect={reason => selectDraft({ ...draft, reason })}/>}
          <button ref={action} className="tr-btn" disabled={!ready || (nameStep ? !draft.name : draft.reason === null)}
            onClick={() => put(nameStep ? { ...answer, choosingClue: true } : submit(answer))}>
            {nameStep ? "Wybierz cechę" : "Sprawdź odpowiedź"} <ArrowRight size={19}/>
          </button>
          {retry && <button className="tr-link" onClick={() => put({ ...answer, retry: false, choosingClue: false, draft: last })}>Wróć do wyniku</button>}
        </>}
      </div>
    </div>
  </>;
}

function Findings({ trip, progress, jump, retry, journal, routes, reading }) {
  const { first, rows, repeat } = summarize(trip, progress);
  const next = nextTrip(trip, journal.trips, routes);
  return <div className="tr-finish">
    <div>
      <span className="tr-kicker">Wnioski z wyprawy</span>
      <h1 className="tr-title">{trip.title}</h1>
      <p className="tr-lead">{trip.contrast}</p>
      <p className="tr-finding">{trip.limit}</p>
      {trip.source && <p><a className="tr-link" href={trip.source} target="_blank" rel="noreferrer">Porównanie w atlasie WMO <ArrowRight size={17}/></a></p>}
      <a className="tr-link" href={"#/atlas/zestaw/" + trip.pair.join(",")}>Porównaj plansze suwakiem <ArrowRight size={17}/></a>
      {reading && <a className="tr-row" href={reading.href}>
        <span><span className="tr-kicker">Z kursu · {reading.module.number}.{reading.chapter.number}</span>
          <strong>{reading.chapter.title}</strong></span>
        <ArrowRight size={20}/>
      </a>}
    </div>
    <div>
      <h2 className="tr-caption">Za pierwszym razem: {first} z 2</h2>
      <p className="tr-hint">Liczą się razem rodzaj chmury i właściwa cecha.</p>
      {rows.map(({ check, first, last, i }) => <button className="tr-row" key={check.id} onClick={() => jump(i + 2)}>
        <img alt="" src={fieldSource(check.photo)}/>
        <span><strong>{check.sheet.cloud.name}</strong><small>{last ? first ? "Trafnie" : "Po powtórce" : "Do powtórki"} · {check.note}</small></span>
        <ArrowRight size={20}/>
      </button>)}
      <div className="tr-actions">
        {repeat.length > 0 && <button className="tr-btn" onClick={() => retry(repeat[0].i)}>Powtórz kadr {repeat[0].i + 1}<ArrowCounterClockwise size={19}/></button>}
        {next && <a className={repeat.length ? "tr-link" : "tr-btn"} href={"#/wyprawa/" + next.id}>{next.place}<ArrowRight size={19}/></a>}
        <a className={next || repeat.length ? "tr-link" : "tr-btn"} href="#/notes">{next ? "Notes" : "Zobacz wszystkie wyniki"} <ArrowRight size={17}/></a>
        <button className="tr-link" onClick={() => jump(0)}>Wróć do ilustracji <ArrowCounterClockwise size={17}/></button>
      </div>
    </div>
  </div>;
}

export default function Journey({ trip, journal, update, routes, reading }) {
  const progress = journal.trips[trip.id] || tripState(trip);
  const { stage } = progress;
  const section = useRef(null);
  const change = state => update(prev => ({ ...prev, active: trip.id, trips: { ...prev.trips, [trip.id]: state } }));
  const jump = index => change({ ...progress, stage: index });
  const retry = index => change({ ...progress, stage: index + 2, answers: progress.answers.map((a, i) => i === index ? revise(a) : a) });
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (stage !== 2 && stage !== 3) section.current.focus({ preventScroll: true });
  }, [stage]);
  const Step = [Sheets, Locate, Identify, Identify, Findings][stage];
  return <div className="tr-journey">
    <Trail trip={trip} progress={progress} jump={jump}/>
    <section ref={section} tabIndex={-1} aria-label={stages[stage]}>
      <Step key={stage} {...{ trip, progress, change, jump, retry, journal, update, routes, reading }}/>
    </section>
  </div>;
}
