// Local builds only. Use --target file for a separate offline preview.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import { preview } from "vite";
import assert from "node:assert/strict";
import { topics, readings } from "../src/warstwy/chapters.js";
import { exercises } from "../src/warstwy/cases.js";
import { score, storageKey, initialRecord } from "../src/warstwy/progress.js";
import { startStep } from "../src/warstwy/guided.js";
import { missions } from "../src/warstwy/reader-cases.js";
import { readMap } from "../src/warstwy/reader-model.js";
import { readerKey, progress } from "../src/warstwy/reader-progress.js";

const { values:v } = parseArgs({options:{
  "playwright-path":{type:"string"}, engine:{type:"string",default:"webkit"},
  width:{type:"string",default:"390"}, target:{type:"string",default:"pages"},
  flow:{type:"string",default:"journey"}, axe:{type:"string"}, output:{type:"string",default:"build/warstwy-qa"},
}});
const pw = await import(v["playwright-path"] ? pathToFileURL(v["playwright-path"]).href : "playwright");
const heightOf = {280:640,320:568,360:780,375:667,390:844,430:932,480:800,568:320,640:360,
  720:510,768:1024,812:375,844:390,915:412,960:720,1024:768,1180:820,1280:800,1440:900,1920:1080};
const width = Number(v.width), height = heightOf[width];
assert.ok(height);
const touch = width <= 1180;
const standalone = v.target === "file";
const native = v.target === "native";
const prefix = v.target === "pages" ? "/chmurnik/" : "/";
const outDir = {pages:"dist",site:"build/private-web",native:"build/private-native"}[v.target];
assert.ok(standalone || outDir);
const ids = topics.map(t=>t.id);
const label=[v.flow,v.target,v.engine,v.width].join("-");
const report={engine:v.engine, viewport:[width,height], target:v.target, flow:v.flow,
  clicks:0,taps:0,keys:0,reloads:0,feedback:0,guided:0,attempts:0,ui:0,scans:0,errors:[],problems:[]};
