import assert from "node:assert/strict";
import { dailyKey, dailyTask, newDaily } from "../src/laboratory/metar/daily.js";
import { choices } from "../src/laboratory/metar/comparisons.js";
import { changes, machineFor } from "../src/laboratory/metar/encoding.js";
import { machineKey } from "../src/laboratory/metar/machine.js";
import { deal, verdicts } from "../src/laboratory/metar/stamps.js";
import { pairsFor, changes as directions, ceilingSetCount } from "../src/laboratory/metar/ceiling.js";
import { skills, skillNames, reportFor, readout } from "../src/laboratory/metar/reports.js";
import { guideOrder, guideReports } from "../src/laboratory/metar/examples.js";
import { dutyKey } from "../src/laboratory/metar/duty.js";

export async function beginnerPractice(p, base, { button, activate, shot, fit, reachable }) {
  await p.goto(base + "#/laboratorium/metar");
  const start = button(p, "Zacznij od zera");
  await start.waitFor();
  await shot(p, "learn-start");
  await activate(p, start);
  const guide = p.locator(".met-learn");
  const first = guide.getByRole("radiogroup");
  const sizes = () => fit(p, ".met-round, .met-round h1, .met-step, .met-example, .met-equation, .met-tokens label, .met-presets button, .met-board button, .met-result", { zoomWide: true });
  // Follow the displayed example report independently of the exercise generator.
  const path = [["14/09", "14°C"], ["8000", "8 km"], ["141130Z", "11:30 UTC"], ["Q1011", "1011 hPa"],
    ["24012G26KT", "240°"], ["24012G26KT", "26 kt"], ["BKN026", "2600 ft"]];
  for (const [i, [code, answer]] of path.entries()) {
    const token = first.getByRole("radio", { name: code, exact: true });
    await guide.locator("h1:focus").waitFor();
    assert.equal(await first.getByRole("radio").count(), i + 2);
    assert.equal(await guide.locator(".met-instrument, [data-correct], .met-solution").count(), 0);
    assert.ok(!(await guide.locator(".met-equation").innerText()).includes(code));
    if (!i || i === 6) {
      await shot(p, "find-" + i);
      await sizes();
      if (!i) await reachable(token);
    }
    await activate(p, token);
    const preset = button(guide, answer);
    await preset.waitFor();
    assert.equal(await guide.locator(".met-presets button").count(), 3);
    assert.ok(await button(guide, "Wybierz liczbę").isDisabled());
    if (!i) {
      await shot(p, "learn-first-choice");
      await reachable(preset);
      await p.reload();
      assert.ok(await token.isChecked());
    }
    await activate(p, preset);
    assert.equal(await preset.getAttribute("aria-pressed"), "true");
    assert.equal(await guide.locator("output").innerText(), answer);
    assert.equal(await guide.locator("[data-correct], .met-solution").count(), 0);
    if (i === 2) {
      await p.reload();
      assert.ok(await token.isChecked());
      assert.equal(await preset.getAttribute("aria-pressed"), "true");
    }
    await shot(p, "learn-" + i);
    await sizes();
    await activate(p, button(guide, "Sprawdź odpowiedź"));
    await p.locator(".met-result[data-ok=true] h2:focus").waitFor();
    assert.equal(await p.locator(".met-solution strong").last().innerText(), answer);
    if (!i) await shot(p, "learn-explained");
    await activate(p, p.locator(".met-result .lab-primary"));
  }
  await p.locator(".met-summary").waitFor();
  assert.equal(await p.locator(".met-award").count(), 0);
  assert.equal(await p.locator(".met-actions .lab-primary").innerText(), "Nowy samodzielny dyżur");
  const checkCard = async (label, digits) => {
    const card = p.locator(".met-log details").filter({ has: p.locator("summary", { hasText: label }) });
    await activate(p, card.locator("summary"));
    assert.equal(await card.locator(".met-solution mark").innerText(), digits);
    await fit(p, ".met-summary, .met-summary button, .met-log summary, .met-solution", { zoomWide: true });
    await activate(p, card.locator("summary"));
  };
  await shot(p, "learn-done");
  await checkCard("Temperatura powietrza", "14");
  const saved = () => p.evaluate(key => JSON.parse(localStorage.getItem(key)), dutyKey);
  for (let lesson = 1; lesson < guideReports.length; lesson++) {
    await activate(p, button(p, "Inna pogoda z przewodnikiem"));
    const report = reportFor(0, 2, lesson);
    for (const id of guideOrder) {
      await guide.locator("h1:focus").waitFor();
      const { token, value } = report.question[id];
      await activate(p, first.getByRole("radio", { name: token, exact: true }));
      const choice = button(guide, readout(id, value));
      await activate(p, choice);
      if (id === "temperature") {
        await p.reload();
        assert.equal(await choice.getAttribute("aria-pressed"), "true");
        assert.equal((await saved()).guide.lesson, lesson);
        await shot(p, "learn-report-" + lesson);
      }
      await sizes();
      await activate(p, button(guide, "Sprawdź odpowiedź"));
      await activate(p, p.locator(".met-result[data-ok=true] .lab-primary"));
    }
    await p.locator(".met-summary").waitFor();
    assert.ok((await p.locator(".met-log h2").innerText()).includes(report.station));
    if (lesson === 1) await checkCard("Średnia prędkość wiatru", "09");
    if (lesson === 2) await checkCard("Punkt rosy", "12");
    if (lesson === 3) await checkCard("Godzina", "0030");
  }
  await activate(p, button(p, "Wróć do pierwszego raportu"));
  await guide.locator("h1:focus").waitFor();
  await activate(p, first.getByRole("radio", { name: "Q1011", exact: true }));
  await activate(p, button(p, "Stacja METAR"));
  await activate(p, p.locator(".met-restart summary"));
  const paused = await saved();
  assert.equal(paused.guide.draft.token, "Q1011");
  await activate(p, p.getByRole("link", { name: "Poćwicz bez zapisu" }));
  await p.waitForURL(base + "#/laboratorium/metar/na-probe");
  await guide.locator("h1:focus").waitFor();
  await p.getByText("Próba bez zapisu").waitFor();
  assert.equal(await guide.locator("input:checked, .met-instrument").count(), 0);
  await shot(p, "trial-start");
  await fit(p, ".lab-top, .lab-top a, .met-learn, .met-step, .met-tokens label", { zoomWide: true });
  const methods = p.locator(".met-method");
  await activate(p, methods.locator("summary"));
  assert.match(await methods.innerText(), /Nie zapisujemy odpowiedzi z tej próby.*Po odświeżeniu/);
  assert.doesNotMatch(await methods.innerText(), /postęp zostaje/i);
  await activate(p, methods.locator("summary"));
  await activate(p, first.getByRole("radio", { name: "14/09", exact: true }));
  await button(guide, "14°C").waitFor();
  await p.reload();
  await guide.locator("h1:focus").waitFor();
  assert.equal(await guide.locator("input:checked, .met-instrument").count(), 0);
  for (const [code, answer] of path) {
    await activate(p, first.getByRole("radio", { name: code, exact: true }));
    await activate(p, button(guide, answer));
    await activate(p, button(guide, "Sprawdź odpowiedź"));
    await activate(p, p.locator(".met-result[data-ok=true] .lab-primary"));
  }
  await p.locator(".met-summary h1:focus").waitFor();
  assert.equal(await p.locator(".met-actions .lab-primary").innerText(), "Inna pogoda z przewodnikiem");
  assert.equal(await button(p, "Nowy samodzielny dyżur").count(), 0);
  await shot(p, "trial-done");
  await activate(p, button(p, "Inna pogoda z przewodnikiem"));
  await first.getByRole("radio", { name: "M02/M04", exact: true }).waitFor();
  await activate(p, p.getByRole("link", { name: "Stacja METAR", exact: true }));
  await activate(p, p.locator(".met-restart summary"));
  assert.deepEqual(await saved(), paused, "The shareable trial must not touch the saved shift");
  await activate(p, button(p, "Zacznij naukę od początku"));
  await guide.locator("h1:focus").waitFor();
  assert.equal(await guide.locator("input:checked, .met-instrument").count(), 0);
  await activate(p, first.getByRole("radio", { name: "Q1011", exact: true }));
  await activate(p, button(guide, "9°C"));
  await activate(p, button(guide, "Sprawdź odpowiedź"));
  const result = p.locator(".met-result[data-ok=false]");
  assert.match(await result.locator(".met-contrast").innerText(), /Q1011.*ciśnienie/);
  await shot(p, "two-errors");
  await activate(p, button(result, "Popraw krok po kroku"));
  const repair = p.locator(".met-repair");
  await repair.locator("h1:focus").waitFor();
  assert.equal(await repair.locator(".met-instrument").count(), 0);
  await activate(p, repair.getByRole("radio", { name: "14/09", exact: true }));
  assert.match(await repair.locator("p[role=status]").innerText(), /9°C to punkt rosy/);
  await activate(p, button(repair, "14°C"));
  await repair.locator("p[data-correct=true]").waitFor();
  await shot(p, "corrected");
  await activate(p, button(repair, "Następne pytanie"));
  assert.equal((await saved()).guide.entries[0].token, "Q1011");
  assert.equal((await saved()).guide.entries[0].value, 9);
  assert.equal((await saved()).first, null);
  for (const [code, answer] of path.slice(1)) {
    await activate(p, first.getByRole("radio", { name: code, exact: true }));
    await activate(p, button(guide, answer));
    await activate(p, button(guide, "Sprawdź odpowiedź"));
    await activate(p, p.locator(".met-result[data-ok=true] .lab-primary"));
  }
  const progress = await saved();
  assert.equal(await p.locator(".met-actions .lab-primary").innerText(), "Inna pogoda z przewodnikiem");
  await activate(p, button(p, "Zobacz wyjaśnienie: temperatura powietrza"));
  const missed = p.locator(".met-log details[open]");
  await missed.locator("summary:focus").waitFor();
  assert.equal(await missed.locator("mark").innerText(), "14");
  assert.match(await missed.innerText(), /Q1011.*ciśnienie/);
  await fit(p, ".met-summary, .met-actions button, .met-log summary, .met-solution", { zoomWide: true });
  await shot(p, "learn-recap");
  assert.deepEqual(await saved(), progress, "Rereading the first mistake must not change its grade");
}

