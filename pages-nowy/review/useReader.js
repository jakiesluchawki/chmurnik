import { useLayoutEffect, useState } from "react";
import { initialReader, offerReport } from "./handoff.js";
import { reopenReader } from "./reader.js";
import { metarExamples, tafExamples } from "../../src/data/field-practice.js";
import { decodeAviationReport } from "../../src/lib/taf-reader.js";

export function useReader(panel) {
  const [start] = useState(() => reopenReader(initialReader(), [...metarExamples, ...tafExamples], decodeAviationReport));
  const [text, edit] = useState(start.text);
  const [example, setExample] = useState(start.example);
  const [result, setResult] = useState(start.result);
  const [error, setError] = useState(start.error);
  const [segment, select] = useState(start.segment);
  const [token, setToken] = useState(start.token);
  function setSegment(index) {
    select(index);
    if (index !== segment) setToken(0);
  }
  function setText(value) {
    edit(value);
    select(0);
    setToken(0);
  }
  useLayoutEffect(() => offerReport({
    text, example: Boolean(example), opened: Boolean(result || error), panel, segment, token,
  }), [text, example, result, error, panel, segment, token]);

  return { text, setText, example, setExample, result, setResult, error, setError,
    cursor: { segment, setSegment, token, setToken } };
}
