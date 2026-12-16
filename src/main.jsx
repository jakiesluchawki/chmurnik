import React from "react";
import { createRoot } from "react-dom/client";
import { Capacitor } from "@capacitor/core";
import { SplashScreen } from "@capacitor/splash-screen";
import { StatusBar, Style } from "@capacitor/status-bar";
import { App, previewLabel } from "./App.jsx";
import { isMacWorkspace } from "./lib/native-workspace.js";
import "./styles.css";
import "./zgrywa.css";
import "./field.css";
import "./recognition.css";
import "./laboratory/legibility.css";
import "./laboratory/profile.css";
import "./laboratory/links.css";
import "./laboratory/nomenclature.css";
import "./laboratory/observer.css";

const isNative = Capacitor.isNativePlatform();
const Field = (import.meta.env.MODE === "native" || import.meta.env.MODE === "testflight")
  ? React.lazy(() => import("../pages-nowy/NativeField.jsx")) : null;
if (previewLabel) document.title = "CHMURNIK · " + previewLabel + " | Atlas chmur i atmosfery";

if (isNative || import.meta.env.VITE_QA_NATIVE_LAYOUT === "1") {
  document.documentElement.classList.add("native-ios");
}
if (isNative && isMacWorkspace()) document.documentElement.classList.add("native-mac");
if (isNative && !isMacWorkspace()) {
  StatusBar.setOverlaysWebView({ overlay: true }).catch(() => {});
  StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <React.Suspense fallback={<p role="status">Otwieram Chmurnika…</p>}>
      <App Field={Field} />
    </React.Suspense>
  </React.StrictMode>,
);

if (isNative) {
  const dismiss = () => requestAnimationFrame(() => {
    SplashScreen.hide({ fadeOutDuration: 320 }).catch(() => {});
  });
  if (document.readyState === "complete") dismiss();
  else window.addEventListener("load", dismiss, { once: true });
} else if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}service-worker.js`)
      .then((registration) => {
        const announce = () => window.dispatchEvent(new CustomEvent("chmurnik:update-ready", {
          detail: registration,
        }));
        if (registration.waiting) announce();
        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          installing?.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) announce();
          });
        });
      })
      .catch(() => {});

    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (window.__chmurnikReloadAfterUpdate) window.location.reload();
    });
  });
}
