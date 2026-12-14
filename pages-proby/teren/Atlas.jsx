import { useState } from "react";
import { ArrowRight, ArrowsLeftRight, Books, Camera, MagnifyingGlass, X } from "@phosphor-icons/react";
import AtlasStudio from "../../src/sky-atlas/AtlasStudio.jsx";
import { imageFor } from "../../src/sky-atlas/Illustration.jsx";
import { PhotoCredit, fieldSource } from "../../src/sky-atlas/FieldPhoto.jsx";
import { Thumbnail } from "../../src/sky-atlas/cechy/Picture.jsx";
import { illustratedTerms, matchingSheets } from "../../src/sky-atlas/cechy/studies.js";
import { plates, plateFor, pairedPlates } from "../../src/sky-atlas/plates.js";
import { clouds } from "../../src/data/clouds.js";
import { normalizeCloudSearch, searchCloudAtlas, searchTaxonomyTerms } from "../../src/lib/cloud-search.js";
import { Back, Modal, PageTitle, Save, ZoomImage } from "./Shared.jsx";
import { journeys } from "./routes.js";

export function savedEntry(path) {
  const [type, key] = path.split("/");
  if (type === "plansza") {
    const p = plateFor(key);
    return { title: p.name, caption: p.label, image: <img alt="" src={imageFor(p.key)} loading="lazy"/> };
  }
  const term = illustratedTerms.find(t => t.id === key);
  return { title: term.name, caption: term.polish, image: <Thumbnail id={term.id}/> };
}

export function Index({ query, search, integrated = false }) {
  const q = normalizeCloudSearch(query);
  const hits = searchCloudAtlas(clouds, { query });
  const matches = matchingSheets(query);
  const results = !q ? plates : plates.filter(p => matches.some(m => p.key === m.key) ||
    normalizeCloudSearch(p.name + " " + p.label).includes(q) || hits.includes(p.cloud));
  const terms = searchTaxonomyTerms(illustratedTerms, { query, cloudList: clouds, includeCompatibleGenera: true });
  return <>
    <div className="tr-bar"><Back to="atlas">Duża plansza</Back>
      <a className="tr-link" href="#/atlas/zestaw/congestus,incus"><ArrowsLeftRight size={20}/>Porównaj</a>
    </div>
    <PageTitle title="Spis atlasu" tag="Rodzaje i cechy chmur">
      <div className="tr-search">
        <MagnifyingGlass size={22}/>
        <input aria-label="Szukaj w atlasie" type="search" value={query} onChange={event => search(event.target.value)} placeholder="Np. kowadło, baranki, Ci"/>
        {query && <button className="tr-icon" onClick={() => search("")} aria-label="Wyczyść wyszukiwanie"><X size={20}/></button>}
      </div>
    </PageTitle>
    <div className="tr-categories" aria-live="polite">
      <button className="tr-link" disabled={!results.length} onClick={() => document.getElementById("tr-sheets")?.focus()}>Plansze · {results.length}</button>
      <button className="tr-link" disabled={!terms.length} onClick={() => document.getElementById("tr-terms")?.focus()}>Indeks WMO · {terms.length}</button>
      <a className="tr-link" href="#/atlas/noc">Po zmroku <ArrowRight size={16}/></a>
    </div>
    {!results.length && !terms.length && <p className="tr-lead" role="status">Nie ma takiego hasła. Spróbuj np. „wał” albo „soczewka”.</p>}
    {results.length > 0 && <section>
      <h2 className="tr-sub" id="tr-sheets" tabIndex={-1}>Plansze</h2>
      <div className="tr-index">
        {results.map(p => <a key={p.key} href={"#/atlas/plansza/" + p.key}>
          <img alt="" src={imageFor(p.key)} width="1536" height="1024" loading="lazy"/>
          <strong>{p.name}</strong><span>{p.label}</span>
        </a>)}
      </div>
    </section>}
    {terms.length > 0 && <section>
      <h2 className="tr-sub" id="tr-terms" tabIndex={-1}>Indeks WMO</h2>
      <div className="tr-terms">
        {terms.map(t => <a className="tr-row" key={t.id} href={"#/atlas/encyclopedia/" + t.id + (integrated ? "/pokaz" : "")}>
          <Thumbnail id={t.id}/><span><strong>{t.name}</strong><small>{t.polish}</small></span><ArrowRight size={18}/>
        </a>)}
      </div>
    </section>}
  </>;
}

function Gallery({ cloud, start }) {
  const [id, select] = useState(start);
  const photo = cloud.images.find(p => p.id === id) || cloud.images[0];
  return <section className="tr-gallery">
    <figure>
      <ZoomImage key={photo.id} src={fieldSource(photo)} alt={photo.note} label={"Powiększ zdjęcie: " + cloud.name} title={cloud.name}/>
      <PhotoCredit className="tr-credit" photo={photo}/>
    </figure>
    <div role="group" aria-label={"Wybierz zdjęcie: " + cloud.name} className="tr-strip">
      {cloud.images.map((image, i) => <button key={image.id} aria-label={"Zdjęcie " + (i + 1) + " z " + cloud.images.length}
        aria-pressed={image === photo} onClick={() => select(image.id)}><img alt="" src={fieldSource(image)}/></button>)}
    </div>
    <div aria-live="polite">
      <h3 className="tr-caption">{cloud.name}</h3>
      <p>{photo.note}</p>
      <p><strong>Spójrz tutaj. </strong>{photo.diagnostic}</p>
    </div>
  </section>;
}

