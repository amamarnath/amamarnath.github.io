import { clip as homeClip } from "./byte-clip-home.mjs?v=7";
const clips = new Map([["home",homeClip]]);

import { mountByte, byte } from "./byte.js?v=6";
import { clipName, normalizeLine } from "./clip-name.mjs";

const scenes = [["home","wave"],["about","peek"],["projects","rocket"],["skills","juggle"],["education","salute"],["contact","dance"]];
export function mountGuides({apiBase=""}={}) {
  const audio = new Audio();
  audio.preload = "auto";
  audio.hidden = true; audio.id = "byte-narration-audio"; document.body.append(audio);
  let active, playingEntry, frame = 0, token = 0, fetchController, blob, narrationAllowed = false, leaving = false;
  const entries = scenes.map(([id, action]) => {
    const section = document.getElementById(id);
    const bot = section.querySelector(".guide-bot");
    const start = section.querySelector(".byte-start");
    const controls = section.querySelector(".byte-controls");
    const stop = controls.querySelector("[data-byte-stop]");
    const restart = controls.querySelector("[data-byte-restart]");
    const note = section.querySelector(".byte-audio-note");
    const text = normalizeLine(section.querySelector("[data-byte-copy]").textContent);
    const entry = { id, section, bot, start, controls, note, text };
    if (id === "home") {
      start.disabled = false;
    } else if (id !== "contact") {
      start.textContent = "Loading Byte...";
      entry.preparing = import("./byte-clip-" + id + ".mjs?v=7")
        .then(({clip}) => { clips.set(id,clip); })
        .catch(() => {})
        .finally(() => {start.disabled=false;start.textContent="Click me to speak";});
    }
    mountByte(bot);
    bot.dataset.action = action;
    start.addEventListener("click", () => {
      start.hidden = true; start.setAttribute("aria-expanded","true");
      controls.hidden = false;
      narrationAllowed = true;
      select(entry, false);
      say(entry, true);
      restart.focus({preventScroll:true});
    });
    stop.addEventListener("click", () => {
      narrationAllowed = false;
      silence();
      message(entry, "Narration stopped.");
    });
    restart.addEventListener("click", () => { narrationAllowed = true; select(entry, false); say(entry, true); });
    return entry;
  });

  function message(entry, text, visible=false) {
    entry.note.textContent = text;
    entry.note.classList.toggle("sr-only", !visible);
  }
  function animate(entry) {
    entry.bot.classList.remove("byte-act");
    void entry.bot.offsetWidth;
    entry.bot.classList.add("byte-act");
  }
  function quietFace() {
    if (!playingEntry) return;
    playingEntry = null;
    byte.setSimulated(false);
    byte.setState("idle");
  }
  function silence() {
    token++;
    fetchController?.abort();
    fetchController = null;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    if (blob) { URL.revokeObjectURL(blob); blob = null; }
    quietFace();
  }
  audio.addEventListener("ended", () => {
    if (playingEntry) message(playingEntry, "");
    quietFace();
  });
  async function say(entry, allowLive = false) {
    if (!narrationAllowed || leaving || document.hidden || (entry.id === "contact" && true)) return;
    silence();
    const t = token;
    entry.start.hidden = true;
    entry.start.setAttribute("aria-expanded", "true");
    entry.controls.hidden = false;
    message(entry, "Preparing narration.");
    if (entry.preparing && !clips.has(entry.id)) {
      await entry.preparing;
      if (token !== t) return;
    }
    const clip = clips.get(entry.id);
    const name = clipName(entry.id, entry.text);
    if (clip?.name === name && audio.canPlayType("audio/mpeg")) {
      const data = atob(clip.base64);
      const decoded = Uint8Array.from(data, c => c.charCodeAt(0));
      blob = URL.createObjectURL(new Blob([decoded], {type:"audio/mpeg"}));
      audio.src = blob;
    } else audio.src = "./media/" + name;
    try {
      try {
        await audio.play();
      } catch (err) {
        if (token !== t || err.name === "NotAllowedError" || !allowLive || document.querySelector('meta[name="byte-static"]')) throw err;
        fetchController = new AbortController();
        const response = await fetch(apiBase + "/api/tts", {
          method:"POST", headers:{"Content-Type":"application/json"},
          body:JSON.stringify({text:entry.text}), signal:fetchController.signal,
        });
        if (!response.ok || !response.headers.get("content-type")?.includes("audio/wav")) throw Error("Kore unavailable");
        const wav = await response.blob();
        if (token !== t) return;
        blob = URL.createObjectURL(wav);
        audio.src = blob;
        await audio.play();
      }
      if (token !== t) return;
      playingEntry = entry;
      byte.setSimulated(true); byte.setState("speaking");
      message(entry, "Byte is speaking.");
    } catch (err) {
      if (token !== t) return;
      message(entry, err.name === "NotAllowedError" ? "Click Start over to allow sound." : "Kore audio is temporarily unavailable.", true);
    }
  }
  function currentSection() {
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 16) return entries.at(-1);
    const line = innerHeight * .38;
    return entries.findLast(e => e.section.getBoundingClientRect().top <= line) || entries[0];
  }
  function select(next, again = true) {
    if (next === active) return;
    silence();
    if (active) message(active, "");
    active = next;
    animate(next);
    if (again && narrationAllowed) say(next);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(() => {frame=0; select(currentSection());});
  }
  addEventListener("scroll",schedule,{passive:true});
  addEventListener("resize",schedule);
  addEventListener("hashchange",schedule);
  addEventListener("pagehide",silence);
  addEventListener("pageshow",() => {leaving=false; schedule();});
  document.addEventListener("visibilitychange",() => { if(document.hidden) silence(); });
  document.querySelector("[data-byte-video]")?.addEventListener("click", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    if (leaving) return;
    leaving = true;
    silence();
    animate(entries[2]);
    const href = e.currentTarget.href;
    setTimeout(() => location.assign(href), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 360);
  });
  select(currentSection(), false);
}
