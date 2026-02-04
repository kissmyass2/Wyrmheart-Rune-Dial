const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const count = letters.length;

const step = 360 / count;
const snapOffset = step / 2;

const letterRadius = 132;
const dotRadius = 150;

const svg = document.getElementById("wheel");
const spinGroup = document.getElementById("spinGroup");
const outerWheel = document.getElementById("outerWheel");
const innerWheel = document.getElementById("innerWheel");
const lettersGroup = document.getElementById("letters");
const dotsGroup = document.getElementById("letterDots");

const letterNodes = [];

/* CREATE LETTERS + DOTS */
letters.forEach((l, i) => {
  const a = step * i - 90;

  const lx = letterRadius * Math.cos(a * Math.PI / 180);
  const ly = letterRadius * Math.sin(a * Math.PI / 180);

  const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
  t.setAttribute("x", lx);
  t.setAttribute("y", ly);
  t.textContent = l;
  t.setAttribute("class", "letter");
  lettersGroup.appendChild(t);

  const dx = dotRadius * Math.cos(a * Math.PI / 180);
  const dy = dotRadius * Math.sin(a * Math.PI / 180);

  const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  c.setAttribute("cx", dx);
  c.setAttribute("cy", dy);
  c.setAttribute("r", 5);
  c.setAttribute("class", "letter-dot");
  dotsGroup.appendChild(c);

  letterNodes.push(t);
});

/* ROTATIONS
   rotationBoth = spins outer+inner together (spinGroup)
   rotationInner = extra spin ONLY on innerWheel (inside spinGroup)
*/
let rotationBoth = 0;
let rotationInner = 0;

/* DRAG STATE */
let dragging = false;
let startAngle = 0;
let mode = null; // "both" or "inner"

/* HELPERS */
function ang(e) {
  const r = svg.getBoundingClientRect();
  return Math.atan2(
    e.clientY - (r.top + r.height / 2),
    e.clientX - (r.left + r.width / 2)
  );
}

function totalRotation() {
  return rotationBoth + rotationInner;
}

function seg(totalRot) {
  let r = ((totalRot + snapOffset) % 360 + 360) % 360;
  r = (r + 90) % 360;
  return Math.round(r / step);
}

function applyTransforms() {
  spinGroup.setAttribute("transform", `rotate(${rotationBoth})`);
  innerWheel.setAttribute("transform", `rotate(${rotationInner})`);
}

function upright() {
  const total = totalRotation();
  letterNodes.forEach(n => {
    const x = n.getAttribute("x");
    const y = n.getAttribute("y");
    n.setAttribute("transform", `rotate(${-total} ${x} ${y})`);
  });
}

/* START DRAG — OUTER = BOTH */
outerWheel.addEventListener("mousedown", (e) => {
  dragging = true;
  mode = "both";
  startAngle = ang(e);
});

/* START DRAG — INNER = INNER ONLY */
innerWheel.addEventListener("mousedown", (e) => {
  e.stopPropagation();         // prevents outer handler from also firing
  dragging = true;
  mode = "inner";
  startAngle = ang(e);
});

/* MOVE */
window.addEventListener("mousemove", (e) => {
  if (!dragging) return;

  const a = ang(e);
  const delta = (a - startAngle) * 180 / Math.PI;
  startAngle = a;

  if (mode === "both") rotationBoth += delta;
  if (mode === "inner") rotationInner += delta;

  applyTransforms();
  upright();
});

/* RELEASE + SNAP (snap TOTAL rotation, but adjust only the wheel you dragged) */
window.addEventListener("mouseup", () => {
  if (!dragging) return;
  dragging = false;

  const total = totalRotation();
  const snappedTotal = Math.round((total + snapOffset) / step) * step - snapOffset;
  const delta = snappedTotal - total;

  if (mode === "both") rotationBoth += delta;
  if (mode === "inner") rotationInner += delta;

  mode = null;

  applyTransforms();
  upright();
});

/* INITIAL */
applyTransforms();
upright();