let server,b,p,base,where="startup";
const delay = ms => p.waitForTimeout(ms);
const find = query => typeof query==="string"?p.locator(query):query;
const option = (opt,owner=".ws-work") => owner+" [data-option='"+opt+"']";
async function inspectImages() {
  const invalid=await p.locator(".ws img").evaluateAll(async images=>{
    await Promise.all(images.map(im=>im.decode().catch(()=>{})));
    return images.filter(i=>!i.complete||!i.naturalWidth).map(i=>i.alt);
  });
  assert.deepEqual(invalid,[],where+": broken images");
}
async function hit(query) {
  const el=find(query);
  await el.waitFor({state:"visible"});
  const visible = await el.evaluate(node=>{
    const target=()=>{
      const r=node.getBoundingClientRect();
      const test=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      return test && node.contains(test);
    };
    if (!target()) node.scrollIntoView({block:"center",behavior:"instant"});
    return target();
  });
  if (!visible) await delay(50);
  if(touch){await el.tap();report.taps++;} else {await el.click();report.clicks++;}
}
async function press(key){await p.keyboard.press(key);report.keys++;}
async function store(id) {
  return p.evaluate(key=>JSON.parse(localStorage.getItem(key)),storageKey(id));
}
async function refresh(id) {
  await p.reload({waitUntil:"domcontentloaded"});
  await p.locator(".ws[data-current='"+id+"']").waitFor();
  report.reloads++;
}
async function focused(selector,check=true) {
  const el=find(selector);
  await el.waitFor({state:"visible"});
  await p.waitForFunction(sel=>document.querySelector(sel)===document.activeElement,selector);
  if(!check)return;
  const r=await el.evaluate(node=>{
    const bar=document.querySelector(".bottom-nav")?.getBoundingClientRect();
    const top=document.querySelector(".app-header")?.getBoundingClientRect();
    const b=node.getBoundingClientRect();
    return {start:Math.round(b.top),end:Math.round(b.bottom),height:b.height,
      edge:top&&top.top<=1?Math.max(0,top.bottom):0,
      floor:Math.min(innerHeight,bar?.width?bar.top:innerHeight),
      action:node.matches(".ws-feedback") ? document.querySelector("[data-primary]")?.getBoundingClientRect().bottom : null};
  });
  assert.ok(r.start>=r.edge-3 && (r.end<=r.floor+3 || r.height>r.floor-r.edge-24),
    where+" "+selector+" is outside viewport "+JSON.stringify(r));
  if(r.action && r.action-r.start<=r.floor-r.edge-26){
    assert.ok(r.action<=r.floor+2,where+" primary action is covered "+JSON.stringify(r));
    report.visibleActions=(report.visibleActions||0)+1;
  }
  report.feedback++;
}
async function pick(id) {
  await hit(".ws-pick");
  await hit("[data-layer-id='"+id+"']");
  await p.locator(".ws[data-current='"+id+"']").waitFor();
  assert.equal(await p.locator(".ws-dialog").count(),0);
}
async function adjust(target) {
  const range = p.locator(".ws-tools input").first();
  const interval=Number(await range.getAttribute("step") || "1");
  const steps=(target - Number(await range.inputValue()))/interval;
  assert.ok(Number.isInteger(steps)&&Math.abs(steps)<125);
  await range.focus();
  for(let i=0;i<Math.abs(steps);i++)await press(steps>0?"ArrowRight":"ArrowLeft");
  assert.equal(Number(await range.inputValue()),target,where+": keyboard range");
}
async function solve(id,step){
  const operation={
    "cloud-base":[option(1),1100,option(2)],
    wind:[option(2),option("700"),option("surface")],
    "cloud-tops":[option("same"),2700,".ws-slice.gap"],
    "cloud-bands":[7,0,3],temperature:[600,900,option(1)],humidity:[10,8,12],
    "rain-thunder":[option(true),option(1),15],cape:[option(1),option(0),".ws-toggle"],
  }[id][step];
  if(typeof operation==="number")await adjust(operation);else await hit(operation);
}
async function photos() {
  await hit(".ws-photo-tap");
  await inspectImages();
  const go=p.locator(".ws-photos a[href*='atlas/plansza/st']");
  assert.equal(await go.count(),0);
  assert.ok(await p.locator(".ws-photos .ws-primary").isDisabled());
  for(const index of [1,0]) {
    await hit(p.locator(".ws-photo-pair button").nth(index));
    assert.equal(await go.count(),0);
    await hit(".ws-photos .ws-primary");
    await go.waitFor();
    assert.match(await p.locator(".ws-photos [role=status] h3").innerText(),index===0?/z góry/:/spód/);
  }
  await press("Escape");
  await p.locator(".ws-dialog").waitFor({state:"detached"});
}
async function reference(t) {
  await hit(".ws-info");
  assert.equal(await p.locator(".ws-source-links li").count(),t.citations.length);
  for(const [index,c] of t.citations.entries())
    assert.equal(await p.locator(".ws-source-links a").nth(index).getAttribute("href"),readings[c].url);
  for(const i of [1,2,0]) {
    await hit(option(i,".ws-dialog"));
    assert.ok((await p.locator(".ws-dialog").innerText()).includes(t.pro[i]),t.id+" license "+i);
  }
  await hit(p.locator(".ws-dialog .ws-fold button").first());
  await hit(p.locator(".ws-dialog .ws-fold button").last());
  assert.equal(await p.locator(".ws-recap li").count(),8);
  await press("Escape");
  await p.locator(".ws-dialog").waitFor({state:"detached"});
}
async function answer(id,index,d,r,reload) {
  const confirm=".ws-decide .ws-primary";
  const choices=p.locator(".ws-choice-list button");
  assert.equal(await choices.count(),4);
  assert.ok(await p.locator(confirm).isDisabled());
  assert.equal(await p.locator(".ws-response").count(),0);
  await hit(choices.nth(d));
  await hit(confirm);
  await focused("[data-target=list]");
  if(reload)await refresh(id);
  assert.equal((await store(id)).trials[index].decision,d);
  assert.ok(await p.locator(confirm).isDisabled());
  assert.equal(await p.locator(".ws-response").count(),0);
  assert.equal(await p.locator(".ws-else a").count(),0);
  await hit(choices.nth(r));
  await hit(confirm);
  await focused("[data-target=verdict]");
  const item=exercises[id][index];
  assert.equal(await p.locator(".ws-response").getAttribute("data-ok"),
    String(item.decision.solution === d && item.reason.solution === r));
  report.attempts++;
}
async function journey(){
  await p.goto(base+"#/layers");
  for (const [pos,t] of topics.entries()) {
    const {id}=t;
    where=id+" start";
    if(pos>0)await pick(id);
    await p.locator(".ws[data-current='"+id+"']").waitFor();
    await inspectImages();
    for(let step=0;step<3;step++){
      where=id+" guide "+step;
      await p.locator("[data-step='"+step+"']").waitFor();
      await hit("[data-primary]");
      await focused(".ws-feedback[data-ok=false]");
      await solve(id,step);
      await p.locator(".ws-feedback").waitFor({state:"detached"});
      await hit("[data-primary]");
      await focused(".ws-feedback[data-ok=true]");
      if(step===1) {
        await refresh(id);
        await p.locator(".ws-feedback[data-ok=true]").waitFor();
      }
      if(id==="cloud-base" && step===2)await photos();
      await hit("[data-primary]");
      await focused("[data-target=question]");
      report.guided++;
    }
    const items=exercises[id];
    for(const [i,ex] of items.entries()){
      where=id+" test "+i;
      await p.locator(".ws-test").waitFor();
      assert.equal((await store(id)).current,i);
      if(i===1){
        await hit(".ws-info");
        assert.equal(await p.locator(".ws-dialog .ws-source-links").count(),0);
        await hit(".ws-dialog .ws-primary");
        await p.locator(".ws-dialog .ws-source-links").waitFor();
        await press("Escape");
        await p.locator(".ws-help").waitFor();
      }
      await answer(id,i,(ex.decision.solution+(i===0?1:0))%4,ex.reason.solution,i===0);
      await hit(".ws-response .ws-fold button");
      assert.ok(await p.locator(".ws-response .ws-fold-body").isVisible());
      await hit(".ws-decide .ws-primary");
    }
    const x=items[0];
    where=id+" review";
    assert.equal((await store(id)).current,0);
    await answer(id,0,x.decision.solution,x.reason.solution,false);
    assert.deepEqual(score(await store(id)),{answered:4,independent:2,help:1,review:[]});
    assert.equal((await store(id)).trials[0].count,2);
    await hit(option("play",".ws-path"));
    await reference(t);
    await hit(".ws-again:visible,.ws-rewind:visible");
    await hit(option("guide",".ws-path"));
    await p.locator(".ws-feedback[data-ok=true]").waitFor();
    await hit(".ws-again:visible,.ws-rewind:visible");
    assert.deepEqual((await store(id)).guide,startStep(id,0));
    assert.equal((await store(id)).completed,3);
    assert.equal((await store(id)).checked,false);
    console.log("OK",id,report.guided,report.attempts);
  }
  await refresh(ids.at(-1));
  assert.equal(await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith("chmurnik.warstwy.szkic.")).length),8);
}
async function renderCheck() {
  const issues=await p.evaluate(async()=>{
    await document.fonts.ready;
    const rect=n=>n.getBoundingClientRect();
    const seen=n=>n.getClientRects().length>0 && rect(n).width>0;
    const label=n=>[n.tagName,n.className,n.innerText?.trim().slice(0,20)].join(" ");
    const messages=[];
    const within=(a,b,t=2)=>a.left>=b.left-t && a.right<=b.right+t && a.top>=b.top-t && a.bottom<=b.bottom+t;
    const scope=document.querySelector(".ws-dialog[open]") || document.querySelector(".ws");
    if (document.documentElement.scrollWidth>innerWidth+1)messages.push("viewport overflow");
    if(!scope)return ["no scope"];
    for(const node of scope.querySelectorAll("button, a, .wr-pin, .wr-legend li, .ws-word, .ws-caption, .ws-profile-key, .ws-mapkey, .ws-maplock, .ws-distance, .ws-pick span, .ws-tags strong, .ws-plot b, .ws-bars b, .ws-bars small, .ws-figure strong, .ws-gauge label, h1, h2, h3, p")) {
      if(!seen(node))continue;
      const b=rect(node);
      if(b.left< -2||b.right>innerWidth+2)messages.push("outside "+label(node));
      if(node.clientWidth && node.scrollWidth>node.clientWidth+3 && node.tagName!=="P")messages.push("text overflow "+label(node));
      if(node.tagName==="BUTTON" && (b.width<43.9 || b.height<43.9))messages.push("small target "+label(node));
      const clip=node.closest(".ws-plot,.ws-bars,.ws-profile,.wr-valley,.ws-valley,.ws-hygrometer,.ws-witness");
      if(clip && clip!==node && !within(b,rect(clip)) && !node.classList.contains("ws-maplock"))messages.push("clipped "+label(node));
      if(node.matches(".ws-plot b")&&b.height > 1.5*parseFloat(getComputedStyle(node).fontSize))messages.push("split number "+label(node));
    }
    const overlap=(a,b)=>{
      const x=scope.querySelector(a),y=scope.querySelector(b);
      if(!x||!y||!seen(x)||!seen(y))return;
      const l=rect(x),r=rect(y);
      if(Math.min(l.right,r.right)-Math.max(l.left,r.left)>1 && Math.min(l.bottom,r.bottom)-Math.max(l.top,r.top)>1)
        messages.push("collision "+a+" "+b);
    };
    overlap(".ws-mapkey",".ws-switch");overlap(".ws-maplock",".ws-switch");
    overlap(".ws-maplock",".ws-profile");overlap(".ws-maplock",".ws-mapkey");
    overlap(".ws-pick",".ws-twin");overlap(".ws-twin",".ws-path");overlap(".ws-twin",".ws-menu");
    overlap(".wr-pin[data-point='0']",".wr-pin[data-point='1']");
    overlap(".wr-pin[data-point='1']",".wr-pin[data-point='2']");
    overlap(".ws-pick",".ws-info");overlap(".ws-word",".ws-pick");overlap(".ws-info",".ws-menu");
    overlap(".ws-bar .ws-pick",".ws-path");overlap(".ws-bar .ws-path",".ws-info");
    overlap(".ws-caption strong",".ws-distance");
    const profile=scope.querySelector(".ws-profile");
    if(profile&&!seen(scope.querySelector(".ws-profile-key"))&&!seen(scope.querySelector(".ws-caption")))messages.push("no profile text");
    const balloon=scope.querySelector(".ws-probe img");
    if(balloon && !within(rect(balloon),rect(balloon.closest(".ws-plot")),2))messages.push("cut balloon");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches &&
        document.getAnimations().some(a=>scope.contains(a.effect.target)))messages.push("motion despite preference");
    return messages;
  });
  report.ui++;
  for(const problem of issues)report.problems.push({where,problem});
}
async function scan(){
  const found=await p.evaluate(async()=>{
    const result=await window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa","best-practice"]}});
    return result.violations.map(v=>[v.id,v.impact,v.nodes.map(n=>[n.target.join(" "),n.failureSummary?.slice(0,220)])]);
  });
  report.scans++;
  for(const problem of found)report.problems.push({where,problem});
}
async function journeyViews(check) {
  const inspect=async(state)=>{
    where=state;
    await check();
  };
  if(v.flow==="a11y")await p.addScriptTag({content:readFileSync(v.axe,"utf8")});
  for (const id of ids) {
    await p.goto(base+"#/layers/mapa/"+id);
    await p.locator(".ws[data-current='"+id+"']").waitFor();
    await inspect(id+" intro");
    if(id==="cloud-base"){
      await hit(".ws-pick");await inspect("index");await press("Escape");
      await hit(".ws-else button:first-child");await inspect("photos");
      await hit(".ws-photo-pair button:first-child");
      await hit(".ws-photos .ws-primary");await inspect("photos chosen");await press("Escape");
    }
    await hit(".ws-info");await p.locator(".ws-dialog[open]").waitFor();
    await inspect(id+" info");await press("Escape");
    await hit(option("play",".ws-path"));
    if(id==="wind"){
      await hit(option(2));await hit(option(700));await hit(option(1,".ws-tools"));
    }
    if(id==="cloud-tops"){await hit(option(true));}
    if(id==="cloud-base"){
      await hit(option(1));await p.locator("input").first().press("End");
    }
    if(id==="temperature")await p.locator("input").first().press("End");
    if(id==="rain-thunder")await hit(option(true));
    if(id==="humidity")await p.locator("input").first().press("Home");
    if(id==="cape"){await hit(option(1));await hit(".ws-toggle");}
    await inspect(id+" play");
    await hit(option("test",".ws-path"));
    await inspect(id+" test");
    if(id==="wind"){
      await hit(".ws-info");await inspect("test helper");await press("Escape");
      await hit(".ws-choice-list button:nth-child(2)");await hit(".ws-decide .ws-primary");await inspect("reason");
      await hit(".ws-choice-list button:nth-child(1)");await hit(".ws-decide .ws-primary");await inspect("test result");
    }
  }
}
async function a11y(){
  await p.goto(base+"#/layers");
  await p.locator(".ws-pick").waitFor();
  await p.emulateMedia({reducedMotion:"reduce"});
  await journeyViews(scan);
}
async function zoom(){
  await p.emulateMedia({reducedMotion:"reduce"});
  await p.goto(base+"#/layers");
  await p.locator(".ws-pick").waitFor();
  const widths=width===320 ? [320,360,375,390,430,480,568] :
    width===1280 ? [640,720,768,812,844,915,960,1024,1180,1280,1440,1920] : [width];
  const sizes=[100,125,150,200];
  report.widths=widths;
  report.sizes=sizes;
  await journeyViews(async()=>{
    const stage=where;
    for(const w of widths) {
      await p.setViewportSize({width:w,height:heightOf[w]});
      for (const s of sizes) {
        where=stage+" "+w+" "+s;
        await p.evaluate(s=>document.documentElement.style.fontSize=s+"%",s);
        await renderCheck();
      }
    }
    await p.evaluate(()=>document.documentElement.style.fontSize="100%");
    await p.setViewportSize({width,height});
  });
}

