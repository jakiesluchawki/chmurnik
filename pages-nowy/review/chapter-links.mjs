// The bilingual readers include the current chapter in exercise links.
// The standard bookmark still applies when there is no explicit chapter.
export function chapterLinks(file, original, once) {
  let code = original;
  const swap = (before, after) => { code = once(code, before, after); };
  function add(name, path = "../../pages-nowy/review/") {
    code = 'import { ' + name + ' } from "' + path + 'chapters.js";\n' + code;
  }
  switch (file) {
    case "pages-nowy/main.jsx":
      add("afterExercise", "./review/");
      swap('lessonHref={atlasLessonHref(view, ids, frame, reading)}',
        'lessonHref={afterExercise(atlasLessonHref(view, ids, frame, reading))}');
      break;
    case "src/App.jsx":
      add("exerciseHref", "../pages-nowy/review/");
      swap('const experimentLinks = weatherLessonLinks(selected, import.meta.env.BASE_URL);',
        'const toExercise = href => exerciseHref(href, selected, jumpToReading && content.chapters[activeChapter]?.number);\n' +
        '    const experimentLinks = weatherLessonLinks(selected, import.meta.env.BASE_URL).map(link => ({ ...link, href: toExercise(link.href) }));');
      swap('className="chapter-trial" href={trial.href}', 'className="chapter-trial" href={exerciseHref(trial.href, lesson, number)}');
      swap('href={stationHref(station, selected)}', 'href={toExercise(stationHref(station, selected))}');
      swap('href={"#/layers/mapa/" + id + "/" + selected}', 'href={toExercise("#/layers/mapa/" + id + "/" + selected)}');
      swap('href={"#/atlas/" + atlasExercise.route + "/lekcja"}',
        'href={toExercise("#/atlas/" + atlasExercise.route + "/lekcja")}');
      break;
    case "src/warstwy/Reader.jsx":
      add("afterExercise");
      swap('href={"#/learn/" + topic.route + "/czytaj"}', 'href={afterExercise("#/learn/" + topic.route + "/czytaj")}');
      break;
    case "src/warstwy/Study.jsx":
      add("afterExercise");
      swap('return inline ? <a href={"#/" + path}>', 'return inline ? <a href={"#/" + afterExercise(path)}>');
      break;
    case "src/warstwy/Navigation.jsx":
      add("mapTwin");
      swap('className="ws-twin" href={target}', 'className="ws-twin" href={mapTwin(target)}');
      break;
    case "src/laboratory/Laboratory.jsx": {
      add("afterExercise");
      const href = '"#/learn/" + (origin ? from : station.lessons[0]) + (origin && resumeLesson ? "/czytaj" : "")';
      swap('const lessonHref = ' + href + ';', 'const lessonHref = afterExercise(' + href + ');');
      break;
    }
    case "src/sky-atlas/Night.jsx":
    case "src/sky-atlas/FlightDeck.jsx":
      add("atlasTrail");
      swap('(lessonHref ? "/lekcja" : "")','atlasTrail(lessonHref)');
      if (file.endsWith("/FlightDeck.jsx")) swap('lessonHref ? "atlas/loty/lekcja" : "atlas/loty"', '"atlas/loty" + atlasTrail(lessonHref)');
      break;
    case "weather-preview/tutorial.mjs":
      add("workshopChapter", "../pages-nowy/review/");
      swap('  const saved = loadLessonPositions()[lesson];',
        '  const number = workshopChapter(search, lesson);\n' +
        '  if (number) return href + "/czytaj/" + number;\n' +
        '  const saved = loadLessonPositions()[lesson];');
      break;
  }
  return code;
}
