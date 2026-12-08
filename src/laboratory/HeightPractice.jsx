import { useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle } from "@phosphor-icons/react";
import { labArt } from "./art.js";
import { checkHeights, heightCases, keepSheet, readSheet } from "./height-practice.js";

export default function HeightPractice({ lesson, reflection, children }) {
  const [cases] = useState(heightCases[lesson]);
  const [sheet, setSheet] = useState(() => readSheet(lesson, cases));
  const { results, repeat, first, feedback, draft } = sheet;
  const card = useRef(null);
  const interacting = useRef(false);
  const id = useId();
  const index = results.length;
  const task = cases[index];
  const last = index === cases.length - 1;
  const revealed = feedback?.correct || feedback?.assisted;
  const error = key => feedback?.field === key ? feedback.incomplete : feedback?.errors?.[key];

  useLayoutEffect(() => {
    if (!interacting.current || !feedback) return;
    const root = card.current;
    const target = root.querySelector(".height-solution, :checked[aria-invalid=true]") || root.querySelector("[aria-invalid=true]");
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: target.offsetHeight > window.innerHeight - 160 ? "start" : "center" });
  }, [feedback]);

  useLayoutEffect(() => {
    if (!interacting.current) return;
    card.current.focus({ preventScroll: true });
    card.current.scrollIntoView({ block: "start" });
  }, [index, repeat]);

  function update(patch) {
    interacting.current = true;
    const state = { ...sheet, ...patch };
    keepSheet(lesson, state);
    setSheet(state);
  }

  function answer(event) {
    const form = new FormData(event.currentTarget);
    return { choice: form.get("choice"), values: form.getAll("height") };
  }

  function submit(event) {
    event.preventDefault();
    const draft = answer(event);
    const result = checkHeights(task, draft.choice, draft.values);
    update({ draft, first: first || (result.incomplete ? null : result), feedback: result });
  }

  function next() {
    update({ repeat: repeat || last, results: last ? [] : [...results, first], first: null, feedback: null, draft: null });
  }

  return <section className="height-card" ref={card} tabIndex={-1} aria-labelledby={id}>
    <div className="height-brief">
      <header>
        <img src={labArt(task.report ? "lotnisko" : "wysokosc")} alt="" loading="lazy" />
        <strong id={id}>{repeat ? "Powtórka" : "Przykład"} {index + 1} z {cases.length}</strong>
        <span aria-hidden="true">{cases.map((_, i) => <i key={i} data-step={i <= index} />)}</span>
      </header>
      {task.report
        ? <p>Szkoleniowy METAR<strong className="height-report">{task.report}</strong></p>
        : <p>Załóż, że poziom 850 hPa leży na <strong>{task.level} m MSL</strong>. Oblicz jego wysokość nad gruntem w obu miejscach.</p>}
    </div>
    {!revealed ? <form key={index} onSubmit={submit} onChange={event => update({ draft: answer(event), feedback: null })}>
      <fieldset>
        <legend>{task.question}</legend>
        <div className="height-options">
          {task.options.map(option => <label key={option}>
            <input type="radio" name="choice" value={option} defaultChecked={draft?.choice === option} aria-required="true"
              aria-invalid={Boolean(error("choice"))} aria-describedby={error("choice") ? id + "-choice" : undefined} />
            <span>{option}</span>
          </label>)}
        </div>
        {error("choice") && <span className="height-hint" id={id + "-choice"}>{error("choice")}</span>}
      </fieldset>
      <div className="height-fields">
        {task.fields.map(({ label, elevation }, i) => <div key={label}>
          <label htmlFor={id + i}>{label}{elevation != null && <> · {elevation} m MSL</>}</label>
          <div>
            <input type="text" name="height" id={id + i} inputMode="numeric" autoComplete="off" defaultValue={draft?.values[i] ?? ""}
              aria-required="true" aria-invalid={Boolean(error(String(i)))}
              aria-describedby={id + "-unit" + i + (error(String(i)) ? " " + id + "-hint" + i : "")} />
            <span id={id + "-unit" + i}>{task.unit}</span>
          </div>
          {error(String(i)) && <span className="height-hint" id={id + "-hint" + i}>{error(String(i))}</span>}
        </div>)}
      </div>
      <div className="height-actions">
        <button type="submit">{first ? "Sprawdź poprawkę" : "Sprawdź wynik"}</button>
        <button type="button" onClick={() => update({ feedback: { assisted: true } })}>Pokaż rozwiązanie</button>
      </div>
    </form> : <div>
      <div className="height-solution" tabIndex={-1}>
        <strong>{feedback.assisted ? "Rozwiązanie z pomocą" : <>
          <CheckCircle size={22} weight="fill" aria-hidden="true" />
          {first.correct ? "Dobrze za pierwszym razem" : "Teraz się zgadza"}
        </>}</strong>
        <p>{task.calculation} {task.explanation}</p>
        {first && !first.correct && <p>Pierwsza próba: {first.choice} · {first.values.join(" i ")} {task.unit}.</p>}
        {last && <p>{repeat ? "Powtórka" : "Ta seria"} · Samodzielnie za pierwszym razem: <strong>
          {[...results, first].filter(entry => entry?.correct).length} z {cases.length}</strong>.</p>}
        <p><strong>Do przemyślenia:</strong> {reflection}</p>
      </div>
      <div className="height-actions">
        <button type="button" onClick={next}>{last ? "Powtórz serię" : "Kolejny przykład"} <ArrowRight size={18} /></button>
        {children}
      </div>
    </div>}
  </section>;
}
