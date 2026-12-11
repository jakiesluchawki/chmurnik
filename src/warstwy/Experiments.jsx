import {
  CloudRain, Drop, Lightning, Stack, Thermometer, Eye, EyeSlash,
} from "@phosphor-icons/react";
import { Board, Readout, Gauge, Options, useDrag } from "./Instruments.jsx";
import {
  covered, clamp, humidityReading, temperatureReading, rainReading, rainSeries, hour, storms, pc, mm, celsius, m,
} from "./model.js";
import { art } from "./art.js";

const {
  "balon": balloon,
  "plate-sc": low,
  "plate-fib": high,
  "plate-blank": clear,
  "plate-incus": incus,
  "plate-humilis": little,
  "plate-st": overcast,
  "pulap": cloud,
  "deszcz": rain,
  "warstwy-przekroj": valley,
  "okno": meadow,
} = art;

function Strip({ values, label, title, drag, count, children }) {
  return <div className="ws-skystrip">
    <div className="ws-strip-title">{title}<b>{pc(count * 10)}</b></div>
    <div className="ws-strip" {...drag} data-touch={!!drag || undefined} role="img" aria-label={label}>
      {values.map((picture, i) => <span key={i} data-high={picture === high || undefined} style={{
        backgroundImage: "url(" + picture + ")", backgroundPosition: (i * 100 / 9) + (picture === high ? "% 35%" : "% 7%"),
      }} />)}
      {children}
    </div>
  </div>;
}

export function Bands({ s, update, free }) {
  const { cells, total, common } = covered(s);
  function offsetAt(x) {
    return clamp(Math.round(x * 10 - s.high / 2), 0, 10 - s.high);
  }
  const drag = useDrag(x => update({ offset: offsetAt(x) }));
  const description = list => "Pola od lewej: " + list.map(v => v === low ? "niskie" :
    v === high ? "wysokie" : "wolne").join(", ") + ".";
  const upper = cells.map(c => c.high ? high : clear);
  const lower = cells.map(c => c.low ? low : clear);
  const sky = cells.map(c => c.low ? low : c.high ? high : clear);
  return <Board art={<div className="ws-strips">
    <Strip drag={drag} values={upper} title="Wysokie" count={s.high} label={description(upper)}>
      <div className="ws-hem" aria-hidden="true" style={{ left: pc(s.offset * 10), width: pc(s.high * 10) }} />
    </Strip>
    <Strip values={lower} title="Niskie" count={s.low} label={description(lower)} />
    <Strip values={sky} title="Widok od dołu" count={total} label={description(sky)}>
      {common > 0 && <div className="ws-common" style={{ left: pc(s.offset * 10), width: pc(common * 10) }} />}
    </Strip>
  </div>} tools={<>
    <Gauge label="Położenie wysokich chmur" min={0} max={10 - s.high} value={s.offset}
      display={"Pola " + (s.offset + 1) + "–" + (s.offset + s.high)} handle={cloud} kind="ws-cloud-thumb" set={offset => update({ offset })} />
    {free && <div className="ws-bands-extra">
      <Gauge label="Niskie" min={1} max={9} value={s.low} display={pc(s.low * 10)} set={low => update({ low })} />
      <Gauge label="Wysokie" min={2} max={8} value={s.high} display={pc(s.high * 10)}
        set={high => update({ high, offset: Math.min(s.offset, 10 - high) })} />
    </div>}
  </>} reading={<Readout icon={Stack} title={pc(total * 10)} extra="nieba w chmurach">
    Wspólne pola: {common} z 10 · wolne: {10 - total}
    {common > 0 && <span className="ws-common-label">Kremowa kreska pod wspólnymi polami.</span>}
  </Readout>} />;
}

