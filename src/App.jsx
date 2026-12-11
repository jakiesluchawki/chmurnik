import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { isMacWorkspace, workspaceRoutes, workspaceShortcut } from "./lib/native-workspace.js";
import { FieldHome } from "./components/FieldHome.jsx";
import { FieldPractice, PracticeLinks, FullLearningLinks } from "./components/FieldPractice.jsx";
import { SkyCollection } from "./components/SkyCollection.jsx";
import { PhotoFrame } from "./components/PhotoFrame.jsx";
import { PressureHeightLab } from "./components/PressureHeightLab.jsx";
import { layersHeadings, layerSources, windyReadingSteps, windCaveats, hazardCards, soundingReadingSteps } from "./data/layers-copy.js";
import { prepareRecognitionRegion, widerPhotoRegion } from "./lib/photo-frame.js";
import { createPhotoOperationScope } from "./lib/photo-operation.js";
import { PhotoRecognitionResult } from "./components/PhotoRecognitionResult.jsx";
import { ApplicationInfo } from "./components/ApplicationInfo.jsx";
import { observationFromRecognition } from "./lib/observations.js";
import { cloudComparisonCandidates } from "./lib/photo-recognition.js";
import { widerRecognitionMessage } from "./lib/recognition-message.js";
import { saveObservation } from "./lib/observation-store.js";
import {
  AirplaneTilt,
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  ArrowsClockwise,
  BookOpen,
  Camera as CameraIcon,
  CaretDown,
  CaretRight,
  Check,
  Cloud,
  CloudRain,
  Compass,
  DownloadSimple,
  Eye,
  Flask,
  Gauge,
  GraduationCap,
  House,
  ImageSquare,
  Info,
  Lightning,
  List,
  MagnifyingGlass,
  MapPin,
  Notebook,
  Plus,
  ShieldCheck,
  Stack,
  ThumbsDown,
  ThumbsUp,
  Trash,
  UploadSimple,
  Warning,
  Wind,
  X,
} from "@phosphor-icons/react";
import { cloudLevels, clouds, getCloud, getCloudImage } from "./data/clouds.js";
import {
  comparisonDimensions,
  comparisonPresets,
  defaultComparisonIds,
} from "./data/comparison.js";
import {
  getCloudProfile,
  getTaxonomyTerm,
  taxonomyCategories,
  taxonomyTerms,
} from "./data/encyclopedia.js";
import {
  hardCases,
  lessonPractices,
  learningModules,
  moduleChecks,
  placementQuestions,
  quizQuestions,
} from "./data/learning.js";
import { lessons } from "./data/lessons.js";
import { weatherLessonLinks, weatherWorkshopCatalog } from "./lib/weather-lesson-links.js";
import { stations, metarStation, stationFor, stationHref, chapterExperiment } from "./laboratory/catalog.js";
import { labArt } from "./laboratory/art.js";
import { PhotoLoupe } from "./components/PhotoLoupe.jsx";
import { useAtlasFocus } from "./laboratory/useAtlasFocus.jsx";
import { ProfileCursor, ProfileReadout, ProfileViewport } from "./laboratory/ProfileProbe.jsx";
import { editName, exampleStep, nameStart } from "./laboratory/names.js";
import { galleryFeatures, photoClues, photoSubjects } from "./laboratory/photo-clues.js";
import { genusSource, photoContrast } from "./laboratory/photo-pairs.js";
import { ObservationResult } from "./laboratory/ObservationResult.jsx";
import { fieldFrame, fieldReading } from "./laboratory/field-frames.js";
import { nextLesson, studyPlan } from "./laboratory/study-path.js";
import { usePhotoProgress, useStudyTrail } from "./laboratory/useStudyTrail.jsx";
import { followReading } from "./laboratory/lesson-viewport.js";
import HeightPractice from "./laboratory/HeightPractice.jsx";
import { emptyObservation, readObservation, rememberObservation } from "./laboratory/observer-session.js";
import {
  aviationBriefingSets,
  metarDecodeSections,
  metarSectionByGroupLabel,
  metarStructurePhases,
  metarTrainingScenarios,
  tafTrainingScenarios,
} from "./data/metar-training.js";
import {
  soundingGlossary,
  soundingPressureGrid,
  soundingScenarios,
  soundingTemperatureGrid,
} from "./data/soundings.js";
import { fieldPrinciples, fieldQuestions as originalQuestions } from "./data/field-guide.js";
import { fieldQuestions as observerQuestions } from "./laboratory/observer-questions.js";
import { getSources, sourceList } from "./data/sources.js";
import {
  cloudBands,
  getWeatherLayer,
  pressureLevels,
  weatherLayers,
} from "./data/weather-layers.js";
import {
  createObservationDraft,
  evidenceCoverage,
  fieldHypotheses,
  nextDiscriminatingObservation,
  observationVerdict,
  pairDiscriminator,
  scoreFieldObservation,
} from "./lib/field-guide.js";
import {
  emptyNomenclatureSelection,
  evaluateNomenclature,
  nomenclatureOptions,
  nomenclaturePresets,
} from "./lib/nomenclature.js";
import { calculatePlacement } from "./lib/placement.js";
import { illustratedPlacement } from "./sky-atlas/placement.js";
import { soundingPath, soundingPoint, soundingSummary } from "./lib/sounding.js";
import {
  clearAviationReview,
  clearPhotoFeedback,
  loadAviationReview,
  loadLessonPosition,
  loadObservationDraft,
  loadOnboarding,
  loadPhotoFeedback,
  loadProfile,
  saveAviationReview,
  saveLessonPosition,
  saveObservationDraft,
  saveOnboarding,
  savePhotoFeedback,
  saveProfile,
} from "./lib/storage.js";
import {
  createRecognitionQuestion,
  recognitionMastery,
  recognitionRoundSize,
  recognitionSeries,
  recognitionSummary,
  nextRecognitionCloud,
  selectRecognitionCloud,
  shuffle,
  weakestRecognitionCloud,
} from "./lib/recognition.js";
import { studyQuiz } from "./lib/study-quiz.js";
import {
  aviationReviewPriority,
  aviationReviewQueue,
  aviationReviewSummary,
  chooseDifferentScenario,
  createAviationQuestionBank,
  evaluateTrainingAnswer,
  updateAviationReview,
} from "./lib/metar-training.js";
import { matchingCue, searchCloudAtlas, searchTaxonomyTerms } from "./lib/cloud-search.js";
import { matchingTopics } from "./sky-atlas/topics.js";
import { atlasDestination, atlasExercises, atlasLessonHref } from "./lib/atlas-navigation.js";
import { downloadAtlas } from "./lib/offline-atlas.js";
import {
  pressureSurfaceContext,
  weatherLayerReading,
} from "./lib/weather-layers.js";
import { windFromCloudMotion } from "./lib/wind.js";
import { compactObservationPhoto } from "./lib/journal.js";
import {
  localDateKey,
  millisecondsUntilNextLocalDay,
  selectDailyCloud,
  selectDailyPractice,
} from "./lib/daily-cloud.js";
import {
  captureCloudPhoto,
  discardPhotoPreview,
  isPhotoCaptureCancellation,
  isPhotoRecognitionSupported,
  photoCaptureErrorMessage,
  proposeCloudPhotoRegions,
  recognizeCloudPhoto,
} from "./lib/native-cloud-recognizer.js";

const navItems = [
  { id: "home", label: "Start", icon: House },
  { id: "learn", label: "Nauka", icon: BookOpen },
  { id: "atlas", label: "Atlas", icon: Cloud },
  { id: "layers", label: "Warstwy", icon: Stack },
  { id: "journal", label: "Dziennik", icon: Notebook },
];

const nativeNavigation = [
  { id: "home", label: "Dziś", icon: House },
  { id: "journal", label: "Moje niebo", icon: ImageSquare },
  { id: "atlas", label: "Atlas", icon: Cloud },
  { id: "layers", label: "Warstwy", icon: Stack },
];
const nativeLayout = Capacitor.getPlatform() === "ios" || import.meta.env.VITE_QA_NATIVE_LAYOUT === "1";
const nativeEdition = import.meta.env.MODE === "native" || import.meta.env.MODE === "testflight";
export const previewLabel = import.meta.env.BASE_URL === "/chmurnik/" && !nativeLayout ? "Podgląd 1.6" : "";
const cameraCover = nativeEdition || import.meta.env.VITE_QA_PHOTO_RECOGNITION
  ? import.meta.glob("./components/recognition-cover.webp", { eager: true, import: "default", query: "?url" })["./components/recognition-cover.webp"]
  : null;
// Use the same illustrated experience on Pages, the domain root and both Apple builds.
const pagesPreview = (import.meta.env.BASE_URL === "/chmurnik/" && !nativeLayout)
  || (import.meta.env.BASE_URL === "/" && import.meta.env.MODE && (nativeEdition ? nativeLayout : !nativeLayout));
const MapStudio = pagesPreview
  ? lazy(() => import("./warstwy/Studio.jsx").catch(() => ({
    default: () => <main className="page" role="alert">
      <h1>Nie udało się otworzyć mapy</h1>
      <button className="button button--primary" onClick={() => location.reload()}>Odśwież</button>
      <a className="back-button" href="#/layers/decoder">Otwórz Czytnik Windy</a>
    </main>,
  })))
  : null;
const mapPractice = {
  warstwy: [["cloud-base", "Jedna chmura, trzy spojrzenia"], ["cloud-tops", "Wierzchołki i prześwity"], ["temperature", "Inwersja w dolinie"]],
  obserwacja: [["cloud-bands", "Ile nieba widać?"]],
  procesy: [["humidity", "Ile brakuje do nasycenia?"]],
  wiatr: [["wind", "Wiatr nad doliną"]],
  fronty: [["rain-thunder", "Jak czytać sumę opadu?"]],
  zagrozenia: [["cape", "Czy energia wystarczy do burzy?"]],
};
const AtlasStudio = pagesPreview
  ? lazy(() => import("./sky-atlas/AtlasStudio.jsx").catch(() => ({
    default: ({ mode, children }) => mode === "index" ? children() : <section role="alert">
      <p>Nie udało się otworzyć ilustracji. Sprawdź połączenie i spróbuj ponownie.</p>
      <button className="button button--primary" onClick={() => location.reload()}>Odśwież</button>
      <a className="back-button" href="#/atlas/observer">Otwórz Obserwatora</a>
    </section>,
  })))
  : null;
const SkyTrials = pagesPreview
  ? lazy(() => import("./sky-trials/SkyTrials.jsx").catch(() => ({
    default: () => <main className="page">
      <h1>Nie udało się otworzyć ćwiczeń</h1>
      <p>Sprawdź połączenie i odśwież stronę albo wróć do kursu.</p>
      <button className="button button--primary" onClick={() => location.reload()}>Odśwież</button>
      <a className="back-button" href="#/learn">Wróć do lekcji</a>
    </main>,
  })))
  : null;
const fieldQuestions = pagesPreview ? observerQuestions : originalQuestions;
const entrySurvey = pagesPreview ? illustratedPlacement : placementQuestions;
const surveyArt = pagesPreview
  ? import.meta.glob("./sky-atlas/art/lab-plate-{cc,ac,congestus,calvus}.webp", { eager: true, import: "default", query: "?url" })
  : null;
const offlineScript = import.meta.env.PROD && !Capacitor.isNativePlatform() && "serviceWorker" in navigator
  ? new URL(import.meta.env.BASE_URL + "service-worker.js", window.location.href).href : null;
const scrollBehavior = () => nativeLayout || window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ? "instant" : "smooth";
const Laboratory = pagesPreview
  ? lazy(() => import("./laboratory/Laboratory.jsx").catch(() => ({
    default: ({ workspace }) => {
      const Wrapper = workspace ? "section" : "main";
      const Title = workspace ? "h2" : "h1";
      return <Wrapper className="page"><Title>Nie udało się otworzyć laboratorium</Title>
      <p>{nativeLayout ? "Nie udało się wczytać ćwiczeń z aplikacji. Spróbuj ponownie."
        : "Sprawdź połączenie lub odśwież stronę, aby pobrać aktualne doświadczenia."}</p>
      <button className="button button--primary" onClick={() => location.reload()}>Odśwież</button>
      <a className="back-button" href="#/home">Wróć na start</a></Wrapper>;
    },
  })))
  : null;
const macWorkspace = isMacWorkspace();
const workspaceItems = [
  ...nativeNavigation.filter((item) => item.id !== "layers"),
  { id: "learn", label: "Lekcje", icon: BookOpen },
  { id: "practice/metar", label: "METAR i TAF", icon: AirplaneTilt },
  { id: "practice/wind", label: "Wiatr", icon: Wind },
  { id: "layers", label: "Mapy i warstwy", icon: Stack },
];

const publicAsset = (path) => `${import.meta.env.BASE_URL}${path}`;

const dialogFocusableSelector = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "details > summary",
  "[tabindex]:not([tabindex='-1'])",
].join(",");
const dialogStack = [];

function useDialogFocus(onClose, focusFirstControl = true, active = true) {
  const dialogRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!active) return;
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogStack.push(dialog);

    const focusFrame = window.requestAnimationFrame(() => {
      const firstFocusable = focusFirstControl
        ? dialog?.querySelector(dialogFocusableSelector)
        : null;
      (firstFocusable || dialog)?.focus();
    });

    const handleKeyDown = (event) => {
      if (dialogStack.at(-1) !== dialog) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }

      if (event.key !== "Tab" || !dialog) return;
      const focusable = [...dialog.querySelectorAll(dialogFocusableSelector)]
        .filter((element) => !element.hasAttribute("disabled") && element.getClientRects().length > 0);

      if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable.at(-1);
      const active = document.activeElement;
      // Some dialogs initially focus their container to announce the heading.
      const needsEntry = active === dialog || !dialog.contains(active);
      if (event.shiftKey && (active === first || needsEntry)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || needsEntry)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", handleKeyDown);
      const stackIndex = dialogStack.lastIndexOf(dialog);
      if (stackIndex >= 0) dialogStack.splice(stackIndex, 1);
      document.body.style.overflow = previousOverflow;
      // Returning focus to a tour or placement trigger must not scroll the
      // newly opened activity to the trigger's position on the old page.
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: pagesPreview });
    };
  }, [active, focusFirstControl]);

  return dialogRef;
}

function useRoute() {
  const getHash = () => window.location.hash.replace("#/", "") || import.meta.env.VITE_QA_ROUTE || "home";
  const [route, setRoute] = useState(getHash);

  useEffect(() => {
    const update = event => {
      // Hash links out of the laboratory bypass navigate(). Don't carry a
      // scrolled catalogue into a lesson and overwrite its reading position.
      if ((pagesPreview && event.oldURL?.includes("#/laboratorium"))
        || (MapStudio && (event.oldURL?.includes("#/layers") || event.newURL?.includes("#/layers/mapa/")))
        || (SkyTrials && event.oldURL?.includes("#/learn/spojrzenia"))
        || (AtlasStudio && /#\/atlas\/(noc|loty|rysuj)/.test(event.oldURL))) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      setRoute(getHash());
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  const navigate = (next, options) => {
    if (pagesPreview && options?.replace === true) {
      // Changing a photo is not a new visit. Preserve the scroll position
      // and the previous history entry (often a completed observation).
      try {
        window.history.replaceState(window.history.state, "", `#/${next}`);
        setRoute(next);
      } catch {
        window.location.replace(`#/${next}`);
      }
      return;
    }
    window.location.hash = `/${next}`;
    window.scrollTo({ top: 0, behavior: pagesPreview ? "instant" : scrollBehavior() });
  };

  return [route, navigate];
}

function useTabStrip(tab) {
  const strip = useRef(null);
  useLayoutEffect(() => {
    const node = strip.current;
    const active = node?.querySelector(".active");
    if (!active) return;
    // Reveal the current tab on a deep link without moving the whole page.
    const reveal = () => {
      const box = node.getBoundingClientRect();
      const item = active.getBoundingClientRect();
      if (item.left < box.left || item.right > box.right) {
        node.scrollLeft += item.left - box.left + (item.width - box.width) / 2;
      }
    };
    reveal();
    const resize = new ResizeObserver(reveal);
    resize.observe(node);
    resize.observe(active);
    return () => resize.disconnect();
  }, [tab]);
  return strip;
}

function moveTab(event) {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  const items = [...event.currentTarget.querySelectorAll("button")];
  const index = items.indexOf(event.target);
  if (index < 0) return;
  const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: items.length - 1 }[event.key];
  if (!Number.isInteger(next)) return;
  event.preventDefault();
  const button = items[(next + items.length) % items.length];
  button.focus({ preventScroll: true });
  button.click();
}

function useQuestionFocus(dialog, question, answered) {
  const feedback = useRef(null);
  const previous = useRef(question);
  useEffect(() => {
    if (!dialog.current) return;
    if (previous.current !== question) {
      dialog.current.scrollTop = 0;
      dialog.current.focus({ preventScroll: true });
    } else if (answered && feedback.current) {
      feedback.current.focus({ preventScroll: true });
      const sticky = dialog.current.querySelector(".recognition-test--inspect .recognition-header");
      dialog.current.scrollTop = Math.max(0, feedback.current.offsetTop - (sticky?.offsetHeight || 0) - 16);
    }
    previous.current = question;
  }, [dialog, question, answered]);
  return feedback;
}

function SourceButton({ ids, onOpen, compact = false }) {
  const count = getSources(ids).length;
  if (!count) return null;

  return (
    <button className={`source-button ${compact ? "source-button--compact" : ""}`} onClick={() => onOpen(ids)}>
      <Info size={16} weight="bold" />
      {compact ? `${count} źr.` : count === 1 ? "Zobacz źródło" : `Źródła (${count})`}
    </button>
  );
}

function SourceDrawer({ ids, onClose }) {
  const selected = getSources(ids);
  const dialogRef = useDialogFocus(onClose);

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <aside
        ref={dialogRef}
        className="source-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Źródła"
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="drawer-header">
          <div>
            <span className="eyebrow">Warsztat źródłowy</span>
            <h2>Skąd to wiemy</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Zamknij źródła">
            <X size={22} />
          </button>
        </div>
        <p className="drawer-intro">
          Rozdzielamy normę klasyfikacyjną, poradniki operacyjne i objaśnienia interfejsu. To nie są źródła o tej samej roli.
        </p>
        <div className="source-list">
          {selected.map((source) => (
            <article className="source-record" key={source.id}>
              <span className="source-kind">{source.kind}</span>
              <h3>{source.title}</h3>
              <p className="source-org">{source.organization}</p>
              <p>{source.scope}</p>
              <p className="source-trust">{source.trust}</p>
              <a href={source.url} target="_blank" rel="noreferrer">
                Otwórz oryginał <ArrowSquareOut size={15} />
              </a>
              <small>Dostęp sprawdzony: {source.retrieved}</small>
            </article>
          ))}
        </div>
      </aside>
    </div>
  );
}

function AppHeader({ route, navigate, children }) {
  const [open, setOpen] = useState(false);
  const items = nativeLayout ? nativeNavigation : navItems;
  const descriptor = previewLabel || "atlas chmur i atmosfery";

  return (
    <header className="app-header">
      <button className="brand" onClick={() => navigate("home")}
        aria-label={pagesPreview ? "Chmurnik, " + descriptor + ", strona główna" : "Chmurnik, strona główna"}>
        <span className="brand-wordmark-mark" aria-hidden="true" />
        <span className="sr-only">Chmurnik</span>
        <span className="brand-descriptor" data-preview={previewLabel ? "" : undefined}><i aria-hidden="true" />{descriptor}</span>
      </button>
      <nav className="desktop-nav" aria-label="Główna nawigacja">
        {items.map((item) => (
          <button
            key={item.id}
            className={route === item.id ? "active" : ""}
            onClick={() => navigate(item.id)}
            aria-current={route === item.id ? "page" : undefined}
          >
            {item.label}
          </button>
        ))}
      </nav>
      {Laboratory && <a className="lab-nav" href="#/laboratorium" aria-current={route === "laboratorium" ? "page" : undefined}
        onClick={() => setOpen(false)}><Flask size={20} aria-hidden="true" />Laboratorium</a>}
      {children}
      <button className="menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">
        {open ? <X size={24} /> : <List size={24} />}
      </button>
      {open && (
        <div className="mobile-menu">
          {[...navItems, { id: "practice/metar", label: "Pracownia terenowa", icon: Compass }].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                navigate(item.id);
                setOpen(false);
              }}
            >
              <item.icon size={20} />
              {item.label}
              <CaretRight size={16} />
            </button>
          ))}
        </div>
      )}
    </header>
  );
}

