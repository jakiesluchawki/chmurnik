import React, { useId, useRef, useState } from "react";
import { ArrowRight, CheckCircle } from "@phosphor-icons/react";
import { session } from "../pages-nowy/vault.js";
import { makeChecks } from "./checks.js";
import { keyForCase, matches, readChecks, recordCheck, checkSummary, reviewCases } from "./attempts.js";
import { exerciseIds, address, exercises } from "./training.js";
import "./check.css";

const en = __SPECIES_EN__;
const tr = (pl, english) => en ? english : pl;
const bank = makeChecks(en);
const firstResult = (item, first) => {
  const ok = matches(item, first);
  if (first.helped) return ok ? tr("Trafna z podpowiedzią", "Correct with a hint") : tr("Nietrafna z podpowiedzią", "Incorrect with a hint");
  return ok ? tr("Trafna bez podpowiedzi", "Correct without a hint") : tr("Nietrafna bez podpowiedzi", "Incorrect without a hint");
};

export function CheckTotals() {
  const rows = readChecks(session);
  const counts = checkSummary(rows, bank);
  if (!counts.tried) return null;
  const total = exerciseIds.reduce((sum,id)=>sum+bank[id].length,0);
  const queue = reviewCases(rows, bank);
  const causes = {
    decision:tr("Błąd we wniosku", "Missed the conclusion"),
    evidence:tr("Błąd w uzasadnieniu", "Missed the evidence"),
    both:tr("Błąd we wniosku i uzasadnieniu", "Missed both parts"),
    hint:tr("Z podpowiedzią", "Used a hint"),
  };
  return <>
    <p className="wx-totals">{tr("Rozwiązane przypadki", "Cases solved")} <b>{counts.solved}/{total}</b><br/>
      {tr("Za pierwszym razem bez pomocy", "Correct first time without a hint")} <b>{counts.independent}/{counts.tried}</b></p>
    {queue.length > 0 && <details className="wx-review">
      <summary>{tr("Warto powtórzyć", "Worth another look")} · {queue.length}</summary>
      <p>{tr("Tu przydała się podpowiedź lub poprawka. Możesz wrócić do każdego przypadku. Zachowamy wynik pierwszej próby.",
        "You used a hint or missed part of the answer. You can try any of these cases again. Your first score stays the same.")}</p>
      {queue.map(({key,id,index,issue,passed})=>
        <a key={key} href={address(id)+"/sprawdz"+(index?"/2":"")}>
          <span>{exercises[id][en?1:0]} · {tr("przypadek ", "case ")}{index+1}
            <small>{causes[issue]} · {passed ? tr("rozwiązany", "solved") : tr("spróbuj ponownie", "try again")}</small>
          </span><ArrowRight size={17}/>
        </a>)}
    </details>}
  </>;
}

function Choices({title, labels, selected, pick, locked}) {
  const name = useId();
  return <fieldset className="wx-choices" disabled={locked}>
    <legend>{title}</legend>
    {labels.map((text, index) => <label key={index} data-selected={selected === index}>
      <input type="radio" name={name} value={index} checked={selected === index} onChange={() => pick(index)}/>
      <span>{text}</span>
    </label>)}
  </fieldset>;
}