const tx = t => 22 + t * 4.3;
const ty = h => 86 - h / 1500 * 68;
export function Temperature({ s, update, step, free }) {
  const { temp, profile, difference } = temperatureReading(s);
  const drag = useDrag((_, y, start, event) => {
    start.altitude ??= s.altitude;
    const dy = (event.clientY - start.y) / event.currentTarget.getBoundingClientRect().height;
    const h = start.grip ? start.altitude - dy * 1500 / .68 : (.86 - y) * 1500 / .68;
    update({ altitude: clamp(Math.round(h / 100), 0, 15) * 100 });
  }, true);
  const moving = free || step !== 2;
  const delta = difference ? celsius(Math.abs(difference)) + (difference > 0 ? " cieplej" : " chłodniej") + " niż przy gruncie" :
    "Tak jak przy gruncie";
  return <Board art={<div className="ws-plot-wrap">
    <div className="ws-plot-legend"><span>Metry nad lotniskiem</span><b>Temperatura w °C</b></div>
    <div className="ws-plot" role="img" aria-label={"Profil. " + profile.map(([h,t]) => m(h) + ": " + celsius(t)).join(". ")}
      data-vertical={moving || undefined} {...(moving ? drag : {})}>
      <img className="ws-sheet" src={valley} alt="" draggable="false" />
      <div className="ws-chart-glass" />
      <div className="ws-axes">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {profile.map(([h]) => <path key={h} d={"M19 " + ty(h) + "H96"} className="ws-gridline" />)}
        {[0,4,8,12,16].map(t => <path key={t} d={"M" + tx(t) + " 12 V86"} className="ws-gridline" />)}
        <path className="ws-isotherm" d={"M" + profile.map(([h,t]) => tx(t) + " " + ty(h)).join(" L")} />
        <path className="ws-sample-line" d={"M19 " + ty(s.altitude) + " H" + tx(temp) + " V86"} />
      </svg>
      {profile.map(([h,t]) => <div key={h} aria-hidden="true">
        <b className="ws-y" style={{ top: pc(ty(h)) }}>{h}</b>
        <span className="ws-tick" style={{ top: pc(ty(h)), left: pc(tx(t)) }} />
      </div>)}
      {[0,4,8,12,16].map(t => <b key={t} className="ws-x" style={{ left: pc(tx(t)) }} aria-hidden="true">{t}</b>)}
      <div className="ws-probe" data-grip={moving || undefined} style={{ top: pc(ty(s.altitude)), left: pc(tx(temp)) }} aria-hidden="true">
        <img src={balloon} alt="" draggable="false" />
      </div>
      </div>
    </div>
  </div>} tools={<>
    {moving && <Gauge label="Sonda nad ziemią" min={0} max={1500} step={100} value={s.altitude}
      set={altitude => update({ altitude })} display={m(s.altitude)} handle={balloon} kind="ws-balloon-thumb" />}
    {(free || step === 2) && <Options title="Pora dnia" value={s.period}
      set={period => update({ period })} options={[[0, "Rano"],[1, "W południe"]]} />}
  </>} reading={<Readout icon={Thermometer} title={celsius(temp)} extra={m(s.altitude) + " nad ziemią"}>{delta}</Readout>} />;
}

export function Humidity({ s, update, free }) {
  const { rh, diff, saturated } = humidityReading(s);
  return <Board art={<div className="ws-dew">
    <div className="ws-hygrometer" role="img" aria-label={"Wilgotność względna " + pc(rh)}>
      <img className="ws-sheet" draggable="false" src={meadow} alt="" />
      <div className="ws-dial" aria-hidden="true">
        <svg viewBox="0 0 200 200" fill="none">
          <circle cx="100" cy="100" r="85" stroke="#e9c9b9" strokeWidth="13" />
          <circle cx="100" cy="100" r="85" stroke="#167982" strokeWidth="13" pathLength="100"
            strokeDasharray={rh + " 100"} transform="rotate(-90 100 100)" strokeLinecap="round" />
          <circle cx="100" cy="100" r="85" stroke="#fff9ee" strokeWidth="2" pathLength="100"
            strokeDasharray="1 1" transform="rotate(-90 100 100)" />
        </svg>
        <div><Drop weight="fill" /><strong>{pc(rh)}</strong></div>
      </div>
    </div>
    <div className="ws-tags">
      <p>Temperatura<strong>{celsius(s.temperature)}</strong></p>
      <p>Punkt rosy<strong>{celsius(s.dew)}</strong></p>
    </div>
  </div>} tools={<>
    <Gauge label="Temperatura próbki" min={s.dew} max={26} step={1} value={s.temperature}
      set={temperature => update({ temperature })} display={celsius(s.temperature)} kind="ws-thermal-thumb" />
    {free && <Options title="Próbka powietrza o punkcie rosy" value={s.dew}
      set={dew => update({ dew, temperature: Math.max(s.temperature, dew) })}
      options={[2, 8, 14].map(dew => [dew, "Rosa " + celsius(dew), "Punkt rosy " + dew + " stopni Celsjusza"])} />}
  </>} reading={<Readout icon={Drop} title={saturated ? "Nasycenie" : celsius(diff) + " do nasycenia"}>
    {saturated ? "Granica próby. Nie mierzymy opadu." : "Stałe ciśnienie i zawartość pary w próbce"}
  </Readout>} />;
}

function Witness({ picture, caption, status }) {
  return <div className="ws-witness" key={status}>
    <img alt="" className="ws-sheet" src={picture} draggable="false" />
    <span>{caption}</span><b>{status}</b>
  </div>;
}