function BottomNav({ route, navigate }) {
  const items = nativeLayout ? nativeNavigation : navItems;
  const active = nativeLayout && ["learn", "practice"].includes(route) ? "layers" : route;
  return (
    <nav className="bottom-nav" aria-label="Nawigacja mobilna">
      {items.map((item) => (
        <button
          key={item.id}
          className={active === item.id ? "active" : ""}
          onClick={() => navigate(item.id)}
          aria-current={active === item.id ? "page" : undefined}
        >
          <item.icon size={22} weight={active === item.id ? "fill" : "regular"} />
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}

function HeightScale() {
  return (
    <div className="height-scale" aria-hidden="true">
      <span>12 km</span>
      <i />
      <span>7 km</span>
      <i />
      <span>2 km</span>
      <i />
      <span>0</span>
    </div>
  );
}

function CloudName({ children }) {
  return <span className="scientific-name" lang="la">{children}</span>;
}

function useLocalDay() {
  const [day, setDay] = useState(() => new Date());

  useEffect(() => {
    const refresh = () => {
      const now = new Date();
      if (localDateKey(now) !== localDateKey(day)) setDay(now);
    };
    const timer = window.setTimeout(refresh, millisecondsUntilNextLocalDay(day) + 100);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [day]);

  return day;
}

function HomePage({
  navigate,
  day = new Date(),
  profile,
  onPlacement,
  completed,
  reading,
  onSources,
  onOpenRecommended,
  onOpenOnboarding,
  onOpenRecognition,
  onOpenPhotoRecognition,
  showPhotoRecognition,
}) {
  const plan = reading?.plan;
  const recommended = plan?.module || learningModules.find(module => module.id === profile?.moduleId) || learningModules[0];
  const followPlan = () => plan?.finished ? onOpenRecognition() : onOpenRecommended(recommended.id, plan?.resume);
  const observation = pagesPreview && readObservation();
  const answers = observation && evidenceCoverage(observation.answers);
  const progress = Math.round((completed.length / learningModules.length) * 100);
  const [dailyAnswerVisible, setDailyAnswerVisible] = useState(false);
  const [dailyPhoto, setDailyPhoto] = useState("loading");
  const daily = useMemo(() => pagesPreview ? selectDailyPractice(clouds, day) : selectDailyCloud(clouds, day), [day]);
  const inspection = useAtlasFocus(daily?.image, pagesPreview && dailyAnswerVisible, publicAsset);
  const todayLabel = useMemo(() => new Intl.DateTimeFormat("pl-PL", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(day), [day]);

  return (
    <main>
      <section className="hero compact-home">
        <div className="hero-content">
          <span className="hero-kicker">Dzisiaj · {todayLabel}</span>
          <h1>Poznaj chmury nad sobą</h1>
          <p>
            Spójrz w niebo. Wybierz kształt i porównaj go ze zdjęciami w atlasie.
          </p>
          <div className="hero-actions">
            <button
              className="button button--coral"
              onClick={showPhotoRecognition ? onOpenPhotoRecognition : () => navigate("atlas/observer")}
            >
              {showPhotoRecognition ? <CameraIcon size={19} /> : <Eye size={19} />}
              {showPhotoRecognition ? "Sprawdź chmury na zdjęciu" : observation?.resultsOpen
                ? "Wróć do wyniku obserwacji" : answers ? `Wróć do obserwacji · ${answers}/${fieldQuestions.length}`
                : "Rozpoznaj widoczne cechy"}
            </button>
            {plan?.active ? <button className="button button--secondary study-home" onClick={followPlan}>
              <BookOpen size={19} aria-hidden="true" />
              {plan.finished ? "Powtórka ze zdjęciami" : plan.resume
                ? `Wznów lekcję ${recommended.number} · rozdział ${plan.chapter + 1}`
                : `Przejdź do lekcji ${recommended.number}`}
            </button> : <button className="button button--secondary" onClick={onPlacement}>
              Dobierz lekcje dla siebie
            </button>}
          </div>
        </div>
        {Laboratory ? <a className="lab-invite" href="#/laboratorium">
          <img src={labArt("hero")} alt="" fetchPriority="high" width="1320" height="660" />
          <span><strong>Laboratorium pogody</strong><small>{stations.length} doświadczeń i stacja METAR</small></span>
          <ArrowRight size={24} aria-hidden="true" />
        </a> : <figure className="hero-visual">
          <picture>
            <source
              type="image/avif"
              srcSet={`${publicAsset("assets/atmosphere-still-life-960.avif")} 960w, ${publicAsset("assets/atmosphere-still-life-1536.avif")} 1536w`}
              sizes="(max-width: 720px) calc(100vw - 30px), 72vw"
            />
            <source
              type="image/webp"
              srcSet={`${publicAsset("assets/atmosphere-still-life-960.webp")} 960w, ${publicAsset("assets/atmosphere-still-life-1536.webp")} 1536w`}
              sizes="(max-width: 720px) calc(100vw - 30px), 72vw"
            />
            <img
              src={publicAsset("assets/atmosphere-still-life.png")}
              alt=""
              className="hero-image"
              fetchPriority="high"
              decoding="async"
              width="1536"
              height="1024"
            />
          </picture>
        </figure>}
      </section>

      {daily && (
        <section className="daily-sky" aria-labelledby="daily-sky-title" data-inspect={pagesPreview || undefined}>
          <figure>
            {pagesPreview ? <PhotoLoupe key={daily.image.id} src={publicAsset(daily.image.src)} onStatus={setDailyPhoto}
              alt="Zdjęcie z atlasu wybrane do dzisiejszego ćwiczenia" {...inspection.lens}
              number="Kadr dnia" /> : <>
            <img
              src={publicAsset(daily.image.src)}
              alt="Zdjęcie z atlasu wybrane do dzisiejszego ćwiczenia"
              loading="eager"
              decoding="async"
            />
            <figcaption>Kadr {String(daily.index + 1).padStart(2, "0")} / {daily.total}</figcaption>
            </>}
          </figure>
          <div className="daily-sky__content">
            <span className="eyebrow">Dzisiejsze ćwiczenie z atlasu</span>
            {pagesPreview && dailyPhoto === "failed" ? <>
              <h2 id="daily-sky-title">Wróć do zdjęcia po połączeniu z siecią</h2>
              <p>W Atlasie możesz pobrać komplet zdjęć na później. Tymczasem spróbuj doświadczenia bez zdjęcia.</p>
              <a className="button button--secondary" href="#/laboratorium">Otwórz laboratorium <ArrowRight /></a>
            </> : <>
            <h2 id="daily-sky-title">Co widzisz, zanim poznasz nazwę?</h2>
            <p className="daily-sky__prompt">
              {pagesPreview && photoSubjects[daily.image.id] && <>{photoSubjects[daily.image.id]}{" "}</>}
              {pagesPreview ? "Zaznacz na zdjęciu szczegół, który przyciąga uwagę. Po odsłonięciu odpowiedzi porównasz go z przykładem z atlasu." :
                "Przez chwilę oceń kształt, skalę elementów, cieniowanie i rozwój pionowy."}
            </p>
            <div className="daily-sky__answer" aria-live="polite">
              {dailyAnswerVisible ? (
                <>
                  <span>{daily.cloud.level} · {daily.cloud.code}</span>
                  <h3><CloudName>{daily.cloud.name}</CloudName></h3>
                  <p>{daily.image.diagnostic || daily.cloud.headline}</p>
                  {inspection.comparison}
                  {pagesPreview && <small className="daily-credit">Fot. {daily.image.author} · {daily.image.license} ·{" "}
                    <a href={daily.image.page} target="_blank" rel="noreferrer">Plik i licencja <ArrowSquareOut size={14} /></a>
                  </small>}
                </>
              ) : !pagesPreview && (
                <p>Wybierz jedną widoczną cechę, a potem sprawdź ją w opisie chmury.</p>
              )}
            </div>
            <div className="daily-sky__actions">
              <button
                className="button button--coral"
                disabled={pagesPreview && dailyPhoto !== "ready"}
                onClick={() => { inspection.closeExample(); setDailyAnswerVisible(visible => !visible); }}
                aria-expanded={dailyAnswerVisible}
              >
                {dailyAnswerVisible ? "Ukryj odpowiedź" : "Odsłoń odpowiedź"}
                <Eye size={18} />
              </button>
              {dailyAnswerVisible && (
                <button className="text-button" onClick={() => onOpenRecognition(daily.cloud.id, daily.image.id)}>
                  Ćwicz rozpoznawanie {daily.cloud.name} <ArrowRight size={16} />
                </button>
              )}
            </div>
            </>}
          </div>
        </section>
      )}

      <section className="web-field-shortcuts"><span className="eyebrow">Pogoda w praktyce</span><PracticeLinks navigate={navigate} /><FullLearningLinks navigate={navigate} /></section>

      <section className="home-quick-links" aria-label="Skróty Chmurnika">
        <nav className="home-primary-actions" aria-label="Najważniejsze miejsca">
          <button onClick={() => navigate("atlas")}>
            <Cloud size={22} />
            <span><strong>Atlas</strong>Prawdziwe zdjęcia</span>
            <ArrowRight size={17} />
          </button>
          <button onClick={() => navigate("layers")}>
            <Stack size={22} />
            <span><strong>Warstwy</strong>Wysokość, ciśnienie i mapy</span>
            <ArrowRight size={17} />
          </button>
          <button onClick={() => navigate("learn")}>
            <BookOpen size={22} />
            <span><strong>Nauka</strong>Lekcje z ćwiczeniami</span>
            <ArrowRight size={17} />
          </button>
        </nav>
        <div className="home-guidance-row">
          <button className="home-tour-card" onClick={onOpenOnboarding}>
            <picture aria-hidden="true">
              <source type="image/avif" srcSet={publicAsset("assets/observer-guide-still-life-720.avif")} />
              <source type="image/webp" srcSet={publicAsset("assets/observer-guide-still-life-720.webp")} />
              <img src={publicAsset("assets/observer-guide-still-life.png")} alt="" />
            </picture>
            <span><small>Pierwszy raz?</small><strong>Oprowadzenie</strong></span>
            <ArrowRight size={17} />
          </button>
          <button className="home-test-card" onClick={() => onOpenRecognition()}>
            <Eye size={21} />
            <span><small>Na prawdziwych zdjęciach</small><strong>Sprawdź się</strong></span>
          </button>
        </div>
      </section>

      <section className="web-app-note" aria-label="CHMURNIK w App Store">
        <div>
          <span className="eyebrow">Już także na iPhone’a</span>
          <p>Z wersji WWW korzystasz bez konta i instalacji. <strong>Na iPhonie możesz też analizować własne zdjęcia w aplikacji.</strong></p>
        </div>
        <a className="button button--secondary" href="https://apps.apple.com/pl/app/chmurnik/id6782159027" target="_blank" rel="noopener noreferrer">
          Bezpłatnie w App Store <ArrowRight size={18} aria-hidden="true" />
        </a>
      </section>

      <section className="paper-section home-intro home-intro--compact">
        <div className="section-heading split-heading">
          <div>
            <span className="eyebrow">{profile ? "Twoja ścieżka" : "Nie musisz znać nazw"}</span>
            <h2>{profile ? profile.title : "Zacznij od widocznych cech"}</h2>
          </div>
          <SourceButton ids={["wmoAtlas"]} onOpen={onSources} />
        </div>
        <p className="section-lead">
          {profile
            ? profile.message
            : "Przyjrzyj się kształtowi chmury, wielkości jej części i temu, jak przepuszcza światło. Lekcje pomogą Ci połączyć te obserwacje z nazwą i sposobem powstawania chmury."}
        </p>

      </section>

      <section className="home-visual-folio" aria-labelledby="home-folio-title">
        <header>
          <span className="eyebrow">Pracownie</span>
          <h2 id="home-folio-title">Atmosferę poznajesz przez obserwację, porównanie i działanie.</h2>
        </header>
        <div>
          <button onClick={() => navigate("learn/procesy")}>
            <picture>
              <source
                type="image/avif"
                srcSet={`${publicAsset("assets/convection-still-life-720.avif")} 720w, ${publicAsset("assets/convection-still-life-1280.avif")} 1280w`}
                sizes="(max-width: 720px) calc(100vw - 30px), (max-width: 900px) calc((100vw - 58px) / 2), calc((100vw - 76px) / 3)"
              />
              <source
                type="image/webp"
                srcSet={`${publicAsset("assets/convection-still-life-720.webp")} 720w, ${publicAsset("assets/convection-still-life-1280.webp")} 1280w`}
                sizes="(max-width: 720px) calc(100vw - 30px), (max-width: 900px) calc((100vw - 58px) / 2), calc((100vw - 76px) / 3)"
              />
              <img
                src={publicAsset("assets/convection-still-life.png")}
                alt=""
                loading="lazy"
                decoding="async"
                width="1586"
                height="992"
              />
            </picture>
            <span>Procesy</span>
            <strong>Jak rośnie konwekcja</strong>
          </button>
          <button onClick={() => navigate("layers")}>
            <picture>
              <source
                type="image/avif"
                srcSet={`${publicAsset("assets/wind-profile-still-life-720.avif")} 720w, ${publicAsset("assets/wind-profile-still-life-1280.avif")} 1280w`}
                sizes="(max-width: 720px) calc(100vw - 30px), (max-width: 900px) calc((100vw - 58px) / 2), calc((100vw - 76px) / 3)"
              />
              <source
                type="image/webp"
                srcSet={`${publicAsset("assets/wind-profile-still-life-720.webp")} 720w, ${publicAsset("assets/wind-profile-still-life-1280.webp")} 1280w`}
                sizes="(max-width: 720px) calc(100vw - 30px), (max-width: 900px) calc((100vw - 58px) / 2), calc((100vw - 76px) / 3)"
              />
              <img
                src={publicAsset("assets/wind-profile-still-life.png")}
                alt=""
                loading="lazy"
                decoding="async"
                width="1586"
                height="992"
              />
            </picture>
            <span>Warstwy</span>
            <strong>Wiatr na różnych wysokościach</strong>
          </button>
          <button onClick={() => navigate("atlas")}>
            <picture>
              <source
                type="image/avif"
                srcSet={`${publicAsset("assets/upper-atmosphere/noctilucent-clouds-laboe-720.avif")} 720w, ${publicAsset("assets/upper-atmosphere/noctilucent-clouds-laboe-1280.avif")} 1280w`}
                sizes="(max-width: 720px) calc(100vw - 30px), (max-width: 900px) calc((100vw - 58px) / 2), calc((100vw - 76px) / 3)"
              />
              <source
                type="image/webp"
                srcSet={`${publicAsset("assets/upper-atmosphere/noctilucent-clouds-laboe-720.webp")} 720w, ${publicAsset("assets/upper-atmosphere/noctilucent-clouds-laboe-1280.webp")} 1280w`}
                sizes="(max-width: 720px) calc(100vw - 30px), (max-width: 900px) calc((100vw - 58px) / 2), calc((100vw - 76px) / 3)"
              />
              <img
                src={publicAsset("assets/upper-atmosphere/noctilucent-clouds-laboe.jpg")}
                alt="Obłoki srebrzyste nad wodą w Laboe"
                loading="lazy"
                decoding="async"
                width="1920"
                height="1280"
              />
            </picture>
            <span>Atlas</span>
            <strong>{AtlasStudio ? "Ilustracje, zdjęcia i zjawiska nocne" : "Zdjęcia i opisy chmur"}</strong>
          </button>
        </div>
      </section>

      {plan?.finished ? <section className="blue-section study-finished">
        <div className="section-heading section-heading--light">
          <div><span className="eyebrow">{completed.length} z {learningModules.length} modułów</span>
            <h2>Cała ścieżka za Tobą</h2>
          </div>
        </div>
        <p>Wróć do wybranej lekcji albo sprawdź, co rozpoznasz na zdjęciach bez podpisów.</p>
        <button className="button button--glass" onClick={() => navigate("learn")}>Zobacz swoje lekcje <ArrowRight size={20} /></button>
      </section> : <section className="blue-section">
        <div className="section-heading section-heading--light">
          <div>
            <span className="eyebrow">{plan?.resume ? "Wróć do czytania · rozdział " + (plan.chapter + 1) : "Następny krok"}</span>
            <h2>{recommended.title}</h2>
          </div>
          {(profile || (pagesPreview && completed.length > 0)) && <span className="progress-badge">{progress}% ścieżki</span>}
        </div>
        <p>{plan?.resume ? lessons[recommended.id].chapters[plan.chapter].title : recommended.summary}</p>
        <div className="module-preview">
          <div>
            <span>{recommended.level} · {recommended.minutes} min</span>
            <div className="tag-row">
              {recommended.outcomes.slice(0, 4).map((item) => <span key={item}>{item}</span>)}
            </div>
          </div>
          <button className="round-button" onClick={followPlan} aria-label={plan?.resume ? "Wróć do czytania" : "Przejdź do rekomendowanego modułu"}>
            <ArrowRight size={24} />
          </button>
        </div>
      </section>}

      <section className="paper-section promise-section">
        <div className="promise-quote">
          <Eye size={28} />
          <blockquote>Łatwiej rozpoznać chmurę, gdy wiesz, na jakie cechy patrzeć.</blockquote>
        </div>
        <div className="promise-grid">
          <article>
            <span>01</span>
            <h3>Lekcje dopasowane do Ciebie</h3>
            <p>Krótki test podpowie, od którego tematu zacząć. Wszystkie lekcje pozostają dostępne.</p>
            {plan?.active && <button className="text-button study-placement" onClick={onPlacement}>
              Dobierz lekcje dla siebie <ArrowRight size={18} />
            </button>}
          </article>
          <article>
            <span>02</span>
            <h3>Więcej niż nazwy rodzajów</h3>
            <p>Atlas opisuje również gatunki, odmiany i przemiany chmur oraz pomaga porównywać podobne formy.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Źródła na widoku</h3>
            <p>Przy opisach i ćwiczeniach znajdziesz odnośniki do materiałów, na których je oparto.</p>
          </article>
        </div>
      </section>
    </main>
  );
}

const onboardingSteps = [
  {
    eyebrow: "01 · Atlas chmur",
    title: "Zacznij od chmury, którą widzisz",
    body: "Atlas zawiera prawdziwe zdjęcia i opisy cech rozpoznawczych. Porównaj kształt, cieniowanie i wielkość części chmury z tym, co masz przed sobą.",
    image: "assets/observer-guide-still-life-720.webp",
    alt: "Filcowy obiekt obserwatora w studyjnej ramie",
  },
  {
    eyebrow: "02 · Warstwy atmosfery",
    title: "Sprawdź, co dzieje się wyżej",
    body: "Pracownia pomaga zrozumieć wysokość, ciśnienie i wiatr oraz odczytywać mapy Windy. Filcowe ilustracje objaśniają zjawiska; fotografie chmur znajdziesz w atlasie.",
    image: "assets/wind-profile-still-life-720.webp",
    alt: "Studyjny model przepływu powietrza na kilku wysokościach",
  },
  {
    eyebrow: "03 · Lekcje i ćwiczenia",
    title: "Ucz się w swoim tempie",
    body: "Możesz wybrać dowolną lekcję albo zacząć od zdjęcia dnia. Ćwiczenia zawierają wyjaśnienia odpowiedzi, a postęp zapisuje się na tym urządzeniu.",
    image: "assets/atmosphere-still-life-960.webp",
    alt: "Studyjny model warstw atmosfery",
  },
];

const nativeOnboardingSteps = [
  { ...onboardingSteps[0], eyebrow: "01 · Rozpoznawanie ze zdjęcia", title: "Sprawdź chmurę na zdjęciu", body: "Wybierz zdjęcie lub zrób nowe. Analiza odbywa się na urządzeniu, bez wysyłania fotografii. Model może się pomylić, dlatego jego podpowiedź porównasz ze zdjęciami w atlasie." },
  { ...onboardingSteps[2], eyebrow: "02 · Moje niebo", title: "Zachowaj swoje obserwacje", body: "Zapisz całe zdjęcie wraz z wynikiem analizy i dodaj własne notatki. Później możesz wrócić do obserwacji albo udostępnić pocztówkę bez prywatnych zapisków." },
  { ...onboardingSteps[1], eyebrow: "03 · Nauka i narzędzia", title: "Poznaj pogodę krok po kroku", body: "Rozczytuj METAR i TAF, obliczaj składowe wiatru i ucz się korzystać z map Windy. W pełnej pracowni znajdziesz też warstwy atmosfery, sondaże i ćwiczenia z wyjaśnieniami." },
];

const pagesTour = pagesPreview && [
  {
    ...onboardingSteps[0], eyebrow: "01 · Obserwator", title: "Jaka to chmura?",
    body: "Wybierz na niebie jedną chmurę. Opisz ją w pięciu krokach i porównaj ze zdjęciami w atlasie.",
    destination: "atlas/observer", action: "Otwórz Obserwatora",
  },
  {
    eyebrow: "02 · Laboratorium pogody", title: "Jak wysoko sięga tęcza?",
    body: "Przewidź, co zrobi łuk, kiedy Słońce będzie wyżej. Przesuń Słońce w modelu i sprawdź.",
    art: "tecza", alt: "Filcowa tęcza nad jeziorem w górskiej dolinie",
    destination: "laboratorium/tecza", action: "Przejdź do doświadczenia",
  },
  {
    ...onboardingSteps[2], eyebrow: "03 · Nauka", title: "Ucz się w swoim tempie",
    body: "W pierwszej lekcji nauczysz się patrzeć na chmurę, zanim spróbujesz ją nazwać. Możesz też wybrać inny temat.",
    destination: "learn", action: "Zobacz lekcje",
  },
];

function OnboardingModal({ onClose, onFinish, navigate }) {
  const [step, setStep] = useState(0);
  const dialogRef = useDialogFocus(onClose, false);
  useQuestionFocus(dialogRef, pagesPreview ? step : 0, false);
  const steps = nativeLayout ? nativeOnboardingSteps : pagesTour || onboardingSteps;
  const item = steps[step];
  const isLast = step === steps.length - 1;
  const startCourse = pagesPreview && !nativeLayout && isLast;

  return (
    <div className="modal-backdrop modal-backdrop--center" onMouseDown={onClose}>
      <section
        ref={dialogRef}
        className="onboarding-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        aria-describedby={pagesPreview ? "tour-description" : undefined}
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="icon-button onboarding-close" onClick={onClose} aria-label="Zamknij oprowadzenie">
          <X size={21} />
        </button>
        <figure>
          <img key={step} src={item.art ? labArt(item.art) : publicAsset(item.image)}
            data-scene={item.art} alt={item.alt} />
        </figure>
        <div className="onboarding-copy">
          <span className="eyebrow">{item.eyebrow}</span>
          <h2 id="onboarding-title">{item.title}</h2>
          <p id="tour-description">{item.body}</p>
          {item.destination && <button className="text-button tour-start" onClick={() => {
            onFinish();
            navigate(item.destination);
          }}>{item.action} <ArrowRight size={19} aria-hidden="true" /></button>}
          <div className="onboarding-progress" role="progressbar" aria-label="Oprowadzenie"
            aria-valuenow={step + 1} aria-valuemax={steps.length} aria-valuetext={`Krok ${step + 1} z ${steps.length}`}>
            {steps.map((entry, index) => (
              <span key={entry.title} className={index <= step ? "active" : ""} />
            ))}
          </div>
          <div className="onboarding-actions">
            {(!pagesPreview || !isLast) && <button className="text-button" onClick={onFinish}>Pomiń</button>}
            {step > 0 && <button className="button button--secondary" onClick={() => setStep(step - 1)}>Wstecz</button>}
            <button
              className="button button--coral"
              onClick={() => {
                if (!isLast) return setStep(step + 1);
                onFinish();
                if (startCourse) navigate("learn/obserwacja/czytaj");
              }}
            >
              {!isLast ? "Dalej" : startCourse ? "Lekcja 01" : pagesPreview ? "Do aplikacji" : "Zaczynam"} <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function PlacementModal({ onClose, onFinish }) {
  const [scores, setScores] = useState([]);
  const step = scores.length;
  const question = entrySurvey[step];
  const dialogRef = useDialogFocus(onClose);
  useQuestionFocus(dialogRef, pagesPreview ? step : 0, false);
  const result = !question && calculatePlacement(scores);
  const recommended = result && learningModules.find(module => module.id === result.moduleId);
  const unsure = "Nie wiem jeszcze";
  const options = pagesPreview && question && !question.answers.some(option => option.label === unsure)
    ? [...question.answers, { label: unsure, score: 0 }] : question?.answers;
  // The earlier weighted scale gives partial credit to distractors.
  // A misconception shouldn't move a beginner past the introductory lesson.
  const answer = score => setScores([...scores, pagesPreview && score !== 2 ? 0 : score]);
  const back = () => setScores(scores.slice(0, -1));

  return (
    <div className="modal-backdrop modal-backdrop--center" onMouseDown={onClose}>
      <div
        ref={dialogRef}
        className="placement-modal"
        role="dialog"
        aria-modal="true"
        aria-label={pagesPreview ? undefined : "Diagnoza wiedzy"}
        aria-labelledby={pagesPreview ? "placement-title" : undefined}
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="icon-button placement-close" onClick={onClose} aria-label="Zamknij diagnozę"><X size={22} /></button>
        {!result ? (
          <>
            <div className="placement-progress" aria-hidden="true">
              {entrySurvey.map((item, index) => <span key={item.id} className={index <= step ? "active" : ""} />)}
            </div>
            <span className="eyebrow">Pytanie {step + 1} z {entrySurvey.length}</span>
            <h2 id="placement-title">{question.prompt}</h2>
            {(!pagesPreview || !step) && <p className="placement-note">{pagesPreview
              ? "Dobieramy lekcję, bez ocen."
              : "To nie jest egzamin. Odpowiedź służy tylko do wyboru początku."}</p>}
            {pagesPreview && question.pair && (
              <div role="group" aria-label="Porównaj ilustracje" className="placement-pair">
                {question.pair.map(([key, alt]) => (
                  <img key={key} width="300" height="200" alt={alt}
                    src={surveyArt[`./sky-atlas/art/lab-plate-${key}.webp`]} />
                ))}
              </div>
            )}
            <div className="answer-list">
              {options.map((option) => (
                <button key={question.id + option.label} data-unsure={option.label === unsure} onClick={() => answer(option.score)}>
                  <span>{option.label}</span><ArrowRight size={18} aria-hidden="true" />
                </button>
              ))}
            </div>
            {pagesPreview && step > 0 && <button className="text-button" onClick={back}>
              <ArrowLeft size={17} /> Poprzednie pytanie
            </button>}
          </>
        ) : pagesPreview ? (
          <div className="placement-result">
            <LessonSymbol module={recommended} />
            <span className="eyebrow">Propozycja na początek · {recommended.minutes} min</span>
            <h2 id="placement-title">{recommended.title}</h2>
            <p>{recommended.summary}</p>
            <button className="button button--primary" onClick={() => onFinish(result)}>
              Otwórz lekcję {recommended.number} <ArrowRight size={18} />
            </button>
            <div className="placement-alternatives">
              <button className="text-button" onClick={back}><ArrowLeft size={17} /> Zmień odpowiedź</button>
              {recommended !== learningModules[0] &&
                <button className="text-button" onClick={() => onFinish(calculatePlacement([]))}>Zacznij od podstaw</button>}
            </div>
          </div>
        ) : (
          <div className="placement-result">
            <span className="result-icon"><Compass size={32} /></span>
            <span className="eyebrow">Rekomendowany początek</span>
            <h2>{result.title}</h2>
            <p>{result.message}</p>
            <button className="button button--primary" onClick={() => onFinish(result)}>
              Otwórz moją ścieżkę <ArrowRight size={18} />
            </button>
            <button className="text-button" onClick={() => onFinish(calculatePlacement([]))}>Mimo wszystko zacznij od zera</button>
          </div>
        )}
      </div>
    </div>
  );
}

function LessonCheck({ check }) {
  const [answer, setAnswer] = useState(null);

  return (
    <section className="lesson-check" aria-labelledby="lesson-check-title">
      <div className="lesson-check-heading">
        <span className="eyebrow">Punkt kontrolny</span>
        <h2 id="lesson-check-title">{check.prompt}</h2>
      </div>
      <div className="lesson-check-options">
        {check.options.map((option, index) => {
          const state = answer === null
            ? ""
            : index === check.correct
              ? "correct"
              : answer === index
                ? "wrong"
                : "";
          return (
            <button
              key={option}
              className={state}
              onClick={() => answer === null && setAnswer(index)}
              aria-pressed={answer === index}
            >
              <span>{String.fromCharCode(65 + index)}</span>
              <strong>{option}</strong>
              {state === "correct" && <Check size={19} />}
              {state === "wrong" && <X size={19} />}
            </button>
          );
        })}
      </div>
      {answer !== null && (
        <div className="lesson-check-feedback" aria-live="polite">
          <Info size={20} />
          <p><strong>{answer === check.correct ? "Poprawna odpowiedź." : "Zaznaczona odpowiedź nie jest poprawna."}</strong> {check.explanation}</p>
        </div>
      )}
    </section>
  );
}

function ChapterCheckpoint({ checkpoint }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="chapter-checkpoint">
      <span className="eyebrow">Spróbuj odpowiedzieć z pamięci</span>
      <h3>{checkpoint.prompt}</h3>
      <button
        type="button"
        className="text-button"
        onClick={() => setRevealed((current) => !current)}
        aria-expanded={revealed}
      >
        {revealed ? "Ukryj odpowiedź" : "Sprawdź odpowiedź"}
        <CaretDown size={17} className={revealed ? "is-open" : ""} />
      </button>
      {revealed && <p aria-live="polite">{checkpoint.answer}</p>}
    </div>
  );
}

function LessonSymbol({ module, index = learningModules.indexOf(module) }) {
  return <span aria-hidden="true" className="lesson-symbol" style={{
    backgroundImage: "url(" + labArt("lekcje") + ")",
    backgroundPosition: (index % 3) * 50 + "% " + Math.floor(index / 3) * 50 + "%",
  }} />;
}

function StudyLink({ module, chapter, onSelect }) {
  const resume = Number.isInteger(chapter);
  return <button className="study-link" onClick={() => onSelect(module.id, resume)}>
    <LessonSymbol module={module} />
    <span>
      <small>{resume ? `Wznów lekcję ${module.number} · rozdział ${chapter + 1}`
        : `Następna lekcja · ${module.number} · ${module.minutes} min`}</small>
      <strong>{resume ? lessons[module.id].chapters[chapter].title : module.title}</strong>
    </span>
    <ArrowRight size={22} aria-hidden="true" />
  </button>;
}

function ChapterTrial({ lesson, number, onOpen }) {
  const trial = chapterExperiment(lesson, number);
  if (!trial) return null;
  return <a className="chapter-trial" href={trial.href} onClick={onOpen}
    onAuxClick={event => { if (event.button === 1) onOpen(); }}>
    <span className="chapter-scene">
      <img src={labArt(trial.art)} alt="" loading="lazy" width="840" height="560" />
      {trial.art === "lotnisko" && <>
        <img src={labArt("pulap")} alt="" loading="lazy" />
        <img src={labArt("pulap")} alt="" loading="lazy" />
      </>}
    </span>
    <span><small>Laboratorium</small><strong>{trial.title}</strong></span>
    <ArrowRight size={22} aria-hidden="true" />
  </a>;
}

function goToChapter(moduleId, index, instant = false) {
  const chapter = lessons[moduleId].chapters[index];
  const node = document.getElementById(`chapter-${moduleId}-${chapter.number}`);
  // Don't animate a trip through several screens of the previous chapter.
  const far = pagesPreview && node && Math.abs(node.getBoundingClientRect().top) > window.innerHeight;
  node?.focus({ preventScroll: true });
  if (nativeEdition && nativeLayout && node && window.matchMedia("(max-width: 640px)").matches) {
    // When the chapter grows, WKWebView can restore the old touch offset
    // at the end of the focus frame. Align only the still-active chapter.
    window.requestAnimationFrame(() => {
      if (node.isConnected && node.classList.contains("is-active")) {
        node.scrollIntoView({ behavior: "instant", block: "start" });
      }
    });
    return;
  }
  node?.scrollIntoView({ behavior: instant || far ? "instant" : scrollBehavior(), block: "start" });
}

const temporaryProgress = "Nie udało się zapisać części postępu. Po ponownym otwarciu Chmurnika możesz utracić ostatnie zmiany.";

function LearnPage({
  completed,
  reading,
  jumpToReading,
  chapterNumber,
  onToggleCompleted,
  onSources,
  initialModule,
  onConsumeInitial,
  onBack,
  onSelectModule,
  recognitionStats,
  onOpenRecognition,
}) {
  const [selected, setSelected] = useState(initialModule || null);
  const [activeChapter, setActiveChapter] = useState(0);
  const [quizOpen, setQuizOpen] = useState(false);
  const [orientationOpen, setOrientationOpen] = useState(
    () => !window.matchMedia("(max-width: 640px)").matches,
  );
  const lastReadingChapter = useRef(null);
  const scrollingIntoLesson = useRef(false);
  const remember = reading?.remember || saveLessonPosition;
  const plan = reading?.plan;
  const mastery = recognitionMastery(clouds.map((cloud) => cloud.id), recognitionStats);
  const masteryAttempts = mastery.reduce((sum, item) => sum + item.attempts, 0);
  const steadyCount = mastery.filter((item) => item.state === "steady").length;
  const weakestCloudId = weakestRecognitionCloud(clouds.map((cloud) => cloud.id), recognitionStats);
  const weakestCloud = getCloud(weakestCloudId);

  useEffect(() => {
    if (initialModule) {
      setSelected(initialModule);
      onConsumeInitial();
    }
  }, [initialModule, onConsumeInitial]);

  useLayoutEffect(() => {
    if (!selected) return;
    const chapterCount = lessons[selected]?.chapters.length || 1;
    if (!reading) {
      setActiveChapter(Math.min(loadLessonPosition(selected), chapterCount - 1));
      return;
    }
    // A link from a workshop targets one chapter. Consume the number so
    // reloading after moving on resumes the new bookmark, not the old link.
    if (jumpToReading && chapterNumber) {
      const target = lessons[selected].chapters.findIndex(chapter => chapter.number === chapterNumber);
      if (target >= 0) remember(selected, target);
      onSelectModule(selected, true, { replace: true });
      return;
    }
    // Replacing the introduction URL during reading isn't a new visit.
    // Keep the text (and keyboard focus) exactly where the reader left it.
    if (jumpToReading && scrollingIntoLesson.current) {
      scrollingIntoLesson.current = false;
      return;
    }
    // Restore only on entry; another tab must not move this reader mid-page.
    const chapter = reading.positions[selected];
    lastReadingChapter.current = jumpToReading ? chapter : null;
    setActiveChapter(chapter);
    if (!jumpToReading) return;
    const frame = window.requestAnimationFrame(() => goToChapter(selected, chapter, true));
    return () => window.cancelAnimationFrame(frame);
  }, [selected, jumpToReading, chapterNumber]);

  useEffect(() => {
    const compactPlan = window.matchMedia("(max-width: 720px)");
    const handlePlanWidth = (event) => {
      if (!event.matches) setOrientationOpen(true);
    };
    compactPlan.addEventListener("change", handlePlanWidth);
    return () => compactPlan.removeEventListener("change", handlePlanWidth);
  }, []);

  useEffect(() => {
    if (!selected) return;
    const compactLesson = window.matchMedia("(max-width: 640px)");
    const chapters = [...document.querySelectorAll(".lesson-chapters .lesson-chapter")];
    if (pagesPreview) return followReading(chapters, setActiveChapter, index => {
      if (lastReadingChapter.current === index) return;
      lastReadingChapter.current = index;
      setActiveChapter(index);
      remember(selected, index);
      if (!jumpToReading) {
        scrollingIntoLesson.current = true;
        onSelectModule(selected, true, { replace: true });
      }
    });
    lastReadingChapter.current = null;
    let frame;
    const rememberReadingChapter = () => {
      if (window.innerWidth <= 640 || compactLesson.matches) return;
      const readingLine = Math.min(window.innerHeight * 0.4, 240);
      const index = chapters.findIndex((chapter) => {
        const rect = chapter.getBoundingClientRect();
        return rect.top <= readingLine && rect.bottom > readingLine;
      });
      if (index !== -1) lastReadingChapter.current = index;
    };
    const handleLessonWidth = (event) => {
      if (event.matches && lastReadingChapter.current !== null) {
        setActiveChapter(lastReadingChapter.current);
        remember(selected, lastReadingChapter.current);
      } else if (!event.matches) {
        lastReadingChapter.current = null;
        frame = window.requestAnimationFrame(rememberReadingChapter);
      }
    };
    window.addEventListener("scroll", rememberReadingChapter, { passive: true });
    compactLesson.addEventListener("change", handleLessonWidth);
    rememberReadingChapter();
    return () => {
      window.removeEventListener("scroll", rememberReadingChapter);
      compactLesson.removeEventListener("change", handleLessonWidth);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [selected, remember, jumpToReading]);

  useEffect(() => {
    if (!selected || !window.matchMedia("(max-width: 640px)").matches) return;
    const frame = window.requestAnimationFrame(() => {
      const rail = document.querySelector(`[data-lesson-contents="${selected}"]`);
      const active = rail?.querySelector(`[data-chapter-index="${activeChapter}"]`);
      if (rail && active) {
        const left = rail.scrollLeft + active.getBoundingClientRect().left - rail.getBoundingClientRect().left;
        rail.scrollTo({ left: Math.max(0, left - 20), behavior: pagesPreview ? "instant" : scrollBehavior() });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeChapter, selected]);

  if (selected) {
    const module = learningModules.find((item) => item.id === selected);
    const content = lessons[selected];
    const practice = lessonPractices[selected];
    const heightPractice = pagesPreview && (selected === "lotnictwo" || selected === "warstwy");
    const check = moduleChecks[selected];
    const isDone = completed.includes(selected);
    const following = isDone && reading && nextLesson(completed, selected);
    const experimentLinks = weatherLessonLinks(selected, import.meta.env.BASE_URL);
    const atlasExercise = AtlasStudio && atlasExercises.find(item => item.lesson === selected);
    const chooseChapter = (index) => {
      const nextIndex = Math.max(0, Math.min(index, content.chapters.length - 1));
      if (pagesPreview) lastReadingChapter.current = nextIndex;
      setActiveChapter(nextIndex);
      remember(selected, nextIndex);
      if (pagesPreview && !jumpToReading) {
        // A refresh should reopen the chosen chapter, not the introduction.
        onSelectModule(selected, true, { replace: true });
        return;
      }
      window.requestAnimationFrame(() => {
        goToChapter(selected, nextIndex, pagesPreview && window.innerWidth > 640);
      });
    };
    return (
      <main className={`page lesson-page ${activeChapter === content.chapters.length - 1 ? "is-final-chapter" : ""}`}
        data-illustrated={pagesPreview || undefined}>
        <button
          className="back-button"
          onClick={() => {
            setSelected(null);
            onBack();
          }}
        >
          <ArrowLeft size={18} /> Ścieżka nauki
        </button>
        <div className="lesson-hero">
          {pagesPreview ? <LessonSymbol module={module} /> : <span className="lesson-number">{module.number}</span>}
          <div>
            <span className="eyebrow">{module.level} · {module.minutes} min</span>
            <h1>{module.title}</h1>
            {pagesPreview && <button className="button button--primary lesson-resume" onClick={() => chooseChapter(activeChapter)}>
              {activeChapter > 0 ? "Wróć do rozdziału " + (activeChapter + 1) : "Czytaj pierwszy rozdział"} <ArrowRight size={18} />
            </button>}
            <p>{content.lead}</p>
          </div>
        </div>
        {reading?.temporary && <p className="study-warning" role="status">{temporaryProgress}</p>}
        {experimentLinks.length > 0 && <section className="lesson-experiments" aria-label="Doświadczenia do tej lekcji">
          <div><span className="eyebrow">Pracownia pogody</span>
            <h2>Sprawdź to krok po kroku</h2>
            <p>Przewodnik pokaże, co zmienić i jak odczytać wynik. Po powrocie będziesz w tym samym rozdziale lekcji.</p>
          </div>
          <div className="lesson-experiment-links">{experimentLinks.map((link) =>
            <a key={link.href} href={link.href}>{link.title}<ArrowRight size={20} /></a>
          )}{pagesPreview && [...stations, metarStation].filter(station => station.lessons.includes(selected)).map(station =>
            <a key={station.id} className="lab-lesson" href={stationHref(station, selected)}>
              <Flask size={18} aria-hidden="true" /> Laboratorium: {station.title}<ArrowRight size={18} />
            </a>)}
            {MapStudio && mapPractice[selected]?.map(([id, label]) =>
              <a key={id} href={"#/layers/mapa/" + id + "/" + selected} className="lab-lesson">
                <Stack size={18} aria-hidden="true" /> Warstwy: {label}<ArrowRight size={18} />
              </a>)}
            {atlasExercise && <a className="lab-lesson" href={"#/atlas/" + atlasExercise.route + "/lekcja"}>
              {atlasExercise.title} <ArrowRight size={18} />
            </a>}
          </div>
        </section>}
        <details
          className="lesson-orientation-disclosure"
          open={orientationOpen}
          onToggle={(event) => setOrientationOpen(event.currentTarget.open)}
        >
          <summary>
            Plan i cele lekcji
            <CaretDown size={17} />
          </summary>
          <section className="lesson-orientation" aria-label="Plan lekcji">
            <div className="lesson-time-plan">
              <span className="eyebrow">Plan na około {module.minutes} minut</span>
              <div>
                {content.timePlan.map((item) => (
                  <span key={item.label}>
                    <strong>{item.minutes} min</strong>
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
            <div className="lesson-objectives">
              <span className="eyebrow">Po tej lekcji potrafisz</span>
              <ul>
                {content.objectives.map((objective) => (
                  <li key={objective}><Check size={16} />{objective}</li>
                ))}
              </ul>
            </div>
          </section>
          <div className="lesson-source-row">
            <SourceButton ids={module.sourceIds} onOpen={onSources} />
            <p>Ten czas obejmuje czytanie, analizę przykładów, przypomnienia i ćwiczenia. Możesz pracować we własnym tempie.</p>
          </div>
        </details>
        <div className="lesson-mobile-progress" aria-label={`Rozdział ${activeChapter + 1} z ${content.chapters.length}`}>
          <div>
            <span>Rozdział {activeChapter + 1} z {content.chapters.length}</span>
            {pagesPreview ? <button type="button" onClick={() => {
              const target = document.querySelector(".lesson-contents [aria-current]");
              target?.focus({ preventScroll: true });
              target?.scrollIntoView({ behavior: scrollBehavior(), block: "start", inline: "center" });
            }}><List size={18} aria-hidden="true" /> Spis treści</button> :
              <strong>{content.chapters[activeChapter].title}</strong>}
          </div>
          <span aria-hidden="true">
            <i style={{ width: `${((activeChapter + 1) / content.chapters.length) * 100}%` }} />
          </span>
        </div>
        <nav className="lesson-contents" aria-label="Spis rozdziałów lekcji">
          <span className="eyebrow">W tej lekcji</span>
          <div data-lesson-contents={selected}>
            {content.chapters.map((chapter, index) => (
              <button
                key={chapter.number}
                data-chapter-index={index}
                className={index === activeChapter ? "active" : ""}
                onClick={() => chooseChapter(index)}
                aria-current={index === activeChapter ? "step" : undefined}
              >
                <span>{chapter.number}</span>
                {chapter.title}
              </button>
            ))}
          </div>
        </nav>
        <div className="lesson-chapters">
          {content.chapters.map((chapter, index) => (
            <article
              id={`chapter-${selected}-${chapter.number}`}
              tabIndex={-1}
              className={`lesson-chapter ${index === activeChapter ? "is-active" : ""}`}
              key={chapter.number}
            >
              <header>
                <span>{chapter.number}</span>
                <div>
                  <small>{chapter.minutes} min lektury i przypomnienia</small>
                  <h2>{chapter.title}</h2>
                </div>
              </header>
              <div className="lesson-chapter-body">
                {chapter.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {chapter.points && (
                  <ul>
                    {chapter.points.map((point) => <li key={point}>{point}</li>)}
                  </ul>
                )}
                {chapter.example && (
                  <div className="lesson-example">
                    <span>{chapter.example.label}</span>
                    <strong>{chapter.example.title}</strong>
                    <p>{chapter.example.body}</p>
                  </div>
                )}
                {chapter.callout && (
                  <div className="lesson-callout" role="note">
                    <Info size={20} />
                    <p>{chapter.callout}</p>
                  </div>
                )}
                <SourceButton ids={chapter.sourceIds} onOpen={onSources} compact={!pagesPreview} />
                <ChapterCheckpoint
                  key={`${selected}-${chapter.number}`}
                  checkpoint={chapter.checkpoint}
                />
              </div>
              {pagesPreview && <ChapterTrial lesson={selected} number={chapter.number}
                onOpen={() => remember(selected, index)} />}
              <nav className="lesson-chapter-nav" aria-label="Nawigacja między rozdziałami">
                <button
                  type="button"
                  onClick={() => chooseChapter(index - 1)}
                  disabled={index === 0}
                >
                  <ArrowLeft size={17} /> Poprzedni
                </button>
                <span>{index + 1} / {content.chapters.length}</span>
                {index < content.chapters.length - 1 ? (
                  <button type="button" onClick={() => chooseChapter(index + 1)}>
                    Następny <ArrowRight size={17} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => document
                      .getElementById(`lesson-recap-${selected}`)
                      ?.scrollIntoView({ behavior: scrollBehavior(), block: "start" })}
                  >
                    Podsumowanie <ArrowRight size={17} />
                  </button>
                )}
              </nav>
            </article>
          ))}
        </div>
        <section className="lesson-recap" id={`lesson-recap-${selected}`}>
          <span className="eyebrow">Zapamiętaj przed ćwiczeniem</span>
          <h2>Najważniejsze informacje</h2>
          <ol>
            {content.recap.map((item) => <li key={item}>{item}</li>)}
          </ol>
        </section>
        <LessonCheck key={selected} check={check} />
        <div className={heightPractice ? "lesson-practice lesson-practice--height" : "lesson-practice"}>
          <div>
            <span className="eyebrow">{heightPractice ? practice.label : "Ćwiczenie · " + practice.label}</span>
            <h2>{practice.title}</h2>
            {heightPractice ? <HeightPractice key={selected} lesson={selected} reflection={practice.steps[2]}>
              <SourceButton ids={module.sourceIds} onOpen={onSources} />
            </HeightPractice> : <>
              <p>{practice.body}</p>
              <ol>
                {practice.steps.map((step) => <li key={step}>{step}</li>)}
              </ol>
              <div className="practice-outcome">
                <Check size={20} />
                <span><strong>Warunek ukończenia:</strong> {practice.outcome}</span>
              </div>
              {SkyTrials && selected === "obserwacja" && <a className="button button--primary" href="#/learn/spojrzenia/okno">
                Otwórz notes na 90 sekund <ArrowRight size={17} aria-hidden="true" />
              </a>}
            </>}
          </div>
          <button className={`button ${isDone ? "button--done" : "button--coral"}`}
            aria-pressed={pagesPreview ? isDone : undefined}
            title={isDone && pagesPreview ? "Cofnij oznaczenie ukończenia" : undefined}
            onClick={() => {
              onToggleCompleted(selected);
              if (!isDone && pagesPreview) window.requestAnimationFrame(() =>
                document.querySelector(".study-follow")?.scrollIntoView({ block: "nearest", behavior: scrollBehavior() }));
            }}>
            {isDone ? <><Check size={19} weight="bold" /> Ukończono</> : <>Oznacz jako ukończone <Check size={19} /></>}
          </button>
        </div>
        {reading && <div className="study-follow" role="status">
          {reading.temporary && <p className="study-warning">{temporaryProgress}</p>}
          {isDone && (following ? <StudyLink module={following} onSelect={onSelectModule} /> :
            <button className="study-link" onClick={onBack}>
              <LessonSymbol index={8} />
              <span><small>Wszystkie lekcje ukończone</small><strong>Wróć do ścieżki i powtórek</strong></span>
              <ArrowRight size={22} aria-hidden="true" />
            </button>)}
        </div>}
      </main>
    );
  }

  return (
    <main className={pagesPreview ? "page lesson-shelf" : "page"}>
      <header className="page-heading workbench-heading">
        <span className="eyebrow">Nauka rozpoznawania chmur</span>
        <h1>Twoja ścieżka nauki</h1>
        {!pagesPreview && <p>Możesz iść po kolei albo wejść od razu w temat, którego potrzebujesz. Ukończenie zapisuje się tylko na tym urządzeniu.</p>}
      </header>

      <div className="path-summary">
        <div className="path-progress">
          <span style={{ width: `${(completed.length / learningModules.length) * 100}%` }} />
        </div>
        <strong>{completed.length} z {learningModules.length} modułów</strong>
        <span>{reading?.temporary ? temporaryProgress : pagesPreview && !nativeLayout ? "Postęp w tej przeglądarce" : "Postęp zapisany na tym urządzeniu"}</span>
      </div>
      {plan?.active && !plan.finished && <StudyLink module={plan.module}
        chapter={plan.resume ? plan.chapter : undefined} onSelect={onSelectModule} />}

      {pagesPreview ? <nav className="study-shortcuts" aria-label="Ćwiczenia i powtórki">
        <a href={weatherWorkshopCatalog(import.meta.env.BASE_URL)}>Pracownia <ArrowRight size={17} /></a>
        <a href="#/laboratorium">Laboratorium <Flask size={17} /></a>
        <button onClick={() => {
          const target = document.querySelector(".recognition-dashboard");
          target?.focus({ preventScroll: true });
          target?.scrollIntoView({ behavior: scrollBehavior() });
        }}>Powtórki</button>
        {SkyTrials && <a href="#/learn/spojrzenia">Trzy spojrzenia <ArrowRight size={17} /></a>}
        {AtlasStudio && <>
          <a href="#/atlas/noc">Po zmroku <ArrowRight size={17} /></a>
          <a href="#/atlas/loty">Dla pilotów <ArrowRight size={17} /></a>
        </>}
      </nav> : weatherWorkshopCatalog(import.meta.env.BASE_URL) && <section className="weather-tool-guide" aria-label="Pracownia do pełnych lekcji">
        <div><span className="eyebrow">Pracownia pogody</span><h2>Najpierw zobacz, co się zmienia</h2><p>14 doświadczeń i ćwiczeń do dziewięciu lekcji. Każde ma przewodnik, samodzielną próbę i powrót do pełnego tematu.</p></div>
        <div><a href={weatherWorkshopCatalog(import.meta.env.BASE_URL)}>Wybierz doświadczenie<ArrowRight /></a>
        </div>
      </section>}

      <div className="learning-path">
        {learningModules.map((module) => {
          const done = completed.includes(module.id);
          const chapter = reading?.positions[module.id] ?? 0;
          return (
            <button
              className="learning-card"
              key={module.id}
              onClick={() => {
                if (!pagesPreview) setSelected(module.id);
                onSelectModule(module.id);
              }}
            >
              {pagesPreview ? <LessonSymbol module={module} /> :
                <span className={`learning-number ${done ? "done" : ""}`}>{done ? <Check size={20} /> : module.number}</span>}
              <span className="learning-card-content">
                <span className="eyebrow">{pagesPreview ? module.number + " · " : ""}{module.level} · {module.minutes} min</span>
                <strong>{module.title}</strong>
                {pagesPreview && (done || chapter > 0 || reading?.order.includes(module.id)) && <small className="lesson-bookmark">
                  {done ? <><Check size={16} /> Ukończono</> :
                    <>Rozdział {chapter + 1} z {lessons[module.id].chapters.length}</>}
                </small>}
                <span className="learning-abstract">{module.summary}</span>
                {!pagesPreview && <span className="tag-row">
                  {module.outcomes.slice(0, 3).map((item) => <i key={item}>{item}</i>)}
                </span>}
              </span>
              <CaretRight size={21} />
            </button>
          );
        })}
      </div>

      <section className="recognition-dashboard" tabIndex={-1}>
        <div className="recognition-dashboard-heading">
          <div>
            <span className="eyebrow">Ćwiczenia ze zdjęciami</span>
            <h2>Twoje powtórki</h2>
            <p>
              Zobacz wyniki dla każdego rodzaju chmur i wybierz, co chcesz poćwiczyć.
              Rodzaje, przy których częściej się mylisz, wracają częściej w pytaniach.
              Te wyniki dotyczą ćwiczeń w aplikacji, nie oceny rozpoznawania w terenie.
            </p>
          </div>
          <div className="recognition-dashboard-summary" aria-label="Podsumowanie treningu">
            <span><strong>{masteryAttempts}</strong> odpowiedzi</span>
            <span><strong>{steadyCount}</strong> rodzajów z dobrym wynikiem</span>
          </div>
        </div>
        <div className="mastery-grid">
          {mastery.map((item) => {
            const cloud = getCloud(item.cloudId);
            return (
              <button
                key={item.cloudId}
                className={`mastery-card mastery-card--${item.state}`}
                onClick={() => onOpenRecognition(item.cloudId)}
                aria-label={pagesPreview ? undefined : `Ćwicz ${cloud.name}: ${item.label}`}
              >
                {pagesPreview && <span className="sr-only">Ćwicz </span>}
                <span className="mastery-code">{cloud.code}</span>
                <span className="mastery-copy">
                  <strong>{cloud.name}</strong>
                  <small>{item.label}</small>
                </span>
                <span className="mastery-score">
                  {item.attempts ? `${item.correct}/${item.attempts}` : "—"}
                </span>
              </button>
            );
          })}
        </div>
        <div className="recognition-dashboard-action">
          <p>
            Propozycja na teraz: <strong>{weakestCloud.name}</strong>.
            Wybór uwzględnia błędy oraz rodzaje, które ćwiczysz rzadziej.
          </p>
          <button className="button button--coral" onClick={() => onOpenRecognition(weakestCloudId)}>
            Rozpocznij powtórkę <ArrowRight size={18} />
          </button>
        </div>
      </section>

      <section className="quiz-invite">
        <div>
          <span className="eyebrow">Przekrojowy sprawdzian</span>
          <h2>Trzy pytania, bez rankingu</h2>
          <p>{pagesPreview ? "Za każdym razem losujesz pytania z trzech dziedzin. Po odpowiedzi sprawdzisz wyjaśnienie, a na końcu wrócisz do tematów do powtórki." : "Po każdym pytaniu zobaczysz poprawną odpowiedź i jej wyjaśnienie."}</p>
        </div>
        <button className="button button--primary" onClick={() => setQuizOpen(true)}>
          Otwórz quiz <ArrowRight size={18} />
        </button>
      </section>
      {quizOpen && <QuizModal onClose={() => setQuizOpen(false)} onSelectModule={onSelectModule} />}
    </main>
  );
}

function QuizModal({ onClose, onSelectModule }) {
  const [questions, setQuestions] = useState(() => pagesPreview ? studyQuiz() : quizQuestions);
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState(null);
  const [missed, setMissed] = useState([]);
  const question = questions[step];
  const finished = step === questions.length;
  const dialogRef = useDialogFocus(onClose);
  const feedback = useQuestionFocus(dialogRef, step, answer !== null);

  const select = (index) => {
    if (answer !== null) return;
    setAnswer(index);
    if (index !== question.correct) setMissed(items => [...items, question.lesson]);
  };

  const next = () => {
    setStep(step + 1);
    setAnswer(null);
  };

  return (
    <div className="modal-backdrop modal-backdrop--center" onMouseDown={onClose}>
      <div
        ref={dialogRef}
        className="quiz-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="study-question"
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="icon-button placement-close" onClick={onClose} aria-label="Zamknij quiz"><X size={22} /></button>
        {!finished ? (
          <>
            <span className="eyebrow">Pytanie {step + 1} / {questions.length}</span>
            <h2 id="study-question">{question.prompt}</h2>
            <div className="answer-list">
              {question.options.map((option, index) => {
                const state = answer === null ? "" : index === question.correct ? "correct" : answer === index ? "wrong" : "";
                return (
                  <button className={state} key={option} onClick={() => select(index)} disabled={answer !== null}>
                    <span>{option}</span>
                    {state === "correct" && <Check size={19} />}
                    {state === "wrong" && <X size={19} />}
                  </button>
                );
              })}
            </div>
            {answer !== null && (
              <div className="quiz-explanation" tabIndex={-1} ref={feedback} role="status">
                <Info size={20} />
                <p><strong>{answer === question.correct ? "Trafnie." : "Poprawna odpowiedź: " + question.options[question.correct].replace(/\.?$/, ".")}</strong>{" "}{question.explanation}</p>
                <button className="button button--primary" onClick={next}>{step + 1 === questions.length ? "Zobacz wynik" : "Dalej"} <ArrowRight size={17} /></button>
              </div>
            )}
          </>
        ) : (
          <div className="placement-result">
            <span className="result-icon"><GraduationCap size={34} /></span>
            <span className="eyebrow">Poprawne odpowiedzi</span>
            <h2 id="study-question">{questions.length - missed.length} / {questions.length}</h2>
            {pagesPreview ? <>
              {missed.length > 0 ? <div className="quiz-review">
                <p>Te lekcje pomogą Ci zrozumieć pomyłki:</p>
                {missed.map(id => <button key={id} onClick={() => { onClose(); onSelectModule(id); }}>
                  {learningModules.find(item => item.id === id).title}<ArrowRight size={18} />
                </button>)}
              </div> : <p>Wszystkie trzy odpowiedzi są poprawne.</p>}
              <button className="button button--secondary" onClick={() => {
                setQuestions(studyQuiz()); setStep(0); setMissed([]);
              }}>Losuj ponownie</button>
            </> : <p>Wszystkie lekcje pozostają dostępne niezależnie od wyniku. Możesz wrócić do wybranego tematu i spróbować ponownie.</p>}
            <button className="button button--primary" onClick={onClose}>Wróć do nauki</button>
          </div>
        )}
      </div>
    </div>
  );
}

function AtlasPage({
  navigate,
  onSources,
  onSaveObservation,
  initialTerm,
  openTerm = null,
  initialTab = "atlas",
  initialCloudId = null,
  initialComparisonIds = null,
  comparisonFrame,
  plateIds,
  studio,
}) {
  const [tab, setTab] = useState(initialTab);
  const tabStrip = useTabStrip(tab);
  const [level, setLevel] = useState("wszystkie");
  const [query, setQuery] = useState("");
  const [offlineState, setOfflineState] = useState("idle");
  const [cachedCount, setCachedCount] = useState(null);
  const photoCount = clouds.reduce((count, item) => count + item.images.length, 0);
  const [selection, setSelection] = useState({ id: initialCloudId });
  const { id: selected, imageId, fromTerm, plateId } = selection;
  const selectCloud = (id, imageId, options) => setSelection({ id, imageId, ...options });
  const [{ id: selectedTerm, cue }, selectTerm] = useState({ id: openTerm });
  const setSelectedTerm = (id, cue = null) => selectTerm({ id, cue });
  const closeDetails = () => {
    selectCloud(null);
    setSelectedTerm(null);
    if (openTerm) navigate("atlas/encyclopedia/" + openTerm, { replace: true });
  };
  const [comparisonIds, setComparisonIds] = useState(
    initialComparisonIds?.length >= 2 ? initialComparisonIds : comparisonPresets[1].cloudIds,
  );
  const hasAtlasQuery = Boolean(query.trim());
  const heading = {
    atlas: ["Klasyfikacja WMO", "Atlas chmur", "Wybierz jeden z dziesięciu rodzajów i sprawdź, po czym go poznasz."],
    observer: [pagesPreview ? "Obserwator" : "Rozpoznawanie po cechach", pagesPreview ? "Opisz chmurę" : "Opisz chmurę, którą widzisz", "Odpowiedz na pięć pytań, a otrzymasz propozycje do porównania z atlasem. Jeśli czegoś nie widzisz, nie musisz zgadywać."],
    compare: ["Podobne rodzaje", "Porównaj chmury", "Wybierz dwa lub trzy rodzaje i obejrzyj ich zdjęcia obok siebie. Opisy pomogą Ci zauważyć różnice."],
    encyclopedia: ["Nazewnictwo chmur", "Indeks WMO", pagesPreview ? "Wybierz hasło. Przyjrzyj się dwóm szczegółom na ilustracji, a potem odszukaj je na prawdziwym zdjęciu." : "Znajdź znaczenie nazwy gatunku, odmiany lub cechy chmury i sprawdź, z którymi rodzajami się łączy."],
    cases: ["Najczęstsze pomyłki", "Trudne przypadki", "Zobacz, które chmury łatwo pomylić i jakie obserwacje pomagają je odróżnić."],
  }[tab];

  useEffect(() => {
    setTab(initialTab);
    setSelection({ id: initialCloudId });
    setSelectedTerm(openTerm);
    if (initialComparisonIds?.length >= 2) setComparisonIds(initialComparisonIds);
  }, [initialComparisonIds?.join(","), initialCloudId, initialTab, openTerm, initialTerm?.id]);

  const filtered = searchCloudAtlas(clouds, {
    query,
    level,
    getProfile: getCloudProfile,
    taxonomyTerms,
  });
  const activities = AtlasStudio ? matchingTopics(query) : [];
  const matchedTerms = searchTaxonomyTerms(taxonomyTerms, {
    query,
    cloudList: clouds,
  });

  useEffect(() => {
    if (!offlineScript) return undefined;
    const receive = (event) => {
      if (event.source?.scriptURL !== offlineScript) return;
      if (event.data?.type === "CHMURNIK_ATLAS_CACHED") {
        setCachedCount(photoCount);
        setOfflineState("ready");
      }
      if (event.data?.type === "CHMURNIK_ATLAS_STATUS" && Number.isInteger(event.data.count)) {
        setCachedCount(event.data.count);
        setOfflineState(current => {
          if (current === "loading") return current;
          if (event.data.count === photoCount) return "ready";
          return current === "error" ? "error" : "idle";
        });
      }
      if (event.data?.type === "CHMURNIK_ATLAS_CACHE_FAILED") setOfflineState("error");
    };
    navigator.serviceWorker.addEventListener("message", receive);
    return () => navigator.serviceWorker.removeEventListener("message", receive);
  }, [photoCount]);

  useEffect(() => {
    if (!pagesPreview || tab !== "atlas" || selected || !offlineScript) return;
    const requestCount = () => {
      const worker = navigator.serviceWorker.controller;
      if (worker?.scriptURL === offlineScript) worker.postMessage({ type: "ATLAS_STATUS" });
    };
    requestCount();
    navigator.serviceWorker.addEventListener("controllerchange", requestCount);
    window.addEventListener("focus", requestCount);
    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", requestCount);
      window.removeEventListener("focus", requestCount);
    };
  }, [tab, selected]);

  useEffect(() => {
    if (offlineState !== "loading" || !offlineScript) return;
    const attempt = new AbortController();
    const failed = () => {
      if (!attempt.signal.aborted) setOfflineState("error");
      attempt.abort();
    };
    const timer = window.setTimeout(failed, 60_000);
    downloadAtlas(navigator.serviceWorker, offlineScript, attempt.signal).catch(failed);
    return () => { attempt.abort(); window.clearTimeout(timer); };
  }, [offlineState]);

  const openObserver = () => {
    selectCloud(null);
    setSelectedTerm(null);
    navigate("atlas/observer");
  };

  const openComparison = (cloudIds) => {
    selectCloud(null);
    setSelectedTerm(null);
    setComparisonIds(cloudIds);
    navigate(`atlas/compare/${cloudIds.join(",")}`);
  };

  return (
    <main className={studio ? "page atlas-page atlas-page--plates" : "page atlas-page"}>
      <header className="page-heading page-heading--inline workbench-heading">
        <div>
          <span className="eyebrow">{heading[0]}</span>
          <h1>{heading[1]}</h1>
          {!studio && <p>{heading[2]}</p>}
        </div>
        {AtlasStudio && studio && <a className="plate-draw-link" href="#/atlas/rysuj">Narysuj chmurę <ArrowRight size={17} aria-hidden="true" /></a>}
        <SourceButton ids={["wmoAtlas", "wmoSummary", "wmoPrinciples", "wmoUpperAtmosphere"]} onOpen={onSources} />
      </header>

      <div className="segmented-control" role="tablist" aria-label="Widok atlasu" ref={tabStrip} onKeyDown={moveTab}>
        {[
          ["atlas", "Rodzaje · 10"],
          ["observer", "Obserwator"],
          ["compare", "Porównaj"],
          ["encyclopedia", "Indeks · 49"],
          ["cases", "Pomyłki"],
        ].map(([id, label]) => (
          <button
            key={id}
            role="tab"
            tabIndex={tab === id ? 0 : -1}
            aria-selected={tab === id}
            className={tab === id ? "active" : ""}
            onClick={() => {
              if (id === "compare" && AtlasStudio) navigate("atlas/zestaw/" + comparisonIds.slice(0, 2).join(","));
              else if (id === "compare") openComparison(comparisonIds);
              else navigate(id === "atlas" ? "atlas" : "atlas/" + id);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {studio && <Suspense fallback={<p role="status">Rozkładam plansze…</p>}>
        <AtlasStudio mode={studio} ids={plateIds} photos={studio === "pair" && comparisonFrame === "zdjecia"}
          navigate={navigate} onPhoto={selectCloud} />
      </Suspense>}
      {tab === "atlas" && (
        <>
          <section className="atlas-search" role="search" aria-labelledby="atlas-search-title">
            <div className="atlas-search__intro">
              <span className="eyebrow">Wyszukiwarka chmur</span>
              <h2 id="atlas-search-title">Co widzisz na niebie?</h2>
              <p>Spróbuj: „burzowa”, „baranki”, „Cu” lub „kowadło”.</p>
            </div>
            <div className="atlas-search__field">
              <MagnifyingGlass size={23} />
              <label className="sr-only" htmlFor="cloud-search">Szukaj w atlasie chmur</label>
              <input
                id="cloud-search"
                type="search"
                value={query}
                onChange={(event) => {
                  const nextQuery = event.target.value;
                  setQuery(nextQuery);
                  if (nextQuery.trim()) setLevel("wszystkie");
                }}
                placeholder={AtlasStudio ? "Nazwa, kod lub cecha" : "Nazwa, kod lub cecha chmury"}
              />
              {hasAtlasQuery && (
                <button type="button" onClick={() => setQuery("")} aria-label="Wyczyść wyszukiwanie">
                  <X size={18} />
                </button>
              )}
            </div>
            <div className="atlas-search__status">
              <span aria-live="polite">
                {hasAtlasQuery
                  ? `${formatPolishCount(filtered.length, "rodzaj", "rodzaje", "rodzajów")} · ${formatPolishCount(matchedTerms.length, "hasło WMO", "hasła WMO", "haseł WMO")}`
                  : "10 rodzajów · 49 haseł WMO"}
                {hasAtlasQuery && activities.length > 0 && " · " + formatPolishCount(activities.length, "ćwiczenie", "ćwiczenia", "ćwiczeń")}
              </span>
              {hasAtlasQuery
                ? <small>Wyszukiwanie obejmuje wszystkie wysokości.</small>
                : level !== "wszystkie" && <small>Filtr wysokości: {level}</small>}
            </div>
          </section>
          {hasAtlasQuery ? (
            <AtlasSearchResults
              query={query.trim()}
              cloudResults={filtered}
              termResults={matchedTerms}
              activities={activities}
              onSelectCloud={studio ? id => navigate("atlas/plansza/" + id) : selectCloud}
              onSelectTerm={setSelectedTerm}
              onClear={() => setQuery("")}
            />
          ) : (
            <>
              <div className="atlas-tools">
                <span className="atlas-tools__label">Filtruj według typowego poziomu</span>
                <div className="filter-scroll" aria-label="Filtruj według typowego poziomu">
                  {cloudLevels.map((item) => (
                    <button
                      key={item}
                      className={level === item ? "active" : ""}
                      onClick={() => setLevel(item)}
                      aria-pressed={level === item}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
              <CloudCardGrid items={filtered} onSelect={studio ? id => navigate("atlas/plansza/" + id) : selectCloud} />
              {offlineScript && (
                <aside className="atlas-offline">
                  <div>
                    <strong>Atlas pod ręką</strong>
                    <span role="status">{pagesPreview && cachedCount !== null
                      ? "Zdjęcia dostępne bez internetu: " + cachedCount + " z " + photoCount + "."
                      : "Zachowaj prawdziwe fotografie do oglądania bez internetu."}</span>
                  </div>
                  <button type="button" onClick={() => setOfflineState("loading")} disabled={offlineState === "loading" || offlineState === "ready"}>
                    {offlineState === "ready" ? <Check size={18} /> : <DownloadSimple size={18} />}
                    {offlineState === "ready" ? "Gotowy offline" : offlineState === "loading" ? "Pobieram zdjęcia…"
                      : offlineState === "error" ? "Ponów pobieranie" : "Pobierz atlas"}
                  </button>
                  {offlineState === "error" && <small role="alert">Nie udało się zapisać całego atlasu. Sprawdź połączenie i ilość wolnego miejsca na urządzeniu.</small>}
                </aside>
              )}
              <div className="encyclopedia-stats" aria-label="Zakres encyklopedii">
                <article><strong>10</strong><span>rodzajów troposferycznych</span></article>
                <article><strong>15</strong><span>gatunków WMO</span></article>
                <article><strong>9</strong><span>odmian</span></article>
                <article><strong>25</strong><span>cech, chmur towarzyszących i klas specjalnych</span></article>
              </div>
            </>
          )}
        </>
      )}
      {tab === "encyclopedia" && (
        <EncyclopediaIndex
          key={"index-" + (initialTerm?.id || "all")}
          initialQuery={initialTerm?.name}
          onSelectTerm={setSelectedTerm}
          onSelectCloud={selectCloud}
          onSources={onSources}
        />
      )}
      {tab === "observer" && (
        <FieldObserver
          onOpenCloud={selectCloud}
          onCompareClouds={openComparison}
          onSaveObservation={onSaveObservation}
          onSources={onSources}
        />
      )}
      {tab === "compare" && !studio && (
        <CloudComparison
          initialIds={comparisonIds}
          frameNumber={comparisonFrame}
          navigate={navigate}
          onOpenCloud={selectCloud}
          onReturn={pagesPreview && readObservation().resultsOpen ? openObserver : null}
          onSources={onSources}
        />
      )}
      {tab === "cases" && <HardCases onCompareClouds={openComparison} onSources={onSources} />}
      {selected && (
        <CloudDetail
          key={selected}
          cloud={getCloud(selected)}
          initialImageId={imageId}
          fromTerm={fromTerm}
          initialPlate={plateId}
          plateCue={selection.plateCue}
          onClose={closeDetails}
          onOpenTerm={(id) => {
            selectCloud(null);
            setSelectedTerm(id);
          }}
          onOpenComparison={pair => {
            if (!pair) return openComparison(defaultComparisonIds(selected));
            selectCloud(null);
            navigate("atlas/zestaw/" + pair);
          }}
          onOpenObserver={openObserver}
          onSources={onSources}
        />
      )}
      {selectedTerm && (
        <TermDetail
          key={"entry-" + selectedTerm}
          term={getTaxonomyTerm(selectedTerm)}
          cue={cue}
          onClose={closeDetails}
          onOpenCloud={(id, termId) => {
            setSelectedTerm(null);
            setSelection({ id, fromTerm: termId });
          }}
          onSources={onSources}
        />
      )}
    </main>
  );
}

function CloudCardGrid({ items, onSelect }) {
  if (AtlasStudio) return <Suspense fallback={<p role="status">Wczytuję ilustracje…</p>}>
    <AtlasStudio mode="grid" items={items} onSelect={onSelect} />
  </Suspense>;
  return (
    <div className="cloud-grid">
      {items.map((cloud) => (
        <button className="cloud-card" key={cloud.id} onClick={() => onSelect(cloud.id)}>
          <span className="cloud-image-wrap">
            <img
              src={publicAsset(getCloudImage(cloud).src)}
              alt={`${cloud.name}, ${cloud.polish}`}
              loading="lazy"
              decoding="async"
            />
            <span className="cloud-code">{cloud.code}</span>
            <span className="cloud-level">{cloud.level}</span>
          </span>
          <span className="cloud-card-body">
            <span>
              <strong>{cloud.name}</strong>
              <i>{cloud.polish}</i>
            </span>
            <small>{cloud.headline}</small>
            <span className="cloud-card-count">
              {cloud.species.length + cloud.varieties.length + cloud.features.length + cloud.accessoryClouds.length} powiązanych terminów
            </span>
            <span className="card-link">Zdjęcia i opis <ArrowRight size={16} /></span>
          </span>
        </button>
      ))}
    </div>
  );
}

function AtlasSearchResults({
  query,
  cloudResults,
  termResults,
  activities,
  onSelectCloud,
  onSelectTerm,
  onClear,
}) {
  const hasResults = cloudResults.length > 0 || termResults.length > 0 || activities.length > 0;

  return (
    <section className="atlas-results" aria-labelledby="atlas-results-title">
      <header className="atlas-results__heading">
        <div>
          <span className="eyebrow">{activities.length ? "Wyniki w atlasie" : "Wyniki w całej klasyfikacji"}</span>
          <h2 id="atlas-results-title">„{query}”</h2>
        </div>
      </header>

      {activities.length > 0 && <nav className="felt felt-discover" aria-label="Inne tematy w atlasie">
        <span>Poza klasyfikacją WMO:</span>
        {activities.map(([id, name]) =>
          <a className="felt-link" key={id} href={"#/atlas/" + id}>{name} <ArrowRight size={17} /></a>)}
      </nav>}
      {cloudResults.length > 0 && (
        <section aria-label="Rodzaje chmur"><CloudCardGrid items={cloudResults} onSelect={onSelectCloud} /></section>
      )}

      {termResults.length > 0 && (
        <section className="atlas-result-group" aria-labelledby="term-results-title">
          <header>
            <span>{cloudResults.length ? "02" : "01"}</span>
            <div>
              <h3 id="term-results-title">Hasła WMO</h3>
              <p>
                Otwórz hasło, żeby poznać jego znaczenie oraz rodzaje chmur,
                do których można zastosować tę nazwę.
              </p>
            </div>
          </header>
          <div className="atlas-term-results">
            {termResults.map((term) => {
              const category = taxonomyCategories.find((item) => item.id === term.category);
              return (
                <button
                  className="atlas-term-result"
                  key={term.id}
                  onClick={() => onSelectTerm(term.id)}
                  aria-label={`Otwórz hasło ${term.name}, ${category?.singular || "klasyfikacja WMO"}`}
                >
                  <span className="term-kind">{category?.singular}</span>
                  <span className="atlas-term-result__name">
                    <strong>{term.name}</strong>
                    <i>{term.polish}</i>
                  </span>
                  <p>{term.definition}</p>
                  <span className="atlas-term-result__footer">
                    <small>{taxonomyTermContext(term)}</small>
                    <span className="card-link">Czytaj hasło <ArrowRight size={16} /></span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {!hasResults && (
        <div className="empty-state atlas-results__empty">
          <BookOpen size={32} />
          <h2>Brak wyników w atlasie</h2>
          <p>Spróbuj krótszego opisu, nazwy chmury lub jednej cechy, na przykład „smugi”.</p>
          <button onClick={onClear}>Pokaż cały atlas</button>
        </div>
      )}
    </section>
  );
}

const shapeExamples = {
  fibres: "cirrus", veil: "cirrostratus", layer: "altostratus",
  cells: "altocumulus", heaps: "cumulus", tower: "cumulonimbus",
};

function FieldObserver({ onOpenCloud, onCompareClouds, onSaveObservation, onSources }) {
  const [progress, setProgress] = useState(pagesPreview ? readObservation : emptyObservation);
  const { step, answers, resultsOpen, alternate } = progress;
  const [saveNotice, setSaveNotice] = useState(null);
  const [canResume, setCanResume] = useState(true);
  const questionHeadingRef = useRef(null);
  const resultsHeadingRef = useRef(null);
  const picked = useRef(null);
  const questionActions = useRef(null);
  const hasNavigatedRef = useRef(pagesPreview && Object.keys(answers).length > 0);
  const coverage = evidenceCoverage(answers);
  const question = fieldQuestions[step];
  const example = pagesPreview ? fieldFrame : getCloudImage;
  const selectedId = answers[question.id];
  const ready = pagesPreview && coverage === fieldQuestions.length;
  const last = ready || step === fieldQuestions.length - 1;

  useLayoutEffect(() => {
    if (pagesPreview) setCanResume(rememberObservation(progress));
  }, [progress]);

  useLayoutEffect(() => {
    if (!hasNavigatedRef.current) return;
    const heading = resultsOpen ? resultsHeadingRef.current : questionHeadingRef.current;
    if (!pagesPreview) return heading?.focus();
    heading?.focus({ preventScroll: true });
    heading?.closest(".field-question-panel, .observer-result")?.scrollIntoView({
      block: "start", behavior: "instant",
    });
  }, [resultsOpen, step]);

  useLayoutEffect(() => {
    const option = picked.current;
    picked.current = null;
    if (!option || !questionActions.current) return;
    const overlap = option.getBoundingClientRect().bottom - questionActions.current.getBoundingClientRect().top;
    if (overlap > 0) window.scrollBy({ top: overlap + 8, behavior: "instant" });
  }, [answers]);

  useEffect(() => {
    if (!pagesPreview || resultsOpen || !coverage) return;
    const orientation = window.matchMedia("(orientation: landscape)");
    let frame;
    // Rotation moves the notebook from under the questions to beside them.
    // Restore the active question, not the old page offset. Don't steal focus.
    const align = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const panel = questionHeadingRef.current?.closest(".field-question-panel");
        if (!panel || Math.min(innerWidth, innerHeight) > 520 || document.querySelector('[aria-modal="true"]')) return;
        const active = document.activeElement;
        if (!active?.contains(panel) && !panel.contains(active)) return;
        panel.scrollIntoView({ block: "start", behavior: "instant" });
        panel.querySelector(".field-options .selected")?.scrollIntoView({ block: "nearest", behavior: "instant" });
      });
    };
    orientation.addEventListener("change", align);
    return () => {
      cancelAnimationFrame(frame);
      orientation.removeEventListener("change", align);
    };
  }, [coverage, resultsOpen]);

  const choose = (optionId, button) => {
    if (pagesPreview) picked.current = button;
    setProgress({ ...progress, answers: { ...answers, [question.id]: optionId }, alternate: false });
  };

  const edit = (index) => {
    hasNavigatedRef.current = true;
    setSaveNotice(null);
    setProgress({ ...progress, step: index, resultsOpen: false, alternate: false });
  };

  const next = () => {
    if (!selectedId) return;
    hasNavigatedRef.current = true;
    if (last) setProgress({ ...progress, resultsOpen: true });
    else edit(step + 1);
  };

  const reset = () => {
    hasNavigatedRef.current = pagesPreview;
    setProgress(emptyObservation());
    setSaveNotice(null);
  };

  const resumeNotice = pagesPreview && !canResume && coverage > 0 && (
    <p role="status">{nativeLayout ? "Po ponownym uruchomieniu aplikacji te odpowiedzi znikną."
      : "Odpowiedzi są dostępne w tej karcie tylko do odświeżenia strony."}</p>
  );

  if (pagesPreview && resultsOpen) {
    return <ObservationResult answers={answers} {...fieldReading(answers)}
      headingRef={resultsHeadingRef} onOpenCloud={onOpenCloud} onCompareClouds={onCompareClouds}
      onEdit={edit} onReset={reset} alternate={alternate}
      onSwap={() => setProgress({ ...progress, alternate: !alternate })}
      onSaveObservation={draft => {
        const saved = onSaveObservation(draft);
        if (saved) rememberObservation(emptyObservation());
        return saved;
      }}>
      {resumeNotice}
      <SourceButton ids={["wmoObservation", "wmoAtlas"]} onOpen={onSources} />
    </ObservationResult>;
  }

  if (resultsOpen) {
    const ranked = scoreFieldObservation(clouds.map(cloud => cloud.id), answers);
    const topResults = fieldHypotheses(ranked);
    const verdict = observationVerdict(topResults);
    const discriminator = nextDiscriminatingObservation(topResults);
    const leadingScore = Math.max(topResults[0]?.score || 1, 1);
    const first = topResults[0] && getCloud(topResults[0].cloudId);
    const second = topResults[1] && getCloud(topResults[1].cloudId);

    return (
      <section className="field-observer field-observer--results">
        <header className="field-results-heading">
          <div>
            <span className="eyebrow">Rozpoznawanie po cechach</span>
            <h2 ref={resultsHeadingRef} tabIndex="-1">Co pasuje do Twoich odpowiedzi?</h2>
            <p>
              Propozycje wynikają z zaznaczonych cech, a nie z analizy zdjęcia.
              Ich kolejność nie jest miarą pewności rozpoznania.
            </p>
          </div>
          <div className={`field-verdict field-verdict--${verdict.level}`}>
            <span>{verdict.label}</span>
            <p>{verdict.explanation}</p>
          </div>
        </header>

        <div className="field-answer-summary" aria-label="Zapisane odpowiedzi">
          {fieldQuestions.map((item, index) => {
            const option = item.options.find((candidate) => candidate.id === answers[item.id]);
            return (
              <button
                key={item.id}
                onClick={() => edit(index)}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div><small>{item.prompt}</small><strong>{option?.label}</strong></div>
              </button>
            );
          })}
        </div>

        <div className="field-hypotheses">
          {topResults.map((result, index) => {
            const cloud = getCloud(result.cloudId);
            const matches = [...new Set(result.matches)].slice(0, 4);
            const conflicts = [...new Set(result.conflicts)].slice(0, 2);
            return (
              <article className={index === 0 ? "leading" : ""} key={result.cloudId}>
                <div className="hypothesis-image">
                  <img src={publicAsset(getCloudImage(cloud).src)} alt={`${cloud.name}, ${cloud.polish}`} />
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </div>
                <div className="hypothesis-body">
                  <span className="eyebrow">{index === 0 ? verdict.label : "Inna możliwość"}</span>
                  <h3><CloudName>{cloud.name}</CloudName></h3>
                  <p className="hypothesis-polish">{cloud.polish}</p>
                  <div className="hypothesis-meter" aria-label={`Wynik zgodności ${result.score}`}>
                    <span style={{ width: `${Math.max(8, (result.score / leadingScore) * 100)}%` }} />
                  </div>
                  <div className="hypothesis-evidence">
                    <strong>Co pasuje</strong>
                    <ul>{matches.map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul>
                    {conflicts.length > 0 && (
                      <>
                        <strong>Co nie pasuje</strong>
                        <ul className="conflicts">{conflicts.map((item) => <li key={item}><X size={15} />{item}</li>)}</ul>
                      </>
                    )}
                  </div>
                  <button className="card-link" onClick={() => onOpenCloud(cloud.id)}>
                    Zdjęcia i opis <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {first && second && <><section className="field-next-observation">
          <div>
            <span className="eyebrow">Co jeszcze sprawdzić</span>
            <h3>
              Jak odróżnić <CloudName>{first.name}</CloudName> od <CloudName>{second.name}</CloudName>
            </h3>
          </div>
          <p>{discriminator}</p>
        </section>

        <section className="field-comparison">
          <div className="field-comparison-heading">
            <div>
              <span className="eyebrow">Dwie pierwsze propozycje</span>
              <h3>Porównaj zdjęcia i cechy</h3>
            </div>
            <SourceButton ids={["wmoObservation", "wmoAtlas"]} onOpen={onSources} />
          </div>
          <div className="comparison-grid">
            {[first, second].map((cloud) => (
              <article key={cloud.id}>
                <div>
                  <span className="cloud-code">{cloud.code}</span>
                  <img src={publicAsset(getCloudImage(cloud).src)} alt={`${cloud.name}, ${cloud.polish}`} />
                </div>
                <h4><CloudName>{cloud.name}</CloudName></h4>
                <p>{cloud.altitude}</p>
                <ul>{cloud.observe.slice(0, 3).map((item) => <li key={item}>{item}</li>)}</ul>
                <aside><strong>Uwaga na pułapkę</strong><p>{cloud.trap}</p></aside>
              </article>
            ))}
          </div>
          <button
            className="comparison-deep-link"
            onClick={() => onCompareClouds([first.id, second.id])}
          >
            <Stack size={19} />
            <span>
              <strong>Otwórz pełne porównanie</strong>
              <small>Sprawdź też, jak powstają, zmieniają się i wiążą z pogodą.</small>
            </span>
            <ArrowRight size={17} />
          </button>
        </section></>}

        {saveNotice && (
          <p className="journal-notice journal-notice--error" role="alert">
            <Warning size={18} /> {saveNotice === "confirmDraft" ? (
              <span>Masz niezapisany szkic. <a href="#/journal">Wróć do niego</a> albo potwierdź zastąpienie go tym wynikiem.</span>
            ) : saveNotice}
          </p>
        )}
        <div className="field-results-actions">
          {topResults.length > 0 && <button
            className="button button--coral"
            onClick={() => {
              if (loadObservationDraft() && saveNotice !== "confirmDraft") {
                setSaveNotice("confirmDraft");
                return;
              }
              const saved = onSaveObservation(createObservationDraft(
                answers,
                topResults,
                (cloudId) => getCloud(cloudId).name,
              ));
              if (!saved) {
                setSaveNotice("Nie udało się zachować obserwacji. Zwolnij miejsce na urządzeniu i spróbuj ponownie.");
              }
            }}
          >
            <Notebook size={18} /> {saveNotice === "confirmDraft" ? "Zastąp szkic wynikiem" : "Zapisz obserwację w dzienniku"}
          </button>}
          <button className="button button--primary" onClick={() => edit(0)}>
            Zmień odpowiedzi
          </button>
          <button className="text-button" onClick={reset}>Nowa obserwacja</button>
        </div>
      </section>
    );
  }

  return (
    <section className="field-observer">
      <section className="field-method">
        {pagesPreview && <LessonSymbol index={0} />}
        <span className="eyebrow">Pięć pytań o chmurę</span>
        <h2>{pagesPreview ? "Jedna chmura na raz" : "Przyjrzyj się jej cechom"}</h2>
        <p>{pagesPreview ? "Widzisz kilka warstw? Wybierz jedną i opisuj ją aż do końca." : "Możesz zmienić odpowiedź lub wybrać „Nie wiem”."}</p>
        <div className="field-coverage">
          <span style={{ width: `${(coverage / fieldQuestions.length) * 100}%` }} />
        </div>
        <strong>{pagesPreview ? "Odpowiedzi" : "Udzielone odpowiedzi"}: {coverage} z {fieldQuestions.length}</strong>
        {pagesPreview && coverage > 0 && <div className="observer-ledger">
          {fieldQuestions.slice(0, coverage).map((item, index) => (
            <button key={item.id} onClick={() => edit(index)}>
              <span>{item.eyebrow.split("·").at(-1).trim()}</span>
              <span>{item.options.find(option => option.id === answers[item.id]).label}</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          ))}
        </div>}
        {resumeNotice}
        {pagesPreview && coverage > 0 && <button className="text-button observer-reset" onClick={reset}>Zacznij od nowa</button>}
        <details><summary>Jak obserwować?</summary><ul>
          {fieldPrinciples.map((item) => <li key={item}><Eye size={17} />{item}</li>)}
        </ul></details>
        <SourceButton ids={["wmoObservation", "wmoAtlas"]} onOpen={onSources} />
      </section>

      <div className="field-question-panel">
        <div className="field-stepper" aria-label={`Krok ${step + 1} z ${fieldQuestions.length}`}>
          {fieldQuestions.map((item, index) => (
            <button
              key={item.id}
              className={index === step ? "active" : answers[item.id] ? "answered" : ""}
              onClick={() => edit(index)}
              disabled={pagesPreview ? index > coverage : !answers[item.id] && index > step}
              aria-current={index === step ? "step" : undefined}
              aria-label={`Krok ${index + 1}: ${item.prompt}`}
            >
              {answers[item.id] ? <Check size={14} /> : index + 1}
            </button>
          ))}
        </div>
        <span className="eyebrow">{question.eyebrow}</span>
        <h3 id="field-question-title" ref={questionHeadingRef} tabIndex="-1">
          {question.prompt}
        </h3>
        <p className="field-question-help" id="field-question-help">{question.help}</p>
        <div
          className={question.id === "shape" ? "field-options shape-examples" : "field-options"}
          role="group"
          aria-labelledby="field-question-title"
          aria-describedby="field-question-help"
        >
          {question.options.map((option, index) => (
            <button
              key={option.id}
              className={selectedId === option.id ? "selected" : ""}
              onClick={event => choose(option.id, event.currentTarget)}
              aria-pressed={selectedId === option.id}
            >
              {question.id === "shape" && shapeExamples[option.id] &&
                <img alt="" src={publicAsset(example(shapeExamples[option.id]).src)}
                  onError={event => { event.currentTarget.hidden = true; }} />}
              <span>
                {selectedId === option.id
                  ? <Check size={18} weight="bold" />
                  : String.fromCharCode(65 + index)}
              </span>
              <div><strong>{option.label}</strong><small>{option.description}</small></div>
            </button>
          ))}
        </div>
        {pagesPreview && question.id === "light" && <details className="shape-credits light-sources">
          <summary>Co mówi zarys tarczy na zdjęciu?</summary>
          <p>Ostry brzeg Słońca może być widoczny zarówno przez Stratus, jak i Cirrostratus.
            Sam zarys nie wystarcza do wyboru. Halo na cienkiej zasłonie przemawia za Cirrostratus.</p>
          <a href={genusSource("stratus")} target="_blank" rel="noreferrer">Atlas WMO · Stratus</a>
          <a href="https://cloudatlas.wmo.int/en/physical-constitution-cirrostratus.html" target="_blank" rel="noreferrer">Atlas WMO · Cirrostratus</a>
          <a href="https://www.nhs.uk/live-well/seasonal-health/sunscreen-and-sun-safety/" target="_blank" rel="noreferrer">NHS · ochrona wzroku</a>
        </details>}
        {question.id === "shape" && <details className="shape-credits">
          <summary>Fotografie przykładów i licencje</summary>
          {question.options.filter(option => shapeExamples[option.id]).map(option => {
            const image = example(shapeExamples[option.id]);
            return <p key={option.id}>{option.label}: <a href={image.page} target="_blank" rel="noreferrer">{image.author} · {image.license}</a></p>;
          })}
        </details>}
        <footer className="field-question-actions" ref={questionActions}>
          <button
            className="text-button"
            onClick={() => edit(step - 1)}
            disabled={step === 0}
          >
            <ArrowLeft size={17} /> <span>Wstecz</span>
          </button>
          <button className="button button--coral" onClick={next} disabled={!selectedId}>
            {last ? "Zobacz propozycje" : "Następne pytanie"}
            <ArrowRight size={17} />
          </button>
        </footer>
      </div>
    </section>
  );
}

function CloudComparison({ initialIds, frameNumber, navigate, onOpenCloud, onReturn, onSources }) {
  const [selectedIds, setSelectedIds] = useState(initialIds.slice(0, 3));
  const species = selectedIds.map(getCloud);
  const frameCount = Math.min(...species.map(cloud => cloud.images.length));
  const frame = pagesPreview && /^[1-9]\d*$/.test(frameNumber) && Number(frameNumber) <= frameCount ? Number(frameNumber) - 1 : 0;
  const selectedClouds = species.map(cloud => {
    const image = pagesPreview ? fieldFrame(cloud, frame) : getCloudImage(cloud);
    return { cloud, image, profile: getCloudProfile(cloud.id) };
  });
  const activePreset = comparisonPresets.find(
    (preset) => preset.cloudIds.length === selectedIds.length
      && preset.cloudIds.every((id) => selectedIds.includes(id)),
  );
  const nextEvidence = selectedIds.length === 2
    ? (pagesPreview ? photoContrast : pairDiscriminator)(selectedIds[0], selectedIds[1])
    : "Przy trzech hipotezach najpierw odrzuć tę, której poziom, skala elementów albo rodzaj opadu najmniej pasuje. Potem porównaj pozostałą parę przez 10–15 minut.";

  useEffect(() => {
    setSelectedIds(initialIds.slice(0, 3));
  }, [initialIds.join(",")]);

  const show = (ids, nextFrame = frame) => {
    setSelectedIds(ids);
    if (pagesPreview) {
      const suffix = nextFrame ? "/" + (nextFrame + 1) : "";
      navigate(`atlas/compare/${ids.join(",")}${suffix}`, { replace: true });
    }
  };

  const toggleCloud = (cloudId) => {
    const selected = selectedIds.includes(cloudId);
    if (selected && selectedIds.length > 2) {
      show(selectedIds.filter((id) => id !== cloudId));
    } else if (!selected && selectedIds.length < 3) {
      show([...selectedIds, cloudId]);
    }
  };

  return (
    <section className="cloud-comparison" aria-label="Porównanie rodzajów">
      <h2 className="sr-only">Porównanie rodzajów</h2>
      {pagesPreview && <div className="comparison-tools">
        {onReturn && <button className="text-button observer-return" onClick={onReturn}>
          <ArrowLeft size={18} aria-hidden="true" /> Wróć do mojej obserwacji
        </button>}
        {frameCount > 1 && <div className="comparison-reel">
          <span role="status">Ujęcie {frame + 1} z {frameCount}</span>
          <button type="button" onClick={() => show(selectedIds, (frame + 1) % frameCount)}>
            <ArrowsClockwise size={18} aria-hidden="true" /> Pokaż inne zdjęcia
          </button>
        </div>}
      </div>}
      <div
        className="comparison-cloud-strip"
        style={{ "--comparison-count": selectedClouds.length }}
        aria-live="polite"
      >
        {selectedClouds.map(({ cloud, image }, index) => (
          <article key={index}>
            <span className="comparison-chooser">
              <select className="comparison-replace" value={cloud.id} aria-label={`Zmień rodzaj ${index + 1}: ${cloud.name}`}
                onChange={event => show(selectedIds.map((id, i) => i === index ? event.target.value : id))}>
                {clouds.filter(item => item.id === cloud.id || !selectedIds.includes(item.id))
                  .map(item => <option value={item.id} key={item.id}>{item.name}</option>)}
              </select>
              {pagesPreview && <CaretDown aria-hidden="true" size={16} weight="bold" />}
            </span>
            <div>
              <img
                key={image.id}
                src={publicAsset(image.src)}
                alt={pagesPreview ? image.note : `${cloud.name}, ${cloud.polish}`}
                onError={pagesPreview ? event => { event.currentTarget.hidden = true; } : undefined}
                loading="lazy"
                decoding="async"
              />
              {pagesPreview && <span className="comparison-unavailable">Zdjęcie niedostępne</span>}
              <span className="cloud-code">{cloud.code}</span>
            </div>
            <span className="eyebrow">{cloud.level}</span>
            <h3><CloudName>{cloud.name}</CloudName></h3>
            <p>{cloud.polish}</p>
            <small>{cloud.altitude}</small>
            <button className="card-link" type="button" aria-haspopup="dialog"
              aria-label={pagesPreview ? `Zdjęcia i opis: ${cloud.name}` : undefined}
              onClick={() => onOpenCloud(cloud.id, image.id)}>
              Zdjęcia i opis <ArrowRight size={16} />
            </button>
            <a className="comparison-credit" href={image.page} target="_blank" rel="noreferrer">{image.author} · {image.license}</a>
          </article>
        ))}
      </div>

      {AtlasStudio && <button className="text-button" onClick={() => {
        const keys = selectedClouds.slice(0, 2).map(({ image }) => galleryFeatures[image.id][0]);
        navigate("atlas/zestaw/" + keys.join(","));
      }}>
        {selectedIds.length === 2 ? "Nałóż na siebie ilustracje" : "Porównaj ilustracje pierwszych dwóch rodzajów"} <ArrowRight size={18} />
      </button>}
      <section className="comparison-next-evidence">
        <span className="eyebrow">{pagesPreview ? "Na co spojrzeć na zdjęciach" : "Co jeszcze zaobserwować"}</span>
        <p>{nextEvidence}</p>
        {pagesPreview && <details>
          <summary>Wskazówki do tych zdjęć</summary>
          {selectedClouds.map(({ cloud, image }) => <p key={image.id}><strong>{cloud.name}:</strong> {image.diagnostic}</p>)}
        </details>}
      </section>

      <details className="comparison-more">
        <summary>Popularne pary i trzeci rodzaj · {selectedIds.length}/3</summary>
      <div className="comparison-presets" aria-label="Najczęściej mylone pary">
        {comparisonPresets.map((preset) => (
          <button
            key={preset.id}
            className={activePreset?.id === preset.id ? "active" : ""}
            onClick={() => show(preset.cloudIds, 0)}
          >
            <span>{preset.label}</span>
            <strong>{preset.title}</strong>
          </button>
        ))}
      </div>

      <div className="comparison-picker">
        <div>
          <span className="eyebrow">Własny zestaw</span>
          <p>Wybierz dwa lub trzy rodzaje. Nazwę nad zdjęciem możesz zmienić od razu.</p>
        </div>
        <div>
          {clouds.map((cloud) => {
            const selected = selectedIds.includes(cloud.id);
            const disabled = selected
              ? selectedIds.length <= 2
              : selectedIds.length >= 3;
            return (
              <button
                key={cloud.id}
                className={selected ? "selected" : ""}
                disabled={disabled}
                aria-pressed={selected}
                onClick={() => toggleCloud(cloud.id)}
              >
                <span>{selected ? <Check size={15} weight="bold" /> : cloud.code}</span>
                <strong>{cloud.name}</strong>
              </button>
            );
          })}
        </div>
      </div>
      </details>
      <SourceButton ids={["wmoAtlas", "wmoObservation", "faaWeather"]} onOpen={onSources} />
      <div className="comparison-dimensions">
        {comparisonDimensions.map((dimension) => (
          <section className={`comparison-dimension ${dimension.tone ? `is-${dimension.tone}` : ""}`} key={dimension.id}>
            <header>
              <span>{dimension.number}</span>
              <div>
                <small>{dimension.eyebrow}</small>
                <h3>{dimension.title}</h3>
                <p>{dimension.description}</p>
              </div>
            </header>
            <div
              className="comparison-values"
              tabIndex={0}
              role="group"
              aria-label={dimension.title}
              style={{ "--comparison-count": selectedClouds.length }}
            >
              {selectedClouds.map((record) => (
                <article key={record.cloud.id}>
                  <strong><span>{record.cloud.code}</span><CloudName>{record.cloud.name}</CloudName></strong>
                  <ul>
                    {dimension.value(record).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer className="comparison-method-note">
        <Info size={20} />
        <p>
          Porównanie porządkuje wiedzę o rodzajach WMO. Nie wyznacza wysokości,
          intensywności oblodzenia ani bezpieczeństwa operacji z samego wyglądu.
        </p>
      </footer>
    </section>
  );
}

function formatResultCount(count) {
  if (count === 1) return "1 wynik";
  if (count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14)) {
    return `${count} wyniki`;
  }
  return `${count} wyników`;
}

function formatPolishCount(count, singular, few, many) {
  if (count === 1) return `1 ${singular}`;
  if (count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14)) {
    return `${count} ${few}`;
  }
  return `${count} ${many}`;
}

function taxonomyTermContext(term) {
  if (term.genera.length) {
    return `Zgodne rodzaje: ${term.genera.map((id) => getCloud(id)?.code).filter(Boolean).join(", ")}`;
  }
  if (term.category === "special") {
    return "Klasa specjalna: nazwa opisuje źródło powstania";
  }
  if (term.category === "upper") {
    return "Klasa górnej atmosfery poza troposferycznymi rodzajami WMO";
  }
  return "Zgodność pełnej nazwy wynika z reguł WMO";
}

function NomenclatureChoiceGroup({
  number,
  hidden,
  label,
  description,
  options,
  selected,
  onToggle,
  emptyText,
}) {
  return (
    <fieldset className="nomenclature-step" hidden={hidden}>
      <legend>
        <span>{number}</span>
        <div>
          <strong>{label}</strong>
          <small>{description}</small>
        </div>
      </legend>
      {options.length ? (
        <div className="nomenclature-choices">
          {options.map((option) => {
            const isSelected = selected.includes(option.id);
            return (
              <button
                type="button"
                key={option.id}
                className={isSelected ? "selected" : ""}
                onClick={() => onToggle(option.id)}
                aria-pressed={isSelected}
              >
                <strong>{option.name}</strong>
                <small>{option.polish}</small>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="nomenclature-empty">{emptyText}</p>
      )}
    </fieldset>
  );
}

function NomenclatureWorkshop({ onSources }) {
  const [draft, setDraft] = useState(nameStart);
  const { selection, step, previous } = draft;
  const [expanded, setExpanded] = useState(false);
  const steps = useRef(null);
  const examples = useRef(null);
  const setSelection = (change, next) => setDraft(current => editName(current, change, next));
  const returnToStep = () => {
    if (!pagesPreview) return;
    setExpanded(false);
    if (examples.current) examples.current.open = false;
    requestAnimationFrame(() => {
      const active = steps.current?.querySelector('[aria-pressed="true"]');
      active?.focus({ preventScroll: true });
      steps.current?.scrollIntoView({ block: "start", behavior: scrollBehavior() });
    });
  };
  const openStep = (next, scroll = false) => {
    setDraft(current => ({ ...current, step: next }));
    setExpanded(false);
    if (scroll) returnToStep();
  };
  const options = nomenclatureOptions(selection.cloudId);
  const originLabel = options.origins.find(option => option.id === selection.originId)?.label;
  const result = evaluateNomenclature(selection);
  const toggleMany = (field, id) => {
    setSelection((current) => ({
      ...current,
      [field]: current[field].includes(id)
        ? current[field].filter((item) => item !== id)
        : [...current[field], id],
    }));
  };
  const chooseCloud = (cloudId) => {
    if (pagesPreview && cloudId === selection.cloudId) return;
    setSelection({
      ...emptyNomenclatureSelection,
      cloudId,
    });
  };

  const presets = <div>
    {nomenclaturePresets.map(preset => <button
      type="button" key={preset.id}
      onClick={() => {
        setSelection(preset.selection, exampleStep(preset.selection));
        returnToStep();
      }}>
      <strong>{preset.label}</strong>
      <small>{preset.hint}</small>
    </button>)}
  </div>;
  return (
    <section className="nomenclature-workshop" aria-labelledby="nomenclature-title">
      <header className="nomenclature-workshop__header">
        <div>
          <span className="eyebrow">Pracownia nazewnictwa WMO</span>
          <h3 id="nomenclature-title">Sprawdź, jak połączyć nazwy chmur</h3>
          {pagesPreview ? <p>Dodaj tylko to, co widzisz. Sprawdzisz zgodność określeń, nie rozpoznanie chmury.</p> : <p>
            Wybierz to, co rzeczywiście widzisz, a pochodzenie dodaj tylko
            wtedy, gdy znasz historię rozwoju. Ćwiczenie sprawdza, czy wybrane
            określenia można połączyć według WMO, ale nie potwierdza rozpoznania chmury.
          </p>}
        </div>
        <SourceButton ids={result.sourceIds} onOpen={onSources} />
      </header>

      {pagesPreview ? <>
        <details ref={examples} className="nomenclature-presets">
          <summary>Wypróbuj przykład · {nomenclaturePresets.length}</summary>
          {presets}
        </details>
        <div className="name-steps" ref={steps} role="group" aria-label="Części nazwy" onKeyDown={moveTab}>
          {result.layers.map(({ label }, i) => <button key={label} aria-pressed={i + 1 === step}
            onClick={() => openStep(i + 1)}>{i + 1}. {label}</button>)}
        </div>
      </> : <div className="nomenclature-presets" aria-label="Przykładowe przypadki">
        <span>Wypróbuj przykład</span>
        {presets}
      </div>}

      <div className="nomenclature-desk">
        <div className="nomenclature-builder">
          <fieldset className="nomenclature-step nomenclature-step--genus" hidden={pagesPreview && step !== 1}>
            <legend>
              <span>1</span>
              <div>
                <strong>Rodzaj</strong>
                <small>Każda obserwowana chmura należy do jednego rodzaju.</small>
              </div>
            </legend>
            <div className="nomenclature-genera">
              {clouds.map((cloud) => (
                <button
                  type="button"
                  key={cloud.id}
                  className={selection.cloudId === cloud.id ? "selected" : ""}
                  onClick={() => chooseCloud(cloud.id)}
                  aria-pressed={selection.cloudId === cloud.id}
                >
                  {pagesPreview && <img alt="" loading="lazy" decoding="async"
                    src={publicAsset(getCloudImage(cloud).src)} onError={event => { event.currentTarget.hidden = true; }} />}
                  <strong>{cloud.code}</strong>
                  <small>{cloud.name}</small>
                </button>
              ))}
            </div>
            {pagesPreview && <details className="name-credits">
              <summary>Zdjęcia rodzajów i licencje</summary>
              <p>To przykłady rodzajów, nie wszystkich cech, które możesz dopisać do nazwy.</p>
              {clouds.map(cloud => {
                const image = getCloudImage(cloud);
                return <a key={cloud.id} href={image.page} target="_blank" rel="noreferrer">
                  {cloud.name} · {image.author} · {image.license} <ArrowSquareOut size={14} />
                </a>;
              })}
            </details>}
          </fieldset>

          <NomenclatureChoiceGroup
            number="2"
            hidden={pagesPreview && step !== 2}
            label="Gatunek"
            description="Opisuje budowę. W pełnej nazwie wybierasz najwyżej jeden."
            options={options.species}
            selected={selection.speciesId ? [selection.speciesId] : []}
            onToggle={(id) => setSelection((current) => ({
              ...current,
              speciesId: current.speciesId === id ? null : id,
            }))}
            emptyText="Ten rodzaj nie ma formalnie wyróżnianych gatunków."
          />

          <NomenclatureChoiceGroup
            number="3"
            hidden={pagesPreview && step !== 3}
            label="Odmiany"
            description="Możesz wybrać kilka. Sprzeczności pozostają widoczne, żeby dało się je przeanalizować."
            options={options.varieties}
            selected={selection.varietyIds}
            onToggle={(id) => toggleMany("varietyIds", id)}
            emptyText="Ten rodzaj nie ma formalnie wyróżnianych odmian."
          />

          <fieldset className="nomenclature-step" hidden={pagesPreview && step !== 4}>
            <legend>
              <span>4</span>
              <div>
                <strong>Cechy i chmury towarzyszące</strong>
                <small>Może występować ich kilka jednocześnie.</small>
              </div>
            </legend>
            {!options.features.length && !options.accessory.length ? (
              <p className="nomenclature-empty">WMO nie przypisuje temu rodzajowi takich określeń.</p>
            ) : (
              <>
                {!!options.features.length && (
                  <div className="nomenclature-subgroup">
                    <span>Cechy dodatkowe</span>
                    <div className="nomenclature-choices">
                      {options.features.map((option) => (
                        <button
                          type="button"
                          key={option.id}
                          className={selection.featureIds.includes(option.id) ? "selected" : ""}
                          onClick={() => toggleMany("featureIds", option.id)}
                          aria-pressed={selection.featureIds.includes(option.id)}
                        >
                          <strong>{option.name}</strong>
                          <small>{option.polish}</small>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {!!options.accessory.length && (
                  <div className="nomenclature-subgroup">
                    <span>Chmury towarzyszące</span>
                    <div className="nomenclature-choices">
                      {options.accessory.map((option) => (
                        <button
                          type="button"
                          key={option.id}
                          className={selection.accessoryIds.includes(option.id) ? "selected" : ""}
                          onClick={() => toggleMany("accessoryIds", option.id)}
                          aria-pressed={selection.accessoryIds.includes(option.id)}
                        >
                          <strong>{option.name}</strong>
                          <small>{option.polish}</small>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </fieldset>

          <fieldset className="nomenclature-step nomenclature-step--origin" hidden={pagesPreview && step !== 5}>
            <legend>
              <span>5</span>
              <div>
                <strong>Pochodzenie</strong>
                <small>Określa, z jakiej chmury lub w jaki sposób powstała obserwowana chmura.</small>
              </div>
            </legend>
            <label>
              <span>Pochodzenie, jeśli je znasz</span>
              <select
                value={selection.originId || ""}
                onChange={(event) => setSelection((current) => ({
                  ...current,
                  originId: event.target.value || null,
                  evidenceConfirmed: false,
                }))}
              >
                <option value="">Bez określenia pochodzenia</option>
                <optgroup label="Chmura macierzysta">
                  {options.origins.filter((origin) => origin.type === "mother").map((origin) => (
                    <option key={origin.id} value={origin.id}>{origin.label}</option>
                  ))}
                </optgroup>
                <optgroup label="Chmura specjalna">
                  {options.origins.filter((origin) => origin.type === "special").map((origin) => (
                    <option key={origin.id} value={origin.id}>{origin.label}</option>
                  ))}
                  {options.origins.filter((origin) => origin.type === "contrail").map((origin) => (
                    <option key={origin.id} value={origin.id}>{origin.label}</option>
                  ))}
                </optgroup>
              </select>
            </label>
            {pagesPreview && originLabel && <p className="name-origin">{originLabel}</p>}
            {result.requiresEvidence && (
              <label className="nomenclature-evidence">
                <input
                  type="checkbox"
                  checked={selection.evidenceConfirmed}
                  onChange={(event) => setSelection((current) => ({
                    ...current,
                    evidenceConfirmed: event.target.checked,
                  }))}
                />
                <span>
                  <strong>Mam podstawę do opisania pochodzenia</strong>
                  <small>Widziałem przemianę lub mam wiarygodną informację o tym, jak chmura powstała.</small>
                </span>
              </label>
            )}
          </fieldset>
          {pagesPreview && <div className="name-next">
            {step > 1 && <button className="text-button" onClick={() => openStep(step - 1, true)}><ArrowLeft size={17} /> Wstecz</button>}
            {step < result.layers.length
              ? <button className="button button--primary" onClick={() => openStep(step + 1, true)}>
                Dalej: {result.layers[step].label.toLowerCase()} <ArrowRight size={17} />
              </button>
              : <button className="button button--primary" onClick={() => {
                setExpanded(true);
                requestAnimationFrame(() => {
                  const breakdown = document.getElementById("name-breakdown");
                  breakdown?.focus({ preventScroll: true });
                  breakdown?.scrollIntoView({ block: "center", behavior: scrollBehavior() });
                });
              }}>Przejrzyj nazwę <ArrowRight size={17} /></button>}
          </div>}
        </div>

        <div className={`nomenclature-result is-${result.status}`} aria-live="polite">
          <span className="eyebrow">Pełna nazwa robocza</span>
          <h4>{result.name}</h4>
          <div className="nomenclature-verdict">
            {result.status === "valid" && <Check size={22} />}
            {result.status === "needs-evidence" && <Eye size={22} />}
            {result.status === "conflict" && <Warning size={22} />}
            <div>
              <strong>
                {result.status === "valid" && "Nazwa spójna"}
                {result.status === "needs-evidence" && "Potwierdź, skąd znasz pochodzenie"}
                {result.status === "conflict" && "Sprzeczność w nazwie"}
              </strong>
              <p hidden={pagesPreview && !expanded}>{result.explanation}</p>
            </div>
          </div>
          {!!result.conflicts.length && (
            <ul className="nomenclature-conflicts">
              {result.conflicts.map((conflict) => <li key={conflict}>{conflict}</li>)}
            </ul>
          )}
          {pagesPreview && <button className="name-expand" aria-expanded={expanded} aria-controls="name-breakdown"
            onClick={() => setExpanded(!expanded)}>
            {expanded ? "Zwiń wyjaśnienie" : "Rozłóż nazwę na części"} <CaretDown size={16} />
          </button>}
          <dl id="name-breakdown" tabIndex={pagesPreview ? -1 : undefined} hidden={pagesPreview && !expanded}>
            {result.layers.map((layer) => (
              <div key={layer.label}>
                <dt>{layer.label}</dt>
                <dd>{layer.value}</dd>
              </div>
            ))}
          </dl>
          {pagesPreview && <button className="nomenclature-reset" disabled={!previous} onClick={() => {
            if (previous) setDraft({ ...previous, previous: null });
          }}>Cofnij wybór</button>}
          <button
            type="button"
            className="nomenclature-reset"
            onClick={() => {
              setSelection(emptyNomenclatureSelection, 1);
              setExpanded(false);
            }}
          >
            Zacznij od nowa
          </button>
        </div>
      </div>
    </section>
  );
}

function EncyclopediaIndex(props) {
  if (!AtlasStudio) return <IndexContents {...props} />;
  return <Suspense fallback={<p role="status">Otwieram indeks…</p>}>
    <AtlasStudio mode="index">
      {art => <IndexContents {...props} {...art} />}
    </AtlasStudio>
  </Suspense>;
}

function IndexContents({
  onSelectTerm, onSelectCloud, onSources, initialQuery = "", terms = taxonomyTerms, Thumbnail, matchingSheets, imageFor,
}) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState(initialQuery);
  const [building, setBuilding] = useState(false);
  const clearFilters = () => { setQuery(""); setCategory("all"); };
  const showBuilder = event => {
    if (building) return;
    setBuilding(true);
    const modes = event.currentTarget.parentElement;
    requestAnimationFrame(() => modes.scrollIntoView({ block: "start", behavior: scrollBehavior() }));
  };
  const sheets = matchingSheets && category === "all" ? matchingSheets(query) : [];
  const filtered = searchTaxonomyTerms(terms, {
    query,
    category,
    cloudList: clouds,
    includeCompatibleGenera: true,
  });
  const activeCategory = taxonomyCategories.find((item) => item.id === category);

  return (
    <section className="encyclopedia-index">
      {pagesPreview ? <>
        <h2 className="sr-only">Indeks pojęć WMO</h2>
        <div className="index-modes" role="group" aria-label="Praca z indeksem" onKeyDown={moveTab}>
          <button aria-pressed={!building} onClick={() => setBuilding(false)}><MagnifyingGlass size={18} /> Szukaj pojęcia</button>
          <button aria-pressed={building} onClick={showBuilder}><Stack size={18} /> Zbuduj nazwę</button>
        </div>
        <div className="index-builder" hidden={!building}>
          <NomenclatureWorkshop onSources={onSources} />
        </div>
      </> : <>
      <div className="encyclopedia-intro">
        <div>
          <span className="eyebrow">Pełny indeks pojęć</span>
          <h2>Od kształtu do pełnej nazwy</h2>
          <p>
            Nazwa WMO może łączyć rodzaj, gatunek, odmianę, cechę dodatkową,
            chmurę towarzyszącą i historię przemiany. Indeks pokazuje każdą
            warstwę osobno oraz rodzaje, z którymi może występować.
          </p>
        </div>
        <div className="naming-formula">
          <span>Kolejność określeń</span>
          <strong>rodzaj + gatunek + odmiana + cecha + pochodzenie</strong>
          <small>Nie każda kombinacja jest dopuszczalna. Zgodność wynika z tabel WMO.</small>
        </div>
      </div>

      <NomenclatureWorkshop onSources={onSources} />
      </>}

      {!building && <>
      <div className="atlas-tools encyclopedia-tools">
        <label className="search-field">
          <MagnifyingGlass size={20} />
          <input
            type="search"
            aria-label="Szukaj w indeksie WMO"
            enterKeyHint="search"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            onKeyDown={event => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                event.preventDefault();
                event.currentTarget.blur();
              }
            }}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={Thumbnail ? "Np. długi walec, virga, Cb…" : "Szukaj: soczewka, virga, turbulencja, Cb…"}
          />
        </label>
        {pagesPreview ? <select aria-label="Kategoria pojęć" value={category} onChange={event => setCategory(event.target.value)}>
          <option value="all">Wszystkie · {taxonomyTerms.length}</option>
          {taxonomyCategories.map(({ id, label, count }) => <option key={id} value={id}>{label} · {count}</option>)}
        </select> : <SourceButton ids={["wmoSummary", "wmoPrinciples", "wmoUpperAtmosphere"]} onOpen={onSources} />}
      </div>

      {pagesPreview ? <div className="index-summary">
        <strong role="status">{formatResultCount(filtered.length + sheets.length)}</strong>
        {(category !== "all" || query) && <button className="text-button" onClick={clearFilters}>Wyczyść filtry</button>}
        {activeCategory && <p>{activeCategory.description}</p>}
      </div> : <>
      <div className="taxonomy-category-grid">
        <button className={category === "all" ? "active" : ""} onClick={() => setCategory("all")}>
          <strong>49</strong>
          <span>wszystkie pojęcia</span>
        </button>
        {taxonomyCategories.map((item) => (
          <button
            key={item.id}
            className={category === item.id ? "active" : ""}
            onClick={() => setCategory(item.id)}
          >
            <strong>{item.count}</strong>
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <div className="index-context">
        <div>
          <span className="eyebrow">{activeCategory ? activeCategory.label : "Cała klasyfikacja"}</span>
          <p>{activeCategory?.description || "Znaczenie nazw opisujących wygląd i pochodzenie chmur oraz hasła dotyczące chmur górnej atmosfery."}</p>
        </div>
        <strong>{formatResultCount(filtered.length)}</strong>
      </div>
      </>}

      <div className="term-grid">
        {sheets.map(plate => {
          const cue = matchingCue(plate, query);
          return <article className="term-card" key={"sheet-" + plate.key}>
            <button type="button" className="term-card-main" aria-haspopup="dialog"
              onClick={() => onSelectCloud(plate.cloudId, undefined, { plateId: plate.key, plateCue: cue })}>
              <img className="shape-mini" src={imageFor(plate.key)} width="1536" height="1024" alt=""
                onError={e => { e.currentTarget.hidden = true; }} />
              <span className="term-kind">Plansza</span>
              <strong>{plate.name}</strong>
              <i>{plate.label}</i>
              <span className="card-link">{cue !== null ? "Pokaż: " + plate.cues[cue] : "Zobacz planszę"} <ArrowRight size={16} /></span>
            </button>
          </article>;
        })}
        {filtered.map((term) => {
          const categoryRecord = taxonomyCategories.find((item) => item.id === term.category);
          const cue = matchingCue(term, query);
          return (
            <article className="term-card" key={term.id}>
              <button className="term-card-main" onClick={() => onSelectTerm(term.id, cue)} aria-haspopup="dialog">
                {Thumbnail && <Thumbnail id={term.id} />}
                <span className="term-kind">{categoryRecord?.singular}</span>
                <strong>{term.name}</strong>
                <i>{term.polish}</i>
                <p>{term.definition}</p>
                <span className="card-link">{cue !== null ? "Pokaż: " + term.cues[cue] : Thumbnail ? "Zobacz przykład" : "Czytaj hasło"} <ArrowRight size={16} /></span>
              </button>
              {term.genera.length > 0 && (
                <div className="term-genera">
                  {term.genera.map((id) => {
                    const cloud = getCloud(id);
                    return (
                      <button key={id} onClick={() => onSelectCloud(id, undefined, { fromTerm: term.id })} title={`Otwórz ${cloud.name}`}
                        aria-label={`${cloud.code}: otwórz ${cloud.name}`}>
                        {cloud.code}
                      </button>
                    );
                  })}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {!filtered.length && !sheets.length && (
        <div className="empty-state">
          <BookOpen size={32} />
          <h2>Brak hasła dla tego zapytania</h2>
          <button onClick={clearFilters}>Pokaż cały indeks</button>
        </div>
      )}
      </>}
    </section>
  );
}

function HardCases({ onCompareClouds, onSources }) {
  const [open, setOpen] = useState(0);
  return (
    <section className="hard-cases">
      <div className="cases-intro">
        <span className="eyebrow">Niepewność jest częścią obserwacji</span>
        <h2>Gdy pasuje więcej niż jedna nazwa</h2>
        <p>Podobne chmury łatwo pomylić. Sprawdź, czego brakuje do rozpoznania: skali kłębów, widoku całej warstwy czy obserwacji jej zmian.</p>
      </div>
      <div className="case-list">
        {hardCases.map((item, index) => (
          <article className={open === index ? "open" : ""} key={item.pair}>
            <button onClick={() => setOpen(open === index ? null : index)}>
              <span><small>Przypadek {String(index + 1).padStart(2, "0")}</small><strong>{item.pair}</strong></span>
              <CaretDown size={20} />
            </button>
            {open === index && (
              <div>
                <p className="case-question">{item.question}</p>
                <p>{item.answer}</p>
                <div className="case-actions">
                  <SourceButton ids={item.sourceIds} onOpen={onSources} compact />
                  {item.cloudIds.length === 2 && (
                    <button onClick={() => onCompareClouds(item.cloudIds)}>
                      Porównaj rodzaje <ArrowRight size={15} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

function DiagnosticPhotoGallery({ cloud, initialImageId }) {
  const [activeIndex, setActiveIndex] = useState(() =>
    pagesPreview ? cloud.images.indexOf(getCloudImage(cloud, initialImageId)) : 0);
  const [revealed, setRevealed] = useState(false);
  const image = cloud.images[activeIndex];
  const inspection = useAtlasFocus(image, pagesPreview && revealed, publicAsset, { scored: false });
  const galleryTitleId = `diagnostic-gallery-${cloud.id}`;
  const prompt = useRef(null);
  const answer = useRef(null);
  const returnToQuestion = () => {
    if (pagesPreview) requestAnimationFrame(() => prompt.current?.scrollIntoView({ block: "nearest", behavior: "instant" }));
  };
  useLayoutEffect(() => {
    if (pagesPreview && revealed) answer.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [revealed]);

  const selectFrame = (index) => {
    setActiveIndex(index);
    setRevealed(false);
    inspection.reset();
    returnToQuestion();
  };

  const moveFrame = (offset) => {
    selectFrame((activeIndex + offset + cloud.images.length) % cloud.images.length);
  };

  const controls = (
    <div className="diagnostic-gallery__controls" role="group" aria-label="Wybierz kadr diagnostyczny">
      <button
        type="button"
        className="diagnostic-gallery__arrow"
        onClick={() => moveFrame(-1)}
        aria-label="Poprzedni kadr"
      >
        <ArrowLeft size={19} />
      </button>
      <div className="diagnostic-gallery__thumbs">
        {cloud.images.map((candidate, index) => (
          <button
            type="button"
            key={candidate.id}
            className={index === activeIndex ? "active" : ""}
            onClick={() => selectFrame(index)}
            aria-label={`Pokaż kadr ${index + 1} z ${cloud.images.length}${Laboratory ? "" : ": " + candidate.note}`}
            aria-pressed={index === activeIndex}
          >
            <img src={publicAsset(candidate.src)} alt="" loading="lazy" decoding="async" />
            <span>{pagesPreview ? index + 1 : String(index + 1).padStart(2, "0")}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        className="diagnostic-gallery__arrow"
        onClick={() => moveFrame(1)}
        aria-label="Następny kadr"
      >
        <ArrowRight size={19} />
      </button>
    </div>
  );
  const toggle = (
    <button
      type="button"
      className={revealed ? "text-button" : "button button--coral"}
      onClick={() => {
        inspection.closeExample();
        setRevealed(!revealed);
        if (revealed) returnToQuestion();
      }}
      aria-expanded={revealed}
      aria-controls={`${galleryTitleId}-analysis`}
    >
      {revealed ? <>Ukryj opis zdjęcia</> : <>Pokaż opis zdjęcia <Eye size={17} /></>}
    </button>
  );

  return (
    <section className="diagnostic-gallery" aria-labelledby={galleryTitleId}>
      {pagesPreview ? <h3 id={galleryTitleId} className="sr-only">Zdjęcia i cechy rodzaju</h3> :
      <header className="diagnostic-gallery__heading">
        <div>
          <span className="eyebrow">Porównaj zdjęcia · {cloud.images.length} przykłady</span>
          <h3 id={galleryTitleId}>Ten sam rodzaj nie zawsze wygląda tak samo</h3>
        </div>
        <p>
          Obejrzyj chmurę w różnym świetle i na różnych etapach rozwoju.
          Spróbuj wskazać jej charakterystyczne cechy, a potem porównaj je z opisem.
        </p>
      </header>}

      <div className="diagnostic-gallery__stage">
        {pagesPreview && <div ref={prompt} className="atlas-plate-prompt">
          {!revealed && AtlasStudio && <Suspense fallback={null}>
            <AtlasStudio key={image.id} mode="gallery-feature" imageId={image.id} />
          </Suspense>}
          <div aria-live="polite" aria-atomic="true">
            <span className="eyebrow">Przyjrzyj się · {activeIndex + 1} z {cloud.images.length}</span>
            <h4 id={galleryTitleId + "-question"}>{photoClues[image.id].question}</h4>
          </div>
        </div>}
        <figure aria-describedby={pagesPreview ? galleryTitleId + "-question" : undefined}>
          {Laboratory ? <PhotoLoupe key={image.id} src={publicAsset(image.src)}
            alt={`${cloud.name}, kadr diagnostyczny ${activeIndex + 1} z ${cloud.images.length}`}
            {...inspection.lens} number={`${activeIndex + 1} / ${cloud.images.length}`} /> : <>
          <img
            src={publicAsset(image.src)}
            alt={`${cloud.name}, kadr diagnostyczny ${activeIndex + 1} z ${cloud.images.length}`}
          />
          <span>{String(activeIndex + 1).padStart(2, "0")} / {String(cloud.images.length).padStart(2, "0")}</span>
          </>}
        </figure>

        {pagesPreview && controls}
        <div className="diagnostic-gallery__analysis">
          {pagesPreview && !revealed && <p className="atlas-plate-instruction">
            Wskaż szczegół lupą. Potem otwórz opis i porównaj swoje miejsce z ilustracją.
          </p>}
          {pagesPreview && toggle}
          <div
            className="diagnostic-gallery__content"
            id={`${galleryTitleId}-analysis`}
            aria-live="polite"
          >
            {!revealed ? !pagesPreview && (
              <>
                <span className="eyebrow">Najpierw obserwacja</span>
                <h4>
                  Po czym poznajesz, że to <CloudName>{cloud.name}</CloudName>?
                </h4>
                <p>
                  Przyjrzyj się kształtom i cieniom. Czy widzisz pojedyncze kłęby,
                  włókna czy rozległą warstwę? Nie każde zdjęcie pokaże wszystkie cechy rodzaju.
                </p>
              </>
            ) : (
              <>
                <div ref={answer} className="atlas-plate-answer">
                  <span className="eyebrow">Cechy widoczne na zdjęciu</span>
                  <h4>{image.diagnostic}</h4>
                  {AtlasStudio && inspection.showReference && <Suspense fallback={null}>
                    <AtlasStudio mode="gallery-feature" imageId={image.id} onShow={inspection.showReference} />
                  </Suspense>}
                </div>
                {inspection.comparison}
                <p>{image.note}</p>
              </>
            )}
            {(Laboratory || revealed) && <div className="diagnostic-gallery__credit">
              <span>Fot. <strong>{image.author}</strong> · {image.license}</span>
              <a href={image.page} target="_blank" rel="noreferrer">
                Plik i licencja <ArrowSquareOut size={14} />
              </a>
            </div>}
          </div>
          {!pagesPreview && toggle}
        </div>
      </div>

      {!pagesPreview && controls}
    </section>
  );
}

function CloudDetail({
  cloud,
  initialImageId,
  fromTerm,
  initialPlate,
  plateCue,
  onClose,
  onOpenComparison,
  onOpenTerm,
  onOpenObserver,
  onSources,
}) {
  const profile = getCloudProfile(cloud.id);
  const leadImage = getCloudImage(cloud);
  const dialogRef = useDialogFocus(onClose);
  // Only an explicit photo selection (for example from a comparison) skips the drawing.
  const [gallery, setGallery] = useState(Boolean(initialImageId));
  const [photoId, setPhotoId] = useState(initialImageId);
  const [plateId, setPlateId] = useState(initialPlate);
  const changeView = (id, key) => {
    if (key) setPlateId(key);
    if (id) setPhotoId(id);
    setGallery(Boolean(id));
    dialogRef.current.scrollTop = 0;
    dialogRef.current.focus({ preventScroll: true });
  };
  const close = <button className="icon-button detail-close" onClick={onClose} aria-label="Zamknij kartę"><X size={22} /></button>;

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section
        ref={dialogRef}
        className="cloud-detail"
        role="dialog"
        aria-modal="true"
        aria-label={`Monografia ${cloud.name}`}
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        {pagesPreview ? <>
          <header className="atlas-plate-title">
            <span>{cloud.code}</span>
            <div>
              <h2><CloudName>{cloud.name}</CloudName></h2>
              <p>{cloud.polish}</p>
            </div>
            {close}
          </header>
          {gallery ? <>
            <button type="button" className="shape-back" onClick={() => changeView(null)}>
              <ArrowLeft size={17} /> Kształt na ilustracji
            </button>
            <DiagnosticPhotoGallery cloud={cloud} initialImageId={photoId} />
          </> : <Suspense fallback={<p role="status">Rozkładam planszę…</p>}>
            <AtlasStudio mode="genus" cloud={cloud} fromTerm={fromTerm} initialPlate={plateId}
              cue={plateId === initialPlate ? plateCue : null}
              photoId={photoId} onGallery={changeView} onOpenTerm={onOpenTerm} onCompare={onOpenComparison} />
          </Suspense>}
          {fromTerm && gallery && <button type="button" className="shape-back" onClick={() => onOpenTerm(fromTerm)}>
            <ArrowLeft size={17} /> Wróć do hasła: {getTaxonomyTerm(fromTerm).name}
          </button>}
        </> : <>
          {close}
          <div className="detail-image">
            <img src={publicAsset(leadImage.src)} alt={`${cloud.name}, ${cloud.polish}`} />
            <span className="cloud-code">{cloud.code}</span>
          </div>
        </>}
        <div className="detail-body">
          <span className="eyebrow">{cloud.level} · {cloud.altitude}</span>
          {!pagesPreview && <>
            <h2><CloudName>{cloud.name}</CloudName></h2>
            <p className="detail-polish">{cloud.polish}</p>
          </>}
          <p className="detail-lead">{cloud.headline}</p>
          <p className="detail-essence">{profile.essence}</p>
          <div className="detail-analysis-actions">
            <button className="detail-observer-action" onClick={onOpenObserver}>
              <Eye size={20} />
              <span>
                <strong>Porównaj z własną obserwacją</strong>
                <small>Odpowiedz na pytania o wygląd chmury</small>
              </span>
              <ArrowRight size={18} />
            </button>
            <button className="detail-observer-action" onClick={() => onOpenComparison()}>
              <Stack size={20} />
              <span>
                <strong>{pagesPreview ? "Porównaj zdjęcia podobnych rodzajów" : "Porównaj z podobną chmurą"}</strong>
                <small>Obejrzyj zdjęcia i różnice obok siebie</small>
              </span>
              <ArrowRight size={18} />
            </button>
          </div>
          {!pagesPreview && <DiagnosticPhotoGallery cloud={cloud} />}
          <section>
            <h3>Na co patrzeć</h3>
            <ul>{cloud.observe.map((item) => <li key={item}><Check size={16} />{item}</li>)}</ul>
          </section>
          <div className="detail-notes">
            <article><span>Co może mówić o pogodzie</span><p>{cloud.meaning}</p></article>
            <article className="detail-trap"><span>Na co uważać przy rozpoznawaniu</span><p>{cloud.trap}</p></article>
          </div>
          <section className="encyclopedic-section">
            <span className="eyebrow">Budowa i geneza</span>
            <h3>Z czego jest zbudowana</h3>
            <p>{profile.composition}</p>
            <h4>Najczęstsze mechanizmy powstawania</h4>
            <ul>{profile.formation.map((item) => <li key={item}><CaretRight size={15} />{item}</li>)}</ul>
          </section>
          <div className="knowledge-columns">
            <section>
              <span className="eyebrow">Interpretacja</span>
              <h3>Pogoda i zmiany chmury</h3>
              <ul>{profile.weather.map((item) => <li key={item}><CaretRight size={15} />{item}</li>)}</ul>
              <h4>Typowe przemiany</h4>
              <ul>{profile.evolution.map((item) => <li key={item}><CaretRight size={15} />{item}</li>)}</ul>
            </section>
            <section className="aviation-reference">
              <span className="eyebrow">Znaczenie lotnicze</span>
              <h3>Co ta nazwa mówi, a czego nie mówi</h3>
              <ul>{profile.aviation.map((item) => <li key={item}><AirplaneTilt size={16} />{item}</li>)}</ul>
              <small>Materiał edukacyjny. Nie zastępuje odprawy, prognoz, depesz, ostrzeżeń ani procedur operacyjnych.</small>
            </section>
          </div>
          <section className="taxonomy">
            <span className="eyebrow">Formalna klasyfikacja</span>
            <h3>Z czego składa się nazwa WMO</h3>
            <p className="section-intro">Każdy termin jest osobnym hasłem. Otwórz go, aby zobaczyć definicję i wszystkie zgodne rodzaje.</p>
            <TaxonomyRow label="Gatunki" values={cloud.species} onOpen={onOpenTerm} />
            <TaxonomyRow label="Odmiany" values={cloud.varieties} onOpen={onOpenTerm} />
            <TaxonomyRow label="Cechy dodatkowe" values={cloud.features} onOpen={onOpenTerm} />
            <TaxonomyRow label="Chmury towarzyszące" values={cloud.accessoryClouds} onOpen={onOpenTerm} />
          </section>
          <section className="naming-examples">
            <span className="eyebrow">Przykłady pełnych nazw</span>
            <div>{profile.namingExamples.map((item) => <code key={item}>{item}</code>)}</div>
          </section>
          <section className="mother-clouds">
            <span className="eyebrow">Historia chmury</span>
            <h3>Genitus i mutatus</h3>
            <p>To najczęściej spotykane przykłady pochodzenia z tabeli WMO, nie wszystkie możliwe przemiany. Dodaj pochodzenie do nazwy tylko wtedy, gdy znasz historię chmury.</p>
            <div>
              <article>
                <button onClick={() => onOpenTerm("genitus")}>genitus <ArrowRight size={14} /></button>
                <p>{profile.motherClouds.genitus.join(" · ") || "Tabela nie wymienia typowych przykładów genitus dla tego rodzaju."}</p>
              </article>
              <article>
                <button onClick={() => onOpenTerm("mutatus")}>mutatus <ArrowRight size={14} /></button>
                <p>{profile.motherClouds.mutatus.join(" · ")}</p>
              </article>
            </div>
          </section>
          <section className="look-alikes">
            <span className="eyebrow">Podobne chmury</span>
            <h3>Z czym najłatwiej pomylić</h3>
            <div>
              {profile.lookAlikes.map((item) => (
                <article key={item.name}><strong>{item.name}</strong><p>{item.rule}</p></article>
              ))}
            </div>
          </section>
          <div className="knowledge-columns compact">
            <section>
              <span className="eyebrow">Zjawiska optyczne</span>
              <ul>{profile.optics.map((item) => <li key={item}><Eye size={16} />{item}</li>)}</ul>
            </section>
            <section>
              <span className="eyebrow">Co sprawdzić podczas obserwacji</span>
              <ul>{profile.fieldChecklist.map((item) => <li key={item}><Check size={16} />{item}</li>)}</ul>
            </section>
          </div>
          {!pagesPreview && <section className="photo-record">
            <span className="eyebrow">Metryka fotografii</span>
            <p>{leadImage.note}</p>
            <p><strong>{leadImage.author}</strong> · {leadImage.license}</p>
            <a href={leadImage.page} target="_blank" rel="noreferrer">Strona pliku i licencja <ArrowSquareOut size={15} /></a>
          </section>}
          <SourceButton ids={[...cloud.sourceIds, "wmoPrinciples", "wmoMotherClouds", "wmoMotherNames", "faaWeather", "commons"]} onOpen={onSources} />
        </div>
      </section>
    </div>
  );
}

function TaxonomyRow({ label, values, onOpen }) {
  return (
    <div className="taxonomy-row">
      <span>{label}</span>
      <p>
        {values.length
          ? values.map((value) => <button key={value} onClick={() => onOpen(value)}>{value}</button>)
          : <small>nie występują w tej warstwie klasyfikacji</small>}
      </p>
    </div>
  );
}

function TermDetail({ term: initial, cue, onClose, onOpenCloud, onSources }) {
  const dialogRef = useDialogFocus(onClose);
  const [trail, setTrail] = useState([]);
  const term = trail.length ? getTaxonomyTerm(trail.at(-1)) : initial;
  const previous = trail.length > 1 ? getTaxonomyTerm(trail.at(-2)) : initial;
  const showTerm = (id) => {
    const path = [initial.id, ...trail];
    const seen = path.indexOf(id);
    setTrail(seen < 0 ? [...trail, id] : path.slice(1, seen + 1));
    dialogRef.current.scrollTop = 0;
    dialogRef.current.focus({ preventScroll: true });
  };
  if (!term) return null;
  const category = taxonomyCategories.find((item) => item.id === term.category);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section
        ref={dialogRef}
        className="term-detail"
        role="dialog"
        aria-modal="true"
        aria-label={`Hasło ${term.name}`}
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="term-detail-heading">
          <button className="icon-button detail-close" onClick={onClose} aria-label="Zamknij hasło"><X size={22} /></button>
          <div>
            <span className="term-kind">{category?.singular}</span>
            <h2>{term.name}</h2>
            <p>{term.polish}</p>
          </div>
          {trail.length > 0 && <button className="shape-back" onClick={() => showTerm(previous.id)}>
            <ArrowLeft size={17} /> Wróć do: {previous.name}
          </button>}
        </div>
        {AtlasStudio && <Suspense fallback={<p role="status">Rozkładam planszę…</p>}>
          <AtlasStudio mode="term" term={term} cue={trail.length ? null : cue} onOther={showTerm} />
        </Suspense>}
        {!AtlasStudio && term.image && (
          <figure className="term-detail-visual">
            <img
              src={publicAsset(term.image.src)}
              alt={term.image.alt}
              width={term.image.width}
              height={term.image.height}
            />
            <figcaption>
              <span>Fot. {term.image.author} · {term.image.license}</span>
              <a href={term.image.page} target="_blank" rel="noreferrer">Plik i licencja</a>
            </figcaption>
          </figure>
        )}
        <div className="term-detail-body">
          <span className="eyebrow">Definicja</span>
          <p className="term-definition">{term.definition}</p>
          {pagesPreview && term.id === "virga" && (
            <a className="term-experiment" href="#/laboratorium/virga">
              <Flask size={22} /> Zbadaj, gdzie znika deszcz <ArrowRight size={18} />
            </a>
          )}
          <aside>
            <Eye size={24} />
            <div><strong>Jak rozpoznać tę cechę</strong><p>{term.diagnostic}</p></div>
          </aside>
          <section>
            <h3>{term.genera.length ? "W jakich rodzajach występuje" : "Miejsce w klasyfikacji"}</h3>
            {term.genera.length ? (
              <div className="compatible-clouds">
                {term.genera.map((id) => {
                  const cloud = getCloud(id);
                  return (
                    <button key={id} onClick={() => onOpenCloud(id, term.id)}>
                      <span>{cloud.code}</span>
                      <div><strong><CloudName>{cloud.name}</CloudName></strong><small>{cloud.polish}</small></div>
                      <ArrowRight size={17} />
                    </button>
                  );
                })}
              </div>
            ) : (
              <p>{category?.description}</p>
            )}
          </section>
          <SourceButton ids={term.sourceIds} onOpen={onSources} />
        </div>
      </section>
    </div>
  );
}

const weatherLayerIcons = {
  wind: Wind,
  gauge: Gauge,
  rain: CloudRain,
  cloud: Cloud,
  pin: MapPin,
  stack: Stack,
  lightning: Lightning,
};

function WindyDecoderPanel({
  terrain,
  setTerrain,
  pressure,
  setPressure,
  onSources,
  reader,
  onReader,
}) {
  const [localReader, setLocalReader] = useState({ layerId: "wind", cloudBand: "low" });
  const { layerId, cloudBand } = reader ?? localReader;
  const select = onReader ?? ((key, value) => setLocalReader(prev => ({ ...prev, [key]: value })));
  const [answerIndex, setAnswerIndex] = useState(null);
  const feedbackRef = useRef(null);
  const layer = getWeatherLayer(layerId);
  const LayerIcon = weatherLayerIcons[layer.icon] || Info;
  const pressureContext = pressureSurfaceContext(pressure, terrain);
  const reading = weatherLayerReading(layerId, { pressure, terrain, cloudBand });
  const answered = answerIndex !== null;
  const isCorrect = answerIndex === layer.check.correct;

  useEffect(() => {
    setAnswerIndex(null);
  }, [layerId, pressure, terrain, cloudBand]);

  useEffect(() => {
    if (answered) feedbackRef.current?.focus();
  }, [answered, layerId]);

  return (
    <section className="windy-decoder">
      <div className="decoder-protocol">
        <div className="decoder-protocol__intro">
          <span className="eyebrow">Czytanie mapy krok po kroku</span>
          <h2>Co pokazuje wybrana warstwa?</h2>
          <p>
            Kolor na mapie ma znaczenie dopiero razem z legendą, czasem i wysokością.
            Poniżej wybierzesz warstwę i sprawdzisz na przykładzie, jak ją odczytać.
          </p>
        </div>
        {windyReadingSteps.map(([number, title, copy]) => (
          <article key={number}>
            <span>{number}</span>
            <strong>{title}</strong>
            <p>{copy}</p>
          </article>
        ))}
      </div>

      <div className="decoder-workbench">
        <nav className="decoder-layer-picker" aria-label="Wybierz warstwę pogodową">
          <span>Warstwy do przećwiczenia</span>
          {weatherLayers.map((item) => {
            const Icon = weatherLayerIcons[item.icon] || Info;
            return (
              <button
                key={item.id}
                className={item.id === layerId ? "active" : ""}
                aria-pressed={item.id === layerId}
                onClick={() => select("layerId", item.id)}
              >
                <Icon size={21} />
                <span>{item.shortLabel}</span>
                <CaretRight size={16} />
              </button>
            );
          })}
        </nav>

        <article className="decoder-reader">
          <header>
            <div className="decoder-reader__icon"><LayerIcon size={28} /></div>
            <div>
              <span className="eyebrow">{layer.category}</span>
              <h2>{layer.label}</h2>
            </div>
          </header>

          {MapStudio && <a href={"#/layers/mapa/" + layerId} className="height-link">
            Sprawdź tę warstwę w dolinie <ArrowRight size={19} />
          </a>}
          <section className="decoder-question">
            <span>Ta mapa odpowiada na pytanie</span>
            <p>{layer.question}</p>
          </section>

          <blockquote className="decoder-reading">
            <Eye size={24} />
            <div>
              <span>Jak odczytać wybrane ustawienia</span>
              <p>{reading}</p>
            </div>
          </blockquote>

          {layer.supportsPressure && (
            <section className="decoder-controls" aria-label="Ustaw poziom i teren">
              <div className="decoder-control-heading">
                <div>
                  <span>Poziom ciśnienia</span>
                  <strong>{pressure} hPa</strong>
                </div>
                <div>
                  <span>Orientacyjnie nad terenem</span>
                  <strong>
                    {pressureContext.intersectsTerrain
                      ? (pressureContext.agl === 0 ? "równo z gruntem" : "poziom pod terenem")
                      : `${pressureContext.agl.toLocaleString("pl-PL")} m AGL`}
                  </strong>
                </div>
              </div>
              <div className="decoder-pressure-picker">
                {Object.keys(pressureLevels).map((value) => (
                  <button
                    key={value}
                    className={pressure === Number(value) ? "active" : ""}
                    aria-pressed={pressure === Number(value)}
                    onClick={() => setPressure(Number(value))}
                  >
                    {value}
                  </button>
                ))}
              </div>
              <label>
                <span>
                  Modelowy teren
                  <strong>{terrain.toLocaleString("pl-PL")} m MSL</strong>
                </span>
                <input
                  type="range"
                  min="0"
                  max="2200"
                  step={pagesPreview ? 10 : 50}
                  value={terrain}
                  onChange={(event) => setTerrain(Number(event.target.value))}
                />
              </label>
              {pagesPreview && <a className="height-link" href="#/layers/lab">
                Zobacz ten poziom nad klifem <ArrowRight size={19} />
              </a>}
            </section>
          )}

          {layer.supportsCloudBand && (
            <section className="decoder-band-control">
              <span>Wybierz pasmo wysokości</span>
              <div>
                {Object.values(cloudBands).map((band) => (
                  <button
                    key={band.id}
                    className={cloudBand === band.id ? "active" : ""}
                    aria-pressed={cloudBand === band.id}
                    onClick={() => select("cloudBand", band.id)}
                  >
                    <strong>{band.label}</strong>
                    <small>{band.range}</small>
                  </button>
                ))}
              </div>
            </section>
          )}

          <div className="decoder-definitions">
            <section>
              <span>Jednostka</span>
              <p>{layer.unit}</p>
            </section>
            <section>
              <span>Układ odniesienia</span>
              <p>{layer.reference}</p>
            </section>
          </div>

          <section className="decoder-compare">
            <span className="eyebrow">Zanim wyciągniesz wniosek</span>
            <h3>Co jeszcze warto sprawdzić</h3>
            <ol>
              {layer.compare.map((item) => <li key={item}>{item}</li>)}
            </ol>
          </section>

          <div className="decoder-trap" role="note">
            <Warning size={24} />
            <div>
              <strong>Najczęstsza pułapka</strong>
              <p>{layer.trap}</p>
            </div>
          </div>

          <SourceButton ids={layer.sourceIds} onOpen={onSources} />
        </article>

        <section className="decoder-check">
          <span className="eyebrow">Osobny przykład z własnymi danymi</span>
          <h2>Która odpowiedź pasuje do mapy z tego przykładu?</h2>
          <p>{layer.check.prompt}</p>
          <div role="group" aria-label="Wybierz jedną interpretację">
            {layer.check.options.map((option, index) => {
              const optionIsCorrect = answered && index === layer.check.correct;
              const optionIsWrong = answered && index === answerIndex && !optionIsCorrect;
              return (
                <button
                  key={option}
                  className={`${optionIsCorrect ? "is-correct" : ""} ${optionIsWrong ? "is-wrong" : ""}`}
                  disabled={answered}
                  onClick={() => setAnswerIndex(index)}
                >
                  <span>{String.fromCharCode(65 + index)}</span>
                  {option}
                </button>
              );
            })}
          </div>
          {answered && (
            <section
              ref={feedbackRef}
              tabIndex="-1"
              className={`decoder-feedback ${isCorrect ? "is-correct" : "is-wrong"}`}
              aria-live="polite"
            >
              <strong>
                {isCorrect
                  ? "To poprawna odpowiedź. Poniżej znajdziesz wyjaśnienie."
                  : `Nie. Poprawna odpowiedź: ${String.fromCharCode(65 + layer.check.correct)}.`}
              </strong>
              <p>{layer.check.explanation}</p>
              <button className="text-button" onClick={() => setAnswerIndex(null)}>
                Spróbuj jeszcze raz
              </button>
            </section>
          )}
        </section>
      </div>
    </section>
  );
}

function LayersPage({ onSources, initialTab = "decoder", navigate }) {
  const tab = ["decoder", "lab", "wind", "metar", "hazards", "sounding"].includes(initialTab) ? initialTab : "decoder";
  const tabStrip = useTabStrip(tab);
  const [terrain, setTerrain] = useState(300);
  const [pressure, setPressure] = useState(850);
  const heading = pagesPreview && tab === "lab"
    ? ["Wysokość i ciśnienie", "Balon i klif", "Przesuń czujnik nad morzem lub podnieś brzeg. Jak wysoko nad gruntem wypadnie ten sam poziom ciśnienia?"]
    : layersHeadings[tab];
  const previewLesson = { wind: "wiatr", metar: "lotnictwo", hazards: "zagrozenia", sounding: "warstwy", lab: "warstwy" }[tab];
  const previewActivities = weatherLessonLinks(previewLesson, import.meta.env.BASE_URL)
    .filter(item => tab !== "sounding" || item.href.endsWith("#sondaz"));

  return (
    <main className="page layers-page">
      <header className="page-heading page-heading--inline workbench-heading">
        <div>
          <span className="eyebrow">{heading[0]}</span>
          <h1>{heading[1]}</h1>
          <p>{heading[2]}</p>
        </div>
        <SourceButton ids={pagesPreview ? layerSources[tab] : layerSources.decoder} onOpen={onSources} />
      </header>

      <div className="segmented-control layers-tabs" ref={tabStrip} role="group" aria-label="Narzędzia atmosferyczne">
        {MapStudio && <button onClick={() => navigate("layers")}>Czytanie mapy</button>}
        {[["decoder", "Czytnik Windy"], ["lab", "Wysokość"], ["wind", "Wiatr z nieba"], ["metar", "METAR / TAF"], ["hazards", "Zagrożenia"], ["sounding", "Sondaż i Skew-T"]].map(([id, label]) => (
          <button key={id} className={tab === id ? "active" : ""} aria-current={tab === id ? "page" : undefined}
            onClick={() => navigate(`layers/${id}`)}>{label}</button>
        ))}
      </div>

      {weatherWorkshopCatalog(import.meta.env.BASE_URL) && <details className="layer-guide">
        <summary>Ćwiczenia z przewodnikiem</summary>
        <div>{previewActivities.map(item => <a key={item.href} href={item.href}>{item.title}<ArrowRight /></a>)}<a href={weatherWorkshopCatalog(import.meta.env.BASE_URL)}>Wszystkie 14 doświadczeń i ćwiczeń<ArrowRight /></a>
          {Laboratory && <a href="#/laboratorium">Laboratorium pogody<ArrowRight /></a>}
        </div>
      </details>}

      {nativeLayout && <section className="native-layer-shortcuts" aria-label="Pogoda w praktyce">
        <PracticeLinks navigate={navigate} />
        <button className="field-source" onClick={() => navigate("learn")}><BookOpen size={17} /> Pełne lekcje</button>
      </section>}

      {Laboratory && ["decoder", "lab", "wind"].includes(tab) && (
        <Suspense fallback={<p role="status">Otwieram ćwiczenie…</p>}>
          <Laboratory workspace={tab} Decoder={WindyDecoderPanel} onSources={onSources} />
        </Suspense>
      )}
      {!Laboratory && tab === "decoder" && (
        <WindyDecoderPanel
          terrain={terrain}
          setTerrain={setTerrain}
          pressure={pressure}
          setPressure={setPressure}
          onSources={onSources}
        />
      )}

      {!Laboratory && tab === "lab" && (
        <PressureHeightLab terrain={terrain} setTerrain={setTerrain} pressure={pressure} setPressure={setPressure} />
      )}

      {!Laboratory && tab === "wind" && <WindPanel onSources={onSources} />}
      {tab === "metar" && <MetarPanel onSources={onSources} />}
      {tab === "hazards" && <HazardsPanel onSources={onSources} workshops={previewActivities} />}
      {tab === "sounding" && <SoundingPanel onSources={onSources} />}
    </main>
  );
}

function WindPanel({ onSources }) {
  const [motion, setMotion] = useState(45);
  const [level, setLevel] = useState("niskie");
  const result = windFromCloudMotion(motion);
  const directionNames = {
    N: "północy",
    NE: "północnego wschodu",
    E: "wschodu",
    SE: "południowego wschodu",
    S: "południa",
    SW: "południowego zachodu",
    W: "zachodu",
    NW: "północnego zachodu",
  };
  const towardNames = {
    N: "północ",
    NE: "północny wschód",
    E: "wschód",
    SE: "południowy wschód",
    S: "południe",
    SW: "południowy zachód",
    W: "zachód",
    NW: "północny zachód",
  };

  return (
    <section className="wind-lab">
      <div className="wind-compass">
        <span className="compass-point compass-point--n">N</span>
        <span className="compass-point compass-point--e">E</span>
        <span className="compass-point compass-point--s">S</span>
        <span className="compass-point compass-point--w">W</span>
        <div className="motion-arrow" style={{ transform: `rotate(${result.toward}deg)` }}>
          <ArrowRight weight="bold" />
        </div>
        <div className="wind-compass-center">
          <Cloud size={34} weight="fill" />
          <small>{level}</small>
        </div>
      </div>
      <div className="wind-controls">
        <span className="eyebrow">Pracownia ruchu chmur</span>
        <h2>Skąd wieje wiatr na wysokości chmury?</h2>
        <p>
          Ustaw na kompasie, dokąd przesuwa się obserwowany fragment chmury.
          Jeśli niesie go wiatr, kierunek „skąd wieje” będzie przeciwny, czyli
          przesunięty o 180°. To przybliżenie dla wysokości chmury, nie pomiar
          wiatru przy ziemi. Ten schemat nie korzysta z czujników telefonu.
        </p>
        <label className="wind-range">
          <span>Chmura przemieszcza się na <strong>{towardNames[result.towardLabel]}</strong></span>
          <input
            type="range"
            min="0"
            max="315"
            step="45"
            value={motion}
            onChange={(event) => setMotion(Number(event.target.value))}
          />
        </label>
        <div className="concept-switch wind-levels" role="group" aria-label="Obserwowane piętro chmur">
          {["niskie", "średnie", "wysokie"].map((item) => (
            <button
              key={item}
              className={level === item ? "active" : ""}
              onClick={() => setLevel(item)}
              aria-pressed={level === item}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="wind-result">
          <Wind size={30} />
          <div>
            <span>Przybliżony kierunek na wysokości chmury</span>
            <strong>wiatr z {directionNames[result.fromLabel]} ({result.fromLabel})</strong>
            <small>Chmura przesuwa się na {towardNames[result.towardLabel]}. Nazwa wiatru mówi, skąd on wieje.</small>
          </div>
        </div>
        <p>Wybór piętra opisuje obserwowaną chmurę, ale nie wyznacza jej wysokości ani prędkości wiatru.</p>
        <SourceButton ids={["wmoCloudMotion", "faaWeather"]} onOpen={onSources} />
      </div>
      <div className="wind-caveats wind-caveats--wide">
        {windCaveats.map(([title, copy]) => <article key={title}><strong>{title}</strong><p>{copy}</p></article>)}
      </div>
    </section>
  );
}

const METAR_SPRINT_SECONDS = 30;
const emptyScore = { correct: 0, attempts: 0, seconds: 0, timedAttempts: 0 };

function ReportRibbon({ report, focusTokens = [], revealed = false }) {
  return (
    <div className="metar-report" aria-label={`Depesza: ${report}`}>
      {report.split(" ").map((token, index) => (
        <span
          key={`${token}-${index}`}
          className={revealed && focusTokens.includes(token) ? "is-focus" : ""}
        >
          {token}
        </span>
      ))}
    </div>
  );
}

function BriefingReportGrid({ briefing, question, revealed = false }) {
  return (
    <div className="briefing-report-grid">
      {briefing.reports.map((briefingReport) => {
        const scenario = metarTrainingScenarios.find(
          (candidate) => candidate.id === briefingReport.scenarioId,
        );
        if (!scenario) return null;
        const isFocused = revealed
          && question.focusScenarioIds.includes(briefingReport.scenarioId);

        return (
          <article
            key={briefingReport.scenarioId}
            className={`briefing-report-card ${isFocused ? "is-focus" : ""}`}
          >
            <header>
              {revealed && <span>{briefingReport.role}</span>}
              <strong>{scenario.station}</strong>
            </header>
            {revealed && <p>{briefingReport.note}</p>}
            <div className="briefing-report-code" aria-label={`Depesza ${scenario.station}`}>
              {scenario.report.split(" ").map((token, index) => (
                <span
                  key={`${token}-${index}`}
                  className={isFocused && question.focusTokens.includes(token) ? "is-focus" : ""}
                >
                  {token}
                </span>
              ))}
            </div>
          </article>
        );
      })}
    </div>
  );
}

const reviewKindLabels = {
  metar: "METAR",
  taf: "TAF",
  briefing: "Porównanie stacji",
};

function formatReviewDue(dueAt, now = Date.now()) {
  if (!dueAt || dueAt <= now) return "teraz";
  const hours = Math.ceil((dueAt - now) / (60 * 60 * 1000));
  if (hours < 24) return `za ${hours} godz.`;
  const days = Math.ceil(hours / 24);
  if (days <= 7) return `za ${days} ${days === 1 ? "dzień" : "dni"}`;
  return new Intl.DateTimeFormat("pl-PL", {
    day: "numeric",
    month: "short",
  }).format(dueAt);
}

function ReviewEvidence({ item, revealed = false }) {
  if (item.kind === "briefing") {
    const briefing = aviationBriefingSets.find(
      (candidate) => candidate.id === item.sourceId,
    );
    return briefing ? (
      <BriefingReportGrid
        briefing={briefing}
        question={item.question}
        revealed={revealed}
      />
    ) : null;
  }

  return (
    <ReportRibbon
      report={item.report}
      focusTokens={item.question.focusTokens}
      revealed={revealed}
    />
  );
}

function TrainingQuestion({
  question,
  answerIndex,
  timedOut = false,
  headingRef,
  feedbackDetail = null,
  onAnswer,
  onNext,
  nextLabel,
}) {
  const answered = answerIndex !== null || timedOut;
  const order = useMemo(() => {
    const indexes = Array.from(question.options.keys());
    return pagesPreview ? shuffle(indexes) : indexes;
  }, [question]);
  const feedbackRef = useRef(null);
  const result = answerIndex !== null
    ? evaluateTrainingAnswer(question, answerIndex)
    : timedOut
      ? {
          isCorrect: false,
          correct: question.options[question.correct],
          explanation: question.explanation,
        }
      : null;

  useEffect(() => {
    if (answered) feedbackRef.current?.focus();
  }, [answered, question.id]);

  return (
    <div className="metar-question">
      <span className="metar-question__stage">{question.stage}</span>
      <h3 ref={headingRef} tabIndex="-1">{question.prompt}</h3>
      <div className="metar-options" role="group" aria-label="Wybierz jedną odpowiedź">
        {order.map((index, slot) => {
          const option = question.options[index];
          const isCorrect = answered && index === question.correct;
          const isWrong = answered && index === answerIndex && index !== question.correct;
          return (
            <button
              key={option}
              className={`${isCorrect ? "is-correct" : ""} ${isWrong ? "is-wrong" : ""}`}
              disabled={answered}
              onClick={() => onAnswer(index)}
            >
              <span>{String.fromCharCode(65 + slot)}</span>
              {option}
            </button>
          );
        })}
      </div>
      {result && (
        <div
          ref={feedbackRef}
          tabIndex="-1"
          className={`metar-feedback ${result.isCorrect ? "is-correct" : "is-wrong"}`}
          aria-live="polite"
        >
          <strong>
            {result.isCorrect
              ? "To poprawna odpowiedź."
              : timedOut
                ? "Czas minął. Sprawdź zaznaczoną odpowiedź i wyjaśnienie."
                : `Poprawna odpowiedź: ${result.correct}`}
          </strong>
          <p>{result.explanation}</p>
          {feedbackDetail}
          <button className="button button--primary" onClick={onNext}>
            {nextLabel} <ArrowRight size={17} />
          </button>
        </div>
      )}
    </div>
  );
}

function MetarInvite({ from }) {
  return <a className="met-invite" href={"#/laboratorium/metar/" + from}>
    <img src={labArt("stacja")} alt="" width="1160" height="652" />
    <span><strong>{from === "home" ? "Stacja METAR" : "Trening METAR"}</strong>
      <span>{from === "home" ? "Odczytaj pogodę na lotnisku krok po kroku."
        : "Zacznij od temperatury. Zobacz przykład i odczytaj pogodę krok po kroku."}</span></span>
    <ArrowRight weight="bold" />
  </a>;
}

function MetarReference({ children }) {
  if (!pagesPreview) return children;
  return <details className="metar-reference">
    <summary>Budowa depeszy i skrót CAVOK</summary>
    {children}
  </details>;
}

function MetarPanel({ onSources }) {
  const [mode, setMode] = useState("decode");
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [selectedToken, setSelectedToken] = useState(null);
  const [guideSectionId, setGuideSectionId] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answerIndex, setAnswerIndex] = useState(null);
  const [timedOut, setTimedOut] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(METAR_SPRINT_SECONDS);
  const [score, setScore] = useState(emptyScore);
  const [sprintPaused, setSprintPaused] = useState(false);
  const [reviewWarning, setReviewWarning] = useState("");
  const [tafIndex, setTafIndex] = useState(0);
  const [tafQuestionIndex, setTafQuestionIndex] = useState(0);
  const [tafAnswerIndex, setTafAnswerIndex] = useState(null);
  const [briefingIndex, setBriefingIndex] = useState(0);
  const [briefingQuestionIndex, setBriefingQuestionIndex] = useState(0);
  const [briefingAnswerIndex, setBriefingAnswerIndex] = useState(null);
  const [aviationReviewRecords, setAviationReviewRecords] = useState(loadAviationReview);
  const [reviewSeenKeys, setReviewSeenKeys] = useState([]);
  const [reviewQuestionKey, setReviewQuestionKey] = useState(null);
  const [reviewAnswerIndex, setReviewAnswerIndex] = useState(null);
  const [reviewResetArmed, setReviewResetArmed] = useState(false);
  const trainingHeadingRef = useRef(null);
  const practiceStart = useRef(null);
  const decodeAnswer = useRef(null);
  const hasTrainingNavigatedRef = useRef(false);

  const questionBank = useMemo(() => createAviationQuestionBank(
    metarTrainingScenarios,
    tafTrainingScenarios,
    aviationBriefingSets,
  ), []);
  const questionBankByKey = useMemo(
    () => new Map(questionBank.map((item) => [item.key, item])),
    [questionBank],
  );
  const scenario = metarTrainingScenarios[scenarioIndex];
  const question = scenario.questions[questionIndex];
  const tafScenario = tafTrainingScenarios[tafIndex];
  const tafQuestion = tafScenario.questions[tafQuestionIndex];
  const briefing = aviationBriefingSets[briefingIndex];
  const briefingQuestion = briefing.questions[briefingQuestionIndex];
  const reviewNow = Date.now();
  const dueReviewItems = aviationReviewQueue(
    questionBank,
    aviationReviewRecords,
    reviewNow,
  ).filter((item) => !reviewSeenKeys.includes(item.key));
  const activeReviewItem = reviewQuestionKey
    ? questionBankByKey.get(reviewQuestionKey)
    : dueReviewItems[0];
  const activeReviewRecord = activeReviewItem
    ? aviationReviewRecords[activeReviewItem.key]
    : null;
  const reviewSummary = aviationReviewSummary(
    questionBank,
    aviationReviewRecords,
    reviewNow,
  );
  const reviewRecords = Object.values(aviationReviewRecords)
    .filter((record) => questionBankByKey.has(record.key))
    .sort((first, second) => (
      aviationReviewPriority(second, reviewNow)
      - aviationReviewPriority(first, reviewNow)
    ));
  const isSprint = mode === "sprint";
  const questionAnswered = answerIndex !== null || timedOut;
  const selectedGroup = scenario.groups.find((group) => group.token === selectedToken);
  const selectedGuide = metarDecodeSections.find((section) => (
    section.id === (guideSectionId || metarSectionByGroupLabel[selectedGroup?.label])
  ));
  const metarReviewItem = questionBankByKey.get(
    `metar:${scenario.id}:${question.id}`,
  );
  const tafReviewItem = questionBankByKey.get(
    `taf:${tafScenario.id}:${tafQuestion.id}`,
  );
  const briefingReviewItem = questionBankByKey.get(
    `briefing:${briefing.id}:${briefingQuestion.id}`,
  );

  const recordAviationAnswer = (item, correct) => {
    if (!item) return;
    const next = updateAviationReview(aviationReviewRecords, item, correct);
    setAviationReviewRecords(next);
    setReviewWarning(saveAviationReview(next) ? "" : "Nie udało się zapisać powtórek na później. Wynik jest widoczny w tej sesji.");
  };

  useEffect(() => {
    if (!hasTrainingNavigatedRef.current || mode === "decode") return;
    const anchor = pagesPreview && practiceStart.current;
    trainingHeadingRef.current?.focus({ preventScroll: Boolean(anchor) });
    if (anchor) anchor.scrollIntoView({ block: "start", behavior: "instant" });
  }, [
    mode,
    questionIndex,
    tafQuestionIndex,
    briefingQuestionIndex,
    scenarioIndex,
    tafIndex,
    briefingIndex,
    mode === "review" && activeReviewItem?.key,
  ]);

  useEffect(() => {
    if (!isSprint || questionAnswered || sprintPaused) return undefined;
    const pauseHidden = () => { if (document.hidden) setSprintPaused(true); };
    document.addEventListener("visibilitychange", pauseHidden);
    pauseHidden();
    return () => document.removeEventListener("visibilitychange", pauseHidden);
  }, [isSprint, questionAnswered, sprintPaused]);

  useEffect(() => {
    if (!isSprint || questionAnswered || sprintPaused) return undefined;
    if (secondsLeft <= 0) {
      setTimedOut(true);
      recordAviationAnswer(metarReviewItem, false);
      setScore((current) => ({
        ...current,
        attempts: current.attempts + 1,
        seconds: current.seconds + METAR_SPRINT_SECONDS,
        timedAttempts: current.timedAttempts + 1,
      }));
      return undefined;
    }

    const timer = window.setTimeout(() => setSecondsLeft((current) => current - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [isSprint, questionAnswered, secondsLeft, metarReviewItem, sprintPaused]);

  const startMode = (nextMode) => {
    if (mode === nextMode) return;
    if (pagesPreview && (nextMode === "sprint" || nextMode === "practice")) {
      setScenarioIndex(current => chooseDifferentScenario(current, metarTrainingScenarios.length));
    }
    setScore(emptyScore);
    setSprintPaused(false);
    hasTrainingNavigatedRef.current = nextMode !== "decode";
    setMode(nextMode);
    setQuestionIndex(0);
    setAnswerIndex(null);
    setTafQuestionIndex(0);
    setTafAnswerIndex(null);
    setBriefingQuestionIndex(0);
    setBriefingAnswerIndex(null);
    setReviewSeenKeys([]);
    setReviewQuestionKey(null);
    setReviewAnswerIndex(null);
    setReviewResetArmed(false);
    setTimedOut(false);
    setSecondsLeft(METAR_SPRINT_SECONDS);
    setSelectedToken(null);
    setGuideSectionId(null);
  };

  const chooseScenario = (index) => {
    hasTrainingNavigatedRef.current = mode !== "decode";
    setScore(emptyScore);
    setSprintPaused(false);
    setScenarioIndex(index);
    setQuestionIndex(0);
    setAnswerIndex(null);
    setTimedOut(false);
    setSecondsLeft(METAR_SPRINT_SECONDS);
    setSelectedToken(null);
    setGuideSectionId(null);
  };

  const explain = (section, token = null) => {
    setSelectedToken(token);
    setGuideSectionId(section);
    if (!pagesPreview) return;
    window.requestAnimationFrame(() => {
      const answer = decodeAnswer.current;
      if (!answer || answer.getBoundingClientRect().top + 176 < window.innerHeight - 80) return;
      answer.scrollIntoView({ block: "center", behavior: "instant" });
    });
  };

  const chooseAnswer = (index) => {
    if (questionAnswered || sprintPaused || (isSprint && secondsLeft <= 0)) return;
    const result = evaluateTrainingAnswer(question, index);
    setAnswerIndex(index);
    recordAviationAnswer(metarReviewItem, result.isCorrect);
    setScore((current) => ({
      correct: current.correct + (result.isCorrect ? 1 : 0),
      attempts: current.attempts + 1,
      seconds: current.seconds + (isSprint ? METAR_SPRINT_SECONDS - secondsLeft : 0),
      timedAttempts: current.timedAttempts + (isSprint ? 1 : 0),
    }));
  };

  const nextMetarQuestion = () => {
    hasTrainingNavigatedRef.current = true;
    if (questionIndex < scenario.questions.length - 1) {
      setQuestionIndex((current) => current + 1);
    } else {
      setScore(emptyScore);
      setScenarioIndex((current) => chooseDifferentScenario(
        current,
        metarTrainingScenarios.length,
      ));
      setQuestionIndex(0);
    }
    setAnswerIndex(null);
    setTimedOut(false);
    setSecondsLeft(METAR_SPRINT_SECONDS);
  };

  const chooseTafAnswer = (index) => {
    if (tafAnswerIndex !== null) return;
    setTafAnswerIndex(index);
    recordAviationAnswer(
      tafReviewItem,
      evaluateTrainingAnswer(tafQuestion, index).isCorrect,
    );
  };

  const nextTafQuestion = () => {
    hasTrainingNavigatedRef.current = true;
    if (tafQuestionIndex < tafScenario.questions.length - 1) {
      setTafQuestionIndex((current) => current + 1);
    } else {
      setTafIndex((current) => chooseDifferentScenario(
        current,
        tafTrainingScenarios.length,
      ));
      setTafQuestionIndex(0);
    }
    setTafAnswerIndex(null);
  };

  const chooseBriefingAnswer = (index) => {
    if (briefingAnswerIndex !== null) return;
    setBriefingAnswerIndex(index);
    recordAviationAnswer(
      briefingReviewItem,
      evaluateTrainingAnswer(briefingQuestion, index).isCorrect,
    );
  };

  const nextBriefingQuestion = () => {
    hasTrainingNavigatedRef.current = true;
    if (briefingQuestionIndex < briefing.questions.length - 1) {
      setBriefingQuestionIndex((current) => current + 1);
    } else {
      setBriefingIndex((current) => chooseDifferentScenario(
        current,
        aviationBriefingSets.length,
      ));
      setBriefingQuestionIndex(0);
    }
    setBriefingAnswerIndex(null);
  };

  const chooseReviewAnswer = (index) => {
    if (!activeReviewItem || reviewAnswerIndex !== null) return;
    setReviewQuestionKey(activeReviewItem.key);
    setReviewAnswerIndex(index);
    recordAviationAnswer(
      activeReviewItem,
      evaluateTrainingAnswer(activeReviewItem.question, index).isCorrect,
    );
  };

  const nextReviewQuestion = () => {
    if (activeReviewItem) {
      setReviewSeenKeys((current) => [...current, activeReviewItem.key]);
    }
    hasTrainingNavigatedRef.current = true;
    setReviewQuestionKey(null);
    setReviewAnswerIndex(null);
  };

  const resetAviationReview = () => {
    if (!clearAviationReview()) {
      setReviewWarning("Nie udało się usunąć zapisanych wyników. Spróbuj ponownie.");
      return;
    }
    setReviewWarning("");
    setAviationReviewRecords({});
    setReviewSeenKeys([]);
    setReviewQuestionKey(null);
    setReviewAnswerIndex(null);
    setReviewResetArmed(false);
  };

  const averageSeconds = score.timedAttempts > 0
    ? Math.round(score.seconds / score.timedAttempts)
    : null;

  return (
    <section className="knowledge-panel metar-workshop">
      {pagesPreview ? <>
        <MetarInvite from="warstwy" />
        <p className="met-training-note">Przykłady szkoleniowe, nie bieżąca pogoda.</p>
      </> : <div className="panel-heading">
        <span className="panel-icon"><AirplaneTilt size={27} /></span>
        <div>
          <span className="eyebrow">Ćwiczenia METAR i TAF</span>
          <h2>Odczytaj depeszę i sprawdź, co oznacza</h2>
          <p className="panel-lead">
            Wybieraj fragmenty METAR, żeby poznać ich znaczenie, albo przejdź do
            pytań. W ćwiczeniach TAF porównasz prognozowane warunki w różnych
            godzinach. Wszystkie depesze tutaj są przykładami szkoleniowymi.
          </p>
        </div>
      </div>}

      <div className="metar-mode-switch" role="group" aria-label="Tryb pracowni">
        <button aria-pressed={mode === "decode"} className={mode === "decode" ? "active" : ""} onClick={() => startMode("decode")}>Odczytaj METAR</button>
        <button aria-pressed={mode === "practice"} className={mode === "practice" ? "active" : ""} onClick={() => startMode("practice")}>{pagesPreview ? "Pytania METAR" : "Trening METAR"}</button>
        <button aria-pressed={mode === "sprint"} className={mode === "sprint" ? "active" : ""} onClick={() => startMode("sprint")}>Trening 30 s</button>
        <button aria-pressed={mode === "taf"} className={mode === "taf" ? "active" : ""} onClick={() => startMode("taf")}>Oś czasu TAF</button>
        <button aria-pressed={mode === "briefing"} className={mode === "briefing" ? "active" : ""} onClick={() => startMode("briefing")}>Porównaj 3 stacje</button>
        <button aria-pressed={mode === "review"} className={mode === "review" ? "active" : ""} onClick={() => startMode("review")}>
          Powtórki {reviewSummary.due > 0 ? `· ${reviewSummary.due}` : ""}
        </button>
      </div>

      {reviewWarning && <p role="status">{reviewWarning}</p>}
      {["decode", "practice", "sprint"].includes(mode) && (
        <div className="metar-scenario-nav">
          <div>
            <span>Depesza edukacyjna {scenarioIndex + 1}/{metarTrainingScenarios.length}</span>
            <strong>{scenario.station}{mode === "decode" && " · " + scenario.title}</strong>
          </div>
          <button
            className="button button--secondary"
            onClick={() => chooseScenario(chooseDifferentScenario(
              scenarioIndex,
              metarTrainingScenarios.length,
            ))}
          >
            Losuj inną
          </button>
        </div>
      )}

      {mode === "decode" && (
        <div className="metar-decode">
          <MetarReference>
          <section className="metar-anatomy" aria-labelledby="metar-anatomy-title">
            <div className="metar-anatomy__heading">
              <div>
                <span className="eyebrow">Budowa depeszy</span>
                <h3 id="metar-anatomy-title">Jak czytać METAR od początku do końca?</h3>
              </div>
              <p>
                Grupy pojawiają się w ustalonej kolejności, ale nie wszystkie
                występują w każdej depeszy. Na przykład CAVOK może zastąpić
                kilka osobnych grup.
              </p>
            </div>
            <div className="metar-structure-phases">
              {metarStructurePhases.map((phase) => (
                <article key={phase.id}>
                  <span>{phase.number}</span>
                  <h4>{phase.title}</h4>
                  <code>{phase.pattern}</code>
                  <p>{phase.detail}</p>
                </article>
              ))}
            </div>
            <div className="cavok-quick-guide">
              <code>CAVOK</code>
              <div>
                <strong>Ceiling And Visibility OK</strong>
                <p>
                  Jeden skrót może zastąpić osobne grupy widzialności,
                  aktualnych zjawisk i chmur, gdy wszystkie wymagane kryteria są spełnione.
                </p>
              </div>
              <button
                className="button button--secondary"
                onClick={() => explain("visibility")}
              >
                Wyjaśnij dokładnie
              </button>
            </div>
          </section>
          </MetarReference>

          <div className="metar-section-index" role="group" aria-label="Słownik sekcji METAR">
            {metarDecodeSections.map((section) => (
              <button
                key={section.id}
                aria-pressed={guideSectionId === section.id && !selectedToken}
                className={guideSectionId === section.id && !selectedToken ? "active" : ""}
                onClick={() => explain(section.id)}
              >
                {section.shortLabel}
              </button>
            ))}
          </div>

          <p className="metar-instruction">
            Spróbuj odczytać grupę kodu, a potem wybierz ją, żeby sprawdzić znaczenie.
          </p>
          <div className="metar-token-board">
            {scenario.groups.map((group) => (
              <button
                key={group.token}
                className={selectedToken === group.token ? "active" : ""}
                aria-pressed={selectedToken === group.token}
                onClick={() => explain(metarSectionByGroupLabel[group.label], group.token)}
              >
                {group.token}
              </button>
            ))}
          </div>
          <div className="metar-group-answer" ref={decodeAnswer} aria-live="polite">
            {selectedGroup || selectedGuide ? (
              <>
                <div className="metar-guide-layout">
                  <div className="metar-guide-explanation">
                    <span>
                      {selectedGroup
                        ? `${selectedGroup.label} · ${selectedGuide?.position || "sekcja raportu"}`
                        : `Słownik sekcji · ${selectedGuide.position}`}
                    </span>
                    <strong>{selectedGroup?.token || selectedGuide.title}</strong>
                    <p>{selectedGroup?.meaning || selectedGuide.purpose}</p>
                    {selectedGuide && (
                      <>
                        <h4>Jak jest zbudowana ta sekcja?</h4>
                        <p className="metar-guide-copy">{selectedGuide.syntax}</p>
                      </>
                    )}
                    {selectedGroup?.ceiling && <small>Ta grupa może tworzyć pułap.</small>}
                  </div>
                  {selectedGuide && (
                    <aside className="metar-guide-examples">
                      <span>Co jeszcze możesz tu spotkać</span>
                      <div>
                        {selectedGuide.examples.map((example) => (
                          <article key={example.code}>
                            <code>{example.code}</code>
                            <p>{example.meaning}</p>
                          </article>
                        ))}
                      </div>
                    </aside>
                  )}
                </div>
                {selectedGuide?.spotlight && (
                  <div className="metar-spotlight">
                    <code>{selectedGuide.spotlight.code}</code>
                    <div>
                      <strong>{selectedGuide.spotlight.expansion}</strong>
                      <p>{selectedGuide.spotlight.meaning}</p>
                      <small>{selectedGuide.spotlight.limits}</small>
                    </div>
                  </div>
                )}
                {selectedGuide && (
                  <div className="metar-watch">
                    <Warning size={18} />
                    <p><strong>Uważaj:</strong> {selectedGuide.watchFor}</p>
                  </div>
                )}
              </>
            ) : (
              <>
                <span>Zadanie</span>
                <strong>Wybierz fragment depeszy albo temat ze słownika</strong>
                <p>
                  {scenario.context} Słownik powyżej pozwala też sprawdzić
                  elementy, których akurat nie ma w tej depeszy.
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {(mode === "practice" || mode === "sprint") && (
        <div className="metar-practice" ref={practiceStart}>
          <div className="metar-practice__topline">
            <span>Pytanie {questionIndex + 1}/{scenario.questions.length}</span>
            <div className="metar-score">
              <strong>{score.correct}/{score.attempts}</strong>
              <span>poprawne</span>
              {averageSeconds !== null && <span>· średnio {averageSeconds || "< 1"} s</span>}
            </div>
            {isSprint && !questionAnswered && (
              <div
                className={`metar-timer ${secondsLeft <= 8 ? "is-urgent" : ""}`}
                role="timer"
                aria-label={`Pozostało ${secondsLeft} sekund`}
              >
                <Gauge size={20} />
                <strong>{secondsLeft}s</strong>
              </div>
            )}
            {isSprint && !questionAnswered && <button className="sprint-pause" aria-pressed={sprintPaused}
              onClick={() => setSprintPaused(value => !value)}>{sprintPaused ? "Wznów" : "Pauza"}</button>}
          </div>
          {sprintPaused && <p className="sprint-hold" role="status">Czas zatrzymany. Wznów, gdy chcesz wrócić do depeszy.</p>}
          <div className="metar-attempt" hidden={sprintPaused}>
          <ReportRibbon
            report={scenario.report}
            focusTokens={question.focusTokens}
            revealed={questionAnswered}
          />
          <TrainingQuestion
            question={question}
            answerIndex={answerIndex}
            timedOut={timedOut}
            headingRef={trainingHeadingRef}
            feedbackDetail={questionIndex === scenario.questions.length - 1 && <div className="metar-round-result">
              <strong>Depesza {scenario.station} · {score.correct} z {score.attempts} poprawnych odpowiedzi</strong>
              {score.correct < score.attempts && <button className="button button--secondary" onClick={() => startMode("review")}>
                Przejdź do powtórek <ArrowRight size={17} />
              </button>}
            </div>}
            onAnswer={chooseAnswer}
            onNext={nextMetarQuestion}
            nextLabel={questionIndex < scenario.questions.length - 1 ? "Następne pytanie" : "Następna depesza"}
          />
          </div>
        </div>
      )}

      {mode === "taf" && (
        <div className="taf-practice">
          <div className="metar-scenario-nav">
            <div>
              <span>Prognoza edukacyjna {tafIndex + 1}/{tafTrainingScenarios.length}</span>
              <strong>{tafScenario.station}{tafAnswerIndex !== null && " · " + tafScenario.title}</strong>
            </div>
          </div>
          <ReportRibbon
            report={tafScenario.report}
            focusTokens={tafQuestion.focusTokens}
            revealed={tafAnswerIndex !== null}
          />
          <p className="taf-instruction">
            Odpowiedz na podstawie prognozy. Po wybraniu odpowiedzi zobaczysz
            wyjaśnienie oraz oś czasu z warunkami w kolejnych godzinach.
          </p>
          <TrainingQuestion
            question={tafQuestion}
            answerIndex={tafAnswerIndex}
            headingRef={trainingHeadingRef}
            feedbackDetail={tafAnswerIndex !== null ? (
              <div className="taf-debrief">
                <span className="eyebrow">Wyjaśnienie osi czasu</span>
                <div className="taf-timeline" aria-label="Oś czasu prognozy TAF">
                  {tafScenario.timeline.map((period) => (
                    <article key={period.time}>
                      <span>{period.time}</span>
                      <strong>{period.label}</strong>
                      <p>{period.detail}</p>
                    </article>
                  ))}
                </div>
              </div>
            ) : null}
            onAnswer={chooseTafAnswer}
            onNext={nextTafQuestion}
            nextLabel={tafQuestionIndex < tafScenario.questions.length - 1 ? "Następne pytanie" : "Następna prognoza"}
          />
        </div>
      )}

      {mode === "briefing" && (
        <div className="briefing-practice">
          <div className="briefing-heading">
            <div>
              <span className="eyebrow">{briefing.kicker}</span>
              <h3>{briefingAnswerIndex === null ? "Trzy stacje, trzy obserwacje" : briefing.title}</h3>
              {briefingAnswerIndex !== null && <p>{briefing.context}</p>}
            </div>
            <span className="briefing-progress">
              Pytanie {briefingQuestionIndex + 1}/{briefing.questions.length}
            </span>
          </div>
          <BriefingReportGrid
            briefing={briefing}
            question={briefingQuestion}
            revealed={briefingAnswerIndex !== null}
          />
          <p className="taf-instruction">
            Porównaj wszystkie trzy depesze i odpowiedz na pytanie. Potem
            wyróżnimy fragmenty, z których wynika poprawna odpowiedź.
          </p>
          <TrainingQuestion
            question={briefingQuestion}
            answerIndex={briefingAnswerIndex}
            headingRef={trainingHeadingRef}
            onAnswer={chooseBriefingAnswer}
            onNext={nextBriefingQuestion}
            nextLabel={briefingQuestionIndex < briefing.questions.length - 1
              ? "Następne pytanie"
              : "Następne porównanie"}
          />
        </div>
      )}

      {mode === "review" && (
        <div className="aviation-review">
          <header className="review-heading">
            <div>
              <span className="eyebrow">Wyniki na tym urządzeniu</span>
              <h3>Wróć do wcześniejszych pytań</h3>
              <p>
                Pytania, w których pojawił się błąd, wracają wcześniej.
                Po kolejnych poprawnych odpowiedziach odstępy między powtórkami
                rosną. To plan ćwiczeń, nie ocena przygotowania do lotu.
              </p>
            </div>
            <div className="review-summary" aria-label="Stan powtórek">
              <article><strong>{reviewSummary.tracked}</strong><span>pytań z zapisanym wynikiem</span></article>
              <article><strong>{reviewSummary.due}</strong><span>do powtórki</span></article>
              <article>
                <strong>{reviewSummary.nextDueAt
                  ? formatReviewDue(reviewSummary.nextDueAt, reviewNow)
                  : "—"}</strong>
                <span>następna sesja</span>
              </article>
            </div>
          </header>

          {activeReviewItem ? (
            <section className="review-session" aria-label="Aktywna powtórka">
              <div className="review-session__meta">
                <span>{reviewKindLabels[activeReviewItem.kind]}</span>
                {reviewAnswerIndex !== null && <>
                  <strong>{activeReviewItem.topic}</strong>
                  <small>{activeReviewItem.title}</small>
                </>}
              </div>
              <ReviewEvidence
                item={activeReviewItem}
                revealed={reviewAnswerIndex !== null}
              />
              <TrainingQuestion
                question={activeReviewItem.question}
                answerIndex={reviewAnswerIndex}
                headingRef={trainingHeadingRef}
                feedbackDetail={reviewAnswerIndex !== null ? (
                  <div className="review-feedback-detail">
                    <p>
                      <strong>Termin powtórki:</strong>{" "}
                      {activeReviewRecord?.lastResult === "correct"
                        ? `następna próba ${formatReviewDue(activeReviewRecord.dueAt)}`
                        : "pytanie pozostaje pilne i wróci w kolejnej sesji"}.
                    </p>
                    {activeReviewItem.kind === "taf" && (
                      <div className="taf-debrief">
                        <span className="eyebrow">Oś czasu prognozy</span>
                        <div className="taf-timeline">
                          {activeReviewItem.timeline.map((period) => (
                            <article key={period.time}>
                              <span>{period.time}</span>
                              <strong>{period.label}</strong>
                              <p>{period.detail}</p>
                            </article>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : null}
                onAnswer={chooseReviewAnswer}
                onNext={nextReviewQuestion}
                nextLabel="Następna powtórka"
              />
            </section>
          ) : (
            <section className="review-empty">
              <Check size={32} weight="bold" />
              <div>
                <span className="eyebrow">
                  {reviewSeenKeys.length > 0 ? "Sesja zakończona" : "Brak pytań na teraz"}
                </span>
                <h4 ref={trainingHeadingRef} tabIndex="-1">
                  {reviewSummary.tracked === 0
                    ? "Najpierw odpowiedz na kilka pytań w pracowni"
                    : "Na teraz nie ma więcej pytań"}
                </h4>
                <p>
                  {reviewSummary.tracked === 0
                    ? "Odpowiedzi z ćwiczeń METAR, TAF i porównywania stacji tworzą plan powtórek na tym urządzeniu."
                    : reviewSummary.nextDueAt
                      ? `Najbliższa zaplanowana powtórka: ${formatReviewDue(reviewSummary.nextDueAt, reviewNow)}.`
                      : "Nowa sesja pojawi się po kolejnych odpowiedziach."}
                </p>
                <div>
                  <button className="button button--primary" onClick={() => startMode("practice")}>
                    {pagesPreview ? "Pytania METAR" : "Trening METAR"} <ArrowRight size={17} />
                  </button>
                  <button className="button button--secondary" onClick={() => startMode("briefing")}>
                    Porównaj 3 stacje
                  </button>
                </div>
              </div>
            </section>
          )}

          <details className="review-ledger">
            <summary>
              <span>
                <strong>Co zapisano na tym urządzeniu</strong>
                <small>Liczba zapisanych wyników: {reviewRecords.length}. Możesz je usunąć poniżej.</small>
              </span>
              <CaretDown size={19} />
            </summary>
            <div className="review-ledger__body">
              {reviewRecords.length > 0 ? (
                <div className="review-records">
                  {reviewRecords.map((record) => (
                    <article key={record.key}>
                      <div>
                        <span>{reviewKindLabels[record.kind]}</span>
                        {activeReviewItem && reviewAnswerIndex === null ?
                          <strong>Temat zobaczysz po odpowiedzi</strong> :
                          <strong>{record.topic} · {record.title}</strong>}
                      </div>
                      <dl>
                        <div><dt>dobrze</dt><dd>{record.correct}</dd></div>
                        <div><dt>błędy</dt><dd>{record.wrong}</dd></div>
                        <div><dt>seria</dt><dd>{record.streak}</dd></div>
                        <div><dt>termin</dt><dd>{formatReviewDue(record.dueAt, reviewNow)}</dd></div>
                      </dl>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="review-ledger__empty">Nie zapisano jeszcze żadnej odpowiedzi.</p>
              )}

              {reviewResetArmed ? (
                <div className="review-reset-confirm" role="alert">
                  <p>Usunąć wszystkie lokalne wyniki i terminy powtórek?</p>
                  <button className="button button--coral" onClick={resetAviationReview}>
                    Potwierdź usunięcie
                  </button>
                  <button className="button button--secondary" onClick={() => setReviewResetArmed(false)}>
                    Anuluj
                  </button>
                </div>
              ) : (
                <button
                  className="review-reset-button"
                  onClick={() => setReviewResetArmed(true)}
                  disabled={reviewRecords.length === 0}
                >
                  <Trash size={17} /> Usuń wyniki i terminy powtórek
                </button>
              )}
            </div>
          </details>
        </div>
      )}

      <div className="notice">
        <Warning size={20} />
        <p>
          Wszystkie depesze w pracowni są fikcyjnymi przykładami edukacyjnymi.
          Nie są aktualnymi raportami ani materiałem do podejmowania decyzji operacyjnych.
        </p>
      </div>
      <SourceButton ids={pagesPreview ? layerSources.metar : ["awcCodes", "easaAircrew"]} onOpen={onSources} />
    </section>
  );
}

function HazardsPanel({ onSources, workshops = [] }) {
  const icons = { icing: CloudRain, turbulence: Wind, storms: Lightning };
  const examples = { icing: "oblodzenie", turbulence: "turbulencja", storms: "burza" };
  return (
    <section className={pagesPreview ? "knowledge-panel hazard-examples" : "knowledge-panel"}>
      <div className="panel-heading"><span className="panel-icon"><Warning size={27} /></span><div><span className="eyebrow">Zagrożenia pogodowe</span><h2>Co sprawdzić oprócz samych chmur?</h2></div></div>
      <p className="panel-lead">Wygląd nieba nie wystarcza do oceny oblodzenia, turbulencji ani burz. Poniżej znajdziesz wskazówki, jakie dane porównywać. To materiał do nauki, nie ocena bezpieczeństwa Twojej trasy.</p>
      <div className="hazard-grid">
        {hazardCards.map((card) => {
          const Icon = icons[card.id];
          const activity = pagesPreview && workshops.find(item => item.href.endsWith("#" + examples[card.id]));
          return <article key={card.id}>
            {activity ? <img alt="" src={import.meta.env.BASE_URL + "pogoda-preview/covers/" +
              (card.id === "storms" ? "storm" : card.id) + "-v1.webp"} /> : <Icon size={28} />}
            <h3>{card.title}</h3>
            <p>{card.text}</p>
            {activity && <a href={activity.href}>{activity.title}<ArrowRight aria-hidden="true" size={18} /></a>}
          </article>;
        })}
      </div>
      <p>Przed lotem korzystaj z aktualnej informacji meteorologicznej i obowiązujących procedur. Ten ekran nie pobiera ostrzeżeń ani bieżących danych.</p>
      <SourceButton ids={pagesPreview ? layerSources.hazards : ["faaWeather", "nwsSkewT", "easaAircrew"]} onOpen={onSources} />
    </section>
  );
}

function SoundingPrimer({ children }) {
  if (!pagesPreview) return children;
  return <details className="profile-primer">
    <summary>Jak czytać wykres i skąd są dane?</summary>
    {children}
  </details>;
}

function SoundingPanel({ onSources }) {
  const [scenarioId, setScenarioId] = useState(soundingScenarios[0].id);
  const [visible, setVisible] = useState({
    environment: true,
    parcel: true,
    layers: true,
    wind: true,
  });
  const [answerIndex, setAnswerIndex] = useState(null);
  const feedbackRef = useRef(null);
  const scenario = soundingScenarios.find((item) => item.id === scenarioId);
  const summary = soundingSummary(scenario);
  const answered = answerIndex !== null;
  const answerIsCorrect = answerIndex === scenario.check.correct;

  useEffect(() => {
    if (answered) feedbackRef.current?.focus();
  }, [answered]);

  const toggleLayer = (id) => {
    setVisible((current) => ({ ...current, [id]: !current[id] }));
  };

  const scenarios = <nav className="sounding-scenarios" aria-label="Wybierz profil szkoleniowy">
    {soundingScenarios.map(item => (
      <button type="button" key={item.id} className={item.id === scenarioId ? "active" : ""}
        aria-pressed={item.id === scenarioId} onClick={() => {
          if (item.id === scenarioId) return;
          setAnswerIndex(null);
          setScenarioId(item.id);
        }}>
        <span>{item.number}</span>
        <div>
          <small>{item.label}</small>
          <strong>{item.title}</strong>
          <p>{item.short}</p>
        </div>
      </button>
    ))}
  </nav>;

  return (
    <section className="sounding-lab">
      {pagesPreview && <div className="profile-intro">
        <h2>Odczytaj profil</h2>
        <p>Wybierz przykład i dotknij wykresu. Im wyżej, tym niższe ciśnienie.
          Dane szkoleniowe, nie bieżąca pogoda.</p>
      </div>}
      <SoundingPrimer>
      <header className="sounding-intro">
        <div>
          <span className="eyebrow">Czytanie profilu atmosfery</span>
          <h2>Jak pogoda zmienia się z wysokością?</h2>
          <p>
            Wybierz przykład i porównaj temperaturę, punkt rosy oraz wiatr na
            kolejnych poziomach. Linia parceli pokazuje temperaturę unoszonej
            porcji powietrza. Zestawienie jej z otoczeniem pomaga ocenić, czy
            unoszenie będzie podtrzymywane, czy hamowane. Możesz wyłączać linie,
            żeby przyjrzeć się każdej z osobna, a potem odpowiedzieć na pytanie.
          </p>
        </div>
        <SourceButton ids={layerSources.sounding} onOpen={onSources} />
      </header>

      <section className="sounding-provenance" aria-label="Rodzaje profili atmosferycznych">
        <article>
          <span>01</span>
          <div>
            <strong>Pomiar radiosondą</strong>
            <p>Przyrząd pod balonem zbiera dane podczas wznoszenia i jest znoszony przez wiatr. Pomiary z różnych wysokości pochodzą więc z nieco innych miejsc i chwil.</p>
          </div>
        </article>
        <article>
          <span>02</span>
          <div>
            <strong>Profil prognozowany</strong>
            <p>Model pogody oblicza warunki na kolejnych wysokościach dla wybranego miejsca i terminu. Sprawdź, jaki to model, jak przedstawia teren i czy zgadza się z obserwacjami.</p>
          </div>
        </article>
        <article>
          <span>03</span>
          <div>
            <strong>Profile w tej pracowni</strong>
            <p>To cztery uproszczone przykłady przygotowane do nauki. Nie są pomiarami ani prognozą bieżącej pogody.</p>
          </div>
        </article>
      </section>

      {!pagesPreview && scenarios}

      <section className="sounding-protocol" aria-label="Kolejność czytania profilu">
        <div>
          <span className="eyebrow">Od czego zacząć</span>
          <h3>Pięć kroków czytania profilu</h3>
        </div>
        {soundingReadingSteps.map(([number, title, copy]) => (
          <article key={number}>
            <span>{number}</span>
            <strong>{title}</strong>
            <p>{copy}</p>
          </article>
        ))}
      </section>

      </SoundingPrimer>
      {pagesPreview && scenarios}
      <div className="sounding-workbench">
        <div className="sounding-visual-column">
          {pagesPreview && <div className="profile-title">
            <h3>{scenario.title}</h3>
            <p>Przesuń fioletowy uchwyt lub użyj przycisków pod wykresem.</p>
          </div>}
          <div className="sounding-toolbar" role="group" aria-label="Warstwy diagramu">
            {[
              ["environment", "Temperatura i punkt rosy"],
              ["parcel", "Unoszona porcja powietrza"],
              ["layers", "Warstwy i poziomy"],
              ["wind", "Profil wiatru"],
            ].map(([id, label]) => (
              <button
                type="button"
                key={id}
                className={visible[id] ? "active" : ""}
                aria-pressed={visible[id]}
                onClick={() => toggleLayer(id)}
              >
                {visible[id] && <Check size={14} />}
                {label}
              </button>
            ))}
          </div>

          <SoundingDiagram key={scenario.id} scenario={scenario} visible={visible} />

          <div className="sounding-legend">
            <span><i className="temperature" /> T · temperatura otoczenia</span>
            <span><i className="dewpoint" /> Td · punkt rosy</span>
            <span><i className="parcel" /> temperatura unoszonej porcji powietrza</span>
          </div>
          <p className="sounding-plot-note">
            {pagesPreview && <>Strzałka pokazuje, dokąd wieje wiatr. Liczba w stopniach mówi, skąd wieje.{" "}</>}
            Schemat zachowuje logarytmiczną oś ciśnienia i skośne izotermy.
            Linie profili są idealizowane; nie odczytuj z nich wartości operacyjnych.
            Zacienienie przedstawia rozważaną warstwę chmur, nie pomiar jej granic.
          </p>
        </div>

        <section className="sounding-analysis">
          <span className="eyebrow">{scenario.sourceType}</span>
          <h3>{scenario.reading.verdict}</h3>
          <p className="sounding-analysis__lead">{scenario.short}</p>

          <dl className="sounding-levels">
            <div>
              <dt>Skąd unosimy powietrze</dt>
              <dd>{summary.parcelOrigin}</dd>
            </div>
            <div>
              <dt>LCL</dt>
              <dd>{summary.lcl ? `${summary.lcl} hPa` : "brak"}</dd>
            </div>
            <div>
              <dt>LFC</dt>
              <dd>{summary.lfc ? `${summary.lfc} hPa` : "nie osiąga"}</dd>
            </div>
            <div>
              <dt>EL</dt>
              <dd>{summary.el ? `${summary.el} hPa` : summary.elUnresolved ? "Nie wyznaczono w profilu" : "Brak w tym przykładzie"}</dd>
            </div>
            <div>
              <dt>0°C</dt>
              <dd>{summary.freezing} hPa</dd>
            </div>
            <div>
              <dt>Różnica T–Td na najniższym poziomie</dt>
              <dd>{summary.surfaceSpread}°C</dd>
            </div>
          </dl>
        </section>

        <section className="sounding-interpretation">
          <header>
            <span className="eyebrow">Wyjaśnienie przykładu</span>
            <h3>Co wynika z tego profilu?</h3>
          </header>
          <div className="sounding-reading-list">
            {[
              ["Czy powietrze może się unosić?", scenario.reading.stability],
              ["Wilgoć i chmury", scenario.reading.moisture],
              ["Wiatr z wysokością", scenario.reading.wind],
              ["Znaczenie lotnicze", scenario.reading.aviation],
            ].map(([title, copy], index) => (
              <article key={title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div><strong>{title}</strong><p>{copy}</p></div>
              </article>
            ))}
          </div>

          <div className="sounding-uncertainty" role="note">
            <Warning size={21} />
            <div>
              <strong>Czego ten profil nie dowodzi</strong>
              <p>{scenario.reading.uncertainty}</p>
            </div>
          </div>
        </section>
      </div>

      <section className="sounding-check">
        <div className="sounding-check__heading">
          <span className="eyebrow">{pagesPreview ? "Pytanie do przykładu" : "Sprawdź się"}</span>
          <h3>Który wniosek pasuje do tego przykładu?</h3>
          <p>{scenario.check.prompt}</p>
        </div>
        <div className="sounding-check__options" role="group" aria-label="Wybierz interpretację profilu">
          {scenario.check.options.map((option, index) => {
            const isCorrect = answered && index === scenario.check.correct;
            const isWrong = answered && index === answerIndex && !isCorrect;
            return (
              <button
                type="button"
                key={option}
                className={`${isCorrect ? "correct" : ""} ${isWrong ? "wrong" : ""}`}
                disabled={answered}
                onClick={() => setAnswerIndex(index)}
              >
                <span>{String.fromCharCode(65 + index)}</span>
                {option}
              </button>
            );
          })}
        </div>
        {answered && (
          <div
            ref={feedbackRef}
            tabIndex="-1"
            className={`sounding-feedback ${answerIsCorrect ? "correct" : "wrong"}`}
            aria-live="polite"
          >
            <strong>
              {answerIsCorrect
                ? "To poprawna odpowiedź. Poniżej znajdziesz wyjaśnienie."
                : `Nie. Poprawna odpowiedź: ${String.fromCharCode(65 + scenario.check.correct)}.`}
            </strong>
            <p>{scenario.check.explanation}</p>
            <button type="button" onClick={() => setAnswerIndex(null)}>Przeanalizuj ponownie</button>
          </div>
        )}
      </section>

      <section className="sounding-glossary">
        <div>
          <span className="eyebrow">Objaśnienia</span>
          <h3>Co oznaczają LCL, LFC, EL i poziom 0°C?</h3>
        </div>
        <div>
          {soundingGlossary.map((item) => (
            <article key={item.id}>
              <strong>{item.term}</strong>
              <span>{item.polish}</span>
              <p>{item.explanation}</p>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

const soundingChartLayout = {
  left: 62,
  top: 30,
  width: 548,
  height: 540,
};

function SoundingDiagram({ scenario, visible }) {
  const [index, onIndex] = useState(0);
  const [fixed, onFixed] = useState(null);
  const probe = { profile: scenario.profile, index, fixed, onIndex, onFixed };
  const titleId = `sounding-${scenario.id}-title`;
  const descriptionId = `sounding-${scenario.id}-description`;
  const pressureY = (pressure) => soundingPoint(0, pressure, soundingChartLayout).y;
  const environmentTemperaturePath = soundingPath(
    scenario.profile,
    "temperature",
    soundingChartLayout,
  );
  const dewpointPath = soundingPath(scenario.profile, "dewpoint", soundingChartLayout);
  const parcelPath = soundingPath(scenario.profile, "parcel", soundingChartLayout);
  const levelMarkers = [
    ["LCL", scenario.levels.lcl, "condensation"],
    ["LFC", scenario.levels.lfc, "buoyancy"],
    ["EL", scenario.levels.el, "equilibrium"],
    ["0°C", scenario.levels.freezing, "freezing"],
  ].filter(([, pressure]) => pressure);
  const windLevels = soundingPressureGrid
    .map((pressure) => scenario.profile.find((level) => level.pressure === pressure))
    .filter(Boolean);
  const layerY = layer => pressureY(Math.sqrt(layer.bottom * layer.top));
  // Only move the captions. The lines and coloured bands always stay at their data coordinates.
  const layerLabelY = layer => {
    const y = layerY(layer);
    if (!pagesPreview || !scenario.inversion) return y;
    const inversionY = layerY(scenario.inversion);
    return y <= inversionY ? Math.min(y, inversionY - 19) : Math.max(y, inversionY + 19);
  };

  return (
    <figure className="sounding-diagram">
      <ProfileViewport enabled={pagesPreview}>
      <svg
        viewBox={pagesPreview ? "-13 -12 848 640" : "0 0 820 620"}
        role="img"
        aria-labelledby={`${titleId} ${descriptionId}`}
      >
        <title id={titleId}>{scenario.title}</title>
        <desc id={descriptionId}>
          Idealizowany diagram Skew-T przedstawiający temperaturę, punkt rosy,
          tor parceli, poziomy termodynamiczne oraz wiatr z wysokością.
        </desc>
        <defs>
          <clipPath id={`sounding-clip-${scenario.id}`}>
            <rect
              x={soundingChartLayout.left}
              y={soundingChartLayout.top}
              width={soundingChartLayout.width}
              height={soundingChartLayout.height}
            />
          </clipPath>
          <marker
            id={`wind-arrow-${scenario.id}`}
            markerWidth="6"
            markerHeight="6"
            refX="5"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L6,3 L0,6 Z" fill={pagesPreview ? "#fff7c7" : undefined} />
          </marker>
        </defs>

        <rect
          className="sounding-diagram__paper"
          x={soundingChartLayout.left}
          y={soundingChartLayout.top}
          width={soundingChartLayout.width}
          height={soundingChartLayout.height}
        />

        <g clipPath={`url(#sounding-clip-${scenario.id})`}>
          {visible.layers && scenario.cloudLayers.map((layer) => {
            const top = pressureY(layer.top);
            const bottom = pressureY(layer.bottom);
            return (
              <rect
                key={layer.label}
                className="sounding-cloud-layer"
                x={soundingChartLayout.left}
                y={top}
                width={soundingChartLayout.width}
                height={Math.max(3, bottom - top)}
              />
            );
          })}

          {visible.layers && scenario.inversion && (
            <rect
              className="sounding-inversion-layer"
              x={soundingChartLayout.left}
              y={pressureY(scenario.inversion.top)}
              width={soundingChartLayout.width}
              height={pressureY(scenario.inversion.bottom) - pressureY(scenario.inversion.top)}
            />
          )}

          {soundingTemperatureGrid.map((temperature) => {
            const bottom = soundingPoint(temperature, 1000, soundingChartLayout);
            const top = soundingPoint(temperature, 200, soundingChartLayout);
            return (
              <line
                key={temperature}
                className={`sounding-isotherm ${temperature === 0 ? "zero" : ""}`}
                x1={bottom.x}
                y1={bottom.y}
                x2={top.x}
                y2={top.y}
              />
            );
          })}

          {soundingPressureGrid.map((pressure) => (
            <line
              key={pressure}
              className="sounding-isobar"
              x1={soundingChartLayout.left}
              x2={soundingChartLayout.left + soundingChartLayout.width}
              y1={pressureY(pressure)}
              y2={pressureY(pressure)}
            />
          ))}

          {visible.layers && levelMarkers.map(([label, pressure, type]) => (
            <line
              key={label}
              className={`sounding-level-line ${type}`}
              x1={soundingChartLayout.left}
              x2={soundingChartLayout.left + soundingChartLayout.width}
              y1={pressureY(pressure)}
              y2={pressureY(pressure)}
            />
          ))}

          {visible.environment && (
            <>
              <path className="sounding-profile sounding-profile--temperature" d={environmentTemperaturePath} />
              <path className="sounding-profile sounding-profile--dewpoint" d={dewpointPath} />
              {scenario.profile.map((level) => {
                const temperature = soundingPoint(level.temperature, level.pressure, soundingChartLayout);
                const dewpoint = soundingPoint(level.dewpoint, level.pressure, soundingChartLayout);
                return (
                  <g key={level.pressure}>
                    <circle className="temperature-point" cx={temperature.x} cy={temperature.y} r="3.5" />
                    <circle className="dewpoint-point" cx={dewpoint.x} cy={dewpoint.y} r="3.5" />
                  </g>
                );
              })}
            </>
          )}

          {visible.parcel && parcelPath && (
            <path className="sounding-profile sounding-profile--parcel" d={parcelPath} />
          )}
        </g>

        {soundingPressureGrid.map((pressure) => (
          <g key={pressure}>
            <text
              className="sounding-axis-label sounding-axis-label--pressure"
              x={soundingChartLayout.left - 10}
              y={pressureY(pressure) + 4}
              textAnchor="end"
            >
              {pressure}
            </text>
          </g>
        ))}
        <text className="sounding-axis-title" x="7" y={pagesPreview ? 8 : 18}>hPa · log P</text>

        {soundingTemperatureGrid.filter((temperature) => temperature % 20 === 0).map((temperature) => {
          const point = soundingPoint(temperature, 1000, soundingChartLayout);
          return (
            <text
              key={temperature}
              className="sounding-axis-label sounding-axis-label--temperature"
              x={point.x}
              y={soundingChartLayout.top + soundingChartLayout.height + (pagesPreview ? 34 : 20)}
              textAnchor="middle"
            >
              {temperature}°
            </text>
          );
        })}

        {visible.layers && levelMarkers.map(([label, pressure, type], index) => (
          <g key={label} className={`sounding-level-label ${type}`}
            transform={pagesPreview && levelMarkers.slice(0, index).some(([, other]) =>
              Math.abs(pressureY(other) - pressureY(pressure)) < 20) ? "translate(45 0)" : undefined}>
            <rect
              x={soundingChartLayout.left + 5}
              y={pressureY(pressure) - 10}
              width={label === "0°C" ? 42 : 36}
              height="18"
            />
            <text x={soundingChartLayout.left + 12} y={pressureY(pressure) + 3}>{label}</text>
          </g>
        ))}

        {visible.layers && scenario.inversion && (
          <text
            className="sounding-layer-label inversion"
            x={soundingChartLayout.left + soundingChartLayout.width - (pagesPreview ? 30 : 8)}
            y={layerY(scenario.inversion)}
            textAnchor="end"
          >
            {scenario.inversion.label}
          </text>
        )}

        {visible.layers && scenario.cloudLayers.map((layer) => (
          <text
            key={layer.label}
            className="sounding-layer-label cloud"
            x={soundingChartLayout.left + soundingChartLayout.width - (pagesPreview ? 30 : 8)}
            y={layerLabelY(layer)}
            textAnchor="end"
          >
            {layer.label}
          </text>
        ))}

        <g className={`sounding-wind-profile ${visible.wind ? "" : "hidden"}`}>
          <text x="648" y={pagesPreview ? 8 : 25}>wiatr z kierunku · kt</text>
          {windLevels.map((level) => {
            const y = pressureY(level.pressure);
            const rotation = level.windDirection + 90;
            return (
              <g key={level.pressure}>
                <g transform={`translate(670 ${y}) rotate(${rotation})`}>
                  <line
                    x1="-12"
                    x2="12"
                    y1="0"
                    y2="0"
                    markerEnd={`url(#wind-arrow-${scenario.id})`}
                  />
                </g>
                <text x="702" y={y + 4}>
                  {String(level.windDirection).padStart(3, "0")}° / {level.windSpeed}
                </text>
              </g>
            );
          })}
        </g>
        {pagesPreview && <ProfileCursor {...probe} layout={soundingChartLayout} visible={visible} />}
      </svg>
      </ProfileViewport>
      {pagesPreview && <ProfileReadout {...probe} />}
    </figure>
  );
}


function SourcesPage({ onSources }) {
  return (
    <main className="page">
      <header className="page-heading">
        <span className="eyebrow">Jawny warsztat</span>
        <h1>Biblioteka źródeł</h1>
        <p>Pełna lista materiałów wykorzystanych w encyklopedii. Fotografie mają dodatkowo osobne metryki na kartach atlasu.</p>
        <p><a href={publicAsset("cloud-region-notices.txt")} target="_blank" rel="noreferrer">Autorzy i licencje modeli wyznaczających obszary chmur</a></p>
      </header>
      <div className="source-library">
        {sourceList.map((source) => (
          <button key={source.id} onClick={() => onSources([source.id])}>
            <span className="source-kind">{source.kind}</span>
            <strong>{source.title}</strong>
            <span>{source.organization}</span>
            <ArrowRight size={18} />
          </button>
        ))}
      </div>
    </main>
  );
}

function PhotoRecognitionModal({ paused, onClose, onCompare, onObserve, onSaved, initialSource }) {
  const [phase, setPhase] = useState("idle");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analyzedPhotoUrl, setAnalyzedPhotoUrl] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [captured, setCaptured] = useState(null);
  useEffect(() => () => discardPhotoPreview(captured), [captured]);
  const [saving, setSaving] = useState(false);
  const [frame, setFrame] = useState(null);
  const [wide, setWide] = useState(null);
  const [checking, setChecking] = useState(false);
  const [discard, setDiscard] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const origin = useRef(null);
  const [regions, setRegions] = useState([]);
  const [proposalStatus, setProposalStatus] = useState("ready");
  const working = checking || ["capturing", "detecting", "analyzing"].includes(phase);
  const resultRef = useRef(null);
  const started = useRef(false);
  const [operations] = useState(createPhotoOperationScope);
  useEffect(() => operations.mount(), [operations]);
  const [feedbackCount, setFeedbackCount] = useState(() => loadPhotoFeedback().length);
  const requestClose = () => {
    if (saving) return;
    if (discard) setDiscard(null);
    else if (captured) setDiscard("exit");
    else onClose();
  };
  const dialogRef = useDialogFocus(requestClose, false, !paused);

  const showFrame = () => {
    const dialog = dialogRef.current;
    dialog?.scrollTo({ top: 0, behavior: scrollBehavior() });
    dialog?.querySelector(".photo-frame-grip")?.focus({ preventScroll: true });
  };
  useLayoutEffect(() => {
    if (!paused && !discard && captured && phase === "detecting") {
      dialogRef.current?.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [captured, phase, paused, discard]);

  const selectionChanged = (bounds) => {
    setFrame(bounds); setWide(null); setConfirmClear(false);
    setResult(null); setAnalyzedPhotoUrl(null); setFeedback(null); setError(null);
    setPhase("selecting");
  };

  useEffect(() => {
    if (paused || phase !== "result") return;
    const region = resultRef.current;
    const dialog = dialogRef.current;
    if (!region || !dialog) return;
    region.querySelector(".photo-answer")?.focus({ preventScroll: true });
    const header = dialog.querySelector(".photo-recognition-header");
    dialog.scrollBy({ top: region.getBoundingClientRect().top - header.getBoundingClientRect().bottom, behavior: "instant" });
    const target = region.querySelector(".photo-evidence-images img");
    const start = origin.current;
    origin.current = null;
    if (!target?.animate || !start?.width || start.bottom <= 0 || start.top >= window.innerHeight ||
        matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const end = target.getBoundingClientRect();
    if (end.width && end.top < window.innerHeight) target.animate([
      { transformOrigin: "0 0", transform: `translate(${start.left-end.left}px, ${start.top-end.top}px) scale(${start.width/end.width})`, borderRadius: "50%" },
      { transformOrigin: "0 0", transform: "none", borderRadius: "12px" }
    ], { duration: 360, easing: "cubic-bezier(.2,.8,.2,1)" });
  }, [phase, paused]);

  const selectPhoto = async (photo, operation) => {
    if (!operation.isCurrent()) return discardPhotoPreview(photo);
    setCaptured({ ...photo, capturedAt: Date.now(), observationId: crypto.randomUUID() });
    setFrame(null); setWide(null); setConfirmClear(false); setResult(null); setFeedback(null); setRegions([]);
    setPreviewUrl(photo.previewUrl); setAnalyzedPhotoUrl(null);
    setProposalStatus("searching"); setPhase("detecting");
    try {
      const proposals = await proposeCloudPhotoRegions(photo);
      if (!operation.isCurrent()) return;
      setRegions(proposals); setProposalStatus("ready");
    } catch {
      if (!operation.isCurrent()) return;
      setProposalStatus("unavailable");
    }
    if (operation.isCurrent()) setPhase("selecting");
  };

  const analyze = async (source) => {
    if (saving || working) return;
    const operation = operations.begin();
    if (!operation) return;
    setError(null);
    setPhase("capturing");
    try {
      const photo = await captureCloudPhoto(source);
      await selectPhoto(photo, operation);
    } catch (failure) {
      if (!operation.isCurrent()) return;
      if (isPhotoCaptureCancellation(failure)) {
        setPhase(result ? "result" : captured ? "selecting" : "idle");
        return;
      }
      if (failure?.code !== "OS-PLUG-CAMR-0003") console.error("[CHMURNIK camera]", failure?.code || "unknown");
      setError(photoCaptureErrorMessage(failure));
      setPhase(result ? "result" : captured ? "selecting" : "idle");
    } finally {
      operation.finish();
    }
  };

  useEffect(() => {
    let cancelled = false;
    // StrictMode tears down its first effect before this microtask opens a camera.
    queueMicrotask(() => {
      if (cancelled || !initialSource || started.current || import.meta.env.VITE_QA_PHOTO_RECOGNITION) return;
      started.current = true;
      analyze(initialSource);
    });
    return () => { cancelled = true; };
  }, []);

  const saveCaptured = async () => {
    if (!captured || saving || working) return;
    const operation = operations.begin();
    if (!operation) return;
    setSaving(true); setError(null);
    try {
      const entry = observationFromRecognition(result, new Date(captured.capturedAt), captured.observationId);
      if (frame) entry.frame = frame;
      await saveObservation(entry, captured);
      if (!operation.isCurrent()) return;
      onSaved(entry.id);
    } catch (failure) {
      if (!operation.isCurrent()) return;
      console.error("[CHMURNIK observation save]", failure?.code || failure?.name || "unknown");
      setError("Nie udało się zachować obserwacji. Zdjęcie nadal jest tutaj. Sprawdź wolne miejsce i spróbuj ponownie.");
    } finally {
      if (operation.isCurrent()) setSaving(false);
      operation.finish();
    }
  };

  const analyzeFrame = async (bounds) => {
    if (!captured || saving || working) return;
    const operation = operations.begin();
    if (!operation) return;
    origin.current = dialogRef.current?.querySelector(".photo-crop-loupe")?.getBoundingClientRect();
    setPhase("analyzing"); setError(null); setResult(null); setFeedback(null);
    setFrame(bounds); setWide(null); setConfirmClear(false);
    try {
      const photo = await prepareRecognitionRegion(captured.previewUrl, bounds);
      if (!operation.isCurrent()) return;
      if (photo.quality === "near-black") {
        setPhase("selecting");
        setError("Wybrany fragment jest niemal czarny. Wskaż jaśniejszą część zdjęcia albo zapisz obserwację bez rozpoznania.");
        return;
      }
      const value = await recognizeCloudPhoto(photo);
      if (!operation.isCurrent()) return;
      setResult(value);
      setAnalyzedPhotoUrl(photo.previewUrl);
      setPhase("result");
    } catch (error) {
      if (!operation.isCurrent()) return;
      setPhase("selecting"); setError("Nie udało się przeanalizować fragmentu. Spróbuj ponownie lub zapisz samo zdjęcie.");
      throw error;
    } finally { operation.finish(); }
  };

  const wider = frame && widerPhotoRegion(frame);
  const checkWider = async () => {
    if (!wider || !result || saving || working) return;
    const operation = operations.begin();
    if (!operation) return;
    setChecking(true);
    try {
      const photo = await prepareRecognitionRegion(captured.previewUrl, wider);
      if (!operation.isCurrent()) return;
      const context = photo.quality === "near-black" ? null : await recognizeCloudPhoto(photo);
      if (!operation.isCurrent()) return;
      const names = cloudComparisonCandidates(context).map(item => getCloud(item.id)?.name).filter(Boolean);
      setWide({
        src: photo.previewUrl,
        label: names.join(" lub ") || "Brak wskazówek do porównania.",
        note: names.length ? widerRecognitionMessage(rankedClouds.map(item => item.cloud.name), names) : null,
      });
    } catch {
      if (operation.isCurrent()) setWide({ label: "Nie udało się sprawdzić szerszego kadru." });
    } finally {
      if (operation.isCurrent()) setChecking(false);
      operation.finish();
    }
  };

  const rememberFeedback = (helpful) => {
    if (!result) return;
    const record = {
      helpful,
      family: result.leadingFamily.id,
      candidate: result.ranked[0]?.id || null,
      createdAt: Date.now(),
    };
    if (savePhotoFeedback([record, ...loadPhotoFeedback()])) {
      setFeedbackCount((count) => Math.min(count + 1, 50));
      setFeedback(helpful ? "Pomocna wskazówka zapisana lokalnie." : "Niepewny wynik zaznaczony lokalnie.");
    } else {
      setFeedback("Nie udało się zachować oceny w pamięci urządzenia.");
    }
  };

  const forgetFeedback = () => {
    setConfirmClear(false);
    if (clearPhotoFeedback()) {
      setFeedbackCount(0);
      setFeedback("Wszystkie lokalne oceny zostały usunięte.");
    } else {
      setFeedback("Nie udało się usunąć ocen z pamięci urządzenia.");
    }
  };

  useEffect(() => {
    const qaMode = import.meta.env.VITE_QA_PHOTO_RECOGNITION;
    if (!['result', 'native'].includes(qaMode)) return;
    const operation = operations.begin();
    if (!operation) return;
    const controller = new AbortController();
    const cloud = getCloud("cumulus");
    const source = publicAsset(cloud.images[0].src);
    setPreviewUrl(source);
    setPhase("detecting");
    const encodedPhoto = fetch(source, { signal: controller.signal })
        .then((response) => response.blob())
        .then((blob) => qaMode === "result"
          ? compactObservationPhoto(blob).then((photo) => photo.split(",")[1])
          : new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(",")[1]);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        }));
    encodedPhoto
      .then((base64) => {
        if (!operation.isCurrent()) return;
        return selectPhoto({ base64, previewUrl: source }, operation);
      })
      .catch(() => { if (operation.isCurrent()) setPhase("idle"); })
      .finally(() => operation.finish());
    return () => { controller.abort(); operation.finish(); };
  }, []);

  const rankedClouds = cloudComparisonCandidates(result)
    .map((item) => ({ ...item, cloud: getCloud(item.id) }))
    .filter((item) => item.cloud);

  return (
    <div className="modal-backdrop modal-backdrop--center" hidden={paused} style={paused ? { display: "none" } : undefined} onMouseDown={() => { if (!saving && !captured) onClose(); }}>
      <section
        ref={dialogRef}
        className="photo-recognition-modal"
        data-phase={phase}
        data-photo={Boolean(captured)}
        role="dialog"
        aria-modal="true"
        aria-label="Rozpoznawanie chmur ze zdjęcia"
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="photo-recognition-header">
          <div>
            <span className="eyebrow">Wersja eksperymentalna</span>
            <h2>{discard ? "Twoje zdjęcie" : captured ? (result ? "Analiza kadru" : "Wskaż chmurę") : "Rozpoznaj ze zdjęcia"}</h2>
          </div>
          {result && !discard && <button className="photo-back" type="button" onClick={showFrame}>
            <ArrowLeft size={17} /> Wróć do kadru
          </button>}
          <button className="icon-button" onClick={requestClose} disabled={saving} aria-label="Zamknij rozpoznawanie"><X size={22} /></button>
        </header>

        {discard && <section className="discard-photo" role="alert">
          <strong>Porzucić niezapisane zdjęcie i zaznaczenie?</strong>
          <button autoFocus className="button button--primary" onClick={() => setDiscard(null)}>Wróć do zdjęcia</button>
          <button className="button button--secondary" disabled={saving || working} onClick={saveCaptured}>Zapisz w Moim niebie</button>
          <button className="button button--ghost" disabled={saving} onClick={() => {
            setDiscard(null);
            if (discard === "exit") onClose();
            else analyze(discard);
          }}>Porzuć bez zapisu</button>
          {error && <p>{error}</p>}
        </section>}
        <div hidden={Boolean(discard)}>
        <div className="photo-privacy-note">
          <ShieldCheck size={21} weight="bold" />
          <span><strong>Zdjęcie zostaje na urządzeniu.</strong>{!captured && " Analiza działa lokalnie i nie wysyła fotografii na serwer."}</span>
        </div>

        {captured ? <PhotoFrame key={captured.observationId} source={captured.previewUrl} onAnalyze={analyzeFrame}
          onSelectionChange={selectionChanged} regions={regions} proposalStatus={proposalStatus}
          analyzing={phase === "analyzing"} disabled={saving || working} /> : previewUrl ? (
          <figure className="photo-recognition-preview">
            <img src={previewUrl} alt="Zdjęcie nieba wybrane do analizy" />
            {phase === "analyzing" && <figcaption>Analizuję zdjęcie na urządzeniu…</figcaption>}
          </figure>
        ) : (
          <div className="photo-recognition-intro">
            <div>
              <h3>Która chmura Cię ciekawi?</h3>
              <p>Wybierz wyraźne zdjęcie zrobione za dnia. Wskaż jedną chmurę, a potem porównaj ją z przykładami z atlasu.</p>
            </div>
            <picture className="photo-recognition-intro__art" aria-hidden="true">
              <img src={cameraCover || publicAsset("assets/observer-guide-still-life-720.webp")} alt="" />
            </picture>
          </div>
        )}

        {result && phase === "result" && (
          <div className="photo-recognition-result" ref={resultRef}>
            <p className="photo-frame-note">Wynik dotyczy zaznaczonego fragmentu.</p>
            <PhotoRecognitionResult result={result} candidates={rankedClouds} Atlas={AtlasStudio}
              ownPhoto={analyzedPhotoUrl || previewUrl} isRegion={Boolean(frame)}
              assetUrl={publicAsset} onExplore={onCompare} onObserve={onObserve} />

            {wider && <section className="photo-context" aria-live="polite">
              {wide?.src && <img src={wide.src} alt="Ten sam obszar z szerszym otoczeniem" />}
              <div aria-live="polite">{wide && <p><strong>Szerszy kadr:</strong> {wide.label}</p>}
              {wide?.note && <p className="photo-context-note">{wide.note}</p>}
              {!wide?.src && <button className="button button--secondary" type="button" disabled={working || saving} onClick={checkWider}>
                {checking ? "Sprawdzam otoczenie…" : "Sprawdź szerszy kadr"}
              </button>}
              <small>W obserwacji zostanie wynik zaznaczonego fragmentu.</small></div>
            </section>}

            <div className="photo-feedback" aria-label="Ocena wskazówki modelu">
              <span>Czy wskazówka była pomocna?</span>
              <button type="button" onClick={() => rememberFeedback(true)}><ThumbsUp size={19} /> Tak</button>
              <button type="button" onClick={() => rememberFeedback(false)}><ThumbsDown size={19} /> Nie</button>
              {feedbackCount > 0 && (
                confirmClear ? <><button type="button" onClick={forgetFeedback}>Potwierdź usunięcie ocen ({feedbackCount})</button>
                  <button type="button" onClick={() => setConfirmClear(false)}>Anuluj</button></> :
                <button type="button" onClick={() => setConfirmClear(true)}>
                  <Trash size={18} /> Usuń wszystkie oceny
                </button>
              )}
              <small>Oceny zostają na tym urządzeniu i nie trenują modelu.</small>
              {feedback && <small role="status">{feedback}</small>}
            </div>

          </div>
        )}

        {captured && phase !== "capturing" && <div className="photo-save-observation">
          <button className={result ? "button button--primary" : "button button--secondary"} onClick={saveCaptured} disabled={saving || working}>
            {saving ? "Zapisuję zdjęcie…" : "Zapisz w Moim niebie"} <Check size={19} />
          </button>
          <small>{frame ? "Zapiszesz całe zdjęcie i zaznaczenie. Nazwę możesz dodać później." : "Możesz zapisać zdjęcie bez rozpoznania."}</small>
        </div>}

        {error && <p className="photo-recognition-error" role="alert"><Warning size={18} />{error}</p>}

        <footer className="photo-capture-actions">
          {!macWorkspace && <button onClick={() => captured ? setDiscard("camera") : analyze("camera")} disabled={saving || working}>
            <CameraIcon size={20} /><span>{previewUrl ? "Zrób nowe" : "Zrób zdjęcie"}</span>
          </button>}
          <button onClick={() => captured ? setDiscard("photos") : analyze("photos")} disabled={saving || working}>
            <ImageSquare size={20} /><span>{macWorkspace ? "Wybierz plik zdjęcia" : "Wybierz z biblioteki"}</span>
          </button>
        </footer>
        </div>
      </section>
    </div>
  );
}

function FramePair({ row, onClose }) {
  const ref = useDialogFocus(onClose);
  return <div className="modal-backdrop modal-backdrop--center" onMouseDown={onClose}>
    <section ref={ref} className="frame-pair" role="dialog" aria-modal="true" tabIndex={-1}
      aria-label="Porównanie zdjęć" onMouseDown={event => event.stopPropagation()}>
      <button className="text-button" onClick={onClose}><ArrowLeft size={17} /> Wróć do serii</button>
      <div>
        {[row.cloudId, row.choice].map(id => {
          const item = getCloud(id);
          const actual = id === row.cloudId;
          const photo = getCloudImage(item, actual ? row.imageId : undefined);
          return <figure key={id}>
            <span className="eyebrow">{actual ? "Zdjęcie z testu" : "Twój wybór"}</span>
            <h3><CloudName>{item.name}</CloudName></h3>
            <img src={publicAsset(photo.src)} alt={item.polish} />
            <figcaption>{photo.diagnostic}
              <a href={photo.page} target="_blank" rel="noreferrer">Fot. {photo.author} · {photo.license} <ArrowSquareOut size={14} /></a>
              <a href={genusSource(id)} target="_blank" rel="noreferrer">WMO: {item.name} <ArrowSquareOut size={14} /></a>
            </figcaption>
          </figure>;
        })}
      </div>
      <p>{photoContrast(row.choice, row.cloudId)}</p>
      <a className="text-button" href={"#/atlas/compare/" + row.choice + "," + row.cloudId} target="_blank" rel="noreferrer">
        Pełne porównanie w nowej karcie <ArrowSquareOut size={16} />
      </a>
    </section>
  </div>;
}

function FrameResults({ rows, onCompare, onRestart, onClose }) {
  const correct = rows.filter(row => row.choice === row.cloudId).length;
  return <section className="frame-results" aria-label="Wynik serii">
    <h3>Trafne odpowiedzi: {correct} z {rows.length}</h3>
    <p>{correct === rows.length ? "W kolejnej serii zobaczysz inne zdjęcia." :
      "Porównaj zdjęcia obok siebie. W następnej serii pomylone rodzaje wrócą na innych zdjęciach."}</p>
    <ol>{rows.map(row => {
      const cloud = getCloud(row.cloudId);
      const photo = getCloudImage(cloud, row.imageId);
      const right = row.choice === row.cloudId;
      return <li key={row.imageId}>
        <img src={publicAsset(photo.src)} width="82" height="66" alt="" />
        <span><strong><CloudName>{cloud.name}</CloudName></strong>
          <small>{right ? "Trafnie" : "Twój wybór: " + getCloud(row.choice).name}</small>
          <a href={photo.page} target="_blank" rel="noreferrer">Fot. {photo.author} · {photo.license} <ArrowSquareOut size={14} /></a>
        </span>
        {!right && <button className="text-button" onClick={() => onCompare(row)}
          aria-label={"Porównaj " + getCloud(row.choice).name + " i " + cloud.name}>Porównaj <ArrowRight size={16} /></button>}
      </li>;
    })}</ol>
    <div><button className="button button--primary" onClick={onRestart}>Nowa seria <ArrowRight size={17} /></button>
      <button className="text-button" onClick={onClose}>Zakończ</button></div>
  </section>;
}

function RecognitionNotes({ children }) {
  return pagesPreview ? <details className="frame-notes"><summary>Cechy rodzaju i typowa pułapka</summary>{children}</details> : children;
}

function RecognitionTest({
  stats,
  recorded,
  initialCloudId,
  initialImageId,
  onUpdateStats,
  onClose,
  onCompare,
  onSources,
}) {
  const cloudIds = clouds.map((cloud) => cloud.id);
  const lastImageByCloud = useRef(pagesPreview && initialImageId ? { [initialCloudId]: initialImageId } : {});
  const [queue, setQueue] = useState(() => pagesPreview ? recognitionSeries(cloudIds, stats, initialCloudId) : []);
  const buildQuestion = (id, focus) => {
    const questionCloud = getCloud(id);
    return createRecognitionQuestion(id, {
      focus,
      imageIds: questionCloud.images.map((image) => image.id),
      previousImageId: lastImageByCloud.current[id],
    });
  };
  const [question, setQuestion] = useState(() => {
    if (queue.length) return buildQuestion(queue[0].cloudId, queue[0].focus);
    const id = cloudIds.includes(initialCloudId)
      ? initialCloudId
      : selectRecognitionCloud(cloudIds, stats);
    return buildQuestion(id);
  });
  const [answer, setAnswer] = useState(null);
  const [round, setRound] = useState([]);
  const [reviewing, setReviewing] = useState(false);
  const [pair, setPair] = useState(null);
  const [sources, setSources] = useState(null);
  const [photo, setPhoto] = useState("loading");
  useEffect(() => {
    lastImageByCloud.current[question.cloudId] = question.imageId;
  }, [question.cloudId, question.imageId]);
  const cloud = getCloud(question.cloudId);
  const image = getCloudImage(cloud, question.imageId);
  const inspection = useAtlasFocus(image, pagesPreview && !!answer, publicAsset);
  const chosenCloud = answer ? getCloud(answer) : null;
  const summary = recognitionSummary(stats);
  const dialogRef = useDialogFocus(onClose);
  const feedback = useQuestionFocus(dialogRef, reviewing ? null : question, Boolean(answer));
  const last = round.length === recognitionRoundSize;
  const discriminator = answer && answer !== question.cloudId
    ? (pagesPreview ? photoContrast : pairDiscriminator)(answer, question.cloudId)
    : null;

  const choose = (id) => {
    if (answer || photo !== "ready") return;
    const correct = id === question.cloudId;
    setAnswer(id);
    if (pagesPreview) setRound(rows => [...rows, { cloudId: question.cloudId, imageId: question.imageId, choice: id }]);
    onUpdateStats(question.cloudId, correct);
  };

  const next = () => {
    if (last && !reviewing) {
      setReviewing(true);
      return;
    }
    if (reviewing) {
      setRound([]);
      setReviewing(false);
    }
    if (pagesPreview) {
      const upcoming = reviewing ? recognitionSeries(cloudIds, stats, null, round) : queue.slice(1);
      if (photo === "failed") {
        const cloudId = nextRecognitionCloud(cloudIds, stats, [...round, ...queue], question.cloudId);
        upcoming.push({ cloudId });
      }
      setQueue(upcoming);
      setQuestion(buildQuestion(upcoming[0].cloudId, upcoming[0].focus));
    } else {
      setQuestion(buildQuestion(selectRecognitionCloud(cloudIds, stats, question.cloudId)));
    }
    setAnswer(null);
    setPhoto("loading");
    inspection.reset();
  };

  return <>
    <div className="modal-backdrop modal-backdrop--center" onMouseDown={onClose}>
      <section
        ref={dialogRef}
        className={pagesPreview ? "recognition-test recognition-test--inspect" : "recognition-test"}
        role="dialog"
        aria-modal="true"
        aria-label="Test rozpoznawania chmur"
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="recognition-header">
          <div>
            <span className="eyebrow">{pagesPreview ? reviewing ? "Test rozpoznawania" :
              "Kadr " + (round.length + (answer ? 0 : 1)) + " z " + recognitionRoundSize :
              "Test wyrywkowy · cztery prawdopodobne odpowiedzi"}</span>
            <h2>{reviewing ? "Twoja seria" : pagesPreview && answer ? cloud.name : "Co widzisz?"}</h2>
          </div>
          {pagesPreview && answer && !reviewing && <button className="frame-next" onClick={next}
            aria-label={last ? "Wynik serii" : "Następna chmura · Dalej"}>{last ? "Wynik" : "Dalej"} <ArrowRight size={16} /></button>}
          <button className="icon-button" onClick={onClose} aria-label="Zamknij test"><X size={22} /></button>
        </div>
        {reviewing ? <FrameResults rows={round} onCompare={setPair} onRestart={next} onClose={onClose} /> : <>
        <div className="recognition-photo" aria-busy={photo === "loading"}>
          {photo === "failed" ? <div className="recognition-unavailable" role="status">
            <p>Zdjęcie się nie wczytało. Możesz je pominąć bez wpływu na wynik.</p>
            {pagesPreview && <button className="button button--secondary" onClick={() => setPhoto("loading")}>Wczytaj ponownie</button>}
            <button className="button button--secondary" onClick={next}>Pomiń zdjęcie</button>
          </div> : pagesPreview
            ? <PhotoLoupe key={question.imageId} src={publicAsset(image.src)} alt="Chmura do rozpoznania"
              onStatus={setPhoto} {...inspection.lens} />
            : <img key={question.imageId} src={publicAsset(image.src)} alt="Chmura do rozpoznania"
              onLoad={() => setPhoto("ready")} onError={() => setPhoto("failed")} />}
          {photo === "loading" && <span role="status">Wczytuję zdjęcie…</span>}
          {!pagesPreview && answer && <span>{cloud.level}</span>}
        </div>
        {pagesPreview && photo === "ready" && photoSubjects[image.id] &&
          <p className="frame-subject">{photoSubjects[image.id]}</p>}
        <div className="recognition-options">
          {question.choices.map((id) => {
            const option = getCloud(id);
            let state = "";
            if (answer && id === question.cloudId) state = "correct";
            if (answer === id && id !== question.cloudId) state = "wrong";
            return (
              <button key={id} className={state} onClick={() => choose(id)} disabled={Boolean(answer) || photo !== "ready"}>
                <span>{option.code}</span>
                <div><strong><CloudName>{option.name}</CloudName></strong><small>{option.polish}</small></div>
                {state === "correct" && <Check size={20} />}
                {state === "wrong" && <X size={20} />}
              </button>
            );
          })}
        </div>
        {answer && (
          <div
            className={`recognition-feedback ${answer === question.cloudId ? "is-correct" : "is-wrong"}`}
            ref={feedback}
            tabIndex={-1}
            aria-live="polite"
          >
            <span className="eyebrow">{answer === question.cloudId ? "Trafnie" : pagesPreview
              ? "Twój wybór: " + chosenCloud.name + ". Na zdjęciu: " + cloud.name : `Poprawna odpowiedź: ${cloud.name}`}</span>
            {!recorded && <p role="status">Nie udało się zapisać wyniku. Po ponownym otwarciu Chmurnika wynik zniknie.</p>}
            <h3>{cloud.headline}</h3>
            {inspection.comparison}
            <RecognitionNotes>
            {pagesPreview && <p><strong>Piętro:</strong> {cloud.level}</p>}
            <ul>{cloud.observe.map((item) => <li key={item}><Eye size={16} />{item}</li>)}</ul>
            <p><strong>Pułapka:</strong> {cloud.trap}</p>
            </RecognitionNotes>
            {discriminator && (
              <aside className="recognition-discriminator" aria-label="Porównanie cech chmur">
                <span>{pagesPreview ? "Jak je odróżnić?" : <>Dlaczego nie <CloudName>{chosenCloud.name}</CloudName>?</>}</span>
                <strong>
                  <CloudName>{chosenCloud.name}</CloudName> ↔ <CloudName>{cloud.name}</CloudName>
                </strong>
                <p>{discriminator}</p>
                {pagesPreview && <button className="button button--secondary" onClick={() => setPair(round.at(-1))}>
                  Porównaj tę parę
                </button>}
              </aside>
            )}
            <aside className="recognition-provenance" aria-label="Dowód w tym kadrze">
              <span className="eyebrow">Dowód w tym kadrze</span>
              <strong>{image.diagnostic}</strong>
              <p>{image.note}</p>
              <small>
                Fot. {image.author} · {image.license} ·{" "}
                <a href={image.page} target="_blank" rel="noreferrer">
                  strona pliku i licencja <ArrowSquareOut size={13} />
                </a>
              </small>
            </aside>
            <div className="recognition-feedback-actions">
              <SourceButton ids={cloud.sourceIds} onOpen={pagesPreview ? setSources : onSources} compact />
              {!pagesPreview && discriminator && (
                <button
                  className="button button--secondary"
                  onClick={() => onCompare([answer, question.cloudId])}
                >
                  Porównaj tę parę
                </button>
              )}
              {!pagesPreview && <button className="button button--primary" onClick={next}>Następna chmura <ArrowRight size={17} /></button>}
            </div>
          </div>
        )}
        </>}
        <div className="recognition-method">
          <div>
            <strong>{summary.correct + summary.wrong}</strong>
            <span>odpowiedzi lokalnie</span>
          </div>
          <p>
            Porównujesz podobne chmury. Każdy rodzaj jest ćwiczony na kilku niezależnych fotografiach.
            Częściej wracają te, które zdarza Ci się pomylić. {recorded && "Wynik zostaje na tym urządzeniu."}
            {!recorded && (!answer || reviewing) && "Po ponownym otwarciu Chmurnika część odpowiedzi zniknie."}
          </p>
        </div>
      </section>
    </div>
    {pair && <FramePair row={pair} onClose={() => setPair(null)} />}
    {sources && <SourceDrawer ids={sources} onClose={() => setSources(null)} />}
  </>;
}

function Footer({ navigate }) {
  return (
    <footer className="app-footer">
      <div className="brand brand--footer">
        <span className="brand-wordmark-mark" aria-hidden="true" />
        <span className="sr-only">Chmurnik</span>
        <span className="brand-descriptor"><i aria-hidden="true" /> atlas chmur i atmosfery</span>
      </div>
      <p>Polski, bezpłatny atlas i pracownia obserwacji chmur. Bez kont, reklam, śledzenia i dźwięku.</p>
      <div>
        <button onClick={() => navigate("sources")}>Źródła</button>
        <button onClick={() => navigate("support")}>Pomoc</button>
        <button onClick={() => navigate("privacy")}>Prywatność</button>
        <a href="https://github.com/jakiesluchawki/chmurnik" target="_blank" rel="noreferrer">GitHub <ArrowSquareOut size={14} /></a>
      </div>
    </footer>
  );
}

export function App() {
  const [route, navigate] = useRoute();
  const localDay = useLocalDay();
  const [profile, setProfile] = useState(() => {
    const saved = loadProfile();
    return learningModules.some(module => module.id === saved?.moduleId) ? saved : null;
  });
  const { completed, toggleCompleted, reading: trail } = useStudyTrail(pagesPreview);
  const [temporaryProfile, setTemporaryProfile] = useState(false);
  const reading = trail && { ...trail, temporary: trail.temporary || temporaryProfile,
    plan: studyPlan(trail, completed, profile?.moduleId) };
  const [placementOpen, setPlacementOpen] = useState(false);
  const [sketchbook, setSketchbook] = useState(null);
  const [sourceIds, setSourceIds] = useState(null);
  const [entryModule, setEntryModule] = useState(null);
  const [recognitionOpen, setRecognitionOpen] = useState(false);
  const [recognitionTarget, setRecognitionTarget] = useState(null);
  const { stats: recognitionStats, recorded, record: updateRecognition } = usePhotoProgress(pagesPreview);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [photoPaused, setPhotoPaused] = useState(false);
  const [photoRecognitionOpen, setPhotoRecognitionOpen] = useState(
    ["result", "native"].includes(import.meta.env.VITE_QA_PHOTO_RECOGNITION),
  );
  const [availableUpdate, setAvailableUpdate] = useState(null);
  const [photoInitialSource, setPhotoInitialSource] = useState(null);
  const photoRecognitionAvailable = isPhotoRecognitionSupported();

  useEffect(() => {
    const onKeyDown = (event) => {
      const next = workspaceShortcut(event, {
        native: nativeLayout,
        modal: Boolean(document.querySelector('[aria-modal="true"]')),
      });
      if (next) {
        event.preventDefault();
        navigate(next);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate]);

  useEffect(() => {
    if (import.meta.env.VITE_QA_NO_ONBOARDING === "1" || loadOnboarding().completed
      || (pagesPreview && route !== "home")) return undefined;
    const frame = window.requestAnimationFrame(() => setOnboardingOpen(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const handleUpdate = (event) => setAvailableUpdate(event.detail);
    window.addEventListener("chmurnik:update-ready", handleUpdate);
    return () => window.removeEventListener("chmurnik:update-ready", handleUpdate);
  }, []);

  const installUpdate = () => {
    if (!availableUpdate) return;
    // Another tab may already have activated the waiting worker.
    if (!availableUpdate.waiting) {
      window.location.reload();
      return;
    }
    window.__chmurnikReloadAfterUpdate = true;
    availableUpdate.waiting.postMessage({ type: "SKIP_WAITING" });
  };

  const [routeName, routeDetail, routePayload, routeFrame] = route.split("/");
  const validRoute = useMemo(
    () => (Laboratory && routeName === "laboratorium") || [...navItems.map((item) => item.id), "sources", "practice", "support", "privacy"].includes(routeName) ? routeName : "home",
    [routeName],
  );
  const atlasTarget = atlasDestination(routeDetail, routePayload, clouds.map((cloud) => cloud.id));
  const labStation = validRoute === "laboratorium" && stationFor(routeDetail);
  const skyTrials = SkyTrials && validRoute === "learn" && routeDetail === "spojrzenia";
  const atlasSpace = AtlasStudio && validRoute === "atlas" && (
    routeDetail === "rysuj" ? "draw" : routeDetail === "noc" ? "night" : routeDetail === "loty" ? "flight" : null
  );
  const fullScreen = labStation || skyTrials || atlasSpace;
  const studio = AtlasStudio && validRoute === "atlas" && !atlasSpace && (
    routeDetail === "zestaw" ? "pair" : atlasTarget.tab === "atlas" ? "plate" : null
  );

  const chooseProfile = (result) => {
    setProfile(result);
    setTemporaryProfile(!saveProfile(result));
    setPlacementOpen(false);
    setEntryModule(result.moduleId);
    navigate(`learn/${result.moduleId}`);
  };

  const openRecommended = (id, resume = false, options) => {
    if (pagesPreview && resume) navigate(`learn/${id}/czytaj`, options);
    else navigate(`learn/${id}`);
  };

  const openRecognition = (cloudId = null, imageId = null) => {
    setRecognitionTarget({ cloudId, imageId });
    setRecognitionOpen(true);
  };

  const closeRecognition = () => {
    setRecognitionOpen(false);
    setRecognitionTarget(null);
  };

  const openPhoto = (source = null) => {
    setPhotoPaused(false);
    setPhotoInitialSource(source);
    setPhotoRecognitionOpen(true);
  };

  const finishOnboarding = () => {
    saveOnboarding({ completed: true, completedAt: new Date().toISOString() });
    setOnboardingOpen(false);
  };

  const saveFieldObservation = (draft) => {
    const cloud = getCloud(draft.cloudId);
    const saved = saveObservationDraft({
      cloud: cloud?.name || "Nierozpoznana",
      confidence: draft.confidence,
      evidence: draft.evidence,
    });
    if (saved) navigate("journal");
    return saved;
  };

  const pageProps = { navigate, onSources: setSourceIds };
  const quickTest = !nativeLayout && !["home", "journal", "practice", "support", "privacy", "laboratorium"].includes(validRoute) && (
    <button className="quick-test-button" onClick={() => openRecognition()}>
      <Eye size={20} weight="bold" aria-hidden="true" />
      <span>{pagesPreview ? "Quiz zdjęciowy" : "Sprawdź się"}</span>
    </button>
  );

  return (
    <div className={`app-shell${nativeLayout ? " native-field-layout" : ""}`} data-pages={pagesPreview || undefined}>
      <a className="skip-link" href="#main-content" onClick={(event) => {
        event.preventDefault();
        document.getElementById("main-content")?.focus();
      }}>Przejdź do treści</a>
      {availableUpdate && (
        <aside className="app-update-notice" role="status">
          <span>Nowa wersja Chmurnika jest gotowa.</span>
          <button type="button" onClick={installUpdate}>Odśwież <ArrowRight size={16} /></button>
        </aside>
      )}
      {!fullScreen && <AppHeader route={validRoute} navigate={navigate}>{pagesPreview && quickTest}</AppHeader>}
      {nativeLayout && !fullScreen && <aside className="native-workspace-sidebar">
        <span className="eyebrow">Chmury i pogoda</span>
        <nav aria-label="Pracownia">
          {workspaceItems.map((item, index) => {
            const selected = item.id === route || (!route.includes("/") && item.id === validRoute)
              || (!item.id.includes("/") && route.startsWith(`${item.id}/`));
            return <button key={item.id} onClick={() => navigate(item.id)} aria-current={selected ? "page" : undefined}
              aria-label={item.label} aria-keyshortcuts={`Meta+${workspaceRoutes.indexOf(item.id) + 1}`}>
              <item.icon size={21} /><span>{item.label}</span><kbd aria-hidden="true">⌘{index + 1}</kbd>
            </button>;
          })}
        </nav>
        <p>Wybierz atlas, lekcję lub narzędzie z menu powyżej.</p>
        <button className="field-source" onClick={() => navigate("support")}><Info size={17} /> Pomoc i prywatność</button>
      </aside>}
      <div id="main-content" tabIndex={-1}>
        {Laboratory && validRoute === "laboratorium" && (
          <Suspense fallback={<p role="status">Otwieram laboratorium…</p>}>
            <Laboratory key={labStation?.id || "catalog"} station={labStation} from={routePayload} today={localDateKey(localDay)}
              previewLabel={previewLabel} resumeLesson={reading.order.includes(routePayload) || reading.positions[routePayload] > 0} />
          </Suspense>
        )}
        {validRoute === "home" && nativeLayout && <FieldHome {...pageProps} desktop={macWorkspace} day={localDay}
          metarInvite={Laboratory && <MetarInvite from="home" />}
          onLibrary={() => openPhoto("photos")} onCapture={() => openPhoto(macWorkspace ? "photos" : "camera")} onRecognition={openRecognition} />}
        {validRoute === "home" && !nativeLayout && (
          <HomePage
            key={localDateKey(localDay)}
            day={localDay}
            {...pageProps}
            profile={profile}
            completed={completed}
            reading={reading}
            onPlacement={() => setPlacementOpen(true)}
            onOpenRecommended={openRecommended}
            onOpenOnboarding={() => setOnboardingOpen(true)}
            onOpenRecognition={openRecognition}
            onOpenPhotoRecognition={() => openPhoto()}
            showPhotoRecognition={photoRecognitionAvailable}
          />
        )}
        {skyTrials && <Suspense fallback={<p role="status">Otwieram ćwiczenia…</p>}>
          <SkyTrials key={routePayload} trial={routePayload} navigate={navigate} />
        </Suspense>}
        {validRoute === "learn" && !skyTrials && (
          <LearnPage
            key={entryModule || routeDetail || "path"}
            completed={completed}
            reading={reading}
            jumpToReading={pagesPreview && routePayload === "czytaj"}
            chapterNumber={routeFrame}
            onToggleCompleted={toggleCompleted}
            onSources={setSourceIds}
            initialModule={
              entryModule
              || learningModules.find((module) => module.id === routeDetail)?.id
              || null
            }
            onConsumeInitial={() => setEntryModule(null)}
            onBack={() => navigate("learn")}
            onSelectModule={openRecommended}
            recognitionStats={recognitionStats}
            onOpenRecognition={openRecognition}
          />
        )}
        {atlasSpace && <Suspense fallback={<p role="status">Otwieram plansze…</p>}>
          <AtlasStudio mode={atlasSpace} navigate={navigate} ids={routePayload}
            lessonHref={atlasLessonHref(routeDetail, routePayload, routeFrame, reading)}
            sketchbook={sketchbook} onSign={setSketchbook} />
        </Suspense>}
        {validRoute === "atlas" && !atlasSpace && (
          <>
          <AtlasPage navigate={navigate}
            studio={studio}
            plateIds={["plansza", "zestaw", "compare"].includes(routeDetail) ? routePayload : null}
            onSources={setSourceIds}
            onSaveObservation={saveFieldObservation}
            initialComparisonIds={atlasTarget.comparisonIds}
            comparisonFrame={routeFrame}
            initialTerm={pagesPreview && routeDetail === "encyclopedia" ? getTaxonomyTerm(routePayload) : null}
            openTerm={pagesPreview && routeDetail === "encyclopedia" && routeFrame === "pokaz"
              ? getTaxonomyTerm(routePayload)?.id || null : null}
            initialCloudId={atlasTarget.cloudId}
            initialTab={studio === "pair" ? "compare" : atlasTarget.tab}
          />
          </>
        )}
        {validRoute === "practice" && <FieldPractice key={routeDetail} track={routeDetail}
          metarInvite={pagesPreview && <MetarInvite from="teren" />} {...pageProps} />}
        {validRoute === "layers" && (MapStudio && (!routeDetail || routeDetail === "mapa") ?
          <Suspense fallback={<main className="page" role="status">Otwieram mapę…</main>}>
            <MapStudio initialLayer={routePayload} from={routeFrame} onPick={id => navigate("layers/mapa/" + id)} />
          </Suspense> : <LayersPage key={routeDetail} initialTab={routeDetail} {...pageProps} />)}
        {validRoute === "journal" && <SkyCollection navigate={navigate} selectedId={routeDetail ? (() => { try { return decodeURIComponent(routeDetail); } catch { return null; } })() : null} onCapture={() => openPhoto(macWorkspace ? "photos" : "camera")} captureAvailable={photoRecognitionAvailable} notebook={pagesPreview && labArt("notes")} />}
        {validRoute === "sources" && <SourcesPage onSources={setSourceIds} />}
        {["support", "privacy"].includes(validRoute) && <ApplicationInfo page={validRoute} navigate={navigate} />}
      </div>
      {!fullScreen && <Footer navigate={navigate} />}
      {!fullScreen && <BottomNav route={validRoute} navigate={navigate} />}
      {!pagesPreview && quickTest}
      {placementOpen && <PlacementModal onClose={() => setPlacementOpen(false)} onFinish={chooseProfile} />}
      {onboardingOpen && <OnboardingModal onClose={pagesPreview ? finishOnboarding : () => setOnboardingOpen(false)}
        onFinish={finishOnboarding} navigate={navigate} />}
      {photoPaused && <button className="button button--primary photo-resume" onClick={() => setPhotoPaused(false)}><ImageSquare size={20} /> Wróć do zdjęcia</button>}
      {photoRecognitionOpen && (
        <PhotoRecognitionModal paused={photoPaused}
          initialSource={photoInitialSource}
          onSaved={(id) => {
            setPhotoRecognitionOpen(false);
            navigate(`journal/${encodeURIComponent(id)}`);
          }}
          onClose={() => setPhotoRecognitionOpen(false)}
          onCompare={(ids) => {
            setPhotoPaused(true);
            navigate(`atlas/compare/${ids.join(",")}`);
          }}
          onObserve={() => {
            setPhotoPaused(true);
            navigate("atlas/observer");
          }}
        />
      )}
      {sourceIds && <SourceDrawer ids={sourceIds} onClose={() => setSourceIds(null)} />}
      {recognitionOpen && (
        <RecognitionTest
          stats={recognitionStats}
          recorded={recorded}
          initialCloudId={recognitionTarget?.cloudId}
          initialImageId={recognitionTarget?.imageId}
          onUpdateStats={updateRecognition}
          onClose={closeRecognition}
          onCompare={(ids) => {
            closeRecognition();
            navigate(`atlas/compare/${ids.join(",")}`);
          }}
          onSources={(ids) => {
            closeRecognition();
            setSourceIds(ids);
          }}
        />
      )}
    </div>
  );
}
