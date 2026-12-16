// The whole resignation letter is a small sketchpad.
const canvas = $("drawing");
const pen = canvas.getContext("2d");
let color = "#f70062";
let tool = "brush";
let previous = [];
let start;
let beforeStroke;
pen.lineCap = "round";
pen.lineJoin = "round";

function saveStep() {
  beforeStroke = pen.getImageData(0, 0, canvas.width, canvas.height);
  previous.push(beforeStroke);
  if (previous.length > 18) previous.shift();
  $("undo").disabled = false;
}
function clearPaper() {
  pen.fillStyle = "white";
  pen.fillRect(0, 0, 680, 365);
}
function resetArt() {
  clearPaper();
  pen.save();
  pen.translate(24, 65);
  pen.rotate(-0.095);
  pen.strokeStyle = "#fb0566";
  pen.lineWidth = 10;
  // I QUIT! in loose, mouse-drawn strokes
  const words = [
    "M47 28L116 22 M80 28L76 156 M38 162L120 151",
    "M230 20C153 8 139 169 212 158C282 147 287 9 221 21 M217 122L266 193",
    "M300 26Q284 164 330 159Q377 157 380 19",
    "M411 25L473 24 M442 26L436 158 M402 161L472 154",
    "M495 30L571 25 M536 30L523 164",
    "M606 26L593 121 M591 156L591 161",
    "M98 207Q258 191 562 201 M203 228L519 213",
  ];
  for (const word of words) pen.stroke(new Path2D(word));
  pen.lineWidth = 6;
  pen.strokeStyle = "#bd0053";
  pen.stroke(new Path2D("M576 262C521 221 542 184 571 221C598 175 636 215 576 262Z"));
  pen.font = "54px Note, cursive";
  pen.fillStyle = "#25318e";
  pen.fillText("xoxo, Dolly", 295, 276);
  pen.restore();
}
const colors = [
  "#000000",
  "#777777",
  "#840000",
  "#8d8011",
  "#008000",
  "#008080",
  "#000080",
  "#800080",
  "#7f8042",
  "#0f433a",
  "#0282fb",
  "#24477b",
  "#5323a5",
  "#a60c4d",
  "#ffffff",
  "#bcbcbc",
  "#ff0000",
  "#ffff00",
  "#00ff00",
  "#00ffff",
  "#0000ff",
  "#ff00ff",
  "#ffff87",
  "#00ff98",
  "#82ffff",
  "#8484ff",
  "#ff86ce",
  "#f70062",
];
function chooseColor(value) {
  color = value;
  one("#palette i").style.background = color;
  for (const b of $("swatches").children) b.setAttribute("aria-pressed", b.title === value);
}
for (const value of colors) {
  const b = document.createElement("button");
  b.style.background = value;
  b.title = value;
  b.setAttribute("aria-label", "Color " + value);
  b.onclick = () => chooseColor(value);
  $("swatches").append(b);
}
function chooseTool(name) {
  tool = name;
  document
    .querySelectorAll(".tools button")
    .forEach((b) => b.classList.toggle("active", b.id === tool));
}
for (const b of one(".tools").children) b.onclick = () => chooseTool(b.id);
function point(event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - r.left - canvas.clientLeft) * 680) / canvas.clientWidth,
    y: ((event.clientY - r.top - canvas.clientTop) * 365) / canvas.clientHeight,
  };
}
function draw(event) {
  if (!start) return;
  const p = point(event);
  pen.strokeStyle = tool === "eraser" ? "white" : color;
  pen.lineWidth = tool === "eraser" ? 34 : tool === "pencil" ? 3 : 9;
  const freehand = ["brush", "pencil", "eraser"].includes(tool);
  if (!freehand) pen.putImageData(beforeStroke, 0, 0);
  const dx = p.x - start.x,
    dy = p.y - start.y;
  pen.beginPath();
  if (tool === "heart" || tool === "star") {
    pen.fillStyle = color;
    pen.font = "68px Arial";
    pen.fillText(tool === "heart" ? "♥" : "★", p.x - 26, p.y + 22);
  } else if (tool === "rect") pen.rect(start.x, start.y, dx, dy);
  else if (tool === "circle")
    pen.ellipse(
      start.x + dx / 2,
      start.y + dy / 2,
      Math.abs(dx) / 2,
      Math.abs(dy) / 2,
      0,
      0,
      Math.PI * 2,
    );
  else {
    pen.moveTo(start.x, start.y);
    pen.lineTo(p.x + 0.01, p.y);
  }
  pen.stroke();
  if (freehand) start = p;
}
canvas.onpointerdown = (event) => {
  if (event.button !== 0) return;
  canvas.setPointerCapture(event.pointerId);
  saveStep();
  start = point(event);
  draw(event);
};
canvas.onpointermove = draw;
canvas.onlostpointercapture = () => (start = null);
click("undo", () => {
  if (previous.length) pen.putImageData(previous.pop(), 0, 0);
  $("undo").disabled = previous.length === 0;
});
click("clearArt", () => {
  saveStep();
  clearPaper();
});
click("resetArt", () => {
  saveStep();
  resetArt();
});
click("saveArt", () => {
  const link = document.createElement("a");
  link.download = "resignation.png";
  link.href = canvas.toDataURL();
  link.click();
});
$("undo").disabled = true;
chooseColor(color);
chooseTool("brush");
resetArt();
document.fonts.load("54px Note").then(() => {
  if (!previous.length) resetArt();
});
