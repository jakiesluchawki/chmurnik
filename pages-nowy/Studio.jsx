import { useContext } from "react";
import { ArrowRight, Books, Compass } from "@phosphor-icons/react";
import AtlasStudio from "../src/sky-atlas/AtlasStudio.jsx";
import { plateFor } from "../src/sky-atlas/plates.js";
import { Save } from "../pages-proby/teren/Shared.jsx";
import { FieldBook } from "./FieldBook.jsx";
import { tripForPlate } from "./journeys.js";

export default function Studio(props) {
  const book = useContext(FieldBook);
  if (props.mode === "term") return <>
    <div className="nw-marker"><Save item={"encyclopedia/" + props.term.id} {...book}/></div>
    <AtlasStudio {...props}/>
  </>;
  if (props.mode !== "plate") return <AtlasStudio {...props}/>;
  const plate = plateFor(props.ids) || plateFor("cumulus");
  const trip = tripForPlate(plate.cloudId);
  return <>
    <div className="nw-marker">
      <a className="tr-link" href="#/atlas/spis"><Books size={21}/> Spis plansz</a>
      {trip && <a className="tr-link nw-related" href={"#/wyprawa/" + trip.id} aria-label={"Wyprawa: " + trip.place}>
        <Compass size={21}/> <span>Wyprawa<span>: {trip.place}</span></span> <ArrowRight size={17}/>
      </a>}
      <Save item={"plansza/" + plate.key} {...book}/>
    </div>
    <AtlasStudio {...props}/>
  </>;
}
