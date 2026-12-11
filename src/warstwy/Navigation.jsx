import { ArrowLeft, CaretDown, CaretRight, Info, MapTrifold, SquaresFour } from "@phosphor-icons/react";
import { topics } from "./chapters.js";
import { art } from "./art.js";
import { LessonLink } from "./Study.jsx";
import { Options } from "./Instruments.jsx";
import "./navigation.css";

const covers = {
  "cloud-base": "warstwy-spojrzenia", wind: "warstwy-dolina", "cloud-tops": "warstwy-przekroj",
  "cloud-bands": "plate-sc", temperature: "balon", humidity: "okno",
  "rain-thunder": "deszcz", cape: "plate-incus",
};

function Patch({ image }) {
  return <span className="ws-swatch" aria-hidden="true"><img src={art[image]} alt="" /></span>;
}

export function LayerList({ picked, choose, describe, children }) {
  return <div className="ws-index">
    {children}
    {topics.map(topic => <button type="button" key={topic.id} onClick={() => choose(topic.id)}
      aria-current={picked === topic.id ? "page" : undefined} data-layer-id={topic.id}>
      <Patch image={covers[topic.id]} />
      <span><b>{topic.name}</b>{describe(topic)}</span>
      <CaretRight aria-hidden="true" />
    </button>)}
  </div>;
}

const tools = [
  ["layers/lab", "Balon i klif", "Porównaj wysokość nad ziemią i nad morzem.", "balon"],
  ["layers/wind", "Wiatr z nieba", "Odczytaj kierunek wiatru z ruchu chmur.", "plate-fib"],
  ["layers/metar", "METAR / TAF", "Odczytaj obserwację i prognozę dla lotniska.", "warstwy-dolina"],
  ["layers/hazards", "Zagrożenia", "Rozpoznaj warunki sprzyjające oblodzeniu i burzom.", "plate-incus"],
  ["layers/sounding", "Sondaż i Skew-T", "Zobacz, jak temperatura zmienia się z wysokością.", "warstwy-przekroj"],
  ["learn", "Pełne lekcje", "Wybierz temat albo wróć do przerwanej lektury.", "okno"],
  ["laboratorium", "Laboratorium pogody", "Wywołaj deszcz, tęczę lub halo.", "deszcz"],
];

const twin = (topic, reader) => reader
  ? ["layers/mapa/" + topic.id, "Wróć do Warstw", topic.line, covers[topic.id]]
  : ["layers/decoder/" + topic.id, "Jak czytać Windy", "Odczytaj tę warstwę na mapie i sprawdź swój wniosek.", "warstwy-dolina"];

export function Toolbox({ inline = true, topic, reader = false }) {
  const links = [twin(topic, reader), ["learn/" + topic.route + "/czytaj", "Lekcja do tej warstwy", topic.title, "plate-humilis"], ...tools];
  return <div className="ws-index ws-links">
    {!inline && <p>Ćwiczenia w tym pliku działają bez sieci. Te odnośniki otworzą publiczną wersję Chmurnika w internecie.</p>}
    {links.map(([path, label, subtitle, image]) =>
      <LessonLink key={path} inline={inline} path={path}>
        <Patch image={image} /><span><b>{label}</b><small>{subtitle}</small></span>
      </LessonLink>)}
  </div>;
}

export function LayerBar({ topic, offline, show, reveal, modes, mode, setMode, reader = false, from }) {
  const [path, title] = twin(topic, reader);
  const target = "#/" + path + (from ? "/" + from : "");
  return <div className={"ws-bar" + (!offline ? " ws-nav" : "")}>
    <div className="ws-top">
      {offline && <img className="ws-word" alt="CHMURNIK" src={offline.brand} />}
      <button type="button" className="ws-pick" aria-label={"Wybierz warstwę. Teraz: " + topic.name}
        aria-haspopup="dialog" onClick={() => show("topic")}>
        <Patch image={covers[topic.id]} />
        <span>{!offline && <small>Wybierz warstwę</small>}{topic.name}</span>
        <CaretDown weight="bold" aria-hidden="true" />
      </button>
      {!offline && <a className="ws-twin" href={target}>
        {reader ? <ArrowLeft aria-hidden="true" /> : <MapTrifold aria-hidden="true" weight="duotone" />}{title}
      </a>}
      <button type="button" className="ws-round ws-info" aria-haspopup="dialog"
        aria-label={reveal ? "Objaśnienia i źródła" : "Zasady próby i pomoc"} onClick={() => show(reveal ? "info" : "help")}>
        <Info aria-hidden="true" /><span>{reveal ? "Objaśnienia" : "Zasady"}</span>
      </button>
      <button type="button" className="ws-round ws-menu" aria-label="Pozostałe narzędzia" aria-haspopup="dialog"
        onClick={() => show("more")}><SquaresFour weight="duotone" aria-hidden="true" /><span>Narzędzia</span>
      </button>
    </div>
    <Options title="Jak ćwiczyć?" value={mode} options={modes} set={setMode} className="ws-path" />
  </div>;
}
