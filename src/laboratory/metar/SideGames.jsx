import { useEffect, useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { labArt } from "../art.js";
import { caseCount, caseKey, getCases } from "./detective.js";
import { activeCards, getStamps, stampKey } from "./stamps.js";
import { ceilingKey, ceilingPairs, getCeiling } from "./ceiling.js";
import { machineKey, getMachine } from "./machine.js";
import { lineCount } from "./encoding.js";

function ceilingStep({ prediction, mode, entries, index, replay }) {
  if (prediction === null || index === ceilingPairs.length) return null;
  if (mode === "guide") return "Sprawdź przewidywanie";
  if (mode === "explore") return "Wróć do modelu";
  const action = entries[index] ? "Wyjaśnienie" : replay ? "Powtórka" : "Wróć do gry";
  return action + " · para " + (index + 1) + "/" + ceilingPairs.length;
}

// Both entrances use the same validated progress. Only expose the stage,
// never a selected code, the answer, or a score for an unfinished game.
function invitations(cases, stamps, ceiling, machine) {
  const { entries, index, draft } = stamps.retry || stamps.first;
  const count = activeCards(stamps).length;
  return [
    {
      id: "tropiciel", art: "tropiciel", style: "det-invite", title: "Znajdź błąd",
      resume: cases.index < caseCount && (cases.entries.length || cases.draft.given || cases.series > 0)
        ? (cases.entries[cases.index] ? "Wyjaśnienie" : "Wróć do notatki") + " · depesza " + (cases.index + 1) + "/" + caseCount : null,
      description: cases.index === caseCount ? "Zobacz wynik i poszukaj kolejnych błędów."
        : "Porównaj każdy opis z kodem obok. Jeden kod nie pasuje. Znajdź go i popraw.",
    },
    {
      id: "stemple", art: "stempel", style: "stamp-invite", title: "Co wiesz na pewno?",
      resume: index < count && (entries.length || draft.mark || draft.token || stamps.retry || stamps.series > 0)
        ? (entries[index] ? "Wyjaśnienie" : stamps.retry ? "Wróć do powtórki" : "Wróć do gry") + " · kartka " + (index + 1) + "/" + count : null,
      description: index === count ? "Zobacz wynik i otwórz nowy zestaw."
        : "Czy raport potwierdza notatkę? Przybij pieczątkę: tak, nie albo nie wiadomo.",
    },
    {
      id: "pulap", art: "pulap", style: "ceiling-invite", title: "O jedną ósmą",
      resume: ceilingStep(ceiling),
      description: ceiling.mode === "explore" ? "Wróć do modelu i swojej serii."
        : ceiling.index === ceilingPairs.length ? "Zobacz wynik lub przejdź do kolejnych par."
          : "Zasłoń chmurami jeszcze jeden kawałek nieba. Sprawdź, która warstwa teraz wyznacza pułap.",
    },
    {
      id: "maszyna", art: "maszyna", style: "machine-invite", title: "Maszyna depesz",
      resume: machine?.mode && machine.index < lineCount
        ? (machine.entries[machine.index] ? "Wyjaśnienie" : "Wróć do maszyny") + " · część " + (machine.index + 1) + "/" + lineCount : null,
      description: machine?.index === lineCount ? "Przeczytaj wydruk lub ułóż nową depeszę."
        : "Teraz odwrotnie: przeczytaj opis pogody i ułóż kod z klawiszy albo wpisz go z pamięci.",
    },
  ];
}

const current = () => invitations(getCases(), getStamps(), getCeiling(), getMachine());

export default function SideGames({ onClick, pendingOnly = false }) {
  const [games, setGames] = useState(current);
  useEffect(() => {
    const refresh = event => {
      if ([caseKey, stampKey, ceilingKey, machineKey, null].includes(event.key)) setGames(current());
    };
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);
  const visible = pendingOnly ? games.filter(game => game.resume) : games;
  if (!visible.length) return null;
  return <nav className={pendingOnly ? "lab-returns" : "met-games"}
    aria-label={pendingOnly ? "Dokończ ćwiczenia METAR" : "Gry METAR"}>
    {visible.map(({ id, title, art, style, resume, description }) =>
      <a key={id} className={"met-game " + style} href={"#/laboratorium/metar/" + id} onClick={onClick}>
        {id === "pulap" ? <span aria-hidden="true">
          <img src={labArt(art)} alt="" /><img src={labArt(art)} alt="" />
        </span> : <img alt="" src={labArt(art)} width="100" height="100" />}
        <div><h2>{title}</h2><p>{resume || description}</p></div>
        <ArrowRight weight="bold" aria-hidden="true" />
      </a>)}
  </nav>;
}