async function integration(){
  assert.ok(!standalone);
  await p.goto(base+"#/layers");
  await p.locator(".ws-pick").waitFor();
  await p.evaluate(()=>localStorage.setItem("qa.other.chapter","unrelated"));
  if(native)assert.equal(await p.locator(".native-field-layout .ws").count(),1);
  for(const {id,route} of topics) {
    where=id+" course connection";
    await p.goto(base+"#/learn/"+route+"/czytaj");
    const link="a[href='#/layers/mapa/"+id+"/"+route+"']";
    await hit(link);
    await p.locator(".ws[data-current='"+id+"']").waitFor();
    assert.equal(new URL(p.url()).hash,"#/layers/mapa/"+id+"/"+route);
    await hit(".ws-twin");
    await p.locator(".wr[data-current='"+id+"']").waitFor();
    assert.equal(new URL(p.url()).hash,"#/layers/decoder/"+id+"/"+route);
    await hit(".wr .ws-twin");
    await p.locator(".ws:not(.wr)[data-current='"+id+"']").waitFor();
    assert.equal(new URL(p.url()).hash,"#/layers/mapa/"+id+"/"+route);
    await hit(".ws-else a[href='#/learn/"+route+"/czytaj']");
    await p.locator(link).waitFor();
    assert.equal(new URL(p.url()).hash,"#/learn/"+route+"/czytaj");
    report.ui++;
  }
  where="photo to atlas";
  await p.goto(base+"#/layers");
  await hit(".ws-else button:first-child");
  await hit(".ws-photo-pair button:first-child");
  await hit(".ws-photos .ws-primary");
  await hit(".ws-photos a[href='#/atlas/plansza/st']");
  const plate=p.locator('main [data-study="st"][data-view="drawing"]');
  await plate.getByRole("heading",{name:/Stratus nebulosus/}).waitFor();
  assert.equal(await plate.locator(".felt-pin").count(),2);
  assert.equal(await plate.locator(".felt-photo").count(),0);
  await plate.getByRole("button",{name:"Oba",exact:true}).click();
  const pair=p.locator('main [data-study="st"][data-view="pair"]');
  await pair.locator(".felt-photo img").evaluate(img=>img.decode());
  await pair.locator(".felt-print").evaluate(img=>img.decode());
  assert.equal(await pair.locator(".shape-sheet").count(),2);
  assert.equal(await p.locator("main select option:checked").first().innerText(),"Stratus");
  assert.equal(new URL(p.url()).hash,"#/atlas/plansza/st");
  await p.goBack();
  await p.locator(".ws-pick").waitFor();
  assert.equal(await p.locator(".ws-dialog").count(),0);
  report.ui++;
  for(const route of ["lab","wind","metar","hazards","sounding"]){
    where="old tool "+route;
    await hit(".ws-top .ws-menu");
    await hit(".ws-index a[href='#/layers/"+route+"']");
    await p.locator(".layers-tabs [aria-current=page]").waitFor();
    assert.equal(new URL(p.url()).hash,"#/layers/"+route);
    await hit(".layers-tabs button:first-child");
    await p.locator(".ws-pick").waitFor();
    assert.equal(new URL(p.url()).hash,"#/layers");
    report.ui++;
  }
  where="Windy to valley and back";
  await hit(".ws-menu");
  await hit(".ws-links a[href^='#/layers/decoder/']");
  await p.locator(".wr-valley").waitFor();
  for(const id of ids){
    where="reader integration "+id;
    await pick(id);
    const link=".wr a.ws-twin";
    assert.equal(await p.locator(link).getAttribute("href"),"#/layers/mapa/"+id);
    await hit(link);
    const workshop=".ws:not(.wr)[data-current='"+id+"']";
    await p.locator(workshop).waitFor();
    await hit(workshop+" .ws-twin");
    await p.locator(".wr[data-current='"+id+"']").waitFor();
    assert.equal(new URL(p.url()).hash,"#/layers/decoder/"+id);
    report.ui++;
  }
  await p.goto(base+"#/layers/mapa/not-a-valid-id");
  await p.locator(".ws[data-current='cloud-base']").waitFor();
  assert.equal(await p.evaluate(()=>localStorage.getItem("qa.other.chapter")),"unrelated");
}
async function cache() {
  assert.ok(!native && !standalone);
  where="service worker activation";
  await p.goto(base+"#/layers/decoder",{waitUntil:"load"});
  await p.locator(".wr-valley").waitFor();
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:25000});
  const inventory=await p.evaluate(async()=>{
    const names=await caches.keys();
    const cache=await caches.open(names[0]);
    const keys=await cache.keys();
    return keys.map(k=>new URL(k.url).pathname);
  });
  report.precache=inventory.length;
  assert.equal(inventory.filter(x=>x.includes("lab-warstwy-")&&x.endsWith(".webp")).length,3);
  assert.ok(inventory.some(x=>x.includes("/Studio-") && x.endsWith(".js")));
  assert.ok(inventory.some(x=>x.includes("/Reader-") && x.endsWith(".js")));
  // Offline only inside this disposable Playwright context, never on the host.
  await p.context().setOffline(true);
  where="offline reader";
  await p.reload();
  await p.locator(".wr-valley").waitFor();
  await inspectImages();
  await hit(".ws-menu");await inspectImages();await press("Escape");
  where="cold offline entry";
  await p.goto(base+"#/layers");
  await refresh(ids[0]);
  for(const id of ids) {
    where="offline "+id;
    if(id!==ids[0])await pick(id);
    await inspectImages();
    await hit(option("play",".ws-path"));
    await inspectImages();
    if(id==="cloud-base"){
      await hit(".ws-else button:first-child");
      await p.locator(".ws-photo-pair img").first().waitFor();
      await inspectImages();
      assert.equal(await p.locator(".ws-photo-pair img").count(),2);
      await press("Escape");
    }
    await hit(option("test",".ws-path"));
    await p.locator(".ws-decide").waitFor();
    report.ui++;
  }
  await refresh(ids.at(-1));
  assert.equal(await p.locator(".ws-choice-list button").count(),4);
  await p.context().setOffline(false);
}

