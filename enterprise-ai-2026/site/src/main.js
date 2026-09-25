import QRCode from "qrcode";
import "./analytics.js";
import "./style.css";
import "./themes.css";
import "./enterprise.css";
import "./revision.css";
import { slides } from "./data/slides.js";
import { createStage } from "./scene.js";
import { createJourney, smooth, clamp } from "./journey.js";
import { createEvidence } from "./evidence.js";
import { createFollower } from "./motion.js";
import { createScrollRoute } from "./scroll-route.js";
const scrollRoute = createScrollRoute(slides);
const journey = createJourney(slides);
let evidence;
const hardwareFollower = createFollower();
let snapHardware = true;
let articles = [],
  displayedY = null,
  graphicsPosition = 0;

const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const params = new URLSearchParams(location.search),
  presenterMode = params.has("presenter");
const channel =
  typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("enterprise-ai-2026")
    : null;
let active = 0,
  positions = [],
  target = null,
  springPosition = 0,
  velocity = 0,
  lastFrame = 0,
  lastBroadcast = 0,
  scrollIdle = 0,
  programmatic = false,
  graphics = null,
  graphicsFailed = false,
  startedAt = null,
  pausedMs = 0,
  paused = true,
  freezeTime = null,
  objectTween = 0;
const titleOf = (s) =>
  s.div
    ? s.name
    : (
        s.html.match(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/)?.[1] ||
        s.sourceTitle.split(" (~")[0]
      )
        .replace(/<br\s*\/?>/g, " ")
        .replace(/<[^>]*>/g, "")
        .replace(/&amp;/g, "&");
const idFromHash = () =>
  Math.max(
    0,
    slides.findIndex(
      (s) => s.id === decodeURIComponent(location.hash.slice(1)),
    ),
  );
