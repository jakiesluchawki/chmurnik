import { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, BookOpen } from "@phosphor-icons/react";
import { ceilingMeaning, dewMeaning } from "./examples.js";
import ReadingExample from "./ReadingExample.jsx";

// The learner chooses what to look up. Never select a tab from the answer
// or the proposed correction, even when returning to an unfinished card.
const pages = {
  time: {
    name: "Czas i stacja", example: "time",
    notes: ["Cztery litery na początku to kod lotniska. AUTO oznacza, że pogodę sprawdziły automatyczne czujniki.",
      "Raport podaje dzień miesiąca, ale nie miesiąc ani rok."],
  },
  direction: {
    name: "Wiatr", example: "wind",
    notes: ["360° to północ, 090° wschód, 180° południe, 270° zachód. Gdy nie ma G, przed KT znajdziesz średnią prędkość.",
      "VRB: zmienny kierunek. Dwa kierunki rozdzielone literą V to skrajne kierunki wiatru, nie kolejność zmian.",
      "00000KT to cisza: średnio mniej niż 1 węzeł."],
  },
  visibility: {
    name: "Widzialność", example: "visibility",
    notes: ["Widzialność przeważająca mówi, jak daleko ogólnie widać na lotnisku. W jednym kierunku może być inaczej.",
      "VV zamiast chmur mówi, jak daleko widać pionowo w górę. Dopisz dwa zera do liczby po VV, żeby dostać wynik w stopach (ft)."],
  },
  sky: {
    name: "Chmury", example: "layer",
    notes: ["Dopisz dwa zera do liczby po literach. To wysokość spodu chmur nad lotniskiem w stopach (ft).",
      "Gdy niebo jest zasłonięte, zamiast wysokości chmur możesz zobaczyć VV. Skrót mówi, jak daleko widać w górę, w setkach stóp.",
      ceilingMeaning + " Szukaj pierwszego BKN lub OVC.",
      "CB to chmura burzowa (Cumulonimbus). TCU to silnie wypiętrzona chmura kłębiasta."],
  },
  temperature: {
    name: "Temperatura", example: "air",
    notes: ["Za ukośnikiem odczytujesz punkt rosy, w tym przykładzie 17°C. " + dewMeaning],
  },
  pressure: {
    name: "Ciśnienie", example: "pressure",
    notes: ["QNH to ciśnienie, które służy do ustawienia wysokościomierza w samolocie."],
  },
  weather: {
    name: "Opady i zamglenie", example: "weather",
    notes: ["Plus oznacza silny opad. BR to zamglenie, a nie opad. Raport opisuje pogodę podczas obserwacji, nie prognozę."],
  },
  clear: {
    name: "CAVOK, NSC, NCD",
    notes: ["NSC: nie zaobserwowano chmur istotnych dla lotnictwa. Niskie chmury (poniżej 5000 ft) są zawsze istotne.",
      "CAVOK: widać na co najmniej 10 km, nie ma chmur ani zjawisk istotnych dla lotnictwa. Wysokie chmury mogą być widoczne.",
      "NCD: czujnik nie wykrył chmur. To informacja o tym, co zmierzył, nie o całym niebie."],
  },
};

export default function Codebook({ topics = Object.keys(pages) }) {
  const [picked, setPicked] = useState(null);
  const book = useRef(null);
  const body = useRef(null);
  const tapping = useRef(false);
  const page = pages[picked];
  useLayoutEffect(() => {
    if (!page || !tapping.current) return;
    body.current.scrollIntoView({ block: body.current.offsetHeight > window.innerHeight ? "start" : "nearest", behavior: "instant" });
  }, [page]);
  function close() {
    book.current.open = false;
    const title = book.current.querySelector("summary");
    title.focus({ preventScroll: true });
    title.scrollIntoView({ block: "center", behavior: "instant" });
  }
  return <details ref={book} className="met-key" onToggle={event => {
    if (!event.currentTarget.open) setPicked(null);
  }}>
    <summary><BookOpen weight="duotone" aria-hidden="true" />Jak czytać kody?</summary>
    <div role="group" aria-label="Wybierz temat">
      {topics.map(topic => <button key={topic} aria-pressed={topic === picked}
        onClick={event => {
          tapping.current = event.detail > 0;
          setPicked(topic);
        }}>{pages[topic].name}</button>)}
    </div>
    <div ref={body} aria-live="polite">
      {page && <>
        {page.example && <ReadingExample topic={page.example} title={page.name + " · przykład"} />}
        {page.notes.map(note => <p key={note}>{note}</p>)}
        <button className="lab-text" onClick={close}><ArrowLeft aria-hidden /> Wróć do zadania</button>
      </>}
    </div>
  </details>;
}
