import React, { useState } from "react";
import { MagnifyingGlassMinus, MagnifyingGlassPlus } from "@phosphor-icons/react";
import { licenseLink } from "./observations.js";

const photoFiles = import.meta.env?.MODE
  ? import.meta.glob("./art/lab-sky-*.jpg", { eager: true, import: "default", query: "?url" })
  : {};

const localFiles = import.meta.env?.MODE
  ? import.meta.glob("./cechy/teren/lab-przyklad-*.{webp,jpg}", { eager: true, import: "default", query: "?url" })
  : {};

export function fieldSource(photo) {
  if (photo.local) return localFiles["./cechy/teren/lab-przyklad-" + photo.local + "." + (photo.format || "webp")];
  return photo.src ? (import.meta.env?.BASE_URL || "/") + photo.src : photoFiles["./art/lab-sky-" + photo.file + ".jpg"];
}

export function PhotoCredit({ photo, original = true, className }) {
  const license = licenseLink(photo.license);
  return <figcaption className={className}>
    {original ? <a href={photo.page} className="felt-source" target="_blank" rel="noreferrer"
      aria-label={"Oryginał zdjęcia: " + photo.author}>Fot. {photo.author}</a> : <span>Fot. {photo.author}</span>}
    {photo.site && <a className="felt-source" href={photo.site} target="_blank" rel="noreferrer">Strona autora</a>}
    {license ? <a href={license} className="felt-source" target="_blank" rel="noreferrer">{photo.license}</a> : <span>{photo.license}</span>}
  </figcaption>;
}

export function FieldPhoto({ photo, description, onReady, zoom }) {
  const [failed, setFailed] = useState(false);
  const source = fieldSource(photo);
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
    <PhotoCredit photo={photo} original={!description} />
  </figure>;
}
