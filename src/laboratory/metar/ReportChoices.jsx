import { useId } from "react";

// WebKit stops at the ends. Keep the native action between adjacent choices,
// and wrap only at the two boundaries of this group.
function navigateChoice(event) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const { key, currentTarget: input } = event;
  if (key === "Enter") {
    event.preventDefault();
    input.click();
    return;
  }
  const back = key === "ArrowLeft" || key === "ArrowUp";
  const forward = key === "ArrowRight" || key === "ArrowDown";
  if (!back && !forward && key !== "Home" && key !== "End") return;
  const radios = input.closest("[role=radiogroup]").querySelectorAll('input[type="radio"]');
  const first = radios[0], last = radios[radios.length - 1];
  if ((back && input !== first) || (forward && input !== last)) return;
  const target = back || key === "End" ? last : first;
  event.preventDefault();
  target.focus();
  target.click();
}

export function Choice({ name, value, checked, onChange, ink, children }) {
  return <label className="met-choice" data-checked={checked} data-ink={ink}>
    <input type="radio" name={name} value={value} checked={checked}
      onChange={event => onChange(value, event.nativeEvent.detail === 0)} onKeyDown={navigateChoice} />
    {children ?? value}
  </label>;
}

export default function ReportChoices({ label, codes, selectable = codes, selected, onChange }) {
  const name = useId();
  return <div className="met-tokens" role="radiogroup" aria-label={label}>
    {codes.map(code => selectable.includes(code)
      ? <Choice key={code} name={name} value={code} checked={selected === code} onChange={onChange} />
      : <span className="det-print" key={code}>{code}</span>)}
  </div>;
}
