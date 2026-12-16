import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { buildSync } from "esbuild";
import { languageFor, languageHref, languageStorage, preferenceKey, isReader } from "./review/language.js";
import { reopenReader } from "./review/reader.js";
import { canOpen } from "./review/availability.js";
import { MessageChannel } from "node:worker_threads";
import { decodeAviationReport } from "../src/lib/taf-reader.js";
import { metarExamples, tafExamples } from "../src/data/field-practice.js";
import { lessons } from "../src/data/lessons.js";

const samples = [...metarExamples, ...tafExamples];
const store = () => {
  const values = new Map();
  return {
    values,
    getItem: key => values.get(key) ?? null,
    setItem: (key,value) => values.set(key,value),
    removeItem: key => values.delete(key),
  };
};
const blocked = () => { throw new Error("blocked"); };
const reader = "#/practice/metar";
const view = { text: tafExamples[0].report, segment:2, token:3, example:true, opened:true, panel:"tool" };

test("the preflight only asks the target worker about its copy, without committing user data", async () => {
  const page = new URL("https://example.test/chmurnik/nowy/?user=secret#/practice/metar");
  const folder = "https://example.test/chmurnik/en/";
  let probes = [], messages = [], downloads = 0;
  const installed = {
    scope: folder, active: {
      state:"activated", scriptURL:folder+"offline.js",
      postMessage(message,[reply]) {
        messages.push(message);
        reply.postMessage(true);
        reply.close();
      },
    },
  };
  const origin = {
    MessageChannel, navigator:{serviceWorker:{getRegistration: async url=>{ probes.push(url);return installed; }}},
    fetch: async ()=>{downloads++; throw new Error("offline");},
  };
  assert.equal(await canOpen("en",page,origin),true);
  assert.deepEqual(probes,[folder]);
  assert.deepEqual(messages,[{type:"CHMURNIK_CHECK_EDITION"}]);
  assert.equal(downloads,0);
  installed.scope = "https://example.test/chmurnik/";
  assert.equal(await canOpen("en",page,origin),false);
  installed.scope = folder;
  installed.active.scriptURL = "https://example.test/chmurnik/offline.js";
  assert.equal(await canOpen("en",page,origin),false);
  assert.equal(messages.length,1);
  assert.equal(downloads,2);
});

test("online language checks only request the matching public entry document and fail closed during an outage", async () => {
  for (const [locale,base,other] of [["en","en","nowy"],["pl","nowy","en"]]) {
    for (const doc of ["","index.html","pogoda.html"]) {
      const page = new URL("https://example.test/chmurnik/"+other+"/"+doc+"?from=lesson&note=private#/journal/mine");
      const data='<html lang="'+locale+'"><script src="/chmurnik/'+base+'/ui/index.js"></script>';
      let ok=true, body=data, requests=[];
      const browser = {navigator:{}, fetch:async (url,options)=>{
        requests.push({url:url.href,options});
        return {ok, text:async()=>body};
      }};
      assert.equal(await canOpen("fr",page,browser),false);
      assert.equal(await canOpen(locale,page,browser),true);
      body = "<html>Hotel Wi-Fi</html>";
      assert.equal(await canOpen(locale,page,browser),false);
      body = data.replace(base+"/ui","archive/ui");
      assert.equal(await canOpen(locale,page,browser),false);
      body = data;
      ok=false;
      assert.equal(await canOpen(locale,page,browser),false);
      assert.equal(requests.length,4);
      for (const {url,options} of requests) {
        assert.equal(url,"https://example.test/chmurnik/"+base+"/"+(doc||"index.html"));
        assert.equal(options.credentials,"omit");
        assert.equal(options.mode,"same-origin");
        assert.equal(options.referrerPolicy,"no-referrer");
        assert.equal(options.redirect,"error");
        assert.ok(!options.body);
      }
    }
  }
});