function sendState() {
  channel?.postMessage({
    type: "state",
    index: active,
    id: slides[active].id,
    startedAt,
    pausedMs,
    paused,
  });
}
function contract(s) { return -2; }
function stripLegacy(html) {
  const holder = document.createElement("div");
  holder.innerHTML = html || "";
  holder
    .querySelectorAll(".foot,.fivedots,.eyebrow")
    .forEach((e) => e.remove());
  holder.querySelectorAll("[style]").forEach((e) => e.removeAttribute("style"));
  holder.querySelectorAll(".cnt").forEach((el) => {
    const n = Number(el.dataset.n);
    el.textContent =
      el.dataset.fmt === "comma"
        ? n.toLocaleString("en-US")
        : n + ({ pct: "%", pctplus: "%+", x: "×" }[el.dataset.fmt] || "");
  });
  return holder.innerHTML;
}
function sources(s) {
  const holder = document.createElement("div");
  holder.innerHTML = s.h || "";
  return (s.sources || [...holder.querySelectorAll(".foot a")])
    .map((a, i) => {
      let label;
      try {
        const u = new URL(a.href);
        label =
          u.hostname.replace(/^www\./, "") +
          (u.hostname === "github.com"
            ? " / " +
              u.pathname.split("/").filter(Boolean).slice(0, 2).join("/")
            : "");
      } catch {
        label = a.textContent;
      }
      return `<a href="${a.href}" target="_blank" rel="noopener" title="${a.href}">[${i + 1}] ${label}</a>`;
    })
    .join(" &nbsp; ");
}
function build() {
  $("#slides").innerHTML = slides
    .map(
      (s) =>
        `<section class="slide ${s.layout}" id="slide-${s.id}" aria-label="Slide ${s.id}: ${titleOf(s)}" aria-hidden="true" data-id="${s.id}" style="--accent:${s.accent}"><div class="content">${s.html === s.h ? stripLegacy(s.html) : s.html}${s.scene && s.scene !== "landscape" ? `<div class="static-object">${s.scene === "sealed" ? "execute_code<br><small>01 SPAN / CONTENTS OPAQUE</small>" : s.scene === "engine" ? "desired state<br>↓<br>controller<br>↑<br>observed state" : "AG–01<br>NETWORK / ACTIVE"}</div>` : ""}</div><div class="foot">${sources(s)}</div></section>`,
    )
    .join("");
  $("#rail").innerHTML = slides
    .map(
      (s) =>
        `<button data-go="${s.index}" class="${s.div ? "divider" : ""}" aria-label="Slide ${s.id}: ${titleOf(s)}" title="${s.id} · ${titleOf(s)}"></button>`,
    )
    .join("");
  $("#slide-index").innerHTML = slides
    .map(
      (s) =>
        `<button data-go="${s.index}" class="${s.div ? "is-divider" : ""}"><span>${s.id}</span>${titleOf(s)}</button>`,
    )
    .join("");
  $$("[data-go]").forEach((b) =>
    b.addEventListener("click", () => {
      go(Number(b.dataset.go));
      $("#navigator").close();
    }),
  );
  $$("[data-object-t]").forEach((b) =>
    b.addEventListener("click", () => {
      objectProgress(Number(b.dataset.objectT), true);
    }),
  );
}
function resize() {
  const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
  $("#stage").style.setProperty("--scale", scale);
  let pos = 0;
  positions = slides.map((s) => {
    const p = pos;
    pos += innerHeight * (s.div || s.scene ? 3.6 : 2.65);
    return p;
  });
  $("#runway").style.height = positions.at(-1) + innerHeight + "px";
  graphics?.resize(
    1920 * scale * Math.min(devicePixelRatio, 2),
    1080 * scale * Math.min(devicePixelRatio, 2),
  );
  if (!presenterMode) {
    programmatic = true;
    scrollTo(0, positions[active]);
    displayedY = positions[active];
    snapHardware = true;
    target = null;
    velocity = 0;
  }
}
function nearest(y) {
  let best = 0;
  for (let i = 1; i < positions.length; i++)
    if (Math.abs(y - positions[i]) < Math.abs(y - positions[best])) best = i;
  return best;
}
function select(index, updateHash = true) {
  active = index;
  const s = slides[index];
  $$(".slide").forEach((el, i) => {
    el.classList.toggle("active", i === index);
    el.setAttribute("aria-hidden", String(i !== index));
    el.inert = i !== index;
  });
  $$("#rail button").forEach((b, i) => {
    b.classList.toggle("active", i === index);
    b.classList.toggle("passed", i < index);
    b.setAttribute("aria-current", i === index ? "step" : "false");
  });
  $$("#slide-index button").forEach((b, i) =>
    b.classList.toggle("active", i === index),
  );
  $("#act-label").textContent = s.div
    ? ""
    : s.actNumber
      ? `${String(s.actNumber).padStart(2, "0")} / ${s.actName}`
      : "OPENING KEYNOTE";
  $("#slide-label").textContent =
    `${String(index + 1).padStart(2, "0")} / ${slides.length}   ·   ${s.id}`;
  $("#stage").style.setProperty("--accent", s.accent);
  const c = contract(s);
  $("#contract-tracker").innerHTML =
    c === -2
      ? ""
      : `${c >= 0 ? ["OBSERVABILITY", "MEMORY", "IDENTITY", "SECURITY"][c] : "FOUR SYSTEMS"} ${Array.from({ length: 4 }, (_, i) => `<i class="${i === c ? "on" : ""}"></i>`).join("")}`;
  $$(".slide.active [data-object-t]").forEach((b) =>
    b.classList.toggle(
      "selected",
      Number(b.dataset.objectT) === (s.scene === "sealed" ? 1 : 0.6),
    ),
  );
  $("#previous").disabled = index === 0;
  $("#next").disabled = index === slides.length - 1;
  if (updateHash)
    history.replaceState(
      null,
      "",
      `${location.pathname}${location.search}#${s.id}`,
    );
  sendState();
}
function objectProgress(t, animate = false) {
  cancelAnimationFrame(objectTween);
  $$(".slide.active [data-object-t]").forEach((b) =>
    b.classList.toggle("selected", Number(b.dataset.objectT) === t),
  );
  if (!animate || reduced || !graphics) {
    graphics?.setObjectProgress(
      t,
      slides[active].scene === "engine" ? "engine" : "sealed",
    );
    return;
  }
  const from = graphics.getObjectProgress(),
    start = performance.now();
  const step = (now) => {
    const u = Math.min(1, (now - start) / 800),
      eased = u * u * (3 - 2 * u);
    graphics.setObjectProgress(
      from + (t - from) * eased,
      slides[active].scene === "engine" ? "engine" : "sealed",
    );
    if (u < 1) objectTween = requestAnimationFrame(step);
  };
  objectTween = requestAnimationFrame(step);
}
function go(index, instant = false) {
  index = Math.max(0, Math.min(slides.length - 1, index));
  clearTimeout(scrollIdle);
  if (presenterMode) {
    channel?.postMessage({ type: "go", index });
    return;
  }
  const destination = positions[index];
  cancelAnimationFrame(objectTween);
  graphics?.clearManual();
  if (instant || reduced) {
    target = null;
    velocity = 0;
    programmatic = true;
    scrollTo(0, destination);
    displayedY = destination;
    snapHardware = true;
    select(index);
  } else {
    target = destination;
    springPosition = scrollY;
    velocity = 0;
  }
}
function actGo(direction) {
  const currentAct = slides[active].actNumber;
  const nextAct = Math.max(0, Math.min(4, currentAct + direction));
  go(slides.findIndex((s) => s.actNumber === nextAct));
}
function initGraphics() {
  try {
    graphics = createStage(
      $("#graphics"),
      () => {
        graphicsFailed = true;
        updateGraphicsStatus();
      },
      () => {
        graphicsFailed = false;
        updateGraphicsStatus();
      },
    );
    const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
    graphics.resize(
      1920 * scale * Math.min(devicePixelRatio, 2),
      1080 * scale * Math.min(devicePixelRatio, 2),
    );
    graphicsFailed = false;
  } catch (error) {
    console.error("WebGL unavailable; static presentation is active.", error);
    graphicsFailed = true;
  }
}
function updateGraphicsStatus() {
  document.body.classList.toggle("static-mode", graphicsFailed);
  $("#graphics-status").hidden = !graphicsFailed;
  $("#graphics-status").textContent = "3D GRAPHICS UNAVAILABLE";
}
function openPresenter() {
  window.open(
    `${location.pathname}?presenter#${slides[active].id}`,
    "enterprise-presenter",
    "popup,width=1400,height=940",
  );
}
function keydown(e) {
  if (
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)
  )
    return;
  if ($("#blackout").hidden === false) {
    $("#blackout").hidden = true;
    e.preventDefault();
    return;
  }
  if ($("dialog[open]") || e.target.closest?.("[contenteditable=true]") || (["Enter"," "].includes(e.key) && e.target.closest?.("button,a"))) return;
  if (e.repeat && ["ArrowRight","ArrowLeft","PageDown","PageUp"," ","Enter"].includes(e.key)) { e.preventDefault(); return; }
  switch (e.key) {
    case "ArrowRight":
    case "PageDown":
    case "Enter":
    case " ":
      e.preventDefault();
      go((target === null ? active : nearest(target)) + 1);
      break;
    case "ArrowLeft":
    case "PageUp":
      e.preventDefault();
      go((target === null ? active : nearest(target)) - 1);
      break;
    case "ArrowDown":
      e.preventDefault();
      actGo(1);
      break;
    case "ArrowUp":
      e.preventDefault();
      actGo(-1);
      break;
    case "Home":
      e.preventDefault();
      go(0);
      break;
    case "End":
      e.preventDefault();
      go(slides.length - 1);
      break;
    case "g":
    case "G":
      $("#navigator").showModal();
      break;
    case "?":
      $("#help").showModal();
      break;
    case "p":
    case "P":
      openPresenter();
      break;
    case "b":
    case "B":
      $("#blackout").hidden = false;
      break;
    case "f":
    case "F":
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen?.().catch(() => {});
      break;
  }
}
function frame(now) {
  const dt = Math.min(0.032, (now - (lastFrame || now)) / 1000);
  lastFrame = now;
  if (target !== null) {
    const delta = target - springPosition;
    velocity += (delta * 30 - velocity * 11) * dt;
    springPosition += velocity * dt;
    const next = springPosition;
    programmatic = true;
    if (Math.abs(delta) < 0.5 && Math.abs(velocity) < 3) {
      scrollTo(0, target);
      target = null;
      velocity = 0;
    } else scrollTo(0, next);
  }
  if (displayedY === null || reduced) displayedY = scrollY;
  const follow = target !== null ? 8 : 5.5;
  displayedY += (scrollY - displayedY) * (1 - Math.exp(-dt * follow));
  if (Math.abs(scrollY - displayedY) < 0.05) displayedY = scrollY;
  const n = nearest(displayedY);
  if (n !== active) select(n);
  let interval = 0;
  while (
    interval < positions.length - 2 &&
    displayedY > positions[interval + 1]
  )
    interval++;
  graphicsPosition =
    interval +
    clamp(
      (displayedY - positions[interval]) /
        (positions[interval + 1] - positions[interval]),
    );
  if (snapHardware || reduced) {
    hardwareFollower.snap(reduced ? active : graphicsPosition);
    snapHardware = false;
  }
  const objectPosition = hardwareFollower.step(graphicsPosition, dt);
  const state = journey.sample(reduced ? active : objectPosition);
  state.route = scrollRoute.sample(reduced ? active : objectPosition);
  $("#stage").classList.toggle("theme-light",articles[active].classList.contains("theme-light"));
  $("#stage").classList.toggle("theme-dark",articles[active].classList.contains("theme-dark"));
  const isStatic = graphicsFailed;
  for (
    let i = Math.max(0, interval - 1);
    i <= Math.min(slides.length - 1, interval + 2);
    i++
  ) {
    const el = articles[i];
    const fixed = reduced || isStatic;
    const offset = fixed
      ? { x: 0, y: 0 }
      : scrollRoute.offset(i, graphicsPosition);
    const visible = fixed
      ? i === active
      : Math.abs(i - graphicsPosition) < 1.01;
    el.classList.toggle("travelling", visible);
    el.style.opacity = visible ? "1" : "0";
    el.style.transform = `translate3d(${offset.x}px,${offset.y}px,0)`;
    const children =
      el._layers || (el._layers = [...el.querySelector(".content").children]);
    for (let j = 0; j < children.length; j++) {
      // Headlines lead; the evidence follows through the same physical space.
      const depth = Math.min(j, 5) * 0.014;
      children[j].style.transform = fixed
        ? ""
        : `translate3d(${offset.x * depth}px,${offset.y * depth}px,0)`;
    }
  }
  // Clear departed articles even after an instant jump across the entire talk.
  for (let i = 0; i < articles.length; i++)
    if (Math.abs(i - graphicsPosition) > 1.01) {
      articles[i].classList.remove("travelling");
      articles[i].style.opacity = "0";
    }
  evidence?.update(
    reduced ? active : graphicsPosition,
    reduced,
    isStatic,
    scrollRoute,
    freezeTime ?? now / 1000,
    freezeTime !== null,
  );
  $("#stage").style.setProperty(
    "--journey-progress",
    String(graphicsPosition / (slides.length - 1)),
  );
  if (graphics && !isStatic) {
    try {
      graphics.draw(
        state,
        freezeTime ?? now / 1000,
        reduced,
        dt,
        freezeTime !== null,
      );
    } catch (error) {
      console.error("Graphics stopped; static slides retained.", error);
      graphicsFailed = true;
      updateGraphicsStatus();
    }
  }
  if (now - lastBroadcast > 1000) {
    sendState();
    lastBroadcast = now;
  }
  requestAnimationFrame(frame);
}
function presenter() {
  document.body.classList.add("presenter-mode");
  $("#presenter").hidden = false;
  $("#presenter").innerHTML =
    `<div class="presenter-toolbar"><h1>Enterprise AI / Presenter</h1><time id="clock">00:00 / 45:00</time><button id="timer">Start clock</button><button id="timer-reset">Reset</button><button id="p-prev">← Previous</button><button id="p-next">Next →</button></div><div class="presenter-grid"><div><span class="mono">CURRENT SLIDE</span><h2 id="presenter-current"></h2><div id="speaker-notes"></div></div><div><span class="mono">UP NEXT</span><h2 id="presenter-next"></h2><p id="presenter-warning">Original PPTX notes and source text are preserved below. Reported case-study figures are from the supplied deck; consult their sources before external publication.</p><span class="mono">← → SLIDES / ↑ ↓ ACTS · AUDIENCE WINDOW STAYS IN SYNC</span></div></div>`;
  const update = (i) => {
    active = i;
    $("#presenter-current").textContent =
      `${slides[i].id} / ${titleOf(slides[i])}`;
    $("#speaker-notes").textContent = slides[i].notes;
    $("#speaker-notes").scrollTop = 0;
    $("#presenter-next").textContent =
      i < slides.length - 1
        ? `${slides[i + 1].id} / ${titleOf(slides[i + 1])}`
        : "End of deck";
  };
  $("#slide-index").innerHTML = slides
    .map(
      (s) =>
        `<button data-go="${s.index}"><span>${s.id}</span>${titleOf(s)}</button>`,
    )
    .join("");
  $$("#slide-index button").forEach(
    (b) =>
      (b.onclick = () => {
        go(Number(b.dataset.go));
        $("#navigator").close();
      }),
  );
  update(idFromHash());
  $("#p-prev").onclick = () => go(active - 1);
  $("#p-next").onclick = () => go(active + 1);
  $("#timer").onclick = () => {
    channel?.postMessage({ type: "timer", action: paused ? "start" : "pause" });
  };
  $("#timer-reset").onclick = () =>
    channel?.postMessage({ type: "timer", action: "reset" });
  channel?.addEventListener("message", ({ data }) => {
    if (data.type === "state") {
      if (data.index !== active) update(data.index);
      startedAt = data.startedAt;
      pausedMs = data.pausedMs;
      paused = data.paused;
      $("#timer").textContent = paused ? "Start clock" : "Pause clock";
    }
  });
  setInterval(() => {
    const elapsed = paused ? pausedMs : pausedMs + Date.now() - startedAt;
    const sec = Math.floor(elapsed / 1000);
    $("#clock").textContent =
      `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")} / 45:00`;
    $("#clock").style.color = sec >= 2700 ? "#f17b70" : "";
  }, 300);
  channel?.postMessage({ type: "request-state" });
}
$$("[data-close]").forEach(
  (b) => (b.onclick = () => b.closest("dialog").close()),
);
$$("dialog").forEach((d) =>
  d.addEventListener("click", (e) => {
    if (e.target === d) {
      const r = d.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        d.close();
    }
  }),
);
addEventListener("keydown", keydown);
// Mouse-mode remotes emit a primary click; never hijack controls or selected text.
$("#blackout").addEventListener("click", () => { $("#blackout").hidden = true; });
$("#stage").addEventListener("click", e => {
  if (e.button !== 0 || e.target.closest("a,button,input,textarea,select,dialog,[role=button],[contenteditable=true]") || $("dialog[open]") || getSelection()?.toString()) return;
  if (!$("#blackout").hidden) { $("#blackout").hidden = true; return; }
  go((target === null ? active : nearest(target)) + 1);
});