export function Rain({ s, update, step, free }) {
  const { sum, from, current } = rainReading(s);
  const series = rainSeries[s.storm];
  const timeControl = step === 2 || free;
  const drag = useDrag(x => update({ end: 12 + Math.round(3 * x) }));
  const view = hour(from) + "–" + hour(s.end);
  return <Board art={<div className="ws-rain">
    <div className="ws-rain-head"><strong>Opad w każdej godzinie</strong><span>mm</span></div>
    <div className="ws-bars" data-touch={timeControl || undefined} {...(timeControl ? drag : {})}
      role="img" aria-label={series.sums.map((v, i) => hour(i + 9) + " do " + hour(i + 10) + ": " + mm(v / 10)).join(". ")}>
      <div className="ws-window" style={{ left: pc((s.end - 12) * 100 / 6) }} aria-hidden="true" />
      {series.sums.map((v, i) => <div key={i} data-active={s.end - 12 <= i && i < s.end - 9} aria-hidden="true">
        <b>{(v / 10).toLocaleString("pl-PL")}</b>
        <i style={{ height: pc(v / 30 * 64) }} />
        <small>{9 + i}<span>–</span>{10 + i}</small>
      </div>)}
    </div>
    {s.gauge && <Witness picture={current ? rain : overcast} caption={"Czujnik o " + hour(s.end)}
      status={current ? "Pada" : "Nie pada"} />}
  </div>} tools={<>
    {timeControl && <Gauge label="Koniec przedziału" min={12} max={15} value={s.end}
      set={end => update({ end })} display={hour(s.end)} kind="ws-clock-thumb" />}
    {(free || step === 1) && <Options title="Dzień pomiaru" value={s.storm}
      set={storm => update({ storm })} options={[[0, "Dzień 1"],[1, "Dzień 2"]]} />}
    {(free || !step) && <Options title="Jakie dane pokazać?" value={s.gauge} set={gauge => update({ gauge })}
      options={[[false, "Tylko suma"],[true,"Dodaj czujnik"]]} />}
  </>} reading={<Readout icon={CloudRain} title={mm(sum)} extra={view}>Dzień {s.storm + 1} · suma z trzech godzin</Readout>} />;
}

// The arrows illustrate the supplied lifting mechanism, not a velocity
// derived from CAPE. The three valleys share the same background scale.
const liftPaths = [
  ["M132 441 Q360 427 622 437 T1040 414"],
  ["M150 431 C670 482 1110 371 1270 294 Q1450 192 1470 95", "M155 330 C556 350 911 319 1103 232 Q1229 175 1280 82"],
  ["M480 451 Q720 452 878 392 Q970 360 998 285"],
];
function Lift({ place }) {
  return <svg className="ws-drawing ws-lift" viewBox="0 0 1983 793" preserveAspectRatio="none" aria-hidden="true">
    {liftPaths[place].map(path => <g key={path}>
      <path d={path} className="ws-lift-edge" />
      <path d={path} className="ws-lift-yarn" />
      <path d={path} className="ws-lift-trace" pathLength="100" />
    </g>)}
    {place > 0 && <path className="ws-arrowhead" d={place === 1 ?
      "M1406 131 L1471 76 L1506 153 M1213 100 L1288 58 L1306 145" :
      "M925 303 L1007 264 L1023 345"} />}
  </svg>;
}

export function Energy({ s, update, step, free }) {
  const selected = storms[s.place];
  const see = s.revealed && (free || step === 2);
  return <Board art={<>
    <div className="ws-energy">
      <div className="ws-energy-scene">
        <div className="ws-hills">
          <img className="ws-sheet" src={valley} alt="" draggable="false" />
          <Lift place={s.place} />
        </div>
        <div className="ws-energy-key"><b>Dolina · {selected.name}</b><span>Podobna wilgotność</span></div>
      </div>
      <div className="ws-tags">
        <p>Energia · CAPE<strong>{selected.cape} J/kg</strong></p>
        <p>Bariera · CIN<strong>{String(selected.cin).replace("-", "−")} J/kg</strong></p>
      </div>
    </div>
    {see && <Witness picture={selected.picture === "tall" ? incus : little}
      caption="Niezależna obserwacja" status={selected.observation} />}
  </>} tools={<>
    {(free || step !== 2) && <Options title="Dolina" value={s.place} set={place => update({ place, revealed: false })}
      options={storms.slice(0, free ? 3 : 2).map((storm, index) => [index,storm.name])} />}
    {(free || step === 2) && <button className="ws-toggle" type="button" aria-expanded={see}
      onClick={() => update({ revealed: !s.revealed })}>
      {see ? <EyeSlash aria-hidden="true" /> : <Eye aria-hidden="true" />}
      {see ? "Ukryj obserwację" : "Pokaż obserwację"}</button>}
  </>} reading={<Readout icon={Lightning} title="Ruch powietrza">{selected.trigger}
    {free && <span className="ws-common-label">Strzałka pokazuje unoszenie, nie jego prędkość.</span>}
  </Readout>} />;
}
