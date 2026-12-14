import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Binoculars, BookOpen, CaretDown, CheckCircle, CloudSun, Eye, Radio } from "@phosphor-icons/react";
import { clouds, getCloud } from "../src/data/clouds.js";
import { selectDailyPractice } from "../src/lib/daily-cloud.js";
import { weatherWorkshopCatalog } from "../src/lib/weather-lesson-links.js";
import { PhotoLoupe } from "../src/components/PhotoLoupe.jsx";
import { useAtlasFocus } from "../src/laboratory/useAtlasFocus.jsx";
import { galleryFeatures, photoSubjects } from "../src/laboratory/photo-clues.js";
import { recognitionMastery, weakestRecognitionCloud } from "../src/lib/recognition.js";
import { learningModules } from "../src/data/learning.js";
import { lessons } from "../src/data/lessons.js";
import { labArt } from "../src/laboratory/art.js";
import { references } from "../src/laboratory/metar/reports.js";
import { getBook } from "../src/laboratory/metar/duty.js";
import { loadSession, sessionKey } from "../src/laboratory/session.js";
import { stations } from "../src/laboratory/catalog.js";
import { dutyAction, experimentStep } from "./practice.js";
import { changes } from "./vault.js";
import { art as mapArt } from "../src/warstwy/art.js";
import { plateFor } from "../src/sky-atlas/plates.js";
import { imageFor } from "../src/sky-atlas/Illustration.jsx";
import { fieldSource, PhotoCredit } from "../src/sky-atlas/FieldPhoto.jsx";
import { catalogArtwork } from "../weather-preview/learning/artwork.mjs";
import { ReportSample } from "../pages-proby/teren/Workshop.jsx";
import { Back, PageTitle, ZoomImage } from "../pages-proby/teren/Shared.jsx";
import { chapterLink, games, looks, readLink, tripReading, workshops } from "./catalog.js";
import { FieldReview, landscapes } from "./FieldBook.jsx";
import FeltObject from "./FeltObject.jsx";
import airport from "./art/metar.webp";
import book from "./art/kurs.webp";
import station from "./art/pracownia.webp";
import frame from "../src/sky-trials/lab-kadr.webp";

const covers = {
  ...Object.fromEntries(stations.map(({ id }) => [id, labArt(id)])),
  stacja: labArt("stacja"),
  kadr: frame, okno: mapArt.okno, deszcz: mapArt.deszcz, "warstwy-dolina": mapArt["warstwy-dolina"],
  "plate-fib": mapArt["plate-fib"], zatoka: landscapes.zatoka,
  mediocris: imageFor("mediocris"), aurora: imageFor("aurora"), sail: imageFor("sail"),
};
const exerciseCovers = {
  obserwacja: imageFor("unc"), rodziny: imageFor("ac"), nazwy: imageFor("incus"),
};
const courseArt = {
  obserwacja: frame, rodziny: imageFor("mediocris"), procesy: labArt("virga"),
  fronty: imageFor("ns"), wiatr: catalogArtwork.wiatr.src, lotnictwo: airport,
  warstwy: mapArt["warstwy-przekroj"], zagrozenia: imageFor("incus"), ekspert: imageFor("lens"),
};

function Cards({ items, progress }) {
  return <div className="nw-cards">
    {items.map(({ href, title, caption, art, id, label }) => <a key={href} href={href}>
      {art === "klif" ? <span className="nw-cover nw-cliff" aria-hidden="true"/> :
        <img className="nw-cover" data-art={art} src={art ? covers[art] : exerciseCovers[id] || catalogArtwork[id].src}
          alt="" loading="lazy"/>}
      {label && <span className="tr-kicker">{label}</span>}
      <h3>{title}<ArrowRight size={20} aria-hidden="true"/></h3>
      <p>{caption}</p>
      {progress?.[art] && <small className="nw-resume">{progress[art]}</small>}
    </a>)}
  </div>;
}

const rows = items => items.map(([route, title, caption, art]) => ({ href: "#/" + route, title, caption, art }));