export async function packPractice(p, base, { button, activate, fit, shot, contrast }) {
  const radio = name => p.getByRole("radio", { name, exact: true });
  const next = p.locator(".met-result[data-ok=true] .lab-primary");
  await p.goto(base + "#/laboratorium/metar/stemple");
  for (let series = 0; series < 3; series++) {
    if (series) await activate(p, button(p, "Nowe rozdanie"));
    for (const [i, card] of deal(series).entries()) {
      await p.locator(".stamp-paper").getByText(card.claim, { exact: true }).waitFor();
      if (!series && !i) {
        const key = p.locator(".stamp-note .met-key");
        await shot(p, "stamp-start");
        await activate(p, key.locator("summary"));
        assert.equal(await key.locator("[aria-pressed=true], .met-example").count(), 0);
        const topics = key.getByRole("group").getByRole("button");
        assert.equal(await topics.count(), 8);
        for (const tab of await topics.all()) {
          await activate(p, tab);
          assert.equal(await tab.getAttribute("aria-pressed"), "true");
          await contrast(tab);
          await fit(p, ".met-key, .met-key button, .met-example, .met-key p", { zoomWide: true });
        }
        await activate(p, button(key, "Wiatr"));
        await shot(p, "stamp-codebook");
        await activate(p, button(key, "Wróć do zadania"));
        assert.ok(await key.locator("summary:focus").isVisible());
        assert.equal(await p.locator(".stamp-board :checked, .met-solution, [data-correct]").count(), 0);
      }
      await activate(p, radio(card.token));
      if (series === 2 && i === 1) {
        await p.reload();
        assert.ok(await radio(card.token).isChecked());
        await fit(p, ".stamp-game, .stamp-paper p, .stamp-board label, .stamp-board button");
        await shot(p, "third-hand");
      }
      await activate(p, radio(verdicts[card.mark]));
      await activate(p, button(p, "Sprawdź odpowiedź"));
      await activate(p, next);
    }
    await p.getByRole("heading", { name: "Wszystkie pary trafione!" }).waitFor();
    assert.match(await p.locator(".stamp-summary .lab-kicker").innerText(), new RegExp("zestaw " + (series + 1), "i"));
  }
  await p.goto(base + "#/laboratorium/metar/pulap");
  for (const label of ["Bez zmiany", "Dodaj 1/8", "Sprawdź się na innych meldunkach"]) {
    await activate(p, button(p, label));
  }
  for (let series = 0; series < 2; series++) {
    if (series) await activate(p, button(p, "Kolejne 6 par"));
    for (const [i, pair] of pairsFor(series).entries()) {
      const title = p.locator(".ceiling-test .lab-kicker");
      await title.waitFor();
      assert.match(await title.innerText(), new RegExp("Zestaw " + (series + 1) + "/" + ceilingSetCount, "i"));
      await activate(p, radio(pair.b.token));
      if (series === 1 && i === 2) {
        await p.goto(base + "#/laboratorium");
        await activate(p, p.locator(".lab-returns .ceiling-invite"));
        await p.reload();
        assert.ok(await radio(pair.b.token).isChecked());
        await fit(p, ".ceiling, .ceiling-test h1, .ceiling-test label, .ceiling-test button");
        await shot(p, "second-set");
      }
      await activate(p, radio(directions[pair.change]));
      await activate(p, button(p, "Sprawdź parę"));
      await activate(p, next);
    }
    await p.getByRole("heading", { name: "Trafne pary: 6/6" }).waitFor();
  }
}

