import { useId } from "react";
import {
  ArrowsVertical, Camera, Cloud, Eye, MapTrifold, Mountains, Wind as WindIcon,
} from "@phosphor-icons/react";
import { Board, Gauge, Options, Readout, useDrag } from "./Instruments.jsx";
import {
  sites, pressures, groundPath, aboveGround, altitudeY, nearestPoint, dragAltitude,
  windReading, standardBase, cloudReading, cloudRelation, topsReading, m, kt, pressureName,
} from "./model.js";
import { art } from "./art.js";

const {
  "warstwy-dolina": valley,
  "warstwy-przekroj": profile,
  "warstwy-spojrzenia": lenses,
  "plate-st": texture,
  "pulap": cloud,
} = art;

const xp = x => 100 * x / 1983 + "%";
const yp = h => 100 * altitudeY(h) / 793 + "%";
const lensCopy = [
  "Filcowa ilustracja. Nad pasem lotniska widać jednolity, szary spód chmury. Wzgórza znikają w szarości.",
  "Filcowa ilustracja. Widać bliski słupek szlaku. Drzewa dalej na przełęczy nikną w mlecznej bieli.",
  "Filcowa ilustracja. Ponad jasną warstwą w dolinie widać tylko najwyższe szczyty i niebieskie niebo.",
];

function Map({ s, update, lock = false, camera = false }) {
  const spot = sites[s.place];
  const lens = camera && s.camera;
  const choose = place => update({ place });
  const drag = useDrag(x => choose(nearestPoint(x * 1983)));
  const switching = camera && <button className="ws-switch" type="button" onClick={() => update({ camera: !s.camera })}>
    {lens ? <MapTrifold aria-hidden="true" /> : <Camera aria-hidden="true" />}
    {lens ? "Mapa" : "Widok"}</button>;
  return <div className="ws-view">
    <div className="ws-valley" data-touch={!lock && !lens || undefined}
      {...(!lock && !lens ? drag : {})}>
      {lens ?
        <div className="ws-lens" key={s.place}>
          <img src={lenses} draggable="false" alt={lensCopy[s.place]}
            style={{ "--ws-frame": (-s.place * 100 / 3) + "%" }} />
        </div> :
        <>
          <img src={valley} alt="Mapa z góry. Od lewej: lotnisko przy rzece, przełęcz i skalista grań."
            className="ws-sheet" draggable="false" />
          <div className="ws-trail" aria-hidden="true" />
          {sites.map((site, i) => <i key={site.name} className="ws-dot" style={{ left: xp(site.x) }} aria-hidden="true">
            {!lock && <span>{i + 1}</span>}</i>)}
          <i className="ws-bead" style={{ left: xp(spot.x) }} aria-hidden="true" />
        </>}
      <div className="ws-mapkey" aria-hidden="true">
        {lens ? "Widok " + ["z lotniska", "z przełęczy", "z grani"][s.place] : "Z góry"}
      </div>
      {switching}
      {lock && <span className="ws-maplock">{spot.name} · {m(spot.ground)} n.p.m.</span>}
    </div>
    {!lock && <Options title="Miejsce i wysokość nad poziomem morza" className="ws-sites" value={s.place}
      set={choose} options={sites.map(({ name, ground }, i) => [
        i, <>{name}<small>{m(ground)} n.p.m.</small></>, name + ", " + ground + " metrów nad poziomem morza",
      ])} />}
  </div>;
}

function Blank({ air, path, wool }) {
  return <defs>
    <path d={groundPath} id={path} />
    <clipPath id={air}><path d={aboveGround} /></clipPath>
    <pattern id={wool} width="1983" height="760" patternUnits="userSpaceOnUse">
      <image href={texture} width="1983" height="1230" preserveAspectRatio="none" />
    </pattern>
  </defs>;
}

function Grip({ value, min, max, step, set }) {
  const events = useDrag((_, __, start, event) => {
    start.height ??= event.currentTarget.parentElement.getBoundingClientRect().height;
    start.altitude ??= value;
    if (Math.abs(event.clientY - start.y) < 3 && !start.moved) return;
    start.moved = true;
    set(dragAltitude(start.altitude, event.clientY - start.y, start.height, min, max, step));
  }, true);
  return <span data-grip className="ws-grip" style={{ top: yp(value) }} aria-hidden="true" {...events}>
    <ArrowsVertical weight="bold" />
  </span>;
}