function Daily({ today, recognize }) {
  const { cloud, image, index, total } = selectDailyPractice(clouds, today);
  const [shown, show] = useState(false);
  const [status, setStatus] = useState("loading");
  const src = fieldSource(image);
  const inspection = useAtlasFocus(image, shown, () => src, { scored: false });
  const [plate] = galleryFeatures[image.id];
  return <section className="nw-daily" aria-labelledby="daily-frame">
    <figure>
      <PhotoLoupe src={src} onStatus={setStatus} number={"Kadr " + (index + 1) + " / " + total}
        alt={shown ? image.note : "Pełny kadr do samodzielnego rozpoznania."} {...inspection.lens}/>
      <PhotoCredit className="tr-credit" photo={image} original={shown}/>
    </figure>
    <div>
      <p className="tr-kicker"><Eye size={21} weight="duotone"/> Zdjęcie dnia</p>
      <h2 className="tr-title" id="daily-frame" aria-live="polite">{shown ? cloud.name : "Co widzisz na niebie?"}</h2>
      {status === "failed" ? <>
        <p className="tr-lead">Do tego zadania potrzebujesz fotografii. Możesz teraz poćwiczyć na ilustracjach.</p>
        <a className="tr-btn" href="#/atlas/rysuj">Narysuj chmurę <ArrowRight size={19}/></a>
      </> : <>
        <p className="tr-lead" aria-live="polite">{shown ? image.diagnostic : <>
          {photoSubjects[image.id] && photoSubjects[image.id] + " "}
          Zaznacz lupą szczegół, który pomoże Ci nazwać chmurę. W opisie porównasz swój wybór z przykładem z Atlasu.
        </>}</p>
        <div className="tr-actions">
          {shown
            ? <a className="tr-btn" href={"#/atlas/plansza/" + plate}>Porównaj z ilustracją <ArrowRight size={19}/></a>
            : <button className="tr-btn" disabled={status !== "ready"} onClick={() => recognize(cloud.id, image.id)}>Rozpoznaj w quizie <ArrowRight size={19}/></button>}
          <button className="tr-link" aria-expanded={shown} disabled={status !== "ready"}
            onClick={() => { inspection.closeExample(); show(!shown); }}>
            {shown ? "Ukryj opis" : "Pokaż opis"} <Eye size={19}/>
          </button>
        </div>
        {inspection.comparison}
      </>}
      <p className="tr-hint">Zdjęcie z Atlasu. To nie jest widok na żywo.</p>
    </div>
  </section>;
}

export function Explore({ today, reading, recognize }) {
  const plan = reading.plan;
  return <>
    <div className="nw-quick">
      <a className="tr-link" href="#/atlas"><BookOpen size={21}/>Otwórz Atlas</a>
      <a className="tr-link" href="#/atlas/observer"><Binoculars size={21}/>Opisz własną obserwację</a>
      <a className="tr-link" href={readLink(plan)}>{plan.finished ? "Moje powtórki" : plan.resume ? "Dokończ: " + plan.module.title : "Zacznij kurs"} <ArrowRight size={18}/></a>
    </div>
    <Daily key={today} today={today} recognize={recognize}/>
    <section className="nw-block">
      <h2 className="tr-sub">Dalej niż chmury</h2>
      <Cards items={rows([
        ["pracownia", "Pracownia", "Podnieś Słońce i zobacz, co się stanie z tęczą.", "tecza"],
        ["layers", "Warstwy", "Spójrz na tę samą chmurę z lotniska i z grani.", "warstwy-dolina"],
        ["metar", "Stacja METAR", "Rozszyfruj depeszę z lotniska i przejmij dyżur.", "stacja"],
        ["atlas/noc", "Po zmroku", "Zorze, obłoki srebrzyste i chmury perłowe.", "aurora"],
      ])}/>
    </section>
  </>;
}

function LessonRow({ module, reading }) {
  const { number, id, level, title, minutes } = module;
  const { chapters } = lessons[id];
  const finished = reading.completed.includes(id);
  const index = reading.positions[id] ?? 0;
  const resume = !finished && (index > 0 || reading.order.includes(id));
  return <article>
    <a className="nw-lesson" href={"#/learn/" + id + (resume ? "/czytaj" : "")}>
      <img src={courseArt[id]} alt="" loading="lazy"/>
      <span>
        <span className="tr-kicker">{number} / {level}</span>
        <h3>{title}</h3>
        <small>{finished ? <><CheckCircle size={16}/> Ukończono</> :
          resume ? "Wznów od rozdziału " + (index + 1) : minutes + " min"}</small>
      </span>
      <ArrowRight size={24} aria-hidden="true"/>
    </a>
    <details>
      <summary><span>Rozdziały · {chapters.length}</span> <CaretDown size={18} aria-hidden="true"/></summary>
      <p>{module.summary}</p>
      <a href={"#/learn/" + id}>Wprowadzenie do lekcji <ArrowRight size={16}/></a>
      {chapters.map(c => <a key={c.number} href={chapterLink(module, c)}>
        <span>{c.number}</span> {c.title}
      </a>)}
      {tripReading.filter(item => item.module.id === id).map(({ trip, chapter }) =>
        <a key={trip.id} href={"#/wyprawa/" + trip.id}>
          <Binoculars size={19}/> Wyprawa do rozdziału {chapter.number}: {trip.place}
        </a>)}
    </details>
  </article>;
}

