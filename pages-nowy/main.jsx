import { Component, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "../src/styles.css";
import "../src/zgrywa.css";
import "../src/field.css";
import "../src/recognition.css";
import "../src/laboratory/legibility.css";
import "../src/laboratory/profile.css";
import "../src/laboratory/links.css";
import "../src/laboratory/nomenclature.css";
import "../src/laboratory/observer.css";
import "../src/laboratory/style.css";
import "../src/laboratory/metar/station.css";
import "../src/sky-atlas/atlas.css";
import "../src/sky-atlas/fieldwork.css";
import "../src/sky-atlas/cechy/study.css";
import "../pages-proby/panels.css";
import "../pages-proby/teren/teren.css";
import {
  AtlasPage, AtlasStudio, Laboratory, LayersPage, LearnPage, MapStudio, MetarInvite, PlacementModal,
  QuizModal, RecognitionTest, SkyTrials, SourceDrawer, SourcesPage, useLocalDay,
} from "../src/App.jsx";
import { ApplicationInfo } from "../src/components/ApplicationInfo.jsx";
import { FieldPractice } from "../src/components/FieldPractice.jsx";
import { SkyCollection } from "../src/components/SkyCollection.jsx";
import { clouds, getCloud } from "../src/data/clouds.js";
import { getTaxonomyTerm } from "../src/data/encyclopedia.js";
import { learningModules } from "../src/data/learning.js";
import { atlasDestination, atlasLessonHref } from "../src/lib/atlas-navigation.js";
import { loadProfile, saveProfile, saveObservationDraft } from "../src/lib/storage.js";
import { localDateKey } from "../src/lib/daily-cloud.js";
import { stationFor } from "../src/laboratory/catalog.js";
import { labArt } from "../src/laboratory/art.js";
import { usePhotoProgress, useStudyTrail } from "../src/laboratory/useStudyTrail.jsx";
import { studyPlan } from "../src/laboratory/study-path.js";
import Home from "../pages-proby/teren/Home.jsx";
import Journey from "../pages-proby/teren/Journey.jsx";
import { Index } from "../pages-proby/teren/Atlas.jsx";
import { Experiment } from "../pages-proby/teren/Workshop.jsx";
import { journeys, tripFor } from "./journeys.js";
import { tripReading } from "./catalog.js";
import { FieldBook, landscapes, useFieldBook, Logbook } from "./FieldBook.jsx";
import { Explore, Course, Review, Lab, Station } from "./Discover.jsx";
import { Header, Footer, Search, destinations } from "./Navigation.jsx";
import { readSketchbook, recordSketchbook } from "./sketchbook.js";
import { CloudUpdate } from "./CloudUpdate.jsx";
import "./edition.css";
import "./photos.css";

const cloud = import.meta.env.MODE === "cloud";
const empty = () => {};
const current = () => {
  const path = location.hash.replace(/^#\/?/, "");
  if (!path || path === "home") return "wyprawy";
  if (/^metar\/(dzis|stemple|maszyna|tropiciel|pulap|na-probe)$/.test(path)) return "laboratorium/" + path;
  return path;
};

function useNavigation() {
  const [route, setRoute] = useState(current);
  const content = useRef(null);
  const preserve = useRef(false);
  const go = useCallback((path, options) => {
    if (!options?.replace) {
      location.hash = "#/" + path;
      return;
    }
    if (path === current()) return;
    preserve.current = true;
    history.replaceState(history.state, "", "#/" + path);
    setRoute(current());
  }, []);
  useEffect(() => {
    function follow(event) {
      const wasFilter = name => /#\/pracownia(?:\/(zjawiska|teren|lekcje))?$/.test(name);
      preserve.current = wasFilter(event.oldURL) && wasFilter(event.newURL);
      // A scrolled catalogue must not overwrite a chapter bookmark on entry.
      if (!preserve.current) window.scrollTo({ top: 0, behavior: "instant" });
      setRoute(current());
    }
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  useLayoutEffect(() => {
    if (!preserve.current && content.current && !content.current.contains(document.activeElement)) {
      content.current.focus({ preventScroll: true });
    }
    preserve.current = false;
  }, [route]);
  return { route, navigate: go, content };
}

function Atlas({ navigate, parts, reading, sketchbook, onSign, onSources }) {
  const [, view, ids, frame] = parts;
  const target = atlasDestination(view, ids, clouds.map(c => c.id));
  const mode = view === "rysuj" ? "draw" : view === "noc" ? "night" : view === "loty" ? "flight" : null;
  if (mode) return <AtlasStudio mode={mode} navigate={navigate} ids={ids} sketchbook={sketchbook}
    onSign={onSign} lessonHref={atlasLessonHref(view, ids, frame, reading)}/>;
  function save(draft) {
    const saved = saveObservationDraft({
      cloud: getCloud(draft.cloudId)?.name || "Nierozpoznana", confidence: draft.confidence, evidence: draft.evidence,
    });
    if (saved) navigate("journal");
    return saved;
  }
  const studio = view === "zestaw" ? "pair" : target.tab === "atlas" ? "plate" : null;
  const term = view === "encyclopedia" && ids ? getTaxonomyTerm(ids) : null;
  return <AtlasPage navigate={navigate} onSources={onSources} onSaveObservation={save}
    studio={studio} plateIds={["plansza", "zestaw", "compare"].includes(view) ? ids : null}
    initialTerm={term} openTerm={frame === "pokaz" ? term?.id : null}
    initialTab={studio === "pair" ? "compare" : target.tab}
    initialCloudId={target.cloudId} initialComparisonIds={target.comparisonIds} comparisonFrame={frame}/>;
}

function App() {
  const { route, navigate, content } = useNavigation();
  const day = useLocalDay();
  const today = localDateKey(day);
  const [query, search] = useState("");
  const [sketchbook, setSketchbook] = useState(readSketchbook);
  const onSign = next => setSketchbook({ ...next, savedInTab: recordSketchbook(next) });
  const [dialog, open] = useState(null);
  const [sourceIds, onSources] = useState(null);
  const [profile, select] = useState(loadProfile);
  const [temporary, warn] = useState(false);
  const { completed, toggleCompleted, reading: trail } = useStudyTrail(true);
  const reading = { ...trail, temporary: trail.temporary || temporary, plan: studyPlan(trail, completed, profile?.moduleId) };
  const photos = usePhotoProgress(true);
  const recognize = (cloudId = null, imageId = null) => open({ cloudId, imageId });
  const close = () => open(null);
  const lookup = () => open("search");
  const parts = route.split("/");
  const [area, view, payload, frame] = parts;
  const trip = area === "wyprawa" && tripFor(view);
  const book = useFieldBook(trip);
  const lab = area === "laboratorium" && stationFor(view);
  const experiment = area === "pracownia" && ["balon", "kadr"].includes(view);
  const study = area === "learn" && learningModules.find(item => item.id === view);
  const trials = area === "learn" && view === "spojrzenia";
  const standalone = lab || trials || (area === "atlas" && ["rysuj", "noc", "loty"].includes(view));
  const original = standalone || study || ["support", "privacy", "sources", "journal", "practice", "laboratorium", "layers"].includes(area)
    || (area === "atlas" && view !== "spis");
  const selected = trip ? "wyprawy" : area === "journal" ? "notes"
    : area === "laboratorium" ? view === "metar" ? "metar" : "pracownia"
    : area === "practice" ? view === "wind" ? "layers" : "metar" : area;
  const title = trip?.place || study?.title || lab?.title || destinations.find(row => row[0] === selected)?.[1]
    || ({ sources: "Źródła", support: "Pomoc", privacy: "Prywatność" })[area];
  const openLesson = (id, resume = false, options) => navigate("learn/" + id + (resume ? "/czytaj" : ""), options);
  const shared = { navigate, onSources };
  function choose(result) {
    select(result);
    warn(!saveProfile(result));
    close();
    openLesson(result.moduleId);
  }
  useEffect(() => {
    document.title = (title || "Atlas chmur") + " · Chmurnik";
  }, [title]);
  useEffect(() => {
    function shortcut(event) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k" || event.altKey || event.shiftKey) return;
      if (document.querySelector('[aria-modal="true"], dialog[open]')) return;
      event.preventDefault();
      open("search");
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  function page() {
    if (trip) return <Journey key={trip.id} trip={trip} {...book} routes={journeys} reading={tripReading[trip.index]}/>;
    if (area === "wyprawy") return <Home {...book} routes={journeys} art={landscapes}>
      <Explore today={day} reading={reading} recognize={recognize}/>
    </Home>;
    if (area === "notes" || route === "metar/korekta") return <Logbook {...{ parts, navigate, sketchbook, reading }}/>;
    if (area === "metar") return <Station group={view === "grupa" ? payload : undefined}
      onGroup={id => navigate("metar/grupa/" + id, { replace: true })}/>;
    if (area === "atlas" && view === "spis") return <Index query={query} search={search} integrated/>;
    if (area === "atlas") return <Atlas {...shared} {...{ parts, reading, sketchbook, onSign }}/>;
    if (area === "pracownia") return experiment ? <Experiment key={view} name={view}/> : <Lab filter={view}/>;
    if (area === "laboratorium") return <Laboratory key={lab?.id || "catalog"} station={lab} from={payload} today={today}
      previewLabel={cloud ? "" : "Wersja próbna"} resumeLesson={reading.order.includes(payload) || reading.positions[payload] > 0}/>;
    if (trials) return <SkyTrials key={payload} trial={payload} navigate={navigate}/>;
    if (study) return <LearnPage key={study.id} initialModule={study.id} onConsumeInitial={empty} completed={completed}
      reading={reading} jumpToReading={payload === "czytaj"} chapterNumber={frame} onToggleCompleted={toggleCompleted}
      onSources={onSources} onBack={() => navigate("learn")} onSelectModule={openLesson}
      recognitionStats={photos.stats} onOpenRecognition={recognize}/>;
    if (route === "learn/powtorki") return <Review stats={photos.stats} reading={reading} navigate={navigate} recognize={recognize} quiz={() => open("quiz")}/>;
    if (area === "learn") return <Course reading={reading} placement={() => open("placement")} recognize={recognize}/>;
    if (area === "practice") return <FieldPractice key={view} track={view} metarInvite={<MetarInvite from="teren"/>} {...shared}/>;
    if (area === "layers") return !view || view === "mapa" ?
      <MapStudio initialLayer={payload} from={frame} onPick={id => navigate("layers/mapa/" + id)}/> :
      <LayersPage key={view} initialTab={view} initialLayer={payload} from={frame} {...shared}/>;
    if (area === "journal") {
      let selectedId = null;
      try { if (view) selectedId = decodeURIComponent(view); } catch { /* An incomplete link still opens the journal. */ }
      return <SkyCollection navigate={navigate} selectedId={selectedId} captureAvailable={false} notebook={labArt("notes")}/>;
    }
    if (area === "sources") return <SourcesPage onSources={onSources}/>;
    if (["support", "privacy"].includes(area)) return <ApplicationInfo page={area} navigate={navigate}/>;
    return <p className="tr-error" role="alert">Nie ma takiej strony. <a className="tr-link" href="#/wyprawy">Wróć do wypraw</a></p>;
  }

  return <FieldBook.Provider value={book}>
    <div className="app-shell nw" data-pages="true" data-area={area} data-view={view} data-full={!!standalone}>
      <a className="tr-skip" href="#main-content" onClick={event => {
        event.preventDefault(); content.current.focus();
      }}>Przejdź do treści</a>
      {cloud && <CloudUpdate/>}
      {!standalone && <Header active={selected} search={lookup} recognize={recognize}/>}
      {!book.durable && <p className="tr-hint nw-warning" role="status">Zapis jest niedostępny. Po odświeżeniu możesz stracić ostatnie postępy w wyprawach i zakładki.</p>}
      <div id="main-content" tabIndex={-1} ref={content} className={original ? undefined : "tr-page"}
        role={original || experiment || route === "metar/korekta" ? undefined : "main"}>
        <Suspense fallback={<p className="nw-warning" role="status">Otwieram materiały…</p>}>{page()}</Suspense>
      </div>
      {!standalone && <Footer search={lookup} recognize={recognize}/>}
      {dialog === "search" && <Search close={close} recognize={recognize}/>}
      {dialog === "placement" && <PlacementModal onClose={close} onFinish={choose}/>}
      {dialog === "quiz" && <QuizModal onClose={close} onSelectModule={openLesson}/>}
      {dialog && typeof dialog === "object" && <RecognitionTest
        stats={photos.stats} recorded={photos.recorded} initialCloudId={dialog.cloudId} initialImageId={dialog.imageId}
        onUpdateStats={photos.record} onClose={close}
        onCompare={ids => { close(); navigate("atlas/compare/" + ids.join(",")); }}
        onSources={ids => { close(); onSources(ids); }}/>}
      {sourceIds && <SourceDrawer ids={sourceIds} onClose={() => onSources(null)}/>}
    </div>
  </FieldBook.Provider>;
}

class Failure extends Component {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() {
    if (!this.state.broken) return this.props.children;
    return <main className="tr-page"><div role="alert" className="tr-error">
      <h1 className="tr-title">Widok się nie otworzył</h1>
      <button className="tr-btn" onClick={() => location.reload()}>Odśwież stronę</button>
      <a className="tr-link" href="./">Wróć do wypraw</a>
      {!cloud && <a className="tr-link" href="../">Otwórz wersję 1.6</a>}
    </div></main>;
  }
}

createRoot(document.getElementById("teren")).render(<Failure><App/></Failure>);