function Case({item, row, save, renderImage, children, goNext, nextTitle, exit}) {
  const [answer, choose] = useState(null);
  const [reason, explain] = useState(null);
  const [done, finish] = useState(false);
  const [help, show] = useState(false);
  const start = useRef(null), feedback = useRef(null);
  const ready = answer !== null && reason !== null;
  const correct = matches(item, { answer, reason });
  const focus = ref => requestAnimationFrame(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  });

  function submit(event) {
    event.preventDefault();
    if (done || !ready) return;
    save({ answer, reason });
    finish(true);
    focus(feedback);
  }
  function again() {
    choose(null);
    explain(null);
    finish(false);
    show(false);
    focus(start);
  }
  const decisionRight = item.answer === answer;
  const reasonRight = item.reason === reason;
  return <form className="wx-check-body" onSubmit={submit}>
    <div className="wx-observation" tabIndex={-1} ref={start}>
      {row?.first && !done && <strong>{tr("Kolejna próba · pierwsza odpowiedź pozostaje zapisana", "Repeat case · your first answer stands")}</strong>}
      <p>{item.scene}</p>
      {item.art && <div className="wx-mystery">
        {item.art.map((image, i) => <figure key={image}>
          <img src={renderImage(image)} alt={item.alt[i]}/>
          <figcaption>{i ? "B" : "A"}</figcaption>
        </figure>)}
      </div>}
      {item.data && <div className="wx-readings" dir="ltr">
        {item.data.map(line => <code key={line}>{line}</code>)}
      </div>}
      {item.compass && renderImage(item.compass)}
    </div>
    <div className="wx-commit">
      <Choices title={item.ask} labels={item.choices} selected={answer} pick={choose} locked={done}/>
      <Choices title={tr("Co przemawia za tym wyborem?", "What supports your answer?")} labels={item.reasons}
        selected={reason} pick={explain} locked={done}/>
      {!done && <>
        <div className="wx-check-actions">
          <button type="submit" className="wx-send" disabled={!ready}>{tr("Sprawdź obie odpowiedzi", "Check both answers")}</button>
          {!help && <button type="button" className="wx-hint" onClick={() => { save("hint"); show(true); }}>{tr("Podpowiedź", "Show hint")}</button>}
        </div>
        <div role="status">{help ? <p>{item.hint}</p> : !ready && <small>{tr("Wybierz wniosek i uzasadnienie.", "Choose an answer and a reason.")}</small>}</div>
        {row?.helped && !row.first && <small>{tr("Ta próba uwzględni podpowiedź.", "This attempt counts as assisted.")}</small>}
      </>}
      {done && <section className="wx-feedback" ref={feedback} tabIndex={-1}>
        <strong>{correct ? tr("Obie odpowiedzi są trafne.", "Both answers are correct.") :
          decisionRight ? tr("Trafny wniosek. Sprawdź uzasadnienie.", "Correct conclusion. Check your reasoning.") :
          reasonRight ? tr("Dobre uzasadnienie. Sprawdź wniosek.", "Good reasoning. Check your conclusion.") :
            tr("Przyjrzyj się obu odpowiedziom.", "Review both answers.")}</strong>
        <p>{item.explanation}</p>
        {row?.first && <details>
          <summary>{tr("Pierwsza próba", "First attempt")} · {firstResult(item, row.first)}</summary>
          <p>{item.choices[row.first.answer]} · {item.reasons[row.first.reason]}</p>
          <small>{tr("Liczba prób", "Attempts")} · {row.count}</small>
        </details>}
        <div className="wx-check-actions">
          {exit ? <a className="wx-send" href={exit.href}>{exit.label} <ArrowRight size={17}/></a> :
            <button type="button" className="wx-send" onClick={goNext}>{nextTitle} <ArrowRight size={17}/></button>}
          <button type="button" className="wx-hint" onClick={again}>{tr("Powtórz", "Try again")}</button>
        </div>
        {item.more && <a className="sp-link" href={item.more}>{tr("Obejrzyj szczegóły w atlasie", "See the details in the atlas")} <ArrowRight size={17}/></a>}
        {children}
      </section>}
    </div>
  </form>;
}

export function Check({id, renderImage, onSolve, children, caseNumber, navigate, exit}) {
  const [rows, update] = useState(() => readChecks(session));
  const index = caseNumber === "2" ? 1 : 0;
  const complete = bank[id].every((_, i) => rows[keyForCase(id,i)]?.passed);
  const header = useRef(null);
  const key = keyForCase(id, index);
  const item = bank[id][index];
  function save(selection) {
    update(recordCheck(session, rows, key, item, selection));
    if (matches(item, selection)) onSolve?.(id);
  }
  const label = i => tr("Przypadek ", "Case ") + (i + 1);
  function change(i) {
    const root = id === "clouds" ? "atlas/gatunki/abc" : "atlas/trening/" + id;
    navigate(root + "/sprawdz" + (i ? "/2" : ""), {replace:true});
    requestAnimationFrame(() => {
      header.current?.focus({ preventScroll: true });
      header.current?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }
  return <section className="wx-check">
    <div className="sp-points" ref={header} tabIndex={-1} role="group" aria-label={tr("Wybierz przypadek", "Choose a case")}>
      {bank[id].map((_, i) => <button key={i} aria-pressed={i === index} onClick={() => i !== index && change(i)}>
        {rows[keyForCase(id, i)]?.passed && <CheckCircle size={17} aria-label={tr("Rozwiązany", "Solved")}/>}
        {label(i)}
      </button>)}
    </div>
    <Case key={key} item={item} row={rows[key]} save={save} renderImage={renderImage}
      goNext={() => change(1-index)} exit={complete ? exit : null}
      nextTitle={index === 0 ? tr("Drugi przypadek", "Next case") : tr("Pierwszy przypadek", "First case")}>{children}</Case>
  </section>;
}
