import { useRef, useState } from "react";
import { photoClues } from "./photo-clues.js";

function Detail({ point, src, label, onClick }) {
  return <button type="button" className="atlas-detail" onClick={onClick}
    aria-label={label + " · pokaż na całym zdjęciu"}>
    <span aria-hidden="true">
      <img src={src} alt="" draggable="false"
        style={{ transform: "translate(" + -point.x + "%, " + -point.y + "%)" }} />
    </span>
    {label}
  </button>;
}

export function useAtlasFocus(image, revealed, publicAsset, { scored = true } = {}) {
  const frame = useRef(null);
  const [mark, setMark] = useState(null);
  const [example, setExample] = useState(false);
  const clue = revealed && image && photoClues[image.id];
  const viewing = example && clue;
  const reset = () => { setMark(null); setExample(false); };
  const show = value => {
    setExample(value);
    window.requestAnimationFrame(() => {
      frame.current?.focus({ preventScroll: true });
      frame.current?.scrollIntoView({ block: "center", behavior: "instant" });
    });
  };
  return {
    reset,
    closeExample: () => setExample(false),
    showReference: clue ? () => show(true) : null,
    lens: {
      frame,
      mark: viewing || mark,
      onChange: viewing ? undefined : setMark,
      reference: viewing ? { cue: clue.cue, back: () => show(false), hasMark: !!mark } : undefined,
    },
    comparison: clue && <div className="atlas-evidence" data-pair={!!mark}>
      <div>
        {mark && <Detail src={publicAsset(image.src)} point={mark} label="Twój punkt" onClick={() => show(false)} />}
        <Detail src={publicAsset(image.src)} point={clue} label="Punkt z atlasu" onClick={() => show(true)} />
      </div>
      <p>{clue.cue}</p>
      <small>Wybierz zbliżenie, żeby zobaczyć je w kadrze. {mark && scored && "Położenie punktu nie wpływa na wynik."}</small>
    </div>,
  };
}
