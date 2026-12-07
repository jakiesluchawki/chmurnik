import React, { useState } from "react";
import { Check, ArrowCounterClockwise, Plus } from "@phosphor-icons/react";
import { controlDisplay, readVariants, variantResult, writeVariants } from "./variants.mjs";

export function VariantPair({ id, fields, visible = () => fields, initial, input, onRestore, children }) {
  const [pair, setPair] = useState(() => readVariants(id, fields, initial));
  const [durable, setDurable] = useState(true);
  const same = sample => sample && visible(input).every(({ key }) => sample[key] === input[key]);
  const duplicate = pair.some(same);
  function save(slot) {
    if (duplicate) return;
    const updated = pair.map((old, i) => i === slot ? { ...input } : old);
    setDurable(writeVariants(id, updated));
    setPair(updated);
  }
  return <section className="learning-comparisons" aria-label="Porównanie własnych wariantów">
    <div className="variant-title">
      <h2>Własne próby</h2>
      <button onClick={() => onRestore({ ...initial })}><ArrowCounterClockwise />Ustawienia początkowe</button>
    </div>
    <div className="variant-slots">
      {pair.map((sample, i) => {
        const letter = i ? "B" : "A";
        const selected = same(sample);
        const result = sample && !children && variantResult(id, sample);
        return <article key={letter}>
          <div className="variant-actions">
            <button aria-disabled={!!duplicate} onClick={() => save(i)}>
              {selected ? <Check /> : <Plus />}{selected ? "Zapisano " : sample ? "Zastąp " : "Zapisz "}{letter}
            </button>
            {sample && <button onClick={() => onRestore({ ...sample })}>Odtwórz {letter}</button>}
          </div>
          {sample && (!children || !pair.every(Boolean)) && <dl>
            {visible(sample).map(field => <div key={field.key}>
              <dt>{field.label}</dt>
              <dd>{field.format ? field.format(sample[field.key]) : controlDisplay(field, sample[field.key])}</dd>
            </div>)}
          </dl>}
          {result && <p>{result}</p>}
        </article>;
      })}
    </div>
    <p role="status">{!durable ? "Przeglądarka zablokowała zapis. Próby zostaną tylko do przeładowania strony." :
      pair.every(Boolean) ? "Oba zestawy są zapisane w tej karcie. Możesz do nich wrócić po zmianie trybu." :
        pair.some(Boolean) ? "Zmień jeden warunek i zapisz drugą próbę." :
          "Zapisz dwa różne zestawy warunków. Zostaną w tej karcie po zmianie trybu."}</p>
    {children && pair.every(Boolean) && children(pair[0], pair[1])}
  </section>;
}