async function drag(query, from, to) {
  const node=find(query);
  await node.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}));
  const box=await node.boundingBox();
  const x = t=>box.x + t[0]*box.width;
  const y = t=>box.y + t[1]*box.height;
  await p.mouse.move(x(from),y(from));
  await p.mouse.down();
  await p.mouse.move(x(to),y(to),{steps:9});
  await p.mouse.up();
  report.drags=(report.drags||0)+1;
}
async function interaction(){
  const initial=ids[0];
  const row=async()=>await store(initial);
  await p.goto(base+"#/layers");
  await p.locator(".ws-pick").waitFor();
  where="map movement";
  await hit(".ws-switch");
  await drag(".ws-valley",[.2,.52],[.82,.52]);
  assert.equal((await row()).guide.place,2);
  await drag(".ws-valley",[.7,.3],[.58,.85]);
  assert.equal((await row()).guide.place,2,"normal scroll changed the place");
  await drag(".ws-profile",[.82,.58],[.5,.57]);
  assert.equal((await row()).guide.place,1);
  await hit("[data-primary]");
  await hit("[data-primary]");
  where="cloud grip";
  await p.locator(".ws-grip").waitFor();
  await hit(".ws-grip");
  assert.equal((await row()).guide.base,720);
  await drag(".ws-grip",[.5,.5],[.5,-.05]);
  const next=await row();
  assert.ok(next.guide.base>720);
  assert.equal(next.guide.place,1);
  assert.equal(Number(await p.locator(".ws-gauge input").inputValue()),next.guide.base);
  await hit(".ws-gauge-row button:first-child");
  assert.equal((await row()).guide.base,next.guide.base-20);
  await adjust(1100);
  await hit("[data-primary]");
  await focused(".ws-feedback[data-ok=true]");
  await hit(".ws-gauge-row button:first-child");
  assert.equal(await p.locator(".ws-feedback").count(),0);
  assert.equal((await row()).checked,false);
  await hit(option("play",".ws-path"));
  await hit(option(1));
  for (const [value,name] of [[900,"Na dolnej granicy"],[360,"Na górnej granicy"],[300,"Nad warstwą"],[720,"W chmurze"]]) {
    await adjust(value);
    assert.equal(await p.locator(".ws-figure strong").innerText(),name);
    assert.doesNotMatch(await p.locator(".ws-reading").innerText(),/[-−]\d+/);
  }
  await p.locator(".ws-gauge input").press("End");
  assert.equal((await row()).play.base,2600);
  assert.ok(await p.locator(".ws-gauge-row button:last-child").isDisabled());
  await pick("wind");
  where="comparison between days";
  await hit(option("play",".ws-path"));await hit(option(1,".ws-sites"));await hit(option("925"));
  assert.match(await p.locator(".ws-reading").innerText(),/Brak odczytu.*\s+Przełęcz · 140\s*m pod ziemią/);
  await hit(option(1,".ws-tools"));
  assert.match(await p.locator(".ws-reading").innerText(),/60\s*m nad gruntem/);
  await hit(option("surface"));
  for (const place of [0,1,2]) {
    await hit(option(place,".ws-sites"));
    assert.match(await p.locator(".ws-reading").innerText(),/10\s*m nad gruntem/);
  }
  where="interactive decks";
  await pick("cloud-tops");
  await hit(option("same"));
  await hit("[data-primary]");await hit("[data-primary]");
  await drag(".ws-grip",[.5,.5],[.5,1.1]);
  assert.ok((await store("cloud-tops")).guide.roof<2340);
  await adjust(2700);await hit("[data-primary]");await hit("[data-primary]");
  for(const key of ["top","low","gap"]){
    await hit("[data-region='"+key+"']");
    assert.equal(await p.locator(".ws-slice."+key).getAttribute("aria-pressed"),"true");
  }
  await hit("[data-primary]");await focused(".ws-feedback[data-ok=true]");
  where="direction strips";
  await pick("cloud-bands");
  await drag(".ws-strip[data-touch]",[.23,.5],[.93,.55]);
  assert.equal((await store("cloud-bands")).guide.offset,7);
  await hit(option("play",".ws-path"));
  const range=p.locator(".ws-tools input");
  await range.first().press("End");
  await range.last().press("End");
  assert.deepEqual((await store("cloud-bands")).play,{low:5,high:8,offset:2});
  assert.equal(await p.locator(".ws-reading strong").innerText(),"100%");
  where="balloon on the temperature curve";
  await pick("temperature");
  await drag(".ws-plot",[.349,.86],[.349,.48]);
  assert.ok((await store("temperature")).guide.altitude>=700);
  await adjust(600);
  await hit("[data-primary]");await focused(".ws-feedback[data-ok=true]");
  where="case review in another topic";
  await hit(option("test",".ws-path"));
  const item=exercises.temperature[0];
  await answer("temperature",0,(item.decision.solution+1)%4,item.reason.solution,false);
  await pick("humidity");
  await hit(".ws-pick");await hit(".ws-review");
  await p.locator(".ws[data-current=temperature] .ws-choice-list").waitFor();
  await answer("temperature",0,item.decision.solution,item.reason.solution,false);
  assert.deepEqual(score(await store("temperature")),{answered:1,independent:0,help:0,review:[]});
  await hit(".ws-pick");assert.equal(await p.locator(".ws-review").count(),0);await press("Escape");
  where="independent observations";
  await pick("rain-thunder");await hit(option("play",".ws-path"));await hit(option(true));
  assert.equal(await p.locator(".ws-witness b").innerText(),"Nie pada");
  await hit(option(1));assert.equal(await p.locator(".ws-witness b").innerText(),"Pada");
  await drag(".ws-bars",[.2,.6],[.98,.6]);
  assert.equal((await store("rain-thunder")).play.end,15);
  assert.match(await p.locator(".ws-reading").innerText(),/1,2\s*m/);
  await pick("cape");await hit(option("play",".ws-path"));
  assert.equal(await p.locator(".ws-lift .ws-arrowhead").count(),0);
  await hit(option(1));await hit(".ws-toggle");
  await p.locator(".ws-witness").waitFor();
  await hit(option(2));
  assert.equal(await p.locator(".ws-witness").count(),0);
  assert.equal(await p.locator(".ws-lift .ws-arrowhead").count(),1);
  where="keyboard focus in the help sheet";
  await hit(option("test",".ws-path"));
  await p.locator(".ws-info").focus();await press("Enter");
  await focused(".ws-dialog .ws-close",false);
  await press("Shift+Tab");await focused(".ws-dialog .ws-primary",false);
  await press("Tab");await focused(".ws-dialog .ws-close",false);
  await press("Tab");await focused(".ws-dialog .ws-primary",false);await press("Enter");
  await p.locator(".ws-source-links").waitFor();
  await focused(".ws-dialog .ws-close",false);
  await press("Escape");await focused(".ws-info",false);
  assert.equal((await store("cape")).trials[0].help,true);
}
async function blocked(){
  where="disabled storage";
  await p.addInitScript(()=>Object.defineProperty(window,"localStorage",{configurable:true,get(){
    throw new DOMException("Test of disabled storage","SecurityError");
  }}));
  await p.goto(base+"#/layers");
  await p.locator(".ws[data-current=cloud-base]").waitFor();
  assert.match(await p.locator(".ws>.ws-meta").innerText(),/niedostępny/);
  await hit(option(1));await hit("[data-primary]");await focused(".ws-feedback[data-ok=true]");
  await pick("wind");await pick("cloud-base");
  await p.locator(".ws-feedback[data-ok=true]").waitFor();
  await refresh("cloud-base");
  assert.equal(await p.locator(".ws-feedback").count(),0);
  assert.equal(await find(option(0)).getAttribute("aria-pressed"),"true");
}