export function Course({ reading, placement, recognize }) {
  const { plan, completed } = reading;
  const title = plan.finished ? "Dziewięć lekcji za Tobą" : plan.module.title;
  const lead = plan.finished ? "Sprawdź, co pamiętasz z kursu, i wróć do zdjęć, które sprawiały Ci trudność."
    : plan.resume ? "Rozdział " + (plan.chapter + 1) + ": " + lessons[plan.module.id].chapters[plan.chapter].title
    : plan.module.summary;
  return <>
    <section className="nw-opening">
      <div>
        <p className="tr-kicker"><BookOpen size={21} weight="duotone"/> {plan.finished ? "Kurs" : (plan.resume ? "Wróć do lekcji " : "Lekcja ") + plan.module.number}</p>
        <h1 className="tr-title">{title}</h1>
        <p className="tr-lead">{lead}</p>
        <div className="tr-actions">
          <a className="tr-btn" href={readLink(plan)}>{plan.finished ? "Powtórki" : plan.resume ? "Czytaj dalej" : "Otwórz lekcję"} <ArrowRight size={20}/></a>
          <button className="tr-link" onClick={placement}>Dobierz poziom <ArrowRight size={17}/></button>
        </div>
      </div>
      <ZoomImage title="Kurs Chmurnika" src={book} alt="Otwarta filcowa książka z ilustracjami dwóch chmur. Za oknem te same chmury nad wzgórzami." label="Powiększ ilustrację kursu"/>
    </section>
    <section className="nw-block">
      <div className="tr-pair">
        <h2 className="tr-sub">Cały kurs</h2>
        <div className="tr-actions">
          <strong>Ukończone lekcje: {completed.length} z {learningModules.length}</strong>
          <a href="#/learn/powtorki" className="tr-link">Powtórki i sprawdzian <ArrowRight size={18}/></a>
        </div>
      </div>
      {reading.temporary && <p className="tr-hint" role="status">Część postępów jest dostępna tylko do odświeżenia strony.</p>}
      <div className="nw-lessons">{learningModules.map(m => <LessonRow key={m.id} module={m} reading={reading}/>)}</div>
    </section>
    <section className="nw-block">
      <div className="tr-pair"><h2 className="tr-sub">Trzy spojrzenia na niebo</h2>
        <button className="tr-link" onClick={() => recognize()}><Eye size={22}/> Quiz zdjęciowy</button>
      </div>
      <Cards items={rows(looks)}/>
    </section>
  </>;
}

export function Review({ stats, recognize, quiz, reading, navigate }) {
  const ids = clouds.map(cloud => cloud.id);
  const results = recognitionMastery(ids, stats);
  const attempts = results.reduce((sum, item) => sum + item.attempts, 0);
  const id = weakestRecognitionCloud(ids, stats);
  return <>
    <div className="tr-bar"><Back to="learn">Cały kurs</Back>
      <span className="tr-hint">Ukończone lekcje: {reading.completed.length} z {learningModules.length}</span></div>
    <PageTitle title="Twoje powtórki" tag="Quiz zdjęciowy">
      <p>Wybierz rodzaj chmury. Wśród pięciu zdjęć znajdziesz ją i podobne chmury. Przy każdej nazwie widzisz liczbę trafień i wszystkich prób w quizie.</p>
    </PageTitle>
    <div className="tr-actions">
      <button className="tr-btn" onClick={() => recognize(attempts ? id : null)}>
        {attempts ? "Powtórz: " + getCloud(id).name : "Rozpocznij quiz"} <ArrowRight size={18}/>
      </button>
      <button className="tr-link" onClick={quiz}>Sprawdzian z kursu · 3 pytania <ArrowRight size={18}/></button>
    </div>
    {attempts > 0 && <p className="tr-hint">Propozycja uwzględnia pomyłki i rodzaje, które ćwiczysz rzadziej.</p>}
    <FieldReview navigate={navigate}/>
    <div className="tr-shelf">
      {results.map(item => {
        const cloud = getCloud(item.cloudId);
        return <button key={cloud.id} className="tr-row" onClick={() => recognize(cloud.id)}>
          <img alt="" src={imageFor(plateFor(cloud.id).key)}/>
          <span><strong>{cloud.name}</strong><small>{item.label}{item.attempts ? " · " + item.correct + "/" + item.attempts : ""}</small></span>
          <ArrowRight size={20}/>
        </button>;
      })}
    </div>
  </>;
}

const trialSteps = () => Object.fromEntries(stations.map(({ id }) => [id, experimentStep(loadSession(id))]));

