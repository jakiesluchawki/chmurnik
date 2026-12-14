import { ArrowRight, ArrowUpRight, Check, CheckCircle, Compass } from "@phosphor-icons/react";
import { journeys, stages } from "./routes.js";
import { completed } from "./notes.js";
import { covers, ZoomImage } from "./Shared.jsx";

function State({ progress, compact }) {
  if (!progress) return null;
  if (compact) return <small>{completed(progress) === 4 ? "Ukończona" : "Etap " + (progress.stage + 1) + " z 4"}</small>;
  if (completed(progress) === 4) return <small><CheckCircle weight="fill" size={16}/> Ukończona</small>;
  return <small>W toku · {stages[progress.stage]}</small>;
}

export default function Home({ journal, update, routes = journeys, art = covers, children }) {
  const compact = routes.length > 3;
  const trip = routes.find(t => t.id === journal.active) || routes[0];
  const state = journal.trips[trip.id];
  const finished = state && state.stage === 4;
  const reviewing = state && completed(state) === 4 && !finished;
  function select(id) {
    update(prev => ({ ...prev, active: id }));
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" });
  }
  return <div className="tr-home">
    <section className="tr-cover" aria-label="Wybrana wyprawa">
      <div className="tr-intro" aria-live="polite" aria-atomic="true">
        <p className="tr-kicker"><Compass size={21} weight="duotone"/> Wyprawa 0{trip.index + 1} <span> / </span> {trip.place}</p>
        <h1 className="tr-display">{trip.title}</h1>
        <p className="tr-lead">{trip.intro}</p>
        <a className="tr-btn" href={"#/wyprawa/" + trip.id}>
          {finished ? "Zobacz wnioski" : reviewing ? "Wróć do wyprawy" : state ? "Wznów wyprawę" : "Ruszaj na wyprawę"}<ArrowRight size={21} />
        </a>
        <p className="tr-hint">{state ? (finished ? "Za Tobą oba kadry. Zajrzyj do podsumowania." : "Wracasz do etapu: " + stages[state.stage] + ".")
          : "Dwie ilustracje i trzy zdjęcia z terenu."}</p>
      </div>
      <div className="tr-panorama">
        <ZoomImage key={trip.id} src={art[trip.id]} alt={trip.alt} label={"Powiększ panoramę: " + trip.place} title={trip.place} />
      </div>
    </section>
    <section className="tr-destinations" aria-labelledby="tr-where">
      <h2 id="tr-where">Dokąd teraz?</h2>
      <div role="group" aria-labelledby="tr-where">
        {routes.map(t => <button key={t.id} aria-pressed={t.id === trip.id}
          onClick={() => select(t.id)}>
          <span className="tr-thumb">
            <img src={art[t.id]} alt=""/>
            {(compact ? journal.trips[t.id] && completed(journal.trips[t.id]) === 4 : t.id === trip.id) &&
              <i aria-hidden="true"><Check weight="bold" size={16} /></i>}
          </span>
          <span><strong>{t.place}</strong><State progress={journal.trips[t.id]} compact={compact}/></span>
        </button>)}
      </div>
    </section>
    {children || <div className="tr-home-end">
      <a className="tr-link" href="#/atlas">Wolę samodzielnie przeglądać Atlas <ArrowRight size={18}/></a>
      <a className="tr-link" href="../" target="_blank" rel="noreferrer">Poprzednie próby <ArrowUpRight size={17}/></a>
    </div>}
  </div>;
}
