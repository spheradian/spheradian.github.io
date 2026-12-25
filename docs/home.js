import { DESKTOP_ISSUE, fetchClosedIssues, fetchSteps, finishClosed } from "./progress/github.js";

// The levels of ADR-020, section 5.2.
const LEVELS = [
  { name: "Quarantine", badge: "DISP-RED // QUARANTINE", mark: "▲", color: "#ff6b76", app: "invoice.pdf", network: "Off, unless you turn it on", files: "None", also: "A new container every time, deleted when you close it" },
  { name: "Untrusted", badge: "UNTRUSTED // NETWORK", mark: "◆", color: "#ffd35a", app: "Web browser", network: "Yes, but not your local network", files: "Only what you pick", also: "Cannot see other applications" },
  { name: "Isolated", badge: "ISOLATED // SANDBOX", mark: "●", color: "#4fd0ff", app: "Image editor", network: "None", files: "Only what you pick", also: "Cannot see other applications" },
  { name: "Trusted", badge: "TRUSTED // VERIFIED", mark: "■", color: "#4dff97", app: "Code editor", network: "Only the allowed destinations", files: "One work folder of its own", also: "Its image is signed, and checked before it starts" },
  { name: "Core vault", badge: "DOM0 // CORE-VAULT", mark: "★", color: "#d58aff", app: "Password manager", network: "None", files: "Its own encrypted store", also: "Accepts no copy from other levels" },
  { name: "No isolation", badge: "NO ISOLATION", mark: "▽", color: "#c3cad8", app: "Any other program", network: "Not limited", files: "Not limited", also: "Nothing protects you, and the badge says so" },
];
const byId = (id) => document.getElementById(id);

function choose(level) {
  for (const button of byId("picker").children) button.ariaPressed = String(button.value === level.name);
  byId("window").style.setProperty("--level", level.color);
  byId("badge").textContent = `${level.mark} ${level.badge}`;
  byId("app").textContent = level.app;
  for (const key of ["network", "files", "also"]) byId(key).textContent = level[key];
}

function drawLevels() {
  byId("picker").replaceChildren(...LEVELS.map((level) => {
    const button = document.createElement("button");
    const mark = document.createElement("span");
    mark.textContent = level.mark;
    mark.ariaHidden = "true";
    button.type = "button";
    button.value = level.name;
    button.style.setProperty("--level", level.color);
    button.append(mark, level.name);
    button.addEventListener("click", () => choose(level));
    return button;
  }));
  byId("content").replaceChildren(...[62, 88, 74, 40].map((width) => {
    const line = document.createElement("i");
    line.style.width = `${width}%`;
    return line;
  }));
  choose(LEVELS[1]);
}

function drawSphere() {
  const shapes = [];
  for (const angle of [15, 30, 45, 60, 75, 90]) shapes.push([480 * Math.sin((angle * Math.PI) / 180), 480, 0]);
  for (const angle of [-60, -40, -20, 0, 20, 40, 60]) {
    const radians = (angle * Math.PI) / 180;
    shapes.push([480 * Math.cos(radians), 110 * Math.cos(radians), 465 * Math.sin(radians)]);
  }
  byId("arcs").replaceChildren(...shapes.map(([rx, ry, cy]) => {
    const arc = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
    for (const [name, value] of Object.entries({ rx, ry, cy })) arc.setAttribute(name, value);
    return arc;
  }));
}

function drawCount(name, states) {
  const done = states.filter(Boolean).length;
  byId(`${name}-done`).textContent = done;
  byId(`${name}-total`).textContent = states.length;
  byId(`${name}-meter`).style.width = `${(100 * done) / states.length}%`;
}

// First from the saved copy, then from GitHub.
async function drawProgress() {
  const { releases, github } = await (await fetch("progress/data.json")).json();
  const first = releases.find((release) => release.version === "v0.1");
  const items = [...first.deliverables, ...first.gate];
  const drawRelease = (list) => drawCount("release", list.map((item) => item.state === "done"));
  drawRelease(items);
  drawCount("steps", github.desktopSteps.map((step) => step.done));
  await Promise.all([
    fetchClosedIssues().then((closed) => drawRelease(finishClosed(items, closed))),
    fetchSteps(DESKTOP_ISSUE).then((steps) => drawCount("steps", steps.map((step) => step.done))),
  ]);
}

byId("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(byId("commands").textContent);
    byId("copy").textContent = "Copied";
  } catch {
    getSelection().selectAllChildren(byId("commands"));
    byId("copy").textContent = "Press Ctrl+C";
  }
});
drawLevels();
drawSphere();
drawProgress().catch(console.warn);
