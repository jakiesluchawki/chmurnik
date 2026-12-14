import { LessonSymbol } from "../src/App.jsx";
import { learningModules } from "../src/data/learning.js";
import { labArt } from "../src/laboratory/art.js";

export default function FeltObject({ art, lesson }) {
  return <div className="nw-felt">
    {lesson ? <LessonSymbol module={learningModules.find(m => m.id === lesson)}/>
      : <img alt="" src={labArt(art)} width="104" height="104" loading="lazy"/>}
  </div>;
}
