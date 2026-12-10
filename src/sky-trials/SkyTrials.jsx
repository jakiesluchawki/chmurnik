import React from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import { Heading, trialPath } from "./Elements.jsx";
import { PhotoPractice } from "./PhotoPractice.jsx";
import { WindowPractice } from "./WindowPractice.jsx";
import { RainPractice } from "./RainPractice.jsx";
import "./trials.css";

const covers = import.meta.env?.BASE_URL === "/chmurnik/" || import.meta.env?.MODE === "testflight"
  ? import.meta.glob("./lab-*.webp", { eager: true, import: "default", query: "?url" })
  : {};
const paths = [
  { id: "kadr", title: "Szkoła patrzenia", medium: "Na zdjęciu", activity: PhotoPractice,
    invitation: "Gdzie kończy się jedna chmura, a zaczyna druga? Obejrzyj trzy zdjęcia pod lupą." },
  { id: "okno", title: "90 sekund pod niebem", medium: "Za oknem", activity: WindowPractice,
    invitation: "Wybierz kawałek nieba. Spójrz na niego dwa razy i zapisz, co się zmieniło." },
  { id: "deszcz", title: "Smuga nad górami", medium: "W laboratorium", activity: RainPractice,
    invitation: "Z chmury nad doliną spadają krople. Czy na dole przyda się parasol?" },
].map(item => ({ ...item, cover: covers["./lab-" + item.id + ".webp"] }));

export default function SkyTrials({ trial, navigate }) {
  const subject = paths.find(item => item.id === trial);
  return <main className="sky-trials" data-trial={subject?.id}>
    <nav className="sky-mast" aria-label="Nawigacja ćwiczeń">
      {subject ? <a href={trialPath}><ArrowLeft size={18} aria-hidden="true" />Trzy spojrzenia</a>
        : <a className="sky-brand" href="#/home">
          <img alt="Chmurnik, strona główna" src={import.meta.env.BASE_URL + "brand/chmurnik-wordmark.png"} />
        </a>}
      {subject ? <span>{subject.title}</span> : <button onClick={() => navigate("learn")}>
        Wszystkie lekcje <ArrowRight size={17} aria-hidden="true" />
      </button>}
    </nav>
    {subject ? <subject.activity cover={subject.cover} navigate={navigate} /> : <>
      <Heading label="Nauka w praktyce">Trzy spojrzenia na niebo</Heading>
      <section className="sky-shelf" aria-label="Wybierz ćwiczenie">
        {paths.map(path => <a key={path.id} href={trialPath + "/" + path.id}>
          <div className="sky-poster"><img src={path.cover} width="1536" height="1024" alt="" /></div>
          <div className="sky-blurb">
            <span>{path.medium}<ArrowRight className="sky-pointer" size={23} aria-hidden="true" /></span>
            <h2>{path.title}</h2>
            <p>{path.invitation}</p>
          </div>
        </a>)}
      </section>
      <p className="sky-foot">Zacznij, gdzie chcesz. Tylko do drugiego ćwiczenia potrzebujesz widoku na niebo.</p>
    </>}
  </main>;
}
