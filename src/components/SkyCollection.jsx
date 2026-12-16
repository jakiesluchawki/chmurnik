import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CaretDown,
  Check,
  DownloadSimple,
  Heart,
  ImageSquare,
  Notebook,
  Plus,
  ShieldCheck,
  SquaresFour,
  Trash,
  UploadSimple,
  X,
} from "@phosphor-icons/react";
import { clouds } from "../data/clouds.js";
import { compactObservationPhoto } from "../lib/journal.js";
import { localDateKey } from "../lib/daily-cloud.js";
import {
  clearObservationDraft,
  loadObservationDraft,
  saveObservationDraft,
  watchObservationDraft,
} from "../lib/storage.js";
import {
  confirmedGenera,
  MAX_BACKUP_BYTES,
  normalizeObservation,
  observationDraftFields,
  observationFromRecognition,
  observationTitle,
  savedHypothesisMessage,
  parseObservationBackup,
} from "../lib/observations.js";
import {
  deleteObservation,
  downloadFile,
  exportObservations,
  importObservations,
  listObservations,
  observationPhoto,
  pickObservationBackup,
  saveObservation,
  sharePostcard,
} from "../lib/observation-store.js";
import { createObservationPostcard } from "../lib/postcard.js";
import { isMacWorkspace } from "../lib/native-workspace.js";

const asset = (path) => `${import.meta.env.BASE_URL}${path}`;
const dateLabel = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
const statusLabel = (entry) =>
  entry.confirmedCloudId
    ? "Twoje rozpoznanie"
    : entry.hypothesis
      ? "Wynik modelu do sprawdzenia"
      : "Wpis z obserwacji";

export function ObservationPhoto({ entry, className = "", onReady, showNote }) {
  const [photo, setPhoto] = useState(null);
  const [failed, setFailed] = useState(false);
  const callback = useRef(onReady);
  callback.current = onReady;
  useEffect(() => {
    let current = true;
    let resource;
    setPhoto(null);
    setFailed(false);
    observationPhoto(entry)
      .then((value) => {
        resource = value;
        if (current) {
          setPhoto(value?.url || null);
          callback.current?.(value?.url || null);
        } else value?.release();
      })
      .catch(() => {
        if (current) setFailed(true);
      });
    return () => {
      current = false;
      resource?.release();
      callback.current?.(null);
    };
  }, [entry.id, entry.hasPhoto, entry.photoURI]);
  if (photo && !failed)
    return (
      <img
        src={photo}
        className={className}
        alt={`Własne zdjęcie nieba, ${dateLabel(entry.date)}`}
        loading="lazy"
        onError={() => {
          setFailed(true);
          callback.current?.(null);
        }}
      />
    );
  if (!entry.hasPhoto && showNote && entry.evidence?.trim())
    return (
      <span className="sky-photo-placeholder sky-note-card">
        <Notebook size={22} /> <span>{entry.evidence}</span>
      </span>
    );
  return (
    <div className={`sky-photo-placeholder ${className}`}>
      <ImageSquare size={30} weight="light" />
      <span>
        {failed
          ? "Nie można odczytać zdjęcia"
          : entry.hasPhoto
            ? "Wczytuję zdjęcie"
            : "Obserwacja bez zdjęcia"}
      </span>
    </div>
  );
}

function CloudChoice({ label, value, onChange, disabled, notebook }) {
  const selected = clouds.find(cloud => cloud.id === value);
  const title = cloud => cloud ? cloud.name + " · " + cloud.polish : "Nie wiem, jaki to rodzaj";
  return (
    <label>
      {label}
      <span className={notebook ? "sky-choice" : undefined}>
        {notebook && <span aria-hidden="true">{title(selected)} <CaretDown size={16} /></span>}
        <select aria-label={label} value={value || ""} disabled={disabled}
          onChange={event => onChange(event.target.value || null)}>
          <option value="">{title(null)}</option>
          {clouds.map(cloud => (
            <option key={cloud.id} value={cloud.id}>{title(cloud)}</option>
          ))}
        </select>
      </span>
    </label>
  );
}

