import { ArrowRight } from "@phosphor-icons/react";
import { labArt } from "../art.js";
import { examples } from "./examples.js";
import "./teaching.css";

export default function ReadingExample({ topic, children, write = false, title = "Przykład" }) {
  const { code: [before, part, after], reading, observation, how } = examples[topic];
  const fragment = <strong>{before}<mark>{part}</mark>{after}</strong>;
  const value = <b>{write && observation ? observation : reading}</b>;
  return <div className="met-example">
    <div className="met-example-heading">
      <img alt="" src={labArt("notes")} width="72" height="72" />
      <div>
        <span className="lab-kicker">{title}</span>
        <div className="met-equation">
          {write ? value : fragment}
          <ArrowRight weight="bold" aria-hidden="true" /><span className="sr-only"> czyli </span>
          {write ? fragment : value}
        </div>
      </div>
    </div>
    <p>{children || how}</p>
  </div>;
}
