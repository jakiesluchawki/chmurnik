import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowsHorizontal, Camera, CaretDown, Stack } from "@phosphor-icons/react";
import { clouds } from "../data/clouds.js";
import { pairedPlates, plateFor, plates } from "./plates.js";
import { Illustration, Source, imageFor } from "./Illustration.jsx";
import { FieldPhoto } from "./FieldPhoto.jsx";
import { fieldExample } from "./observations.js";
import { Drawing } from "./Drawing.jsx";
import { Night } from "./Night.jsx";
import { FlightDeck } from "./FlightDeck.jsx";
import "./atlas.css";
import "./fieldwork.css";

function PrintedGrid({ items, onSelect }) {
  return <div className="felt-grid">
    {items.map(cloud => <button key={cloud.id} className="cloud-card" onClick={() => onSelect(cloud.id)}
      aria-label={cloud.name + ", " + cloud.polish}>
      <img src={imageFor(plateFor(cloud.id).key)} width="1536" height="1024" loading="lazy"
        alt="" onError={e => { e.currentTarget.hidden = true; }} />
      <span className="cloud-card-body"><span><strong>{cloud.name}</strong> <i>{cloud.polish}</i></span></span>
    </button>)}
  </div>;
}

function PlateChooser({ current, other, label, onChange }) {
  const options = other ? plates : clouds.map(c => plateFor(c.id));
  return <label className="felt-chooser">
    <select value={other ? current.key : plateFor(current.cloudId).key} aria-label={label}
      onChange={event => onChange(plateFor(event.target.value))}>
      {options.map(p => <option key={p.key} value={p.key} disabled={p === other}>
        {p.cloud.name}{other ? " · " + p.label : ""}
      </option>)}
    </select>
    <span aria-hidden="true"><b>{current.cloud.name}</b><CaretDown size={18} weight="bold" /></span>
  </label>;
}

function Plate({ ids, navigate, onPhoto }) {
  const plate = plateFor(ids) || plateFor("cumulus");
  const { cloud, clues } = plate;
  const [focus, setFocus] = useState(null);
  const [markers, setMarkers] = useState(true);
  const [view, setView] = useState("drawing");
  const actual = view === "photo";
  const photo = fieldExample(plate);
  const index = clouds.indexOf(cloud);
  const forms = plates.filter(p => p.cloudId === cloud.id);
  const other = plateFor(plate.pair);
  const change = p => navigate("atlas/plansza/" + p.key, { replace: true });
  const skip = step => change(plateFor(clouds[(index + step + clouds.length) % clouds.length].id));
  useEffect(() => { setFocus(null); setMarkers(true); }, [plate]);
  return <section className="felt felt-spread" aria-label="Ilustrowany atlas">
    <div className="felt-art">
      {actual ? <FieldPhoto key={plate.key} photo={photo} />
        : <Illustration plate={plate} numbered={markers} focus={focus} onFocus={setFocus} />}
      <div className="felt-under">
        <div className="felt-toggle" role="group" aria-label="Wybierz widok chmury">
          <button aria-pressed={!actual} onClick={() => setView("drawing")}>Ilustracja</button>
          <button aria-pressed={actual} onClick={() => setView("photo")}>Zdjęcie</button>
        </div>
        {!actual && <button className="felt-link" onClick={() => { setFocus(null); setMarkers(!markers); }}>
          {markers ? "Ukryj punkty" : "Pokaż punkty"}
        </button>}
      </div>
      <p className="felt-reading" role="status">{actual ? photo.prompt : clues[focus]?.text}</p>
    </div>
    <div className="felt-pages">
      <div className="felt-pick">
        <button className="felt-round" aria-label="Poprzedni rodzaj" onClick={() => skip(-1)}><ArrowLeft size={20} /></button>
        <PlateChooser current={plate} label="Wybierz rodzaj chmury" onChange={change} />
        <button className="felt-round" aria-label="Następny rodzaj" onClick={() => skip(1)}><ArrowRight size={20} /></button>
      </div>
      <div className="felt-intro" aria-live="polite" aria-atomic="true">
        <h2>{actual ? cloud.name : plate.name} · {cloud.code} · {cloud.polish}</h2>
        <p>{actual ? photo.note : plate.view}</p>
      </div>
      {!actual && <div className="felt-cues" role="group" aria-label="Zobacz, gdzie patrzeć">
        {clues.map((point, i) => <button key={i} aria-pressed={i === focus}
          onClick={() => { setMarkers(true); setFocus(focus === i ? null : i); }}>
          <span>{i + 1}</span>{point.title}
        </button>)}
      </div>}
      {forms.length > 1 && <div className="felt-variants" role="group" aria-label="Inne postacie tego rodzaju">
        {forms.map(p => <button key={p.key} aria-pressed={p === plate} onClick={() => change(p)}>{p.label}</button>)}
      </div>}
      <div className="felt-actions">
        <button className="felt-primary" onClick={() => navigate("atlas/zestaw/" + plate.key + "," + other.key)}>
          <Stack size={20} /> Porównaj z {cloud === other.cloud ? other.name : other.cloud.name}
        </button>
        <button className="felt-secondary" onClick={() => onPhoto(cloud.id, plate.photo)} aria-haspopup="dialog">
          <Camera size={19} aria-hidden="true" />Zdjęcia i opis
        </button>
      </div>
    </div>
    <div className="felt-note">
      <span><strong>W terenie. </strong>{plate.field}</span>
      <Source plate={plate} />
    </div>
  </section>;
}

