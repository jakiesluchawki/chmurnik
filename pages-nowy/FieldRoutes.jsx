import { useState } from "react";
import Home from "../pages-proby/teren/Home.jsx";
import Journey from "../pages-proby/teren/Journey.jsx";
import { Index } from "../pages-proby/teren/Atlas.jsx";
import { Experiment } from "../pages-proby/teren/Workshop.jsx";
import { learningModules } from "../src/data/learning.js";
import { journeys, tripFor } from "./journeys.js";
import { tripReading } from "./catalog.js";
import { landscapes, useFieldBook, Logbook } from "./FieldBook.jsx";
import { Explore, Course, Review, Lab, Station } from "./Discover.jsx";
import { readSketchbook, recordSketchbook } from "./sketchbook.js";

// Keep the book alive when switching between the native reader, its
// atlas dialogs and a trip. A failed write must not lose in-memory work.
export function useFieldRoutes(route) {
  const parts = route.split("/");
  const [area, view, payload] = parts;
  const trip = area === "wyprawa" && tripFor(view);
  const book = useFieldBook(trip);
  const [query, search] = useState("");
  const [sketchbook, setSketchbook] = useState(readSketchbook);
  const onSign = next => setSketchbook({ ...next, savedInTab: recordSketchbook(next) });
  const experiment = area === "pracownia" && ["balon", "kadr"].includes(view);

  function page({ day, reading, recognize, stats, navigate, placement, quiz, photo }) {
    if (trip) return <Journey key={trip.id} trip={trip} {...book} routes={journeys} reading={tripReading[trip.index]}/>;
    if (area === "wyprawy") return <Home {...book} routes={journeys} art={landscapes}>
      <Explore today={day} reading={reading} recognize={recognize}/>
    </Home>;
    if (area === "notes" || route === "metar/korekta") return <Logbook {...{ parts, navigate, sketchbook, reading }}/>;
    if (area === "metar") return <Station group={view === "grupa" ? payload : undefined}
      onGroup={id => navigate("metar/grupa/" + id, { replace: true })}/>;
    if (area === "atlas" && view === "spis") return <Index query={query} search={search} integrated/>;
    if (area === "pracownia" && view === "kadr") return photo;
    if (area === "pracownia") return experiment ? <Experiment key={view} name={view}/> : <Lab filter={view}/>;
    if (route === "learn/powtorki") return <Review {...{ stats, reading, navigate, recognize, quiz }}/>;
    if (area === "learn" && view !== "spojrzenia" && !learningModules.some(module => module.id === view)) {
      return <Course {...{ reading, placement, recognize }}/>;
    }
    return null;
  }
  return { parts, trip, book, sketchbook, onSign, page, experiment };
}