test("automatic entry follows the first supported language, with a reversible explicit preference", () => {
  const device = store(), tab = store();
  const api = languageStorage(()=>device,()=>tab);
  assert.equal(api.preference(),"auto");
  assert.equal(languageFor("auto",{ languages:["fr-FR","pl-PL","en-US"] }),"pl");
  assert.equal(languageFor("auto",{ languages:["de-DE","EN_gb","pl-PL"] }),"en");
  assert.equal(languageFor("auto",{ languages:["plugh","enochian","pl"] }),"pl");
  assert.equal(languageFor("auto",{ language:"PL" }),"pl");
  assert.equal(languageFor("auto",{ languages:["ru","tr"] }),"en");
  assert.equal(languageFor("auto",{}),"en");
  device.setItem("chmurnik:nowy:v1:notes","private");
  device.setItem("progress","archive");
  device.setItem("chmurnik:en:v1:progress","progress");
  device.setItem(preferenceKey,"de");
  assert.equal(api.preference(),"auto");
  assert.equal(api.select("fr"),false);
  assert.ok(api.select("en"));
  assert.equal(languageFor(api.preference(), {languages:["pl-PL"]}),"en");
  assert.ok(api.select("pl"));
  assert.equal(languageFor(api.preference(), {languages:["en-GB"]}),"pl");
  assert.ok(api.select("auto"));
  assert.deepEqual([...device.values.values()],["private","archive","progress"]);
  assert.equal(tab.values.size,0);
});