function Compare({ ids, navigate }) {
  const [one, two] = (ids || "").split(",");
  const a = plateFor(one) || plateFor("cumulus");
  const b = plateFor(two) || plateFor(a.pair);
  const pair = [a, b];
  return <>
    <div className="tr-bar"><Back to={"atlas/zestaw/" + a.key + "," + b.key}>Dwie plansze</Back>
      <a className="tr-link" href="#/atlas/spis"><Books size={19}/>Spis</a>
    </div>
    <PageTitle title="Zdjęcia z terenu"><p>Kadry nie mają wspólnej skali. Porównuj kształty i granice chmur.</p></PageTitle>
    <div className="tr-compare">
      {pair.map((p, i) => <div key={i}>
        <select value={p.cloudId} aria-label={i ? "Drugi rodzaj" : "Pierwszy rodzaj"} onChange={e => {
          const values = pair.map(item => item.cloudId);
          values[i] = e.target.value;
          navigate("atlas/compare/" + values.join(","), { replace: true });
        }}>{clouds.map(c => <option key={c.id} value={c.id} disabled={pair[1 - i].cloudId === c.id}>{c.name}</option>)}</select>
        <Gallery key={p.key} cloud={p.cloud} start={p.photo}/>
        <a className="tr-link" href={"#/atlas/plansza/" + p.key}>Obejrzyj ilustrację <ArrowRight size={18}/></a>
      </div>)}
    </div>
  </>;
}

function Term({ term, navigate, ...props }) {
  return <>
    <div className="tr-bar">
      <Back to="atlas/spis">Spis atlasu</Back>
      <Save item={"encyclopedia/" + term.id} {...props}/>
    </div>
    <PageTitle title={term.name} tag={"Indeks WMO / " + term.polish}><p>{term.definition}</p></PageTitle>
    <AtlasStudio mode="term" term={term} onOther={id => navigate("atlas/encyclopedia/" + id)}/>
    {term.genera.length > 0 && <div className="tr-actions"><strong>Występuje w:</strong>
      {term.genera.map(id => <a key={id} href={"#/atlas/plansza/" + plateFor(id).key} className="tr-link">{plateFor(id).cloud.name} <ArrowRight size={16}/></a>)}
    </div>}
  </>;
}

export default function Atlas({ parts, navigate, sketchbook, onSign, query, search, ...props }) {
  const [, view, ids, type] = parts;
  const [gallery, show] = useState(null);
  const onPhoto = (id, start) => show({ cloud: plateFor(id).cloud, start });
  const term = illustratedTerms.find(t => t.id === ids);
  if (view === "spis" || (view === "encyclopedia" && !term)) return <Index {...{ query, search }}/>;
  if (view === "encyclopedia") return <Term {...props} term={term} navigate={navigate}/>;
  if (view === "rysuj") return <AtlasStudio mode="draw" {...{ navigate, sketchbook, onSign }}/>;
  if (view === "noc") return <AtlasStudio mode="night" {...{ ids, navigate }}/>;
  if (view === "loty") return <AtlasStudio mode="flight" {...{ ids, navigate }}/>;
  if (view === "compare") return <Compare ids={ids} navigate={navigate}/>;
  const pair = view === "zestaw";
  const plate = pair ? pairedPlates(ids)[0] : plateFor(ids) || plateFor("incus");
  const route = journeys.find(t => t.pair.includes(plate.key));
  return <div className="tr-atlas">
    <h1 className="sr-only">{pair ? "Porównaj chmury" : "Atlas chmur"}</h1>
    <div className="tr-bar">
      {pair ? <Back to={"atlas/plansza/" + plate.key}>Duża plansza</Back>
        : <a className="tr-link" href="#/atlas/spis"><MagnifyingGlass size={20}/>Spis atlasu</a>}
      {pair ? <a className="tr-link" href="#/atlas/spis"><Books size={20}/>Spis</a>
        : <>
          <a className="tr-link" href={"#/atlas/zestaw/" + plate.key + "," + plate.pair}><ArrowsLeftRight size={20}/>Porównaj</a>
          <Save item={"plansza/" + plate.key} {...props}/>
        </>}
    </div>
    <AtlasStudio mode={pair ? "pair" : "plate"} ids={pair ? ids : plate.key}
      photos={type === "zdjecia"} {...{ navigate, onPhoto }}/>
    {!pair && <div className="tr-actions tr-atlas-extras">
      <a href={"#/atlas/compare/" + plate.cloudId} className="tr-link"><Camera size={19}/>Więcej zdjęć</a>
      {route && <a className="tr-link" href={"#/wyprawa/" + route.id}>Wyprawa: {route.place} <ArrowRight size={17}/></a>}
    </div>}
    {gallery && <Modal title={"Zdjęcia i opis · " + gallery.cloud.name} close={() => show(null)}>
      <Gallery {...gallery}/>
    </Modal>}
  </div>;
}
