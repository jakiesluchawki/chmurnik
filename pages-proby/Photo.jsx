import { useState, useEffect, lazy, Suspense } from "react";
import { ArrowLeft, ArrowRight, ArrowsHorizontal, CaretDown, MagnifyingGlassPlus, MagnifyingGlassMinus, Images, PencilSimple, ArrowUpRight } from "@phosphor-icons/react";
import { PhotoRecognitionResult } from "../src/components/PhotoRecognitionResult.jsx";
import { clouds } from "../src/data/clouds.js";
import { photoContrast, genusSource } from "../src/laboratory/photo-pairs.js";
import { licenseLink } from "../src/sky-atlas/observations.js";
import { result, candidates, message, original, url, crop } from "./fixture.js";
import { screens } from "./cases.js";

const Guide = lazy(() => import("../src/sky-atlas/AtlasStudio.jsx"));
const atlasUrl = "/chmurnik/#/" + screens.kadr.route;
const observerUrl = "/chmurnik/#/atlas/observer";
const openApp = url => window.open(url, "_blank", "noopener,noreferrer");

function Credit({ photo, cropped = false }) {
  const license = licenseLink(photo.license);
  return <small className="credit">{cropped && "Kadr z fotografii: "}
    <a target="_blank" rel="noreferrer" href={photo.page}>{photo.author}</a> · {license ?
      <a target="_blank" rel="noreferrer" href={license}>{photo.license}</a> : photo.license}
  </small>;
}

function Proof({ label, src, enlarge, toggle }) {
  return <figure className="proof" data-large={enlarge}>
    <figcaption>{label}</figcaption>
    <button aria-pressed={enlarge} aria-label={(enlarge ? "Pomniejsz: " : "Powiększ: ") + label} onClick={toggle}>
      <img src={src} alt={label}/>{enlarge ? <MagnifyingGlassMinus/> : <MagnifyingGlassPlus/>}
    </button>
  </figure>;
}

function Wipe({ own, photo, name }) {
  const [cut, set] = useState(50);
  return <div className="wipe">
    <div className="wipe-title"><span>Wybrany kadr</span><strong>{name}</strong></div>
    <div className="wipe-box" style={{ "--cut": cut + "%" }} data-full={cut === 0 || cut === 100}>
      <img src={url(photo.src)} alt={"Atlas · " + name} hidden={cut === 100}/>
      <img src={own} alt="Wybrany fragment" hidden={cut === 0}/>
      <span aria-hidden="true"><i><ArrowsHorizontal size={23}/></i></span>
      <input type="range" min={0} max={100} value={cut} onChange={event => set(event.target.valueAsNumber)}
        aria-label="Granica między kadrem a zdjęciem z atlasu" aria-valuetext={"Wybrany kadr: " + cut + "%, atlas: " + (100 - cut) + "%"}/>
    </div>
    <div className="choices" role="group" aria-label="Pokaż zdjęcia">
      {["Kadr", "Oba", "Atlas"].map((label, index) => <button key={label} className="chip"
        aria-pressed={cut === 100 - 50 * index} onClick={() => set(100 - 50 * index)}>{label}</button>)}
    </div>
    <p className="tip">Przesuń granicę. Porównuj kształty, nie rozmiary. „Kadr” i „Atlas” pokazują całe ujęcia.</p>
  </div>;
}