test("the built neutral start address redirects once and cannot redirect to an arbitrary host", () => {
  const script=buildSync({entryPoints:["pages-nowy/review/start.js"], write:false, bundle:true,
    format:"iife",minify:true,target:"es2020"}).outputFiles[0].text;
  assert.doesNotMatch(script,/sessionStorage|reader-once|fetch\(|indexedDB/);
  const localStorage = store();
  function open(hash, values, unavailable=false) {
    const targets = [];
    runInNewContext(script,{ location:{hash,pathname:"/chmurnik/start/",replace:url=>targets.push(url)},
      navigator:{languages:values}, window: unavailable ? {get localStorage(){return blocked();}} : {localStorage} });
    assert.equal(targets.length,1);
    return targets[0];
  }
  assert.equal(open("#/atlas",["pl"]), "../nowy/#/atlas");
  assert.equal(open("#/atlas",["en"]), "../en/#/atlas");
  localStorage.setItem(preferenceKey,"pl");
  assert.equal(open(reader,["en"]), "../nowy/"+reader);
  assert.equal(open("https://example.test",["en"]), "../nowy/");
  assert.equal(open("#/journal/private-id",["en"]), "../nowy/#/journal");
  assert.equal(open(reader,["en"],true), "../en/"+reader);
  const fallback=readFileSync("pages-nowy/review/start.html","utf8");
  assert.match(fallback,/href="\.\.\/nowy\/"/);
  assert.match(fallback,/href="\.\.\/en\/"/);
});

test("language switches use the current chapter, without moving a different lesson or an introduction", () => {
  let count = 0;
  for (const [module, { chapters }] of Object.entries(lessons)) {
    const root = "#/learn/" + module;
    for (const { number } of chapters) {
      count++;
      const current = { module, number };
      for (const [target, home] of [["en","../en/"],["pl","../nowy/"]]) {
        const link = hash => languageHref(target, { hash }, current);
        assert.equal(link(root + "/czytaj"), home + root + "/czytaj/" + number);
        assert.equal(link(root + "/czytaj/01"), home + root + "/czytaj/01");
        assert.equal(link(root), home + root);
        assert.equal(link("#/learn/other/czytaj"), home + "#/learn/other/czytaj");
      }
    }
  }
  assert.equal(count,52);
});

test("switch links preserve deep links and the workshop return route but never copy journal IDs or arbitrary queries",()=>{
  for (const hash of ["#/atlas/gatunki/sc-cas/sc-str",reader,"#/atlas/trening/layers/sprawdz","#/learn/pogoda/czytaj/2"]) {
    assert.equal(languageHref("en",{hash,search:"?text=example"}),"../en/"+hash);
  }
  assert.equal(languageHref("pl",{hash:"#sondaz",pathname:"/chmurnik/en/pogoda.html",search:"?from=warstwy&value=secret"}),"../nowy/pogoda.html?from=warstwy#sondaz");
  for (const search of ["?from=burze&value=secret","?from=constructor&chapter=01","?from=warstwy&from=wiatr&chapter=04","?chapter=02"]) {
    assert.equal(languageHref("pl",{hash:"#sondaz",pathname:"/chmurnik/en/pogoda.html",search}),"../nowy/pogoda.html#sondaz");
  }
  for (const chapter of ["00","06","4","4.0","-1","01&chapter=02","02%3f","01%0a","01/text"]) {
    const search = "?from=rodziny&chapter=" + chapter;
    assert.equal(languageHref("en",{hash:"#rodziny",pathname:"/nowy/pogoda.html",search}),"../en/pogoda.html?from=rodziny#rodziny");
  }
  assert.equal(languageHref("pl",{hash:"#bryza",pathname:"/en/pogoda.html",search:"?from=../x"}),"../nowy/pogoda.html#bryza");
  assert.equal(languageHref("pl",{hash:"#/journal/case-one"}),"../nowy/#/journal");
  assert.equal(isReader(reader),true);
  assert.equal(isReader("#/practice/wind"),false);
  assert.equal(isReader("#/journal"),false);
});

test("reader transfer is one-shot and only the intended language and reader may consume it in the tab",()=>{
  const device=store(), tab=store();
  const api = languageStorage(()=>device,()=>tab);
  assert.ok(api.pass({...view, notes:"private content", result:{ title:"translated code" }},"en",100));
  assert.equal(device.values.size,0);
  assert.equal(tab.values.size,1);
  assert.doesNotMatch([...tab.values.values()][0],/private content|translated code/);
  assert.equal(languageStorage(()=>device,()=>store()).receive("en",reader,123),null);
  assert.deepEqual(api.receive("en",reader,123),view);
  assert.equal(api.receive("en",reader,124),null);
  assert.equal(tab.values.size,0);
  for (const [locale,hash,time] of [["en","#/journal",120],["pl",reader,150],["en",reader,90101],["en",reader,55]]) {
    assert.ok(api.pass(view,"en",100));
    assert.equal(api.receive(locale,hash,time),null);
    assert.equal(tab.values.size,0);
  }
  assert.equal(api.pass({text:"a".repeat(6001)},"en"),false);
  assert.equal(api.pass({text:null},"en"),false);
  assert.ok(api.pass({...view,segment:-3,token:"8"},"en"));
  assert.deepEqual(api.receive("en",reader), {...view,segment:0,token:0});
  assert.ok(api.pass(view,"pl"));
  tab.setItem([...tab.values.keys()][0],"bad JSON");
  assert.equal(api.receive("pl",reader),null);
  assert.equal(tab.values.size,0);
});

test("report text, valid selection and sample provenance are distinct from an unsubmitted draft",()=>{
  const open = state => reopenReader(state,samples,decodeAviationReport);
  const restored=open(view);
  assert.equal(restored.result.type,"TAF");
  assert.equal(restored.example,"provided");
  assert.equal(restored.segment,2);
  assert.equal(restored.token,3);
  assert.equal(open({...view,segment:24}).segment,0);
  assert.equal(open({...view,example:false}).example,null);
  assert.equal(open({...view,text:"METAR EPWA 150600Z 22010KT 8000 SCT008 11/09 Q1001"}).example,null);
  assert.equal(open(null).example,"synthetic");
  for (const text of ["", "  TAF test\n", "METAR EPWA 150600Z"]) {
    const draft=open({text, opened:false});
    assert.equal(draft.result,null);
    assert.equal(draft.error,"");
    assert.equal(draft.text,text);
  }
  const bad=open({text:"one", opened:true});
  assert.equal(bad.result,null);
  assert.ok(bad.error);
  assert.equal(bad.text,"one");
});

test("no storage access is required for language detection or normal reading",()=>{
  const api=languageStorage(blocked,blocked);
  assert.equal(api.select("pl"),false);
  assert.equal(api.preference(),"auto");
  assert.equal(api.pass(view,"en"),false);
  const draft=api.receive("en",reader);
  assert.equal(draft,null);
  assert.equal(reopenReader(draft,samples,decodeAviationReport).result.type,"METAR");
});