function ObservationDetail({ entry, onBack, onChange, navigate, notebook }) {
  const candidates = entry.hypothesis?.state === "clear" ? [] : entry.hypothesis?.candidates || [];
  const [form, setForm] = useState(entry);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [showFrame, setShowFrame] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [card, setCard] = useState(null);
  const save = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      await saveObservation(form);
      await onChange();
      setCard(null);
      setNotice(entry.hypothesis ? "Zmiany zapisane. Oryginalny wynik modelu pozostał bez zmian." : "Zmiany zapisane.");
    } catch {
      setNotice(
        "Nie udało się zapisać. Twoje zmiany nadal są w formularzu; sprawdź wolne miejsce.",
      );
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await deleteObservation(entry.id);
      await onChange();
      onBack();
    } catch {
      setNotice("Nie udało się usunąć obserwacji.");
      setBusy(false);
    }
  };
  const prepareCard = async () => {
    setBusy(true);
    setNotice("");
    try {
      setCard(await createObservationPostcard(entry, photoUrl));
    } catch {
      setNotice(
        "Nie udało się przygotować pocztówki. Spróbuj ponownie po wczytaniu zdjęcia.",
      );
    } finally {
      setBusy(false);
    }
  };
  const share = async () => {
    setBusy(true);
    try {
      await sharePostcard(card);
    } catch (error) {
      if (error?.name !== "AbortError")
        setNotice("Nie udało się udostępnić. Możesz spróbować ponownie.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="page field-page sky-detail" data-notebook={notebook ? "" : undefined}>
      <button className="field-back" onClick={onBack}>
        <ArrowLeft size={18} /> Moje niebo
      </button>
      <header className="field-page-heading">
        <span className="eyebrow">
          {dateLabel(entry.date)} · {statusLabel(entry)}
        </span>
        <h1>{observationTitle(entry)}</h1>
      </header>
      {(entry.hasPhoto || !notebook) && <div className={entry.frame ? "sky-original" : undefined}>
        <ObservationPhoto entry={entry} className="sky-detail-photo" onReady={setPhotoUrl} />
        {photoUrl && entry.frame && showFrame && <span className="photo-region-selection" aria-hidden="true" style={{
          left: `${entry.frame.x * 100}%`, top: `${entry.frame.y * 100}%`,
          width: `${entry.frame.width * 100}%`, height: `${entry.frame.height * 100}%`,
        }} />}
      </div>}
      {photoUrl && entry.frame && <button className="field-source" type="button" aria-pressed={showFrame} onClick={() => setShowFrame(value => !value)}>
        {showFrame ? "Ukryj zaznaczenie" : "Pokaż zaznaczenie"}
      </button>}
      {entry.hypothesis && (
        <section className="sky-hypothesis">
          <span className="eyebrow">
            Zapisany wynik analizy
          </span>
          <p>{savedHypothesisMessage(entry.hypothesis)}</p>
          <div>
            {candidates.map((candidate) => (
              <span key={candidate.id}>
                {clouds.find((cloud) => cloud.id === candidate.id)?.name}
              </span>
            ))}
          </div>
          {candidates.length > 0 && <button
            className="field-source"
            onClick={() =>
              navigate(
                `atlas/compare/${candidates.map((candidate) => candidate.id).join(",")}`,
              )
            }
          >
            {candidates.length === 1 ? "Otwórz opis w atlasie" : "Porównaj opisy w atlasie"} <ArrowRight size={16} />
          </button>}
          <details className="photo-technical">
            <summary>Szczegóły zapisanego wyniku</summary>
            <p>Procenty to względne wyniki modelu, nie prawdopodobieństwo poprawnego rozpoznania. Zachowujemy je z chwili analizy; zapisanie obserwacji nie uruchamia jej ponownie.</p>
            {entry.hypothesis.candidates.length > 0 && <dl>
              {entry.hypothesis.candidates.map((candidate) => <div key={candidate.id}>
                <dt>{clouds.find((cloud) => cloud.id === candidate.id)?.name}</dt>
                <dd>{Math.round(candidate.probability * 100)}%</dd>
              </div>)}
            </dl>}
            {entry.hypothesis.family && <p>Etykieta zapisana przy analizie: {entry.hypothesis.family}.</p>}
            <small>Wersja modelu: {entry.hypothesis.modelVersion || "brak informacji"}. Wynik nie służy do oceny bezpieczeństwa lotu ani żeglugi.</small>
          </details>
        </section>
      )}
      <form className="sky-edit-form" onSubmit={save}
        data-pending-observation={busy ||
          ["date", "confirmedCloudId", "location", "evidence", "favorite"].some(key => form[key] !== entry[key]) || undefined}>
        <h2>Twoje rozpoznanie i notatki</h2>
        <p>
          Wybierz nazwę, jeśli potrafisz rozpoznać chmurę. Możesz też zostawić
          obserwację bez rozpoznania.{entry.hypothesis && " Twoje zmiany nie zastąpią zapisanego wyniku modelu."}
        </p>
        <label>Data obserwacji
          <input type="date" required value={form.date} onChange={(event) => {
            const date = event.target.value;
            setForm(current => ({ ...current, date }));
          }} />
        </label>
        <CloudChoice label="Moje rozpoznanie" value={form.confirmedCloudId}
          notebook={notebook} disabled={busy}
          onChange={confirmedCloudId => setForm(current => ({ ...current, confirmedCloudId }))} />
        <label>
          Miejsce (opcjonalnie)
          <input
            value={form.location}
            maxLength={160}
            onChange={(event) => {
              const value = event.target.value;
              setForm((current) => ({ ...current, location: value }));
            }}
            placeholder="np. Gdynia, brzeg morza"
          />
        </label>
        <label>
          Notatka
          <textarea
            value={form.evidence}
            maxLength={4000}
            rows={4}
            onChange={(event) => {
              const value = event.target.value;
              setForm((current) => ({ ...current, evidence: value }));
            }}
            placeholder="Co widać? Co zmieniło się w ciągu kilku minut?"
          />
        </label>
        <label className="sky-checkbox">
          <input
            type="checkbox"
            checked={form.favorite}
            onChange={(event) => {
              const value = event.target.checked;
              setForm((current) => ({ ...current, favorite: value }));
            }}
          />{" "}
          Ulubiona obserwacja
        </label>
        <button
          type="submit"
          className="button button--primary"
          disabled={busy}
        >
          {busy ? "Trwa operacja…" : "Zapisz zmiany"}
          <Check size={18} />
        </button>
      </form>
      {notice && (
        <p className="sky-notice" role="status">
          {notice}
        </p>
      )}
      {entry.hasPhoto && (
        <section className="sky-share">
          <h2>Wyślij kawałek swojego nieba</h2>
          <p>
            Przygotujemy podgląd z zapisanym zdjęciem, datą i opisem rozpoznania.
            Nie dodamy miejsca, prywatnych notatek ani metadanych EXIF.
            Zapisz zmiany w formularzu, zanim przygotujesz pocztówkę.
          </p>
          {card ? (
            <>
              <img src={card} alt="Podgląd pocztówki przed udostępnieniem" />
              <div className="field-action-row">
                <button
                  className="button button--primary"
                  onClick={share}
                  disabled={busy}
                >
                  Udostępnij pocztówkę
                </button>
                <button
                  className="button button--ghost"
                  onClick={() => setCard(null)}
                >
                  Zamknij podgląd
                </button>
              </div>
            </>
          ) : (
            <button
              className="button button--secondary"
              disabled={!photoUrl || busy}
              onClick={prepareCard}
            >
              Zobacz pocztówkę <ArrowRight size={18} />
            </button>
          )}
        </section>
      )}
      <section className="sky-delete">
        {confirmDelete ? (
          <>
            <p>
              Usunąć tę obserwację i jej zdjęcie z kolekcji? Tej operacji nie
              można cofnąć bez własnej kopii.
            </p>
            <button
              className="button button--secondary"
              onClick={() => setConfirmDelete(false)}
            >
              Zachowaj
            </button>
            <button
              className="button button--ghost"
              onClick={remove}
              disabled={busy}
            >
              Usuń tę obserwację
            </button>
          </>
        ) : (
          <button
            className="field-source"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash size={17} /> Usuń obserwację…
          </button>
        )}
      </section>
    </main>
  );
}

function ObservationForm({ onSaved, onCancel, collapsed, notebook }) {
  const [openedDraft] = useState(loadObservationDraft);
  const lastDraft = useRef(openedDraft);
  const [form, setForm] = useState(() => ({
    ...observationFromRecognition(null),
    ...openedDraft,
  }));
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [draftOk, setDraftOk] = useState(true);
  const [discard, setDiscard] = useState(false);
  const [conflict, setConflict] = useState(false);
  const editedCopy = useRef(false);
  // Compare just the validated text fields, never an attachment. Recheck
  // synchronously before writing, even if a storage event hasn't arrived yet.
  const draftChanged = () => notebook && (editedCopy.current ||
    JSON.stringify(lastDraft.current) !== JSON.stringify(loadObservationDraft()));
  useEffect(() => {
    if (!notebook) return;
    const check = () => {
      setConflict(draftChanged());
      setDiscard(false);
    };
    check();
    return watchObservationDraft(check);
  }, [notebook]);
  const hasText = Boolean(form.evidence.trim() || form.location.trim() ||
    form.confirmedCloudId || (form.cloud && form.cloud !== "Nierozpoznana"));
  const hasContent = Boolean(form.photo || hasText);
  // A parked draft can still contain a photo held only in memory.
  const pending = busy || (hasContent && (!draftOk || conflict || Boolean(form.photo)));
  if (collapsed) return pending ? <span hidden data-pending-observation /> : null;
  const edit = (changes) => {
    const next = { ...form, ...changes };
    setForm(next);
    setDiscard(false);
    if (draftChanged()) {
      // The other tab can undo its edit. That does not save our local copy
      // or make it safe to overwrite the shared draft on the next keystroke.
      editedCopy.current = true;
      setConflict(true);
      return;
    }
    // The small text draft is saved on input so even an immediate close is safe.
    const saved = saveObservationDraft(next);
    if (saved && notebook) lastDraft.current = observationDraftFields(next);
    setDraftOk(saved);
    setConflict(false);
  };
  const removeDraft = () => {
    if (notebook && draftChanged() !== conflict) {
      setConflict(!conflict);
      setDiscard(false);
      return;
    }
    if (!discard) return setDiscard(true);
    if (!conflict && !clearObservationDraft()) {
      setNotice("Nie udało się usunąć zapisanego szkicu.");
      return;
    }
    onCancel(false);
  };
  const attach = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    setDiscard(false);
    setNotice("");
    try {
      const photo = await compactObservationPhoto(file);
      setForm((value) => ({ ...value, photo }));
    } catch {
      setNotice(
        "Nie udało się odczytać zdjęcia. Wybierz obraz JPEG, PNG lub WebP.",
      );
    } finally {
      setBusy(false);
    }
  };
  const save = async (event) => {
    event.preventDefault();
    if (busy || !hasContent) return;
    setBusy(true);
    setNotice("");
    try {
      await saveObservation(normalizeObservation({
        ...form, evidence: form.evidence.trim(), location: form.location.trim(),
      }));
      if (!draftChanged()) clearObservationDraft();
      await onSaved(form.id);
    } catch {
      setNotice(
        "Nie udało się zapisać. Formularz został zachowany; sprawdź datę i wolne miejsce.",
      );
      setBusy(false);
    }
  };
  return (
    <form className="sky-edit-form" onSubmit={save} data-pending-observation={pending || undefined}>
      <div className="field-section-label">
        <h2>Nowa obserwacja</h2>
        <button
          type="button"
          className="icon-button"
          disabled={busy}
          onClick={() => { setDiscard(false); onCancel(hasContent); }}
          aria-label="Zamknij formularz"
        >
          <X size={20} />
        </button>
      </div>
      <p>Dodaj zdjęcie lub notatkę. Nazwa chmury nie jest wymagana. Zdjęcie nie jest automatycznie analizowane.</p>
      <label className={notebook ? "sky-attachment" : undefined}>
        {notebook ? <span aria-hidden="true">
          <ImageSquare size={24} /> {form.photo ? "Zmień zdjęcie" : "Dołącz zdjęcie nieba"}
        </span> : "Zdjęcie nieba (opcjonalnie)"}
        <input type="file" accept="image/*" aria-label="Zdjęcie nieba (opcjonalnie)"
          onChange={attach} disabled={busy} />
      </label>
      {form.photo && (
        <div className="sky-attachment-preview">
          <img className="sky-form-photo" src={form.photo} alt="Zdjęcie do zapisania" />
          <button type="button" className="field-source" disabled={busy}
            onClick={() => { setForm(current => ({ ...current, photo: null })); setDiscard(false); }}>
            <X size={16} /> Odłącz zdjęcie
          </button>
        </div>
      )}
      <div className="sky-form-pair">
        <label>
          Data
          <input
            type="date"
            required
            disabled={busy}
            value={form.date}
            onChange={(event) => edit({ date: event.target.value })}
          />
        </label>
        <label>
          Miejsce (opcjonalnie)
          <input
            maxLength={160}
            disabled={busy}
            value={form.location}
            onChange={(event) => edit({ location: event.target.value })}
            placeholder="np. Gdynia"
          />
        </label>
      </div>
      <CloudChoice label="Własne rozpoznanie" value={form.confirmedCloudId}
        notebook={notebook} disabled={busy} onChange={confirmedCloudId => edit({ confirmedCloudId })} />
      <label>
        Notatka
        <textarea
          maxLength={4000}
          disabled={busy}
          value={form.evidence}
          rows={3}
          onChange={(event) => edit({ evidence: event.target.value })}
          placeholder="Opisz kształt chmur, światło albo zmianę, którą udało Ci się zauważyć."
        />
      </label>
      {form.cloud && form.cloud !== "Nierozpoznana" && (
        <p>
          Wcześniejsza wskazówka: {form.cloud}. Potwierdź ją dopiero po
          sprawdzeniu cech.
        </p>
      )}
      {conflict ? <p className="sky-conflict" role="alert">
        Szkic zmienił się w innej karcie. Ta kopia nie zapisuje się automatycznie.
        Możesz zapisać ją osobno przed wyjściem, bez zmieniania tamtego szkicu.
      </p> : draftOk ? <p className="field-safety">
        {hasText ? "Tekst zapisany w lokalnym szkicu." : "Szkic zachowuje tylko tekst."}{" "}
        {form.photo && "Aby zachować zdjęcie, zapisz obserwację przed wyjściem z Dziennika."}
      </p> : <p role="alert">Nie udało się zachować szkicu. Zapisz obserwację przed wyjściem z Dziennika.</p>}
      <button className="button button--primary" type="submit" disabled={busy || !hasContent}>
        {busy ? "Przygotowuję…" : conflict ? "Zapisz jako osobny wpis" : "Zapisz obserwację"}
        <Check size={18} />
      </button>
      {hasContent && <div className="sky-draft-actions">
        <button type="button" className="field-source" disabled={busy} onClick={removeDraft}>
          <Trash size={16} /> {conflict ? (discard ? "Potwierdź odrzucenie kopii" : "Odrzuć tę kopię")
            : discard ? "Potwierdź usunięcie szkicu" : "Usuń szkic"}
        </button>
        {discard && <button type="button" className="field-source" onClick={() => setDiscard(false)}>Anuluj</button>}
      </div>}
      {notice && <p role="alert">{notice}</p>}
    </form>
  );
}