export async function machinePractice(p, base, { button, activate, fit, shot, reachable, contrast }) {
  const game = "#/laboratorium/metar/maszyna";
  const machine = p.locator(".machine");
  const open = p.locator(".machine-invite");
  const commit = machine.locator(".machine-controls .lab-primary");
  const feedback = machine.locator(".machine-feedback");
  const code = machine.locator(".machine-paper b");
  const input = p.getByRole("textbox", { name: "Twój kod" });
  const key = (label, value) => p.getByRole("radiogroup", { name: label, exact: true })
    .getByRole("radio", { name: value, exact: true });
  const fitGame = () => fit(p, ".machine, .machine h1, .machine h2, .machine button, .machine label, .machine .lab-top, .machine .met-log summary, .machine-paper, .machine-controls, .machine-printout, .machine-sheet, .machine-input input", { zoomWide: true });
  await p.goto(base + "#/laboratorium/metar");
  await open.waitFor();
  await open.scrollIntoViewIfNeeded();
  await shot(p, "station-games");
  await activate(p, open);
  await machine.locator(".machine-start h1:focus").waitFor();
  assert.ok(p.url().endsWith(game));
  await shot(p, "machine-start");
  await fitGame();
  for (const [series, mode] of ["Składam z klawiszy", "Piszę z pamięci"].entries()) {
    const report = machineFor(series);
    await activate(p, button(p, mode));
    for (const [i, step] of report.steps.entries()) {
      await machine.getByRole("heading", { name: step.title, exact: true }).waitFor();
      assert.equal(await machine.locator(".met-method, .machine-feedback, .machine-printout").count(), 0);
      assert.ok(await commit.isDisabled());
      const assist = i === 3;
      if (series === 1) {
        await input.waitFor();
        assert.ok(!(await machine.ariaSnapshot()).includes(step.code), "no code in manual mode");
        assert.equal(await machine.locator(".machine-keys").count(), step.change ? 1 : 0);
        assert.equal(await input.inputValue(), "");
      }
      if (assist) {
        await activate(p, button(p, (series ? "Pokaż klawisze" : "Pokaż przykład") + " · bez punktu"));
        await machine.locator(".machine-rule").waitFor();
        await activate(p, button(p, "Schowaj przykład"));
        assert.equal(await machine.locator(".machine-rule").count(), 0);
        await p.reload();
        await machine.locator(".machine-rule").waitFor();
        assert.ok((await machine.locator(".machine-rule").innerText()).includes(step.rule));
        await shot(p, "machine-assist-" + series);
      }
      if (!series || assist) {
        for (const [j, field] of step.fields.entries()) {
          const value = !i && !j ? field.options.find(v => v !== field.target) : field.target;
          if (!i && !j) {
            await key(field.label, field.options[0]).focus();
            await p.keyboard.press("End");
            assert.ok(await key(field.label, field.options.at(-1)).isChecked());
          }
          await activate(p, key(field.label, value));
          assert.ok(await key(field.label, value).isChecked());
          if (!i && !j) {
            await contrast(machine.locator(".met-choice[data-checked=true]"));
            await p.goto(base + "#/laboratorium");
            await open.getByText("Wróć do maszyny · część 1/6").waitFor();
            await activate(p, open);
            assert.ok(await key(field.label, value).isChecked());
            assert.ok(await commit.isDisabled());
          }
        }
      } else {
        if (i === 1) {
          const prefix = step.code.slice(0, 6);
          await input.fill(prefix.toLowerCase());
          await p.reload();
          assert.equal(await input.inputValue(), prefix);
          await shot(p, "machine-manual");
          await input.fill(prefix + "!");
          assert.equal(await input.inputValue(), prefix + "!");
          assert.equal(await input.getAttribute("aria-invalid"), "true");
          assert.ok(await commit.isDisabled());
          await input.press("Enter");
          assert.match(await machine.locator(".machine-input [role=status]").textContent(), /Użyj liter/);
          await shot(p, "machine-invalid");
          await fitGame();
          await input.fill(prefix.repeat(3));
          assert.ok(await commit.isDisabled());
          assert.match(await machine.locator(".machine-input small").textContent(), /do 16 znaków/);
        }
        await input.fill(i === 4 ? "M05/M08" : step.code.toLowerCase());
        assert.equal(await input.getAttribute("aria-invalid"), "false");
      }
      if (step.change) {
        assert.ok(await commit.isDisabled());
        const change = series ? changes.find(c => c !== step.change) : step.change;
        await activate(p, key("Zmiana w zapisie QNH", change));
      }
      assert.ok(await commit.isEnabled());
      if (i === 1 && !series && p.viewportSize().width >= 390) await reachable(commit);
      await fitGame();
      if (!series && (i === 1 || i === 5)) await shot(p, "machine-input-" + i);
      const chosen = await code.textContent();
      if (!i && series) await input.press("Enter");
      else await activate(p, commit);
      await feedback.locator("h2:focus").waitFor();
      assert.equal(await code.innerText(), step.code);
      assert.ok((await feedback.textContent()).includes(chosen));
      if (step.change) assert.match(await feedback.getByRole("link").getAttribute("href"), /\.pdf#page=29$/);
      if (!i || i === 5) {
        await shot(p, "machine-feedback-" + series + "-" + i);
        await fitGame();
      }
      if (!i) {
        await p.reload();
        await feedback.waitFor();
        assert.equal(await machine.locator("input").count(), 0);
        assert.ok((await feedback.textContent()).includes(chosen));
      }
      if (i === 4 && series) assert.match(await feedback.innerText(), /Czytnik: -5 \/ -8/);
      await activate(p, feedback.locator("button"));
    }
    await machine.locator(".machine-printout p").waitFor();
    assert.equal(await machine.locator(".machine-printout p").innerText(), report.raw);
    assert.equal(await machine.locator("h1").innerText(), series ? "Gotowe! 3/6" : "Gotowe! 4/6");
    await activate(p, machine.locator(".met-log summary").nth(3));
    await shot(p, "machine-recap-" + series);
    await fitGame();
    await p.goto(base + "#/laboratorium");
    await p.locator(".lab-catalog").waitFor();
    assert.equal(await open.count(), 0);
    await p.goto(base + game);
    assert.equal(await machine.locator(".machine-printout p").innerText(), report.raw);
    const saved = await p.evaluate(key => JSON.parse(localStorage.getItem(key)), machineKey);
    assert.equal(saved.entries.length, 6);
    assert.equal(saved.entries[3].helped, true);
    await activate(p, button(p, "Kolejna depesza"));
    await machine.locator(".machine-start h1:focus").waitFor();
  }
}

export async function dailyPractice(p, base, { button, activate, fit, shot, reachable, local }) {
  const game = "#/laboratorium/metar/dzis";
  const group = name => p.getByRole("radiogroup", { name, exact: true });
  const code = (side, token) => group("Kod z raportu " + side).getByRole("radio", { name: token, exact: true });
  const pick = id => group("Twoja odpowiedź").getByRole("radio", { name: choices[id], exact: true });
  const storage = () => p.evaluate(key => JSON.parse(localStorage.getItem(key)), dailyKey);
  const fitGame = () => fit(p, ".daily, .daily h1, .daily h2, .daily .lab-top, .daily label, .daily button, .daily-message, .daily-week, .daily-week li, .daily-ticket, .daily-explanation, .daily-notice, .daily-guide, .daily .met-step, .daily .met-equation", { zoomWide: true });
  await p.goto(base + "#/laboratorium/metar");
  const link = p.locator(".daily-invite");
  await link.waitFor();
  await fit(p, ".daily-invite, .daily-invite h2, .daily-week, .daily-week li", { zoomWide: true });
  await link.scrollIntoViewIfNeeded();
  await shot(p, "station-daily");
  await activate(p, link);
  await p.locator(".daily h1:focus").waitFor();
  assert.ok(p.url().endsWith(game));
  const day = await p.evaluate(() => new Intl.DateTimeFormat("sv-SE").format(new Date()));
  const book = newDaily(day);
  for (const i of book.order.keys()) {
    const task = dailyTask(book, i);
    await p.getByRole("heading", { name: task.question, exact: true }).waitFor();
    const submit = p.locator(".daily-submit .lab-primary");
    assert.ok(await submit.isDisabled());
    assert.equal(await p.locator(".daily [data-correct], .daily h2, .daily .met-method").count(), 0);
    assert.ok(!(await p.locator(".daily").ariaSnapshot()).includes(task.rule));
    assert.ok((await p.locator(".daily-guide .met-step").innerText()).includes(task.find));
    if (!i) {
      await shot(p, "daily-start");
      await fitGame();
      if (p.viewportSize().width >= 390) await reachable(submit);
      const options = group("Twoja odpowiedź").getByRole("radio");
      await options.first().focus();
      await p.keyboard.press("ArrowLeft");
      assert.ok(await pick("unknown").isChecked());
      await p.keyboard.press("Home");
      assert.ok(await pick("a").isChecked());
    }
    const a = i === 1 ? task.a.codes.find(t => t !== task.a.token) : task.a.token;
    await activate(p, code("A", a));
    assert.ok(await submit.isDisabled());
    if (!i) {
      await p.reload();
      assert.ok(await code("A", a).isChecked());
      assert.ok(await pick("a").isChecked());
      await activate(p, button(p, "Pokaż przykład · bez punktu"));
      await p.getByText(task.rule, { exact: false }).waitFor();
      await shot(p, "daily-example");
      await activate(p, button(p, "Schowaj przykład"));
      assert.equal(await p.locator(".daily-hint").count(), 0);
      assert.equal((await storage()).draft.helped, true);
      await p.locator('.daily a[href="#/laboratorium"]').click();
      await p.locator(".daily-link").filter({ hasText: "1/3" }).waitFor();
      await activate(p, p.locator(".daily-link"));
      assert.ok(await code("A", a).isChecked());
      await p.locator(".daily-hint").waitFor();
    }
    await activate(p, code("B", task.b.token));
    await activate(p, pick(task.answer));
    assert.ok(await submit.isEnabled());
    if (!i) {
      await shot(p, "daily-hint");
      await fitGame();
    }
    await activate(p, submit);
    await p.locator(".daily-explanation h2:focus").waitFor();
    assert.equal(await p.locator(".daily [data-correct=true]").count(), 2);
    assert.equal(await p.locator(".daily [data-wrong=true]").count(), i === 1 ? 1 : 0);
    const feedback = p.locator(".daily-explanation");
    assert.match(await feedback.innerText(), [/z podpowiedzią/, /sprawdź kody/, /\+1/][i]);
    assert.ok((await feedback.textContent()).includes(task.rule));
    if (i === 1) assert.ok((await p.locator(".daily-message[data-side=a] small").textContent()).includes(task.a.notes[a]));
    await shot(p, "daily-result-" + i);
    await fitGame();
    if (i === 1) {
      await p.reload();
      await feedback.waitFor();
      assert.equal(await p.locator(".daily input").count(), 0);
    }
    await activate(p, feedback.locator("button"));
  }
  await p.getByRole("heading", { name: "Samodzielnie: 1/3" }).waitFor();
  await shot(p, "daily-recap");
  await fitGame();
  const second = p.locator(".daily-ticket details").nth(1);
  await activate(p, second.locator("summary"));
  const previousTask = dailyTask(book, 1);
  assert.ok((await second.textContent()).includes(previousTask.rule));
  assert.ok((await second.textContent()).includes(previousTask.b.token));
  await shot(p, "daily-review");
  await fitGame();
  await activate(p, second.locator("summary"));
  const history = (await storage()).history;
  assert.equal(history.length, 1);
  const topics = p.locator(".daily-topics");
  await activate(p, topics.locator("summary"));
  const buttons = topics.getByRole("button");
  assert.equal(await buttons.count(), 7);
  assert.equal(await topics.getByText("Jeszcze bez próby").count(), 4);
  for (const [i, state] of ["hint", "evidence", "solo"].entries()) {
    assert.equal(await buttons.nth(skills.indexOf(book.order[i])).getAttribute("data-status"), state);
  }
  await topics.scrollIntoViewIfNeeded();
  await shot(p, "daily-topics");
  await fit(p, ".daily-topics summary, .daily-topics button, .daily-topics button span, .daily-topics p", { zoomWide: true });
  await activate(p, topics.locator("summary"));
  const other = await p.context().newPage();
  other.setDefaultTimeout(7500);
  try {
    await other.goto(base + game);
    await other.locator(".daily-recap").waitFor();
    await activate(p, button(p, "Jeszcze 3 porównania"));
    await other.locator(".daily-round").waitFor();
    const bonus = await storage();
    assert.equal(bonus.series, 1);
    assert.deepEqual(bonus.order.slice(0, 2), book.order.slice(0, 2));
    const task = dailyTask(bonus);
    await activate(p, code("A", task.a.token));
    await other.locator(".daily-message[data-side=a] input:checked").waitFor({ state: "attached" });
    await p.reload();
    assert.ok(await code("A", task.a.token).isChecked());
    assert.deepEqual((await storage()).history, history);
    await shot(p, "daily-bonus");
    await fitGame();
  } finally { await other.close(); }
  if (local && [390, 1440].includes(p.viewportSize().width)) {
    // Change only this disposable page's Date, never the system clock.
    const tomorrow = new Date(Date.parse(day) + 36 * 3600000);
    await p.clock.setFixedTime(tomorrow);
    await p.evaluate(() => window.dispatchEvent(new Event("pageshow")));
    await p.getByText("Dokończ tę serię.", { exact: false }).waitFor();
    assert.equal((await storage()).day, day);
    const complete = async () => {
      for (let i = 0; i < 3; i++) {
        const task = dailyTask(await storage());
        await activate(p, code("A", task.a.token));
        await activate(p, code("B", task.b.token));
        await activate(p, pick(task.answer));
        await activate(p, button(p, "Sprawdź porównanie"));
        await activate(p, p.locator(".daily-explanation button"));
      }
    };
    await complete();
    await activate(p, button(p, "Dzisiejsze depesze"));
    assert.equal((await storage()).day, tomorrow.toISOString().slice(0, 10));
    await complete();
    await p.getByRole("heading", { name: "Samodzielnie: 3/3" }).waitFor();
    const saved = (await storage()).history;
    assert.equal(saved.length, 2);
    await p.locator(".daily-dates select").selectOption(day);
    await p.getByRole("heading", { name: "Samodzielnie: 1/3" }).waitFor();
    await activate(p, second.locator("summary"));
    await shot(p, "daily-archive");
    await fitGame();
    await activate(p, button(p, "Zacznij serię od tego tematu"));
    assert.equal((await storage()).order[0], previousTask.skill);
    assert.deepEqual((await storage()).history, saved);
    await p.reload();
    await p.locator(".daily-round h1").waitFor();
    assert.notDeepEqual(dailyTask(await storage()).a.codes, previousTask.a.codes);
    await complete();
    await activate(p, topics.locator("summary"));
    const next = skills.find(skill => !saved.some(s => s.order.includes(skill)));
    const chosen = buttons.filter({ hasText: skillNames[next] });
    assert.match(await chosen.textContent(), /Jeszcze bez próby/);
    await activate(p, chosen);
    const focused = await storage();
    assert.deepEqual(focused.history, saved);
    assert.equal(focused.order[0], next);
    await p.getByRole("heading", { name: dailyTask(focused).question, exact: true }).waitFor();
  }
}
