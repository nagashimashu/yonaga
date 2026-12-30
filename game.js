(() => {
  "use strict";
  const S = window.STORY, $ = (id) => document.getElementById(id);
  const ID = S.id || "tsukiakari", SAVE = ID + ".save", FOUND = ID + ".endings", SOUND = "novel.sound";
  const EPS = S.episodes || [{ title: "はじめから", start: S.start }]; // 話が1つだけの物語にも対応
  const epOf = (id) => S.endings[id].ep || 0;
  const titleBg = S.titleBg || "street";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  let st = null;          // { scene, i, love, bg, face, log }
  let checkpoint = null;  // 最後の選択肢の直前
  let typing = null, full = "", waiting = false, skipping = false, skipTimer = 0;

  /* ---------- 音（効果音と環境音は合成、BGMは音声ファイル） ---------- */
  let ac, rainGain, soundOn = load(SOUND, true);
  function initAudio() {
    if (ac) { ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    const buf = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter();
    src.buffer = buf; src.loop = true;
    hp.type = "highpass"; hp.frequency.value = 500;
    lp.type = "lowpass"; lp.frequency.value = 5200;
    rainGain = ac.createGain(); rainGain.gain.value = 0;
    src.connect(hp).connect(lp).connect(rainGain).connect(ac.destination);
    src.start();
  }
  function mix() {
    if (!ac) return;
    const v = soundOn && st ? S.backgrounds[st.bg]?.volume ?? 0 : 0;
    rainGain.gain.setTargetAtTime(v * 0.07, ac.currentTime, 0.4);
    playBgm(soundOn && st && !st.quiet && !document.hidden ? S.backgrounds[st.bg]?.bgm ?? S.bgm : null);
  }
  // 曲ごとに Audio を1つ持ち、場面が変わると前の曲を下げながら次の曲を上げる
  const tracks = new Map();
  let fader = 0;
  function playBgm(src) {
    if (src && !tracks.has(src)) {
      const a = new Audio(src); a.loop = true; a.volume = 0;
      tracks.set(src, { a, level: 0 });
    }
    for (const [k, t] of tracks) {
      t.on = k === src;
      if (t.on && t.a.paused) t.a.play().catch(() => {}); // 再生を止められたら、次のクリックでもう一度試す
    }
    if (!fader) fader = setInterval(fade, 50);
  }
  function fade() {
    let busy = false;
    for (const t of tracks.values()) {
      t.level = Math.max(0, Math.min(1, t.level + (t.on ? 0.04 : -0.05)));
      t.a.volume = t.level * (S.bgmVolume ?? 1);
      if (!t.on && t.level === 0 && !t.a.paused) t.a.pause();
      if (t.on ? t.level < 1 : t.level > 0) busy = true;
    }
    if (!busy) { clearInterval(fader); fader = 0; }
  }
  function tone(f, at, len, vol) {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  }
  function se(name) {
    if (!ac || !soundOn || skipping) return;
    if (name === "bell") [[2093, 0], [2637, 0.09], [2093, 0.24], [3136, 0.33]].forEach(([f, t]) => tone(f, t, 0.9, 0.05));
    if (name === "pop") [[880, 0], [1320, 0.07]].forEach(([f, t]) => tone(f, t, 0.16, 0.05));
    if (name === "buzz") [[440, 0], [440, 0.45], [440, 0.9]].forEach(([f, t]) => tone(f, t, 0.35, 0.08));
    if (name === "cup") [[3400, 0], [4600, 0.03]].forEach(([f, t]) => tone(f, t, 0.18, 0.05));
    if (name === "paper") {
      const n = ac.createBuffer(1, ac.sampleRate * 0.25, ac.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / d.length) * Math.PI) * 0.06;
      const s = ac.createBufferSource(); s.buffer = n; s.connect(ac.destination); s.start();
    }
  }

  /* ---------- 雨 ---------- */
  const cv = $("rain"), cx = cv.getContext("2d");
  let drops = [];
  function resize() {
    cv.width = innerWidth; cv.height = innerHeight;
    drops = Array.from({ length: Math.min(260, Math.round(innerWidth / 5)) }, () => ({ x: Math.random(), y: Math.random(), z: 0.4 + Math.random() * 0.6 }));
    if (calm) drawRain(0);
  }
  function drawRain(dt) {
    cx.clearRect(0, 0, cv.width, cv.height);
    const area = S.backgrounds[curBg]?.rain;
    if (!area) return;
    const k = Math.max(cv.width / 1600, cv.height / 900), ox = (cv.width - 1600 * k) / 2, oy = (cv.height - 900 * k) / 2;
    const X = ox + area[0] * k, Y = oy + area[1] * k, W = area[2] * k, H = area[3] * k;
    cx.save(); cx.beginPath(); cx.rect(X, Y, W, H); cx.clip();
    cx.strokeStyle = "#bfe0e4";
    for (const d of drops) {
      d.y += (dt * d.z * 900) / H; if (d.y > 1) { d.y = -0.08; d.x = Math.random(); }
      const x = X + d.x * W, y = Y + d.y * H, l = 26 * d.z;
      cx.globalAlpha = 0.4 * d.z; cx.lineWidth = d.z * 1.5;
      cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - l * 0.12, y + l); cx.stroke();
    }
    cx.restore();
  }
  let last = 0;
  function frame(t) { drawRain(Math.min(0.05, (t - last) / 1000)); last = t; requestAnimationFrame(frame); }

  /* ---------- 表示 ---------- */
  let curBg = null;
  function setBg(name) {
    curBg = name; $("bg").style.backgroundImage = `url("${S.backgrounds[name].src}")`;
    if (calm) drawRain(0);
  }
  function setFace(face) {
    const im = $("chara");
    if (!face) { im.hidden = true; return; }
    if (im.getAttribute("src") !== S.characters[face]) im.src = S.characters[face];
    im.hidden = false;
  }
  function showLove() {
    const drop = (on) => `<svg class="${on ? "on" : ""}" viewBox="0 0 15 20" aria-hidden="true"><path d="M7.5 17C3 13 1 10.5 1 7.5a3.4 3.4 0 0 1 6.5-1.4A3.4 3.4 0 0 1 14 7.5C14 10.5 12 13 7.5 17Z"/></svg>`;
    $("love").innerHTML = "親しさ " + Array.from({ length: S.maxLove }, (_, i) => drop(i < st.love)).join("");
    $("love").setAttribute("aria-label", `親しさ ${st.love} / ${S.maxLove}`);
  }
  function showLive() {
    const on = !!st?.live;
    $("live-panel").hidden = !on;
    if (!on) return;
    $("viewers").textContent = st.live.toLocaleString("ja-JP") + "人が視聴中";
    $("chat").replaceChildren(...st.chat.slice(-5).map(([w, t]) => {
      const p = document.createElement("p"), b = document.createElement("b");
      b.textContent = w; p.append(b, t); if (w === S.myName) p.className = "me"; return p;
    }));
  }
  function post(line) { st.chat.push(line); showLive(); }
  function screen(name) { for (const id of ["title", "play", "ending"]) $(id).hidden = id !== name; }
  function setSkip(on) { skipping = on; $("btnSkip").setAttribute("aria-pressed", on); clearTimeout(skipTimer); if (on && waiting) advance(); }

  function finishText() {
    clearInterval(typing); typing = null; $("text").textContent = full; $("next").classList.add("ready");
    if (skipping) skipTimer = setTimeout(advance, 60);
  }
  function say(who, text) {
    full = text; waiting = true;
    $("who").textContent = who || ""; $("live").textContent = (who ? who + "。" : "") + text;
    $("next").classList.remove("ready"); $("next").hidden = false;
    clearInterval(typing);
    if (calm || skipping) return finishText();
    let n = 0; $("text").textContent = "";
    typing = setInterval(() => { $("text").textContent = full.slice(0, ++n); if (n >= full.length) finishText(); }, 34);
  }
  function save() { store(SAVE, st); }

  /* ---------- 進行 ---------- */
  function run() {
    for (;;) {
      const c = S.scenes[st.scene][st.i];
      if (!c) throw new Error(`場面「${st.scene}」が go / choice / end で終わっていません`);
      if (c.bg) { st.bg = c.bg; setBg(c.bg); mix(); }
      if (c.show) { st.face = c.show; setFace(st.face); }
      if (c.hide) { st.face = null; setFace(null); }
      if (c.se) se(c.se);
      if ("bgm" in c) { st.quiet = !c.bgm; mix(); }
      if ("live" in c) { if (!c.live || !st.live) st.chat = []; st.live = c.live; showLive(); }
      if (c.chat) post(c.chat);
      if (c.text) {
        if (c.face) { st.face = c.face; setFace(c.face); }
        save(); st.log.push([c.who || "", c.text]); say(c.who, c.text); return;
      }
      if (c.choice) { save(); checkpoint = structuredClone(st); showChoice(c.choice); return; }
      if (c.end) return finish(c.end);
      if ("ifLove" in c) jump(st.love >= c.ifLove ? c.go : c.else);
      else if (c.go) jump(c.go);
      else st.i++;
    }
  }
  function jump(scene) {
    if (!S.scenes[scene]) throw new Error(`場面「${scene}」がありません`);
    st.scene = scene; st.i = 0;
  }
  function advance() {
    if (!waiting || $("play").hidden || $("log").open) return;
    if (typing) return finishText();
    clearTimeout(skipTimer); waiting = false; st.i++; run();
  }
  function clearChoices() { $("choices").replaceChildren(); $("stage").classList.remove("choosing"); }
  function showChoice(list) {
    $("stage").classList.add("choosing");
    setSkip(false); waiting = false; $("next").hidden = true;
    if (!$("text").textContent) { // 続きから再開したとき、直前の文を表示する
      const p = st.log[st.log.length - 1]; if (p) { $("who").textContent = p[0]; $("text").textContent = p[1]; }
    }
    $("choices").replaceChildren(...list.map((o) => {
      const b = document.createElement("button");
      b.textContent = o.text;
      b.onclick = () => {
        clearChoices();
        st.love = Math.max(0, Math.min(S.maxLove, st.love + (o.love || 0))); st.log.push(["選択", o.text]);
        if (o.comment) { post([S.myName, o.comment]); se("pop"); }
        showLove(); jump(o.go); run();
      };
      return b;
    }));
    $("choices").firstChild.focus({ preventScroll: true });
  }
  function finish(id) {
    const f = new Set(load(FOUND, [])); f.add(id); store(FOUND, [...f]);
    try { localStorage.removeItem(SAVE); } catch {}
    setSkip(false); waiting = false; setFace(null);
    $("ending").querySelector("h2").textContent = S.endings[id].name; $("endNote").textContent = S.endings[id].note;
    const next = EPS.findIndex((e) => e.needs === id);
    $("btnNext").hidden = next < 0;
    if (next >= 0) { $("btnNext").textContent = EPS[next].title + "へ"; $("btnNext").onclick = () => startEp(next); }
    screen("ending"); $(next < 0 ? "btnRetry" : "btnNext").focus();
  }
  function begin(state) {
    initAudio(); st = state; st.chat ??= []; showLive(); $("text").textContent = ""; $("who").textContent = ""; clearChoices();
    setBg(st.bg); setFace(st.face); showLove(); screen("play"); mix(); run();
  }
  function startEp(n) {
    const e = EPS[n];
    begin({ scene: e.start, i: 0, love: e.love || 0, bg: e.bg || titleBg, face: null, live: false, chat: [], log: [] });
  }
  function showTitleMenu(f) {
    const open = EPS.map((e) => !e.needs || f.includes(e.needs));
    $("episodes").replaceChildren(...EPS.map((e, n) => {
      const b = document.createElement("button");
      b.textContent = e.title; b.disabled = !open[n]; b.onclick = () => startEp(n);
      if (n === open.lastIndexOf(true)) b.className = "main"; // 読める中で最新の話を目立たせる
      if (e.name) {
        const s = document.createElement("small");
        s.textContent = open[n] ? e.name : `「${S.endings[e.needs].name}」の結末で読めます`;
        b.append(s); b.classList.add("wide");
      }
      return b;
    }));
    $("found").replaceChildren(...EPS.flatMap((e, n) => {
      const ids = Object.keys(S.endings).filter((k) => epOf(k) === n), got = ids.filter((k) => f.includes(k));
      if (!got.length) return [];
      const p = document.createElement("p");
      p.textContent = `${EPS.length > 1 ? e.title + "の" : "見つけた"}結末 ${got.length} / ${ids.length}　` + ids.map((k) => (got.includes(k) ? S.endings[k].name : "？？？")).join("　");
      return [p];
    }));
  }
  function toTitle() {
    clearInterval(typing); typing = null; setSkip(false); waiting = false; st = null; mix();
    setBg(titleBg); setFace(null); clearChoices();
    const sv = load(SAVE, null);
    showTitleMenu(load(FOUND, []));
    $("btnCont").hidden = !(sv && S.scenes[sv.scene]?.[sv.i]);
    screen("title");
  }

  /* ---------- 操作 ---------- */
  $("next").onclick = advance;
  $("btnCont").onclick = () => begin(load(SAVE, null));
  $("btnRetry").onclick = () => begin(structuredClone(checkpoint));
  $("btnBack").onclick = $("btnTitle").onclick = toTitle;
  $("btnSkip").onclick = () => setSkip(!skipping);
  const soundLabel = () => { $("btnSound").textContent = soundOn ? "音 入" : "音 切"; $("btnSound").setAttribute("aria-pressed", soundOn); };
  $("btnSound").onclick = () => { soundOn = !soundOn; store(SOUND, soundOn); soundLabel(); mix(); };
  $("btnLog").onclick = () => {
    setSkip(false);
    $("logList").replaceChildren(...st.log.map(([w, t]) => {
      const p = document.createElement("p");
      if (w) { const b = document.createElement("b"); b.textContent = w; p.append(b); }
      p.append(t); return p;
    }));
    $("log").showModal(); $("logList").scrollTop = $("logList").scrollHeight;
  };
  $("logClose").onclick = () => $("log").close();
  addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && !e.repeat && (e.target === document.body || e.target === $("next"))) { e.preventDefault(); advance(); }
    const b = $("choices").children[+e.key - 1]; if (b && !$("log").open) b.click();
  });
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); mix(); });
  addEventListener("click", mix);

  document.title = S.title; $("title").querySelector("h1").textContent = S.title; $("subtitle").textContent = S.subtitle; $("credit").textContent = S.credit || "";
  [...Object.values(S.characters), ...Object.values(S.backgrounds).map((b) => b.src)].forEach((s) => { new Image().src = s; });
  soundLabel(); toTitle(); resize(); if (!calm) requestAnimationFrame(frame);
})();
