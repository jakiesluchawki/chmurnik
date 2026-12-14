import { ArrowRight, ArrowUpRight, Check, CheckCircle, Compass } from "@phosphor-icons/react";
import { findTrip, journeys, stages } from "./routes.js";
import { completed } from "./notes.js";
import { covers, ZoomImage } from "./Shared.jsx";

function State({ progress }) {
  if (!progress) return null;
  if (completed(progress) === 4) return <small><CheckCircle weight="fill" size={16}/> Ukończona</small>;
  return <small>W toku · {stages[progress.stage]}</small>;
}

export default function Home({ journal, update }) {
  const trip = findTrip(journal.active);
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
        <ZoomImage key={trip.id} src={covers[trip.id]} alt={trip.alt} label={"Powiększ panoramę: " + trip.place} title={trip.place} />
      </div>
    </section>
    <section className="tr-destinations" aria-labelledby="tr-where">
      <h2 id="tr-where">Dokąd teraz?</h2>
      <div role="group" aria-labelledby="tr-where">
        {journeys.map(t => <button key={t.id} aria-pressed={t.id === trip.id}
          onClick={() => select(t.id)}>
          <span className="tr-thumb">
            <img src={covers[t.id]} alt=""/>
            {t.id === trip.id && <i><Check weight="bold" size={16} /></i>}
          </span>
          <span><strong>{t.place}</strong><State progress={journal.trips[t.id]}/></span>
        </button>)}
      </div>
    </section>
    <div className="tr-home-end">
      <a className="tr-link" href="#/atlas">Wolę samodzielnie przeglądać Atlas <ArrowRight size={18}/></a>
      <a className="tr-link" href="../" target="_blank" rel="noreferrer">Poprzednie próby <ArrowUpRight size={17}/></a>
    </div>
  </div>;
}