function PairImages({ a, b, photos, onSwitch, photoButton }) {
  const [cut, setCut] = useState(50);
  const [side, setSide] = useState(50);
  const [error, setError] = useState(false);
  const visible = photos ? side : cut;
  const labels = photos ? ["Tylko lewe", "Oba", "Tylko prawe"] : ["Tylko lewa", "Obie", "Tylko prawa"];
  const detail = photos && side !== 50 ? fieldExample(side === 100 ? a : b) : null;
  return <div className="felt-wipe">
    <div className="felt-toggle felt-pair-mode" role="group" aria-label="Co porównujesz">
      <button aria-pressed={!photos} onClick={() => onSwitch(false)}>Ilustracje</button>
      <button ref={photoButton} aria-pressed={photos} onClick={() => onSwitch(true)}>Zdjęcia</button>
    </div>
    {photos ? <div className="felt-photo-pair">
      {[a, b].map((plate, i) => {
        const value = i ? 0 : 100;
        const enlarged = side === value;
        if (side !== 50 && !enlarged) return null;
        return <FieldPhoto key={plate.key} photo={fieldExample(plate)} zoom={{
          label: enlarged ? "Pokaż oba zdjęcia" : "Powiększ zdjęcie: " + plate.name,
          enlarged, toggle: () => setSide(enlarged ? 50 : value),
        }} />;
      })}
    </div> : error ? <div className="felt-missing">
      <span role="alert">Nie udało się wczytać obu plansz.</span><button onClick={() => setError(false)}>Spróbuj ponownie</button>
    </div> : <div className="felt-curtain" style={{ "--split": cut + "%" }}>
      {[b, a].map(plate => <img src={imageFor(plate.key)} key={plate.key} alt={plate.name + ". " + plate.view}
        width="1536" height="1024" onError={() => setError(true)} />)}
      <span className="felt-seam" aria-hidden="true"><i><ArrowsHorizontal size={23} /></i></span>
      <input type="range" min="0" max="100" step="1" value={cut} aria-label="Granica między ilustracjami"
        aria-valuetext={a.name + ": " + cut + "%, " + b.name + ": " + (100 - cut) + "%"}
        onChange={event => setCut(event.target.valueAsNumber)} />
    </div>}
    <div className="felt-trio" role="group" aria-label={photos ? "Widok zdjęć" : "Widok ilustracji"}>
      {[100, 50, 0].map((value, i) =>
        <button key={value} aria-pressed={value === visible} onClick={() => photos ? setSide(value) : setCut(value)}>{labels[i]}</button>)}
    </div>
    <p className="felt-caption" role="status">{detail ? detail.prompt : photos
      ? "Dotknij zdjęcia, żeby je powiększyć. Porównuj kształty i cienie. Zdjęcia nie mają wspólnej skali."
      : "Przesuń granicę albo użyj przycisków. To dwa rysunki nad tym samym jeziorem, nie pomiar rozmiarów."}</p>
  </div>;
}

const comparisons = [
  ["cc", "ac", "Ziarna i kłębki"], ["ac", "sc", "Kłębki i wały"], ["cs", "as", "Przez zasłonę"],
  ["st", "ns", "Pod warstwą"], ["congestus", "calvus", "Granica wieży"], ["mediocris", "incus", "Od kopuły do kowadła"],
];

