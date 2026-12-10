import React, { useState } from "react";
import { MagnifyingGlassMinus, MagnifyingGlassPlus } from "@phosphor-icons/react";
import { licenseLink } from "./observations.js";

const photoFiles = import.meta.env?.BASE_URL === "/chmurnik/" || import.meta.env?.MODE === "testflight"
  ? import.meta.glob("./art/lab-sky-*.jpg", { eager: true, import: "default", query: "?url" })
  : {};

export function FieldPhoto({ photo, description, onReady, zoom }) {
  const [failed, setFailed] = useState(false);
  const original = !description;
  const license = licenseLink(photo.license);
  const source = photo.src ? (import.meta.env?.BASE_URL || "/") + photo.src : photoFiles["./art/lab-sky-" + photo.file + ".jpg"];
  const image = <img alt={description || photo.alt || photo.note} src={source} width={photo.width} height={photo.height}
    onLoad={() => onReady?.(true)} onError={() => { setFailed(true); onReady?.(false); }} />;
  return <figure className="felt-photo">
    {failed ? <div className="felt-missing">
      <span role="alert">Nie udało się otworzyć zdjęcia. Bez sieci możesz korzystać z wcześniej pobranych zdjęć.</span>
      <button onClick={() => setFailed(false)}>Spróbuj ponownie</button>
    </div> : zoom ? <button type="button" className="felt-photo-zoom" aria-label={zoom.label} onClick={zoom.toggle}>
      {image}
      {zoom.enlarged ? <MagnifyingGlassMinus aria-hidden="true" /> : <MagnifyingGlassPlus aria-hidden="true" />}
    </button> : image}
    <figcaption>
      {original ? <a href={photo.page} className="felt-source" target="_blank" rel="noreferrer"
        aria-label={"Oryginał zdjęcia: " + photo.author}>Fot. {photo.author}</a> : <span>Fot. {photo.author}</span>}
      {license ? <a href={license} className="felt-source" target="_blank" rel="noreferrer">{photo.license}</a> : <span>{photo.license}</span>}
    </figcaption>
  </figure>;
}