export function SkyCollection({
  navigate,
  selectedId,
  onCapture,
  captureAvailable,
  showNotes,
  notebook,
}) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formMode, setFormMode] = useState(() => loadObservationDraft() ? "open" : "closed");
  const formOpen = formMode === "open";
  const [externalDraft, setExternalDraft] = useState(false);
  const waiting = formMode === "parked" || (formMode === "closed" && externalDraft);
  useEffect(() => {
    if (!notebook || formMode !== "closed") return;
    const check = () => setExternalDraft(Boolean(loadObservationDraft()));
    check();
    return watchObservationDraft(check);
  }, [notebook, formMode]);
  const [favorite, setFavorite] = useState(false);
  const [date, setDate] = useState("");
  const [filter, setFilter] = useState("");
  const [compare, setCompare] = useState(false);
  const [pair, setPair] = useState([]);
  const [limit, setLimit] = useState(36);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [backupParts, setBackupParts] = useState([]);
  const importRef = useRef(null);
  const pairRef = useRef(null);
  useEffect(() => {
    if (pair.length !== 2 || !notebook) return;
    pairRef.current?.focus({ preventScroll: true });
    pairRef.current?.scrollIntoView({ block: "nearest" });
  }, [pair.length, notebook]);
  const refresh = async () => {
    const values = await listObservations();
    setEntries(values);
    setPair(current => current.filter(id => values.some(value => value.id === id)));
    setBackupParts([]);
    setError("");
  };
  const load = async () => {
    setLoading(true);
    try {
      await refresh();
    } catch {
      setError(
        "Nie udało się otworzyć kolekcji. Oryginalny dziennik nie został usunięty. Sprawdź wolne miejsce i spróbuj ponownie.",
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, [selectedId]);
  const entry = entries.find((value) => value.id === selectedId);
  const chosen = pair.map(id => entries.find(value => value.id === id)).filter(Boolean);
  const genera = confirmedGenera(entries);
  const filtered = entries.filter(
    (value) =>
      (!favorite || value.favorite) &&
      (!date || value.date === date) &&
      (filter === "unresolved" ? !value.confirmedCloudId : !filter || value.confirmedCloudId === filter),
  );
  const restoreBackup = async (read) => {
    setBusy(true);
    setNotice("");
    try {
      const text = await read();
      if (text === null) return;
      await importObservations(parseObservationBackup(text));
      await refresh();
      setNotice("Kopia przywrócona. Istniejące wpisy nie zostały nadpisane.");
    } catch (failure) {
      setNotice(
        `Nie przywrócono kopii. ${failure.message || "Sprawdź plik i wolne miejsce."}`,
      );
    } finally {
      setBusy(false);
    }
  };
  const importBackup = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    return restoreBackup(() => {
      if (file.size > MAX_BACKUP_BYTES)
        throw new Error("Kopia ma więcej niż 50 MB. Wybierz pojedynczą część eksportu.");
      return file.text();
    });
  };
  const exportBackup = async () => {
    setBusy(true);
    setNotice("");
    try {
      const result = await exportObservations();
      if (result.parts) {
        setBackupParts(result.parts);
        setNotice(
          "Kopia gotowa. Pobierz wszystkie części poniżej; zawierają zdjęcia, miejsca i notatki.",
        );
      }
    } catch {
      setNotice(
        "Nie udało się przygotować pełnej kopii. Nie usunięto żadnych danych.",
      );
    } finally {
      setBusy(false);
    }
  };
  const toggleFavorite = async (value) => {
    if (busy) return;
    setBusy(true);
    try {
      await saveObservation({ ...value, favorite: !value.favorite });
      await refresh();
    } catch {
      setNotice("Nie udało się zapisać ulubionej obserwacji.");
    } finally {
      setBusy(false);
    }
  };
  const select = (value) => {
    if (!compare) {
      navigate(`journal/${encodeURIComponent(value.id)}`);
      return;
    }
    setPair((current) =>
      current.includes(value.id)
        ? current.filter((id) => id !== value.id)
        : current.length < 2
          ? [...current, value.id]
          : current,
    );
  };
  if (entry)
    return (
      <ObservationDetail
        key={entry.id}
        notebook={notebook}
        entry={entry}
        navigate={navigate}
        onBack={() => navigate("journal")}
        onChange={refresh}
      />
    );
  const startEntry = (
    <button className={notebook && !captureAvailable ? "button button--primary" : "button button--secondary"}
      onClick={() => setFormMode("open")}>
      <Plus size={19} /> {waiting ? "Wróć do szkicu" : "Dodaj wpis"}
    </button>
  );
  const entryActions = (
    <div className="sky-top-actions">
      {captureAvailable && (
        <button className="button button--primary" onClick={onCapture}>
          <Camera size={20} /> Rozpoznaj ze zdjęcia
        </button>
      )}
      {startEntry}
    </div>
  );
  return (
    <main className="page field-page sky-collection" data-notebook={notebook ? "" : undefined}>
      <header className="field-page-heading">
        <span className="eyebrow">Twoje zdjęcia i notatki</span>
        <h1>Moje niebo</h1>
        {showNotes && !formOpen && <a className="field-source" href="#/notes">Notes z wypraw i zakładki <ArrowRight size={17}/></a>}
        {(!notebook || !formOpen) && <p>
          {captureAvailable ? "Zapisuj zdjęcia i porównuj obserwacje. Nazwę możesz dodać później." :
            "Wpisy zostają w tej przeglądarce. Pobierz kopię przed usunięciem danych strony lub zamknięciem okna prywatnego."}
        </p>}
      </header>
      {!formOpen && !loading && !error && (!notebook || entries.length > 0) && entryActions}
      {loading && <p role="status">Otwieram Twoją kolekcję…</p>}
      {error && (
        <div className="sky-notice" role="alert">
          <p>{error}</p>
          <button className="button button--secondary" onClick={load}>
            Spróbuj ponownie
          </button>
        </div>
      )}
      {selectedId && !loading && !entry && (
        <p role="status">
          Nie znaleziono tej obserwacji. Poniżej jest Twoja kolekcja.
        </p>
      )}
      {formMode !== "closed" && !loading && !error && (
        <ObservationForm
          collapsed={!formOpen}
          notebook={notebook}
          onCancel={(keep) => setFormMode(keep ? "parked" : "closed")}
          onSaved={async (id) => {
            setFormMode("closed");
            await refresh();
            navigate(`journal/${encodeURIComponent(id)}`);
          }}
        />
      )}
      {!loading && !error && (
        <>
          {entries.length > 0 && <section className="sky-genera">
            <div>
              <strong>Rodzaje w Twoich obserwacjach</strong>
              <span>{genera.length}/10 · według Twoich rozpoznań</span>
            </div>
            <div className="sky-genus-chips">
              {clouds.map((cloud) => (
                <button
                  key={cloud.id}
                  title={cloud.name}
                  aria-label={`Filtr: ${cloud.name}${genera.includes(cloud.id) ? ", masz obserwację" : ", jeszcze brak"}`}
                  aria-pressed={filter === cloud.id}
                  className={genera.includes(cloud.id) ? "is-collected" : ""}
                  onClick={() => setFilter(filter === cloud.id ? "" : cloud.id)}
                >
                  {cloud.code}
                  {genera.includes(cloud.id) && <Check size={12} />}
                </button>
              ))}
            </div>
            <small>
              Liczymy tylko rodzaje wybrane przez Ciebie.
            </small>
          </section>}
          {entries.length > 0 ? (
            <>
              <div className="sky-filters">
                <button className="button button--secondary" aria-pressed={filter === "unresolved"}
                  onClick={() => setFilter(filter === "unresolved" ? "" : "unresolved")}>
                  Do rozpoznania · {entries.filter(value => !value.confirmedCloudId).length}
                </button>
                <button
                  className="button button--secondary"
                  aria-pressed={favorite}
                  onClick={() => setFavorite(!favorite)}
                >
                  <Heart size={18} weight={favorite ? "fill" : "regular"} />{" "}
                  Ulubione
                </button>
                <label>
                  Data obserwacji
                  <input
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                  />
                </label>
                <button
                  className="button button--secondary"
                  aria-pressed={compare}
                  onClick={() => {
                    setCompare(!compare);
                    setPair([]);
                  }}
                >
                  <SquaresFour size={18} />{" "}
                  {compare ? "Zakończ porównanie" : "Porównaj dwie obserwacje"}
                </button>
              </div>
              {(date || filter || favorite) && (
                <button
                  className="field-source"
                  onClick={() => {
                    setDate("");
                    setFilter("");
                    setFavorite(false);
                  }}
                >
                  Wyczyść filtry
                  {filter
                    ? ` · ${filter === "unresolved" ? "Do rozpoznania" : clouds.find(cloud => cloud.id === filter).name}`
                    : ""}
                  <X size={16} />
                </button>
              )}
              {compare && (
                <section className="sky-pair" ref={pairRef} tabIndex={-1} aria-label="Porównanie obserwacji">
                  <p role="status">
                    {chosen.length < 2
                      ? chosen.length === 1 ? "Wybierz drugą obserwację z kolekcji." : "Wybierz dwie obserwacje z kolekcji."
                      : chosen.every(value => value.hasPhoto)
                        ? "Porównaj kształty chmur i oświetlenie na obu zdjęciach. Obserwacje mogą przedstawiać różne rodzaje chmur."
                        : "Porównaj opisy obu obserwacji. Co się zmieniło w kształcie chmur lub w oświetleniu?"}
                  </p>
                  <div>
                    {chosen.map((value, index) => (
                        <figure key={value.id}>
                          <ObservationPhoto entry={value} showNote={notebook} />
                          <figcaption>
                            {dateLabel(value.date)}
                            <strong>{observationTitle(value)}</strong>
                            <small>{value.location || statusLabel(value)}</small>
                            {notebook && value.evidence && <details>
                              <summary>Cała notatka</summary>
                              <p>{value.evidence}</p>
                            </details>}
                            <button className="field-source" type="button" onClick={() => select(value)}
                              aria-label={`Wyłącz z porównania: ${index + 1}. ${observationTitle(value)}`}>
                              <X size={15} /> Wyłącz z pary
                            </button>
                          </figcaption>
                        </figure>
                    ))}
                  </div>
                </section>
              )}
              <div className="sky-grid">
                {filtered.slice(0, limit).map((value) => (
                  <article
                    className={
                      pair.includes(value.id)
                        ? "sky-card is-selected"
                        : "sky-card"
                    }
                    key={value.id}
                  >
                    <button
                      className="sky-card-main"
                      disabled={compare && chosen.length === 2 && !pair.includes(value.id)}
                      aria-pressed={
                        compare ? pair.includes(value.id) : undefined
                      }
                      onClick={() => select(value)}
                    >
                      <ObservationPhoto entry={value} showNote={notebook} />
                      <span className="sky-card-caption">
                        <small>{dateLabel(value.date)}</small>
                        <strong>{observationTitle(value)}</strong>
                        <span>{statusLabel(value)}</span>
                      </span>
                      {pair.includes(value.id) && (
                        <span className="sky-selected">
                          <Check size={19} />
                        </span>
                      )}
                    </button>
                    <button
                      className="sky-favorite"
                      disabled={busy}
                      onClick={() => toggleFavorite(value)}
                      aria-label={`${value.favorite ? "Usuń z" : "Dodaj do"} ulubionych: ${observationTitle(value)}`}
                      aria-pressed={value.favorite}
                    >
                      <Heart
                        size={19}
                        weight={value.favorite ? "fill" : "regular"}
                      />
                    </button>
                  </article>
                ))}
              </div>
              {filtered.length === 0 && (
                <p className="sky-notice">
                  Brak obserwacji dla tych filtrów. Wyczyść je, żeby zobaczyć
                  całą kolekcję.
                </p>
              )}
              {filtered.length > limit && (
                <button
                  className="button button--secondary"
                  onClick={() => setLimit(limit + 36)}
                >
                  Pokaż kolejne obserwacje
                </button>
              )}
            </>
          ) : !formOpen && (
            <section className="sky-empty">
              <img
                src={notebook || asset("assets/observer-guide-still-life-720.webp")}
                alt=""
              />
              <div>
              <h2>{waiting ? "Czeka na Ciebie szkic" : "Tu pojawią się Twoje obserwacje"}</h2>
              <p>{waiting
                ? "Zapisz obserwację, żeby dołączyć ją do kolekcji. Zdjęcie nie jest częścią kopii tekstu."
                : "Zacznij od jednego szczegółu. Jak wygląda spód chmury? Co zmieniło się po kilku minutach?"}
              </p>
              {notebook ? (captureAvailable ? entryActions : startEntry) : formMode === "closed" && <button
                className="button button--primary"
                onClick={captureAvailable ? onCapture : () => setFormMode("open")}
              >
                {captureAvailable
                  ? "Rozpoznaj ze zdjęcia"
                  : "Dodaj pierwszą obserwację"}
                <ArrowRight size={18} />
              </button>}
              </div>
            </section>
          )}
          <details className="sky-backups">
            <summary>
              <ShieldCheck size={19} /> Prywatność i kopie kolekcji
            </summary>
            <p>
              Zdjęcia i notatki zapisują się na tym urządzeniu. CHMURNIK nie wysyła
              ich na serwer. Usunięcie aplikacji
              lub danych witryny może usunąć kolekcję, dlatego warto eksportować
              kopię. Systemowe kopie urządzenia zależą od Twoich ustawień.
            </p>
            <p>
              Pełna kopia zawiera zdjęcia, miejsca i prywatne notatki, więc nie
              udostępniaj jej tak jak pocztówki. Jeśli dane przeniesiono ze starego
              dziennika, jego oryginał pozostaje zapisany lokalnie.
            </p>
            <div className="field-action-row">
              <button
                className="button button--secondary"
                disabled={busy || !entries.length}
                onClick={exportBackup}
              >
                <DownloadSimple size={18} />{" "}
                {busy ? "Przygotowuję…" : "Eksportuj kopię"}
              </button>
              <button
                className="button button--secondary"
                disabled={busy}
                onClick={() => isMacWorkspace() ? restoreBackup(pickObservationBackup) : importRef.current?.click()}
              >
                <UploadSimple size={18} /> Importuj kopię
              </button>
              <input
                ref={importRef}
                type="file"
                accept="application/json,.json"
                hidden
                onChange={importBackup}
              />
            </div>
            {backupParts.length > 0 && (
              <div className="sky-backup-parts">
                {backupParts.map((blob, index) => (
                  <button
                    className="field-source"
                    key={index}
                    onClick={() =>
                      downloadFile(
                        blob,
                        `chmurnik-moje-niebo-${localDateKey()}-${index + 1}.json`,
                      )
                    }
                  >
                    Pobierz część {index + 1}/{backupParts.length} ·{" "}
                    {(blob.size / 1_000_000).toFixed(1)} MB
                  </button>
                ))}
              </div>
            )}
          </details>
        </>
      )}
      {notice && (
        <p className="sky-notice" role="status">
          {notice}
        </p>
      )}
    </main>
  );
}