function Pair({ ids, navigate, onPhoto, photos }) {
  const [a, b] = pairedPlates(ids);
  const photoButton = useRef(null);
  const set = (left, right, actual = photos) => navigate(
    "atlas/zestaw/" + left.key + "," + right.key + (actual ? "/zdjecia" : ""), { replace: true });
  const showPhotos = () => {
    set(a, b, true);
    photoButton.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  return <section className="felt felt-compare" aria-label={photos ? "Porównanie zdjęć z plansz" : "Porównanie ilustracji"}>
    <div className="felt-switch">
      {[a, b].map((p, index) => <div key={index}>
        <PlateChooser current={p} other={index ? a : b} label={index ? "Prawa plansza" : "Lewa plansza"}
          onChange={next => index ? set(a, next) : set(next, b)} />
        <span>{p.label}</span>
      </div>)}
    </div>
    <PairImages key={a.key + "," + b.key} a={a} b={b} photos={photos}
      onSwitch={actual => set(a, b, actual)} photoButton={photoButton} />
    <div className="felt-differences" aria-live="polite">
      {[a, b].map((plate, idx) => <article key={idx}>
        <small>{idx ? "Prawa plansza" : "Lewa plansza"}</small>
        <h2>{plate.name}</h2>
        <p>{photos ? fieldExample(plate).note : plate.view}</p>
        <button className="felt-link" onClick={() => navigate("atlas/plansza/" + plate.key)}>
          Obejrzyj szczegóły <ArrowRight size={17} /></button>
        <Source plate={plate} />
      </article>)}
      {!photos ? <button className="felt-primary" onClick={showPhotos}>
        <Camera size={20} />Porównaj zdjęcia
      </button> : <button className="felt-secondary" onClick={() => a.cloudId === b.cloudId
        ? onPhoto(a.cloudId, a.photo) : navigate("atlas/compare/" + a.cloudId + "," + b.cloudId)}>
        <Camera size={20} />{a.cloudId === b.cloudId ? "Zdjęcia tego rodzaju" : "Więcej zdjęć i cech"}
      </button>}
    </div>
    <div className="felt-extras">
      <h2>Sprawdź też</h2>
      <div className="felt-variants">{comparisons.map(([one, two, label]) =>
        <button key={label} aria-pressed={a.key === one && b.key === two} onClick={() => {
          set(plateFor(one), plateFor(two));
          window.scrollTo({ top: 0, behavior: "instant" });
        }}>
          {label}
        </button>)}</div>
    </div>
  </section>;
}

function FurtherStudy() {
  return <nav className="felt felt-destinations" aria-label="Odkrywaj niebo">
    <a href="#/atlas/noc">
      <img alt="" src={imageFor("aurora")} width="1536" height="1024" loading="lazy" />
      <div><h2>Po zmroku <ArrowRight size={22} /></h2>
        <p>Obłoki srebrzyste, zorza polarna i chmury perłowe. Skąd bierze się światło?</p></div>
    </a>
    <a href="#/atlas/loty">
      <img alt="" src={imageFor("sail")} width="1536" height="1024" loading="lazy" />
      <div><h2>Pogoda dla pilotów <ArrowRight size={22} /></h2>
        <p>SPL, PPL i ATPL. Sprawdź, co da się wywnioskować z nieba i depesz.</p></div>
    </a>
  </nav>;
}

// The camera passes only an atlas id, never the learner's photograph.
function PhotoGuide({ ids }) {
  const plate = plateFor(ids);
  const [focus, setFocus] = useState(null);
  if (!plate) return null;
  return <section className="felt felt-example" aria-label="Wzór z atlasu">
    <Illustration plate={plate} numbered focus={focus} onFocus={setFocus} />
    <div>
      <h3>{plate.name}</h3>
      <p>To jeden z możliwych wyglądów chmury tego rodzaju, nie wynik analizy.</p>
      <p role="status">{plate.clues[focus]?.text || plate.view + " Wybierz punkt na ilustracji."}</p>
      <Source plate={plate} />
    </div>
  </section>;
}

export default function AtlasStudio({ mode, ...props }) {
  if (mode === "guide") return <PhotoGuide key={props.ids} ids={props.ids} />;
  if (mode === "night") return <Night {...props} />;
  if (mode === "flight") return <FlightDeck {...props} />;
  if (mode === "grid") return <PrintedGrid {...props} />;
  if (mode === "draw") return <Drawing {...props} />;
  if (mode === "pair") return <Pair {...props} />;
  return <><Plate {...props} /><FurtherStudy /></>;
}
