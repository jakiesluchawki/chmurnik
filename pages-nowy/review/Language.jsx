import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, X } from "@phosphor-icons/react";
import { languageStore } from "../vault.js";
import { published, apple } from "../platform.js";
import { languageFor } from "./language.js";
import { canOpen } from "./availability.js";
import { locale, otherLocale, readyToLeave, switchHref, hasReport, watchSwitchLinks, otherHref } from "./handoff.js";
import "./language.css";

const tr = (pl, english) => locale === "pl" ? pl : english;
const label = tr("Język / Language", "Language / Język");
const names = { pl: "Polski", en: "English", auto: tr("Automatycznie", "Automatic") };
const title = label + " · " + names[locale];

function Settings({close, choice, request, problem, pending}) {
  const box = useRef(null);
  const titleId = useId();
  useLayoutEffect(() => {
    const dialog = box.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog className="nw-pref" aria-labelledby={titleId} ref={box} onCancel={event=>{
    event.preventDefault();
    event.stopPropagation();
    close();
  }} onClick={event=>{ if (event.target === event.currentTarget) close(); }}>
    <div className="nw-pref-body">
      <div className="nw-pref-title"><strong id={titleId}>{label}</strong>
        <button type="button" onClick={close} aria-label={tr("Zamknij", "Close")}><X size={21}/></button>
      </div>
      <p>{tr("Bieżący język", "Current language")} · <b lang={locale}>{names[locale]}</b></p>
      <div className="nw-pref-options" role="group" aria-label={tr("Wybierz język startowy","Choose your start language")}>
        {["auto","pl","en"].map(option => <button key={option} type="button"
          aria-pressed={choice === option} lang={option === "auto" ? locale : option} onClick={()=>request(option)} disabled={pending}>
          <span>{names[option]}{option === "auto" && <small>{" · "}{names[languageFor("auto", navigator)]}</small>}</span>
          {choice === option && <Check size={21} weight="bold" aria-hidden="true"/>}
        </button>)}
      </div>
      {pending && <p role="status">{tr("Sprawdzam dostępność drugiej wersji…", "Checking the other edition…")}</p>}
      {!pending && problem?.missing && <div className="nw-pref-issue" role="alert">
        <p>{tr("Nie udało się otworzyć drugiej wersji. Twój wybór i zawartość tej strony pozostają bez zmian. Spróbuj ponownie po połączeniu z internetem.",
          "The other edition is unavailable. Your preference and this page are unchanged. Try again when you’re online.")}</p>
        <p>{tr("Aby zmieniać język bez internetu, pobierz atlas w obu wersjach.",
          "To switch languages offline, download the atlas in both editions.")}</p>
      </div>}
      {problem?.unsaved && <p className="nw-pref-issue" role="alert">
        {tr("W dzienniku masz niezapisane zmiany lub zdjęcie. Zapisz wpis albo odrzuć zmiany przed zmianą języka.",
          "You have unsaved changes or a photo in your journal. Save the entry or discard your changes before switching languages.")}
      </p>}
      {!pending && problem && !problem.missing && !problem.unsaved && <div className="nw-pref-issue" role="alert">
        <p>{problem.report ? tr("Nie udało się przenieść depeszy. Skopiuj ją przed zmianą języka.",
          "The report could not be transferred. Copy it before switching languages.") :
          tr("Przeglądarka nie zapisała wyboru. Możesz nadal zmienić język w tej karcie.",
            "The browser could not save your preference. You can still change language in this tab.")}</p>
        {problem.target !== locale && <button type="button" onClick={()=>request(problem.choice, true)}>
          {problem.report ? tr("Przejdź bez depeszy", "Continue without the report") : tr("Zmień tylko teraz", "Switch just this once")}</button>}
      </div>}
      {published ? <>
        <p>{apple
          ? tr("Chmurnik zapamięta wybór na tym urządzeniu.", "Chmurnik remembers your choice on this device.")
          : tr("Zapamiętamy wybór w tej przeglądarce.", "This browser remembers your choice.")}</p>
        <p>{tr("W obu językach masz te same wpisy, zdjęcia i postępy. Zapisz otwarte notatki przed zmianą.",
          "Both languages share your entries, photos and progress. Save any open notes before switching.")}</p>
      </> : <>
      <p>{tr("Wybór zapamiętamy w tej przeglądarce dla ", "This browser remembers your choice for ")}
        <a href="../start/" target="_blank" rel="noopener noreferrer">{tr("wspólnego adresu startowego", "the shared start page")}</a>.
        {" "}{tr("Bezpośrednie linki PL i EN zawsze otwierają wskazaną wersję.", "Direct PL and EN links always open the specified edition.")}</p>
      <p>{tr("Dziennik, postępy i pobrane materiały są osobne dla każdego języka. Zapisz otwarte notatki przed zmianą.",
        "Each language has its own journal, progress and offline files. Save any open notes before switching.")}</p>
      </>}
      {hasReport() && <p>{tr("Przy zmianie języka przeniesiemy otwartą depeszę tylko w tej karcie.",
        "Your open report will follow you in this tab when you switch language.")}</p>}
    </div>
  </dialog>;
}

export function Language({direct = false}) {
  const href = useSyncExternalStore(watchSwitchLinks, otherHref);
  const [dialog, open] = useState(false);
  const [choice, setChoice] = useState("auto");
  const [problem, warn] = useState(null);
  const [pending, setPending] = useState(false);
  const active = useRef(null);
  useLayoutEffect(() => () => { active.current = null; }, []);
  const close = () => { active.current = null; setPending(false); warn(null); open(false); };
  function show() {
    setChoice(languageStore.preference());
    open(true);
  }
  async function request(next, once = false) {
    if (active.current) return;
    const target = languageFor(next, navigator);
    if (published && target !== locale && document.querySelector("[data-pending-observation]")) {
      show();
      warn({ unsaved: true });
      return;
    }
    if (!published && target !== locale) {
      const action = { page: location.href };
      active.current = action;
      setPending(true);
      const available = await canOpen(target, location);
      if (active.current !== action) return;
      active.current = null;
      setPending(false);
      if (location.href !== action.page) return;
      if (!available) {
        show();
        warn({ missing:true });
        return;
      }
    }
    const previous = languageStore.preference();
    if (!once && !languageStore.select(next)) {
      show();
      warn({ choice: next, target, report: false });
      return;
    }
    if (target !== locale && !(once && problem?.report) && !readyToLeave(target)) {
      if (!once) languageStore.select(previous);
      show();
      warn({ choice: next, target, report: true });
      return;
    }
    close();
    if (published) {
      // A language selection replaces the current document. Back still
      // leads to the previous lesson, not a row of language switches.
      const url = new URL(switchHref(target), location.href);
      // Only carry an observation fragment during a same-device action.
      // Shared links and links to a separate preview stay anonymous.
      if (location.hash.startsWith("#/journal/")) url.hash = location.hash;
      if (target !== locale) location.replace(url.href);
      else if (!once && new URLSearchParams(location.search).has("lang")) {
        const current = new URL(location.href);
        current.searchParams.delete("lang");
        history.replaceState(history.state, "", current.href);
      }
    } else if (target !== locale) location.assign(switchHref(target));
  }
  return <>
    {direct ? <a href={href} lang={otherLocale} hrefLang={otherLocale} aria-busy={pending}
      onClick={event=>{
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        request(otherLocale);
      }}>{names[otherLocale]}{pending && "…"}</a> :
      <button type="button" className="nw-language" aria-label={title} title={title} aria-haspopup="dialog" onClick={show}>
        <span lang="pl" data-active={locale==="pl"}>PL</span><span lang="en" data-active={locale==="en"}>EN</span>
      </button>}
    {dialog && <Settings close={close} choice={choice} request={request} problem={problem} pending={pending}/>}
  </>;
}