export function Profile({ named, spot, decks = [], wind, mark, bracket, unit, choose, grip, select, selection }) {
  const id = "warstwy-" + useId().replace(/[^a-z0-9]/gi, "");
  const air = id + "-air", path = id + "-path", wool = id + "-wool";
  const x = spot.x, bottom = spot.ground;
  const below = mark < bottom;
  const small = Math.abs(mark - bottom) < 280;
  const row = { "--ws-x": xp(x), "--ws-from": yp(Math.max(mark, bottom)), "--ws-to": yp(Math.min(mark, bottom)) };
  const drag = useDrag(p => choose?.(nearestPoint(p * 1983)));
  return <><div className="ws-profile" role="img" aria-label={named}
    data-touch={!!choose || undefined} {...(choose ? drag : {})}>
    <img className="ws-sheet" draggable="false" src={profile} alt="" />
    <svg viewBox="0 0 1983 793" preserveAspectRatio="none" aria-hidden="true" className="ws-drawing">
      <Blank {...{ air, path, wool }} />
      {wind && !wind.surface && <path d={"M0 " + altitudeY(wind.height) + " H1983"} className="ws-hidden" />}
      <g clipPath={"url(#" + air + ")"}>
        {decks.map(([floor, roof]) => <g key={floor}>
          <rect y={altitudeY(roof)} width="1983" height={altitudeY(floor) - altitudeY(roof)}
            fill={"url(#" + wool + ")"} />
          <path d={"M0 " + altitudeY(floor) + "H1983 M0 " + altitudeY(roof) + "H1983"} className="ws-deck-edge" />
          <path d={"M0 " + altitudeY(floor) + "H1983 M0 " + altitudeY(roof) + "H1983"} className="ws-deck-stitch" />
        </g>)}
        {select && ["low","gap","top"].map((key,i) => {
          const [floor,roof] = [decks[0], [decks[0][1],decks[1][0]], decks[1]][i];
          return <rect key={key} className="ws-region" data-region={key} data-chosen={selection===key}
            x="0" y={altitudeY(roof)} width="1983" height={altitudeY(floor)-altitudeY(roof)}
            onClick={() => select(key)} />;
        })}
        {wind && <>
          {["ws-wire", "ws-yarn"].map(cls => wind.surface
            ? <use key={cls} href={"#" + path} className={cls} transform="translate(0 -1.2857)" />
            : <path key={cls} d={"M0 " + altitudeY(wind.height) + "H1983"} className={cls} />)}
        </>}
      </g>
    </svg>
    <div className="ws-caption" aria-hidden="true"><span>Przekrój</span><strong>{unit}</strong></div>
    <div className={"ws-pointer" + (below ? " down" : "") + (wind && below ? " rock" : "") + (small ? " short" : "")}
      style={row} aria-hidden="true">
      <span className="ws-spot" />
      {!small && <span className="ws-end" />}
      {bracket && <span className={"ws-distance" + (x > 1450 ? " left" : "")}>{bracket}</span>}
    </div>
    {grip && <Grip {...grip} />}
  </div>
  <p className="ws-profile-key" aria-hidden="true">{unit}</p></>;
}

export function CloudBase({ s, update, step, free }) {
  const { spot, side, base, top, clearance } = cloudReading(s);
  const lens = base === standardBase;
  const anchored = !free && step === 1;
  const distance = clearance ? m(clearance) : null;
  const control = { value:base, min:300, max:2600, step:20, set:base => update({ base, camera:false }) };
  const who = cloudRelation[side];
  const summary = side === "above" ? m(clearance) + " nad wierzchem" :
    side === "below" ? m(clearance) + " do podstawy" : side === "within" ?
    "Między spodem a wierzchem" : "W miejscu styku z terenem";
  return <Board art={<>
    <Map s={s} update={update} lock={anchored} camera={lens} />
    <Profile spot={spot} decks={[[base, top]]} bracket={distance} grip={free || anchored ? control : null}
      mark={side === "above" ? top : side === "below" ? base : spot.ground}
      unit={base + "–" + m(top) + " n.p.m."}
      choose={anchored ? undefined : place => update({ place })}
      named={"Przekrój. Chmura od " + base + " do " + top + " metrów nad poziomem morza. " + spot.name + ": " + who + "."} />
  </>} tools={(free || anchored) && <>
      <Gauge label="Podstawa" {...control} display={m(s.base) + " n.p.m."}
        handle={cloud} kind="ws-cloud-thumb" />
      {free && <button type="button" className="ws-link" onClick={() => update({ base: standardBase, camera: true })}>
        <Camera aria-hidden="true" />Trzy widoki przy 720 m</button>}
    </>}
    reading={<Readout icon={Eye} title={who}>
      {spot.name} · {summary}
    </Readout>} />;
}