function Compare({ view, own, integrated }) {
  const [choice, setChoice] = useState(candidates[0].id);
  const [step, setStep] = useState(0);
  const [manual, setManual] = useState("");
  const [index, setIndex] = useState(0);
  const [large, zoom] = useState("");
  const [illustrated, show] = useState(false);
  const cloud = clouds.find(c => c.id === (manual || choice));
  const other = candidates.find(item => cloud.id !== item.id);
  // The field demo already shows a crop of the original. Offer independent references.
  const examples = integrated ? cloud.images.filter(image => image.id !== original.id) : cloud.images;
  const picture = examples[index];
  const cue = photoContrast(cloud.id, other.id);
  const album = view === "album";
  const bench = view === "pracownia";
  const steps = view === "kroki" && !manual;
  function change(id, isManual = false) {
    if (!isManual) setChoice(id);
    setManual(isManual ? id : "");
    setIndex(0);
    zoom("");
    show(false);
  }
  function toStep(n) {
    setStep(n);
    change(candidates[Math.max(n - 1, 0)].id);
    window.scrollTo(0, 0);
  }
  const pick = <div className="choices genus" role="group" aria-label="Wybierz rodzaj do porównania">
    {candidates.map((item, i) => <button key={item.id} className="chip"
      aria-pressed={!manual && cloud.id === item.id} onClick={() => view === "kroki" ? toStep(i + 1) : change(item.id)}>
      <b>{item.cloud.name}</b><span>{item.cloud.polish}</span>
    </button>)}
  </div>;
  const photos = <div className="proofs" data-zoom={!!large} data-first={steps && !step}>
    {(!large || large === "own") && <Proof label="Wybrany kadr" src={own} enlarge={large === "own"} toggle={() => zoom(large ? "" : "own")}/>}
    {(!steps || !!step) && (!large || large === "ref") && <Proof label={"Atlas · " + cloud.name} src={url(picture.src)} enlarge={large === "ref"} toggle={() => zoom(large ? "" : "ref")}/>}
  </div>;
  const guide = <div className="actions">
    {examples.length > 1 && <button className="plain" onClick={() => { setIndex((index + 1) % examples.length); zoom(""); }}>
      <Images/>Inny przykład · {index + 1}/{examples.length}
    </button>}
    <button className="plain" aria-expanded={illustrated} onClick={() => show(!illustrated)}>
      <PencilSimple/>{illustrated ? "Ukryj ilustrację" : "Pokaż ilustrację"}
    </button>
  </div>;
  const contrast = cue && <div className="contrast" aria-live="polite">
    <h2 className="page-title">Co je odróżnia?</h2>
    <p>{cue}</p>
  </div>;
  const reference = <div className="photo-caption">
    <p><strong>Na zdjęciu z atlasu: </strong>{picture.diagnostic}</p>
    <Credit photo={picture}/>
  </div>;
  return <section className="sheet">
    <h1 className="display" aria-live="polite">{steps && step ? (step + 1) + ". " + cloud.name + " · " + cloud.polish :
      album || steps ? "Cumulus czy Cumulonimbus?" : message.title}</h1>
    <p className="lead">{message.text}</p>
    {manual && <p className="own-choice">Twój wybór z atlasu: <strong>{cloud.name}</strong>. To nie jest wynik modelu.</p>}
    {album ? <>
      {photos}
      <div className="spread photo-spread">
        <div>{pick}{contrast}</div>
        <div>{reference}{guide}</div>
      </div>
    </> : bench ? <div className="bench-photo">
      {pick}
      <Wipe key={picture.id} own={own} photo={picture} name={cloud.name}/>
      <div>{contrast}{guide}{reference}</div>
    </div> : steps ? <>
      {!step && <h2 className="page-title">1. Spójrz na szczyt chmury</h2>}
      {photos}
      {step ? reference : contrast}
      <button className="do" onClick={() => toStep((step + 1) % 3)}>
        {step < 2 ? <>Porównaj z {candidates[step].cloud.name}<ArrowRight/></> : <><ArrowLeft/>Wróć do kadru</>}
      </button>
      {step > 0 && <>
        <button className="plain" onClick={() => toStep(step - 1)}><ArrowLeft/>Poprzedni krok</button>
        {contrast}{guide}
      </>}
    </> : <>
      {pick}{photos}{contrast}{reference}{guide}
    </>}
    {illustrated && <Suspense fallback={<p role="status">Otwieram ilustrację…</p>}>
      <Guide mode="guide" ids={cloud.id}/>
    </Suspense>}
    <details>
      <summary>Porównaj z inną chmurą</summary>
      <label>Rodzaj z atlasu
        <span className="manual-pick">
          <select value={manual} onChange={e => change(e.target.value, true)}>
            <option value="">Wróć do propozycji modelu</option>
            {clouds.map(c => <option key={c.id} value={c.id}>{c.name} · {c.polish}</option>)}
          </select>
          <CaretDown aria-hidden="true" size={20}/>
        </span>
      </label>
      <p>Ten wybór służy tylko do porównania. Nie zmienia wyniku.</p>
    </details>
    <details>
      <summary>Szczegóły analizy i jej ograniczenia</summary>
      <p>To względne wyniki modelu, nie gwarancja poprawnego rozpoznania. Jedno zdjęcie może pokazywać kilka rodzajów chmur. Światło, perspektywa i kadr zmieniają wynik.</p>
      <dl>{result.ranked.map(r => <div key={r.id}>
        <dt>{r.id === "clear_sky" ? "Bezchmurne niebo" : clouds.find(c => c.id === r.id)?.name || r.id}</dt><dd>{Math.round(r.probability * 100)}%</dd>
      </div>)}</dl>
      <p>Model: {result.modelVersion}. Dane demonstracyjne. Wynik nie służy do podejmowania decyzji o bezpieczeństwie lotu ani żeglugi.</p>
    </details>
    <div className="actions">
      {integrated ? <>
        <a className="plain" href={"#/atlas/plansza/" + cloud.id}>Otwórz w atlasie <ArrowRight/></a>
        <a className="plain" href={"#/atlas/compare/" + cloud.id + "," + other.id}>Porównaj zdjęcia <ArrowRight/></a>
      </> : <>
        {!manual && <a className="plain" href={atlasUrl} target="_blank" rel="noreferrer">Otwórz opisy w atlasie <ArrowUpRight/></a>}
        <a className="plain" href={observerUrl} target="_blank" rel="noreferrer">Sprawdź cechy krok po kroku <ArrowUpRight/></a>
      </>}
    </div>
    <small className="credit">Podstawa opisu: {[cloud, other.cloud].map(c =>
      <a key={c.id} href={genusSource(c.id)} target="_blank" rel="noreferrer">WMO · {c.name}</a>)}</small>
  </section>;
}

export default function Photo({ view, integrated = false }) {
  const [image, setImage] = useState(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let current = true;
    crop().then(src => { if (current) setImage(src); }).catch(() => { if (current) setImage(false); });
    return () => { current = false; };
  }, [retry]);
  return <main className="photo-case">
    <div className="fixture"><strong>Przykład testowy.</strong> Bez analizy zdjęcia.
      <Credit photo={original} cropped/>
    </div>
    {!image ? image === false ? <p className="try-error" role="alert">Nie udało się otworzyć kadru.
      <button onClick={() => { setImage(null); setRetry(retry + 1); }}>Spróbuj ponownie</button></p> :
      <p role="status" className="try-error">Przygotowuję kadr…</p> : view === "przed" ?
      <div className="photo-recognition-modal"><div className="photo-recognition-result">
        <p className="photo-frame-note">Wynik dotyczy zaznaczonego fragmentu.</p>
        <PhotoRecognitionResult result={result} candidates={candidates} Atlas={Guide} ownPhoto={image}
          isRegion assetUrl={url} onExplore={() => openApp(atlasUrl)} onObserve={() => openApp(observerUrl)}/>
      </div></div> : <Compare view={view} own={image} integrated={integrated}/>}
    <aside className="references"><p>Kadr pochodzi z pierwszego zdjęcia Cumulus w atlasie. To przykład działania ekranu, nie test trafności rozpoznawania.</p></aside>
  </main>;
}
