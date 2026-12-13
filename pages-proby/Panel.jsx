import { ArrowUpRight } from "@phosphor-icons/react";
import "../src/styles.css";
import "../src/zgrywa.css";
import "../src/field.css";
import "../src/recognition.css";
import "../src/laboratory/legibility.css";
import "../src/laboratory/style.css";
import "../src/laboratory/metar/station.css";
import "../src/sky-atlas/atlas.css";
import "../src/sky-atlas/fieldwork.css";
import { screens } from "./cases.js";
import Atlas from "./Atlas.jsx";
import Height from "./Height.jsx";
import Metar from "./Metar.jsx";
import Photo from "./Photo.jsx";
import "./panels.css";

const examples = { atlas: Atlas, balon: Height, metar: Metar, kadr: Photo };

export default function Panel({ id, view }) {
  const Example = examples[id];
  const screen = screens[id];
  function appLink(event) {
    const href = event.target.closest("a")?.getAttribute("href");
    if (href?.startsWith("#/")) {
      event.preventDefault();
      window.open("/chmurnik/" + href, "_blank", "noopener,noreferrer");
    }
  }
  return <div data-pages="" className={"sample " + view} data-example={id} onClickCapture={appLink}>
    <Example view={view}/>
    <footer className="sample-out">
      <a target="_blank" rel="noreferrer" href={"/chmurnik/#/" + screen.route}>
        {id === "kadr" ? "Porównaj rodzaje w pełnym atlasie" : "Otwórz w Chmurniku"} <ArrowUpRight size={17} />
      </a>
    </footer>
  </div>;
}