export function Wind({ s, update, step, free }) {
  const wind = windReading(s);
  const { spot, speed, gap, surface, height } = wind;
  const anchored = !free && step === 1;
  const offset = m(Math.abs(gap)) + (gap < 0 ? " pod ziemią" : " nad gruntem");
  const unit = surface ? "10 m nad gruntem" : pressureName(s.level) + " · " + m(height) + " n.p.m.";
  return <Board art={<>
    <Map s={s} update={update} lock={anchored} />
    <Profile {...{ spot, wind, unit }} mark={height} bracket={m(Math.abs(gap))}
      named={"Przekrój, " + unit + ". " + spot.name + ": " + offset + "."}
      choose={anchored ? undefined : place => update({ place })} />
  </>} tools={<>
    <Options title="Wysokość wiatru" value={s.level} set={level => update({ level })}
      options={["surface", ...pressures].map(l => [l, pressureName(l), l === "surface" ? "10 metrów nad gruntem" : l + " hPa"])} />
    {free && <Options title="Dzień w dolinie" value={s.day} set={day => update({ day })}
      options={[[0, "Dzień 1"], [1, "Dzień 2"]]} />}
  </>} reading={<Readout icon={speed === null ? Mountains : WindIcon}
      title={speed === null ? "Brak odczytu" : kt(speed)} extra={speed == null ? "" : "ok. " + Math.round(speed * 1.852) + " km/h"}>
      {spot.name} · {offset}
    </Readout>} />;
}

const byRoof = {
  top: "Górna warstwa", gap: "Prześwit", low: "Dolna warstwa",
};

function DoubleDeck({ decks, selection, update, active }) {
  const [low, high] = decks;
  return <div className="ws-column">
    <div className="ws-column-head">Pion nad lotniskiem · m n.p.m.</div>
    <div className="ws-column-body">
      {["top","gap","low"].map((key,i) => {
        const [from,to] = [high, [low[1], high[0]], low][i];
        const description = <><b>{byRoof[key]}</b><span>{from}–{m(to)}</span></>;
        return active ?
          <button type="button" key={key} className={"ws-slice " + key} onClick={() => update({ selection:key })}
            aria-pressed={key === selection}>{description}</button> :
          <div className={"ws-slice " + key} key={key}>{description}</div>;
      })}
    </div>
  </div>;
}

export function Tops({ s, update, step, free }) {
  const { decks, from, lower, depth, missing, extent } = topsReading(s);
  const same = s.datum === "same";
  const control = { value:s.roof, min:s.pair ? 2100 : 960, max:3300, step:60, set:roof => update({ roof }) };
  const marker = m(lower) + (same ? " n.p.m." : " nad ziemią");
  const label = "Nad lotniskiem: spód " + marker + ", wierzch " + m(s.roof) + " n.p.m.";
  return <Board art={<>
    <Profile spot={sites[0]} decks={decks} unit={"Wierzch · " + m(s.roof) + " n.p.m."} mark={900}
      grip={free || step === 1 ? control : null} selection={s.selection}
      select={s.pair && !free ? selection => update({ selection }) : null}
      named={label + (s.pair ? " Dwie osobne warstwy." : " Jedna warstwa.")} bracket={m(900 - sites[0].ground)} />
    {s.pair ? <DoubleDeck decks={decks} update={update} selection={s.selection} active={!free} /> :
      <div className="ws-measures">
        <p><span>Wierzch</span><b>{m(s.roof)} n.p.m.</b></p>
        <p><span>Spód</span><b>{marker}</b></p>
        <p><span>Lotnisko</span><b>300 m n.p.m.</b></p>
      </div>}
  </>} tools={<>
    {(free || step === 0) && !s.pair && <Options title="Punkt odniesienia podstawy" value={s.datum}
      options={[["different","Od ziemi"], ["same","Od morza"]]} set={datum => update({ datum })} />}
    {(free || step === 1) && <Gauge label="Wierzch" {...control}
      display={m(s.roof) + " n.p.m."} handle={cloud} kind="ws-cloud-thumb" />}
    {free && <Options title="Liczba warstw" value={s.pair} options={[[false,"Jedna"],[true,"Dwie"]]}
      set={pair => update({ pair, datum: "same", roof: pair ? Math.max(2100, s.roof) : s.roof })} />}
  </>} reading={<Readout title={from ? "Dwa różne zera" : m(s.pair && !free ? extent : depth)} icon={Cloud}>
    {from ? "Podstawa od ziemi, wierzch od morza" : s.pair && !free ? "Od spodu dolnej do wierzchu górnej" :
      s.pair ? "Suma grubości · przerwa: " + m(missing) : "Grubość jednej warstwy"}
  </Readout>} />;
}