async function tabs(){
  const layer="cloud-base";
  where="one guide in two tabs";
  const other=await p.context().newPage();
  other.setDefaultTimeout(4100);
  other.on("pageerror",err=>report.errors.push(err.message));
  try{
    await p.goto(base+"#/layers");
    await p.locator(".ws-pick").waitFor();
    await other.goto(base+"#/layers");
    await other.locator(".ws-pick").waitFor();
    await hit(option(1));
    await hit("[data-primary]");
    await other.locator(".ws-feedback[data-ok=true]").waitFor();
    assert.equal(await other.locator(option(1)).getAttribute("aria-pressed"),"true");
    await other.locator(option("play",".ws-path")).click();
    await p.locator(".ws-play").waitFor();
    assert.equal((await store(layer)).completed,1);
    assert.ok((await store(layer)).checked);
    where="a locked decision and its first result in two tabs";
    await hit(option("test",".ws-path"));
    await other.locator(".ws-choice-list").waitFor();
    const item=exercises[layer][0];
    const d=(item.decision.solution+1)%4;
    await hit(p.locator(".ws-choice-list button").nth(d));
    await hit(".ws-decide .ws-primary");
    await other.locator(".ws-commit").waitFor();
    assert.ok((await other.locator(".ws-commit").innerText()).includes(item.decision.choices[d]));
    await other.locator(".ws-choice-list button").nth(item.reason.solution).click();
    await other.locator(".ws-decide .ws-primary").click();
    await p.locator(".ws-response[data-ok=false]").waitFor();
    await pick("humidity");
    await hit(".ws-pick");
    await hit(".ws-review");
    await p.locator(".ws[data-current=cloud-base]").waitFor();
    await other.locator(".ws-choice-list").waitFor();
    await answer(layer,0,item.decision.solution,item.reason.solution,false);
    await other.locator(".ws-response[data-ok=true]").waitFor();
    const t=(await store(layer)).trials[0];
    assert.equal(t.count,2);assert.equal(t.first.decision,d);assert.equal(t.last.decision,item.decision.solution);
    assert.equal(score(await store(layer)).independent,0);
    where="other chapters cannot dismiss a hint";
    await hit(".ws-info");await p.locator(".ws-dialog .ws-source-links").waitFor();
    await other.evaluate(()=>localStorage.setItem("qa.other.chapter","unrelated"));
    await delay(65);
    assert.equal(await p.locator(".ws-dialog[open]").count(),1);
    await press("Escape");
    await other.evaluate(k=>localStorage.removeItem(k),storageKey(layer));
    await p.locator(".ws-work[data-step='0']").waitFor();
    assert.equal(await p.locator(".ws-feedback").count(),0);
    assert.equal(await p.evaluate(()=>localStorage.getItem("qa.other.chapter")),"unrelated");
    report.shared=true;
  }finally{await other.close();}
}

