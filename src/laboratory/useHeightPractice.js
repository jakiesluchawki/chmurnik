import { usePractice } from "./metar/usePractice.js";
import { loadSession, saveSession, sessionKey, updateWorkspace } from "./session.js";

const loadHeight = () => loadSession("wysokosc");

export function useHeightPractice() {
  return usePractice(sessionKey("wysokosc"), loadHeight, saveSession, updateWorkspace);
}