export function Lab({ filter }) {
  const [progress, setProgress] = useState(trialSteps);
  useEffect(() => {
    function sync({ key }) {
      if (key === null || stations.some(({ id }) => key === sessionKey(id))) setProgress(trialSteps());
    }
    changes.add(sync);
    return () => changes.remove(sync);
  }, []);
  const groups = workshops.filter(w => w.id === filter);
  const all = !groups.length;
  return <>
    <section className="nw-opening">
      <div>
        <p className="tr-kicker"><CloudSun weight="duotone" size={23}/> Pracownia</p>
        <h1 className="tr-title">Jak wysoko sięga tęcza?</h1>
        <p className="tr-lead">Stań tyłem do Słońca. Wyobraź sobie, że możesz przesunąć je w górę. Gdzie wtedy zobaczysz szczyt łuku?</p>
        <div className="tr-actions">
          <a href="#/laboratorium/tecza" className="tr-btn">{progress.tecza ? "Wróć do tęczy" : "Przesuń Słońce"} <ArrowRight size={18}/></a>
          <a className="tr-link" href="#/laboratorium">Laboratorium i postępy <ArrowRight size={18}/></a>
        </div>
      </div>
      <ZoomImage label="Powiększ ilustrację stacji" src={station} title="Pracownia" alt="Filcowa stacja meteorologiczna i tęcza na tle przelotnego deszczu nad jeziorem."/>
    </section>
    <div className="nw-filters">
      <h2 className="tr-sub">Wybierz ćwiczenie</h2>
      <nav aria-label="Rodzaj ćwiczenia">
        <a aria-current={all ? "page" : undefined} href="#/pracownia">Wszystkie</a>
        {workshops.map(w => <a key={w.id} href={"#/pracownia/" + w.id}
          aria-current={w.id === filter ? "page" : undefined}>{w.title} · {w.items.length}</a>)}
      </nav>
    </div>
    {(all ? workshops : groups).map(w => <section key={w.id} className="nw-lab">
      <h2 className="tr-kicker">{w.title === "Do kursu" ? "Ćwiczenia do lekcji" : w.title}</h2>
      <Cards items={w.items} progress={w.id === "zjawiska" ? progress : null}/>
    </section>)}
    <a className="tr-link" href={weatherWorkshopCatalog(import.meta.env.BASE_URL)}>Cała pracownia pogody <ArrowRight size={18}/></a>
  </>;
}

export function Station({ group, onGroup }) {
  const action = dutyAction(getBook());
  return <div className="tr-station nw-station">
    <PageTitle title="Stacja METAR" tag="Przykłady szkoleniowe">
      <p>METAR opisuje pogodę na lotnisku. Wybierz fragment i przeczytaj go po polsku.</p>
    </PageTitle>
    <section className="tr-poster">
      <ZoomImage label="Powiększ ilustrację lotniska" title="Wieczorny dyżur" src={airport}
        alt="Filcowa wieża na lotnisku. Przy pasie startowym czerwono-biały rękaw wiatrowy w świetle zachodzącego słońca."/>
      <div>
        <ReportSample group={group} onGroup={onGroup}/>
        <div className="tr-actions">
          <a className="tr-btn" href="#/laboratorium/metar"><Radio size={21}/> {action} <ArrowRight size={18}/></a>
          <a className="tr-link" href="#/laboratorium/metar/na-probe">Próba bez zapisu <ArrowRight size={17}/></a>
        </div>
      </div>
    </section>
    <div className="nw-quick">
      <a className="tr-link" href="#/metar/korekta">Popraw depeszę <ArrowRight size={17}/></a>
      <a className="tr-link" href="#/practice/metar">Czytnik METAR i TAF <ArrowRight size={17}/></a>
      <a className="tr-link" href="#/learn/lotnictwo">Lekcja o depeszach <ArrowRight size={17}/></a>
    </div>
    <section className="nw-block">
      <h2 className="tr-sub" id="nw-games-title">Na co masz chwilę?</h2>
      <nav className="tr-shelf nw-games" aria-labelledby="nw-games-title">
        {games.map(([path, title, caption, icon]) =>
          <a key={path} className="tr-row" href={"#/" + path}>
            <FeltObject {...icon}/>
            <div className="nw-game-copy"><h3>{title}</h3><p>{caption}</p></div>
            <ArrowRight size={21} aria-hidden="true"/>
          </a>)}
      </nav>
    </section>
    <details className="tr-info"><summary>Źródła i ograniczenia</summary>
      <p>Przykłady służą wyłącznie do nauki. Nie zastępują odprawy, prognoz, ostrzeżeń ani procedur lotniczych.</p>
      {references.map(([name, url]) => <a className="tr-link" key={url} href={url} target="_blank" rel="noreferrer">{name}<ArrowUpRight size={17}/></a>)}
    </details>
  </div>;
}