async function quota(){
  assert.ok(!standalone);
  where="quota reached after a saved decision; local lesson and return";
  await p.goto(base+"#/layers");
  await hit(option(1));await hit("[data-primary]");
  await focused(".ws-feedback[data-ok=true]");
  await p.evaluate(()=>{
    const write=Storage.prototype.setItem;
    window.restoreSpace=()=>{Storage.prototype.setItem=write;};
    Storage.prototype.setItem=function(key,value){
      if(key.startsWith("chmurnik.warstwy.szkic."))throw new DOMException("Test of isolated storage","QuotaExceededError");
      return write.call(this,key,value);
    };
  });
  await hit("[data-primary]");
  await adjust(1100);await hit("[data-primary]");await focused(".ws-feedback[data-ok=true]");
  assert.equal((await store("cloud-base")).completed,1);
  await p.locator(".ws>.ws-meta").waitFor();
  await hit(".ws-else a[href='#/learn/warstwy/czytaj']");
  await hit("a[href='#/layers/mapa/cloud-base/warstwy']");
  await p.locator(".ws-work[data-step='1'] .ws-feedback[data-ok=true]").waitFor();
  assert.equal(await p.locator(".ws-tools input").inputValue(),"1100");
  assert.match(await p.locator(".ws>.ws-meta").innerText(),/niedostępny/);
  await p.evaluate(()=>window.restoreSpace());
  await hit("[data-primary]");
  await p.locator(".ws-work[data-step='2']").waitFor();
  assert.equal(await p.locator(".ws>.ws-meta").count(),0);
  await refresh("cloud-base");
  assert.equal((await store("cloud-base")).completed,2);
  assert.equal(await p.locator(".ws-work[data-step='2']").count(),1);
  report.recovered=true;
}

