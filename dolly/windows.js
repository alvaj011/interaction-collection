// Helpers for the movable windows. The actual workday is in clock.js.
const $ = (id) => document.getElementById(id);
const one = (selector, parent = document) => parent.querySelector(selector);
const click = (id, action) => (document.getElementById(id).onclick = action);
const clamp = (value, low, high) => Math.max(low, Math.min(value, high));
function art(name) {
  const extension = ["player", "ie", "msn", "mail"].includes(name) ? ".png" : ".svg";
  return '<img class="pixel" alt="" src="icons/' + name + extension + '">';
}
let z = 20,
  sound = false,
  context;
function chime(high = 720) {
  if (!sound || !context) return;
  let o = context.createOscillator(),
    g = context.createGain(),
    t = context.currentTime;
  o.type = "triangle";
  o.frequency.setValueAtTime(high, t);
  o.frequency.setValueAtTime(high * 1.5, t + 0.068);
  g.gain.setValueAtTime(0.1, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
  o.connect(g).connect(context.destination);
  o.start();
  o.stop(t + 0.25);
}
$("sound").classList.add("mute");
click("sound", () => {
  sound = !sound;
  if (sound) {
    context ??= new AudioContext();
    context.resume();
    chime();
  }
  $("sound").classList.toggle("mute", !sound);
  $("sound").setAttribute("aria-label", sound ? "Mute sound effects" : "Turn on sound effects");
});
function raise(win) {
  if (win.id === "show") return;
  if (z > 750) {
    z = 20;
    [...document.querySelectorAll(".dialog,.program")]
      .sort((a, b) => +a.style.zIndex - +b.style.zIndex)
      .forEach((w) => {
        w.style.zIndex = ++z;
      });
  }
  win.style.zIndex = ++z;
  document
    .querySelectorAll("#tasks button")
    .forEach((t) => t.classList.toggle("on", t.dataset.for === win.id));
}
// Keep the window on the screen as you drag its title bar.
function drag(win, handle) {
  win.addEventListener("pointerdown", () => raise(win));
  handle.addEventListener("pointerdown", (e) => {
    if (
      win.classList.contains("big") ||
      e.target.closest("button") ||
      e.button !== 0 ||
      (!win.classList.contains("dialog") &&
        matchMedia("(max-width:800px),(max-height:555px)").matches)
    )
      return;
    let r = win.getBoundingClientRect(),
      left = win.offsetLeft,
      top = win.offsetTop;
    handle.setPointerCapture(e.pointerId);
    handle.onpointermove = (p) => {
      let dx = clamp(p.clientX - e.clientX, -r.left, innerWidth - r.right),
        dy = clamp(
          p.clientY - e.clientY,
          -r.top,
          one(".bar").getBoundingClientRect().top - r.bottom,
        );
      if (win.id === "fansite" && !win.classList.contains("moved")) {
        top = r.top;
        win.classList.add("moved");
      }
      win.style.left = left + dx + "px";
      win.style.top = top + dy + "px";
    };
    handle.onlostpointercapture = () => (handle.onpointermove = null);
  });
}
// Add title bar buttons and a shortcut on the taskbar.
function frame(win, mini = false) {
  const head = one("header", win),
    name = head.innerText || head.textContent;
  head.innerHTML =
    art(head.dataset.icon) +
    "<span>" +
    name +
    "</span>" +
    '<div class="buttons">' +
    (mini
      ? '<button aria-label="Minimize" class="bevel">−</button><button class="max" aria-label="Maximize"></button>'
      : "") +
    '<button aria-label="Close" class="bevel">×</button></div>';
  one("button:last-child", head).onclick = () => {
    if (mini) {
      minimize(win);
      if (win.id === "player") $("stop").click();
    } else if (win.id === "show") closeClock();
    else win.remove();
  };
  if (mini) {
    one("button", head).onclick = () => minimize(win);
    one(".max", head).onclick = function () {
      const big = win.classList.toggle("big");
      this.setAttribute("aria-label", big ? "Restore size" : "Maximize");
    };
    drag(win, head);
    let t = document.createElement("button");
    t.className = "bevel";
    t.dataset.for = win.id;
    t.innerHTML = art(head.dataset.icon) + "<span>" + (head.dataset.title || name) + "</span>";
    t.setAttribute("aria-label", name);
    t.onclick = () => {
      if (!win.hidden && t.classList.contains("on")) minimize(win);
      else restore(win);
    };
    $("tasks").append(t);
  } else if (win.id !== "show") drag(win, head);
}
function minimize(win) {
  win.hidden = true;
  one('[data-for="' + win.id + '"]').classList.remove("on");
}
function restore(win) {
  win.hidden = false;
  raise(win);
  if (innerWidth <= 800 || innerHeight <= 555) win.scrollIntoView({ block: "center" });
}
function reset() {
  for (let w of programs) {
    w.style.cssText = "";
    w.classList.remove("moved", "big");
    one(".max", w).setAttribute("aria-label", "Maximize");
    w.hidden = false;
  }
  $("windows").replaceChildren();
  document.querySelectorAll("#tasks button").forEach((t) => t.classList.remove("on"));
}
const programs = [$("fansite"), $("paint"), $("player")];
for (const program of programs) frame(program, true);

frame($("show"));

window.addEventListener("resize", () => {
  for (let w of programs) {
    w.style.cssText = "";
    w.classList.remove("moved", "big");
    one(".max", w).setAttribute("aria-label", "Maximize");
  }
  document.querySelectorAll(".dialog").forEach((w) => position(w));
});
let serial = 0;
function position(w) {
  const dx = ((serial % 4) - 1) * 29,
    dy = ((serial % 4) - 1) * 34;
  w.style.left =
    clamp(innerWidth * 0.42 - w.offsetWidth * 0.5 + dx, 6, innerWidth - w.offsetWidth - 7) + "px";
  w.style.top =
    clamp(
      innerHeight * 0.4 - w.offsetHeight * 0.5 + dy,
      6,
      one(".bar").getBoundingClientRect().top - w.offsetHeight - 8,
    ) + "px";
}
// Build one pop-up with its own message and buttons.
function pop(id, title, icon, html, buttons = [], again = false) {
  if ($(id) && !again) {
    raise($(id));
    return $(id);
  }
  $(id)?.remove();
  let w = document.createElement("section");
  w.id = id;
  w.className = "win dialog";
  w.role = "dialog";
  w.setAttribute("aria-label", title);
  w.innerHTML =
    '<header data-icon="' +
    icon +
    '">' +
    title +
    '</header><div class="inner">' +
    html +
    '<div class="actions"></div></div>';
  buttons.forEach(([name, fn]) => {
    let b = document.createElement("button");
    b.className = "bevel";
    b.textContent = name;
    b.onclick = () => {
      w.remove();
      if (fn) fn();
    };
    one(".actions", w).append(b);
  });
  $("windows").append(w);
  frame(w);
  serial++;
  position(w);
  raise(w);
  chime(430);
  w.querySelectorAll("img").forEach(
    (i) =>
      (i.onload = () => {
        if (w.offsetTop + w.offsetHeight > one(".bar").getBoundingClientRect().top) position(w);
      }),
  );
  return w;
}

function closeTopWindow() {
  let topWindow = null;
  for (const win of document.querySelectorAll(".dialog")) {
    if (!topWindow || Number(win.style.zIndex) > Number(topWindow.style.zIndex)) topWindow = win;
  }
  if (topWindow) topWindow.remove();
}