$("#menu-button").onclick = () => $("#navigator").showModal();
$("#help-button").onclick = () => $("#help").showModal();
$("#previous").onclick = () => go(active - 1);
$("#next").onclick = () => go(active + 1);
if (presenterMode) {
  presenter();
} else {
  build();
  articles = $$(".slide");
  articles.forEach((el,i)=>el.classList.add("theme-"+slides[i].theme));
  evidence = createEvidence(slides);
  active = idFromHash();
  initGraphics();
  resize();
  select(active);
  updateGraphicsStatus();
  addEventListener("resize", resize);
  addEventListener(
    "pointermove",
    (e) =>
      graphics?.setPointer(
        (e.clientX / innerWidth - 0.5) * 2,
        (0.5 - e.clientY / innerHeight) * 2,
      ),
    { passive: true },
  );
  addEventListener("pointerout", (e) => {
    if (!e.relatedTarget) graphics?.setPointer(0, 0);
  });
  addEventListener("hashchange", () => go(idFromHash(), true));
  addEventListener(
    "wheel",
    () => {
      target = null;
      velocity = 0;
      cancelAnimationFrame(objectTween);
      graphics?.clearManual();
    },
    { passive: true },
  );
  addEventListener(
    "touchstart",
    () => {
      target = null;
      velocity = 0;
      cancelAnimationFrame(objectTween);
      graphics?.clearManual();
    },
    { passive: true },
  );
  addEventListener(
    "scroll",
    () => {
      if (programmatic) {
        programmatic = false;
        return;
      }
      clearTimeout(scrollIdle);
      if (target === null)
        scrollIdle = setTimeout(() => {
          const index = nearest(scrollY);
          if (Math.abs(scrollY - positions[index]) < innerHeight * 0.48)
            go(index);
        }, 800);
    },
    { passive: true },
  );
  channel?.addEventListener("message", ({ data }) => {
    if (data.type === "go") go(data.index);
    if (data.type === "request-state") sendState();
    if (data.type === "timer") {
      if (data.action === "reset") {
        pausedMs = 0;
        startedAt = null;
        paused = true;
      } else if (data.action === "start" && paused) {
        startedAt = Date.now();
        paused = false;
      } else if (data.action === "pause" && !paused) {
        pausedMs += Date.now() - startedAt;
        paused = true;
      }
      sendState();
    }
  });
  requestAnimationFrame(frame);
}
window.keynote = {
  ready: presenterMode,
  slides: slides.map((s) => ({
    id: s.id,
    title: titleOf(s),
    layout: s.layout,
    scene: s.scene,
  })),
  go(id, instant = true) {
    go(
      typeof id === "number" ? id : slides.findIndex((s) => s.id === id),
      instant,
    );
  },
  setObjectProgress: objectProgress,
  // Inspection helper still travels through the native scroll pipeline.
  scrollBetween(id, ratio) {
    const i = slides.findIndex((s) => s.id === id);
    if (i < 0 || i >= slides.length - 1) return;
    target = null;
    velocity = 0;
    clearTimeout(scrollIdle);
    programmatic = true;
    cancelAnimationFrame(objectTween);
    graphics?.clearManual();
    scrollTo(
      0,
      positions[i] + clamp(ratio) * (positions[i + 1] - positions[i]),
    );
  },
  freeze(t = 12) {
    freezeTime = t;
  },
  unfreeze() {
    freezeTime = null;
  },
  getState() {
    return {
      index: active,
      id: slides[active].id,
      settled:
        target === null &&
        (displayedY === null || Math.abs(displayedY - scrollY) < 0.5),
      journeyPosition: graphicsPosition,
      documentCamera: scrollRoute.sample(graphicsPosition),
      objectPosition: hardwareFollower.position,
      objectVelocity: hardwareFollower.velocity,
      scrollY,
      position: positions[active],
      static: graphicsFailed,
      reduced,
      graphics: graphics?.getState(),
    };
  },
  loseContext() {
    graphics?.renderer.forceContextLoss();
  },
  restoreContext() {
    graphics?.renderer.forceContextRestore();
  },
};
addEventListener(
  "pagehide",
  () => {
    graphics?.dispose();
    channel?.close();
  },
  { once: true },
);

if(!presenterMode){
  const liveURL = new URL(import.meta.env.VITE_PUBLIC_DECK_URL || location.href);
  liveURL.hash = ''; liveURL.search = '';
  const liveLink = document.querySelector('[data-live-deck]');
  liveLink.href = liveURL.href;
  const qrReady = QRCode.toString(liveURL.href, {type:'svg',margin:2,width:168,color:{dark:'#08131fff',light:'#ffffffff'}})
    .then(svg => document.querySelector('#live-deck-qr').innerHTML = svg);
  const loading=document.createElement('div');loading.id='startup-loading';loading.setAttribute('role','status');loading.textContent='Preparing the journey';document.body.append(loading);
  Promise.all([qrReady,graphics?.ready,document.fonts.ready,...[...document.images].map(img=>img.decode().catch(()=>{}))])
    .catch(error=>{console.error('Scene preparation failed',error);graphicsFailed=true;updateGraphicsStatus();})
    .finally(()=>{window.keynote.ready=true;loading.remove();});
}