async function reader() {
  assert.ok(!standalone);
  await p.goto(base+"#/layers/mapa/cloud-bands");
  await hit(".ws-twin");
  await p.locator(".wr[data-current=cloud-bands]").waitFor();
  assert.equal(new URL(p.url()).hash,"#/layers/decoder/cloud-bands");
  const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),readerKey);
  const primary=".wr-controls .ws-primary";
  const choose=(i)=>hit(p.locator(".wr-controls .ws-choice-list button").nth(i));
  const check=async(stage)=>{
    await p.locator(".wr-work[data-stage="+stage+"]").waitFor();
    await renderCheck();
    if(v.axe) {
      if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({content:readFileSync(v.axe,"utf8")});
      await scan();
    }
  };
  const again=async id=>{
    await refresh(id);
    assert.equal(await p.locator(".wr-valley .wr-pin").count(),3);
  };
  for (const id of ids) {
    where="reader "+id;
    await pick(id);
    await inspectImages();
    const tasks=missions[id];
    for (const [i,task] of tasks.entries()) {
      where=id+" case "+i;
      await check("predict");
      assert.equal(await p.locator(".wr-work h1").innerText(),task.title);
      assert.equal(await p.locator(primary).isDisabled(),true);
      if (task.scale) {
        assert.equal(await p.locator(".wr-code").count(),3);
        assert.equal(await p.locator(".wr-valley strong,.wr-legend [aria-current]").count(),0);
        await hit(p.locator(".wr-legend button").nth(task.decision));
      } else if (task.choices) await choose(task.decision);
      else await hit(".wr-pin[data-point='"+task.decision+"']");
      await hit(primary);
      if (i===0) {
        await check("change");
        if(id==="wind") {
          await again(id);
          await hit(option("surface",".wr-adjust"));
          assert.equal(await p.locator(".wr-work").getAttribute("data-stage"),"change");
          assert.equal(await p.locator(".wr-controls [role=status]").count(),1);
        }
        await hit(task.field==="place" ? ".wr-pin[data-point='"+task.target+"']" : option(task.target,".wr-adjust"));
        const labels=await p.locator(".wr-contrast b").allTextContents();
        assert.deepEqual(labels,[readMap(id,task.scene).label,readMap(id,{...task.scene,[task.field]:task.target}).label]);
        report.guided++;
      }
      await check("reason");
      assert.equal(await p.locator(primary).isDisabled(),true);
      assert.equal(await p.locator(".wr-result").count(),0);
      if (!task.choices) {
        assert.equal(await p.locator(".wr-pin[data-current=true]").getAttribute("data-point"),String(task.decision));
        if(id==="wind")await again(id);
      }
      if(task.scale)assert.equal(await p.locator(".wr-valley strong").count(),0);
      await choose(task.reason);
      await hit(primary);
      await check("result");
      assert.equal(await p.locator(".wr-result [data-ok=true]").count(),1);
      assert.equal(await p.locator(".wr-result>p").first().innerText(),task.explanation);
      assert.equal(await p.locator(".wr-valley strong").count(),3);
      report.attempts++;
      if (i<tasks.length-1) await hit(primary);
    }
    const row=(await read()).layers[id];
    assert.deepEqual(progress(id,row),{answered:4,independent:4,review:[]});
    await hit(option("free",".ws-path"));
    await check("free");
    await hit(".wr-pin[data-point='2']");
    await hit(option("B",".wr-free"));
    await hit(option("15",".wr-free"));
    if(await p.locator(".wr-levels").count()) {
      await hit(option("850",".wr-levels"));
      assert.match(await p.locator(".wr-conclusion").innerText(),/pod ziemią/);
      await hit(option("surface",".wr-levels"));
    }
    await hit(".ws-info");await p.locator(".ws-dialog[open]").waitFor();
    assert.ok(await p.locator(".ws-source-links a").count());
    await renderCheck();
    await press("Escape");
  }
  where="retry a wrong answer with help";
  await pick("wind");
  await hit(option("test",".ws-path"));
  await hit(option(1,".wr-tests"));
  await hit(".wr-repeat button:first-child");
  await hit(".ws-info");await hit(".ws-dialog .ws-primary");
  await p.locator(".ws-source-links").waitFor();
  await press("Escape");
  await hit(".wr-pin[data-point='0']");
  await hit(primary);
  assert.equal(await p.locator(".wr-pin[data-current=true]").getAttribute("data-point"),"0");
  await choose(0);await hit(primary);
  await p.locator(".wr-result [data-ok=false]").waitFor();
  assert.equal(await p.locator(".wr-pin[data-current=true]").getAttribute("data-point"),"2");
  const last=(await read()).layers.wind;
  assert.equal(last.trials[1].current.helped,true);
  assert.deepEqual(progress("wind",last),{answered:4,independent:4,review:[1]});
  await hit(p.getByRole("button",{name:"Do powtórki: 1"}));
  await check("predict");
  assert.equal(await p.locator(".wr-result").count(),0);
  assert.deepEqual((await read()).layers.wind.trials[1].first,last.trials[1].first);
}

