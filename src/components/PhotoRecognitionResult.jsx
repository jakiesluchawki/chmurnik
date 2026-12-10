import { Suspense, useState } from "react";
import { CornersIn, CornersOut, PencilSimple, Images } from "@phosphor-icons/react";
import { recognitionMessage } from "../lib/recognition-message.js";
import { getSources } from "../data/sources.js";
import { photoContrast } from "../laboratory/photo-pairs.js";
import { clouds } from "../data/clouds.js";

function Evidence({ label, src, alt, zoom, toggle }) {
  return <figure data-zoom={zoom}>
    <figcaption>{label}</figcaption>
    <button type="button" aria-label={(zoom ? "Pomniejsz: " : "Powiększ: ") + label} onClick={toggle}>
      <img src={src} alt={alt} />
      <span>{zoom ? <CornersIn size={19} /> : <CornersOut size={19} />}</span>
    </button>
  </figure>;
}

export function PhotoRecognitionResult({ result, candidates, ownPhoto, isRegion, assetUrl, onExplore, onObserve, Atlas }) {
  const [zoom, setZoom] = useState(null);
  const [illustrated, setIllustrated] = useState(false);
  const scale = id => () => setZoom(value => value === id ? null : id);
  const [selected, setSelected] = useState(null);
  const [manualId, setManualId] = useState("");
  const message = recognitionMessage(result, candidates[0]?.cloud);
  const manualCloud = clouds.find(cloud => cloud.id === manualId);
  const modelCandidate = candidates.find((item) => item.id === selected) || candidates[0];
  const candidate = manualCloud ? { id: manualCloud.id, cloud: manualCloud } : modelCandidate;
  const [example, setExample] = useState(0);
  const images = candidate?.cloud.images || [];
  const reference = (manualCloud || message.showComparison) && images[example % images.length];
  // A single photo cannot support field observations over time or a hand-angle measurement.
  const other = candidates.find(item => item.id !== candidate?.id);
  const cue = message.showComparison && other && photoContrast(candidate.id, other.id);
  return (
    <>
      <section className={`photo-answer photo-answer--${message.kind}`} tabIndex={-1} aria-live="polite">
        <span className="eyebrow">{message.kind === "hypothesis" ? "Wskazówka modelu" : "Wynik analizy"}</span>
        <h3>{message.title}</h3>
        <p>{message.text}</p>
      </section>

      <details className="photo-manual-compare">
        <summary>Porównaj z inną chmurą</summary>
        <label>Rodzaj z atlasu
          <select value={manualId} onChange={event => { setManualId(event.target.value); setExample(0); setZoom(null); }}>
            <option value="">{message.showComparison ? "Wróć do propozycji modelu" : "Wybierz rodzaj"}</option>
            {clouds.map(cloud => <option key={cloud.id} value={cloud.id}>{cloud.name} · {cloud.polish}</option>)}
          </select>
        </label>
        <small>Ten wybór służy tylko do porównania. Nie zmienia wyniku ani zapisu obserwacji.</small>
      </details>
      {reference && (
        <section className="photo-evidence" aria-label="Porównanie własnego zdjęcia z atlasem">
          <h4>Porównaj z atlasem</h4>
          {message.showComparison && <div className="photo-evidence-options" aria-label="Wybierz fotografię atlasową do porównania">
            {candidates.slice(0, 2).map((item) => (
              <button key={item.id} type="button" aria-pressed={!manualCloud && candidate.id === item.id}
                onClick={() => { setManualId(""); setSelected(item.id); setExample(0); setZoom(null); }}>
                <strong>{item.cloud.name}</strong><span>{item.cloud.polish}</span>
              </button>
            ))}
          </div>}
          <div className="photo-evidence-images">
            <Evidence src={ownPhoto} zoom={zoom === "own"} toggle={scale("own")}
              label={isRegion ? "Twój wybrany fragment" : "Twoje zdjęcie"}
              alt={isRegion ? "Wybrany fragment własnego zdjęcia" : "Własne zdjęcie nieba"} />
            <Evidence src={assetUrl(reference.src)} zoom={zoom === "reference"} toggle={scale("reference")}
              label={(manualCloud ? "Twój wybór z atlasu" : "Atlas") + " · " + candidate.cloud.name}
              alt={"Fotografia porównawcza z atlasu: " + candidate.cloud.name} />
          </div>
          <div className="photo-reference-actions">
            {images.length > 1 && <button type="button" onClick={() => setExample((value) => (value + 1) % images.length)}>
              <Images size={18} /> Inny przykład · {example + 1}/{images.length}
            </button>}
            {Atlas && <button type="button" aria-expanded={illustrated} onClick={() => setIllustrated(!illustrated)}>
              <PencilSimple size={18} />{illustrated ? "Ukryj ilustrację" : "Pokaż ilustrację"}
            </button>}
          </div>
          {Atlas && illustrated && <Suspense fallback={<p role="status">Otwieram ilustrację…</p>}>
            <Atlas mode="guide" ids={candidate.cloud.id} />
          </Suspense>}
          {cue && <p className="photo-pair-cue" aria-live="polite"><strong>Co je odróżnia?</strong> {cue}</p>}
          <p className="photo-evidence-prompt"><strong>Na zdjęciu z atlasu: </strong>{reference.diagnostic}</p>
          <small>Fotografia atlasowa: {reference.author} · {reference.license}. <a href={reference.page} target="_blank" rel="noreferrer">Źródło i licencja</a></small>
          <small>Podstawa opisu: {getSources([...new Set([...candidate.cloud.sourceIds, ...(cue ? other.cloud.sourceIds : [])])])
            .map((source, index) => <span key={source.id}>{index > 0 ? "; " : ""}<a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></span>)}</small>
          <div className="photo-result-actions">
            {!manualCloud && <button className="button button--secondary" onClick={() => onExplore(candidates.map((item) => item.id))}>Otwórz opisy w atlasie</button>}
            <button className="button button--ghost" onClick={onObserve}>Sprawdź cechy krok po kroku</button>
          </div>
        </section>
      )}

      {!reference && <div className="photo-result-actions">
        <button className="button button--secondary" onClick={onObserve}>Rozpoznaj po cechach chmury</button>
      </div>}

      <details className="photo-technical">
        <summary>Szczegóły analizy i jej ograniczenia</summary>
        <p>To względne wyniki modelu, nie gwarancja poprawnego rozpoznania. Jedno zdjęcie może pokazywać kilka rodzajów chmur. Światło, perspektywa i kadr zmieniają wynik.</p>
        <dl>{result.ranked.map((item) => (
          <div key={item.id}><dt>{item.id === "clear_sky" ? "Bezchmurne niebo" : candidates.find((value) => value.id === item.id)?.cloud.name || item.id}</dt><dd>{Math.round(item.probability * 100)}%</dd></div>
        ))}</dl>
        <small>Model: {result.modelVersion}. Analiza lokalna, bez wysyłania zdjęcia. Wynik nie służy do podejmowania decyzji o bezpieczeństwie lotu ani żeglugi.</small>
      </details>
    </>
  );
}