async function readerZoom() {
  await p.emulateMedia({reducedMotion:"reduce"});
  await p.goto(base+"#/layers/decoder/cloud-base");
  await p.locator(".wr-board").waitFor();
  const examine=async(label)=>{
    for (const w of width===320 ? [320,360,390,430,480,568] : [640,720,768,844,960,1024,1180,1280,1440]) {
      await p.setViewportSize({width:w,height:heightOf[w]});
      for (const s of [100,125,150,200]) {
        where=label+" "+w+" "+s;
        await p.evaluate(s=>document.documentElement.style.fontSize=s+"%",s);
        await renderCheck();
      }
    }
    await p.evaluate(()=>document.documentElement.style.fontSize="100%");
    await p.setViewportSize({width,height});
  };
  await examine("guide");
  await hit(".ws-menu");await inspectImages();await examine("menu");await press("Escape");
  await hit(".ws-pick");await inspectImages();await examine("list");await hit("[data-layer-id=temperature]");
  await hit(option("test",".ws-path"));await hit(option(3,".wr-tests"));
  await examine("legend");
  await pick("rain-thunder");
  await hit(option("free",".ws-path"));await examine("interval");
  await pick("cloud-tops");
  await hit(option("free",".ws-path"));await examine("large values");
  await pick("humidity");
  await hit(option("free",".ws-path"));await hit(option("925",".wr-levels"));
  await examine("pressure");
}

const checks = {reader, readerZoom, journey, zoom, a11y, integration, cache, interaction, blocked, tabs, quota};
try {
  assert.ok(checks[v.flow]);
  mkdirSync(v.output,{recursive:true});
  if(!standalone)server=await preview({base:prefix,build:{outDir},preview:{host:"127.0.0.1",port:0}});
  base=standalone?pathToFileURL("../CHMURNIK-Warstwy-1.6.html").href:"http://127.0.0.1:"+server.httpServer.address().port+prefix;
  b=await pw[v.engine].launch({headless:true});
  const ctx=await b.newContext({locale:"pl-PL",timezoneId:"Europe/Warsaw",viewport:{width,height},hasTouch:touch,
    isMobile:width<750&&v.engine!=="firefox",serviceWorkers:v.flow==="cache"?"allow":"block",
    reducedMotion:width===320||width>=1200?"reduce":"no-preference"});
  if(native)await ctx.addInitScript(()=>{window.CapacitorCustomPlatform={name:"ios"};});
  p=await ctx.newPage();
  p.setDefaultTimeout(5200);
  p.on("pageerror",e=>report.errors.push(e.message.slice(0,300)));
  p.on("response",r=>{if(r.status()>=400)report.errors.push([r.status(),new URL(r.url()).pathname]);});
  p.on("request",r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(base))report.errors.push("external: "+new URL(r.url()).host);});
  await checks[v.flow]();
  assert.deepEqual(report.errors,[]);
  assert.deepEqual(report.problems.slice(0,4),[],report.problems.length+" layout or accessibility issues");
  report.passed=true;
  console.log("PASS",label,JSON.stringify(report));
} catch(e) {
  report.where=where;
  report.failure=e.message.slice(0,800);
  console.error("FAIL",label,where,report.failure,e.stack.split("\n").filter(x=>x.includes("check-warstwy.mjs")).slice(0,2));
  if(p)await p.screenshot({path:v.output+"/"+label+"-failure.png",animations:"disabled",timeout:3500}).catch(()=>{});
  process.exitCode=1;
} finally {
  writeFileSync(v.output+"/"+label+".json",JSON.stringify(report,null,2)+"\n");
  await b?.close();
  await server?.close();
}
