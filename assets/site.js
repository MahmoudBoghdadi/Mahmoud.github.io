// Floor plan illustration: a phone located from four Wi-Fi access points.
const NS = "http://www.w3.org/2000/svg";
const points = [[190, 160], [1010, 165], [470, 370], [1060, 420]];
const plan = document.querySelector(".plan");
const phone = document.getElementById("phone");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

function add(parent, tag, attrs) {
  const node = document.createElementNS(NS, tag);
  for (const key in attrs) node.setAttribute(key, attrs[key]);
  return parent.appendChild(node);
}

const lines = points.map(([x, y]) => {
  const aps = document.getElementById("aps");
  [40, 80].forEach(r => add(aps, "circle", { cx: x, cy: y, r, class: "ring" }));
  add(aps, "circle", { cx: x, cy: y, r: 8 });
  return add(document.getElementById("links"), "line", { x1: x, y1: y });
});

// Closer access points get a thicker line, like a stronger signal.
function place(x, y) {
  phone.setAttribute("transform", `translate(${x} ${y})`);
  lines.forEach((line, i) => {
    const strength = Math.max(0, 1 - Math.hypot(x - points[i][0], y - points[i][1]) / 900);
    line.setAttribute("x2", x);
    line.setAttribute("y2", y);
    line.setAttribute("stroke-width", 1 + strength * 5);
    line.setAttribute("opacity", 0.15 + strength * 0.6);
  });
}

// Narrow screens only show the middle of the plan.
const narrow = innerWidth < innerHeight;
const path = narrow ? { x: 600, w: 110 } : { x: 760, w: 230 };
let at = { x: path.x, y: 215 };
let goal = { ...at };
place(at.x, at.y);

if (!calm && window.Motion) {
  const { animate, inView, scroll, stagger, hover, press } = Motion;

  let visible = true;
  let pointerUntil = 0;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(plan);
  document.querySelector(".hero").addEventListener("pointermove", event => {
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(plan.getScreenCTM().inverse());
    goal = { x: p.x, y: p.y };
    pointerUntil = performance.now() + 2500;
  });
  (function tick(now) {
    if (visible) {
      if (now > pointerUntil) goal = { x: path.x + Math.sin(now / 3400) * path.w, y: 235 + Math.sin(now / 2300) * 90 };
      at.x += (goal.x - at.x) * 0.05;
      at.y += (goal.y - at.y) * 0.05;
      place(at.x, at.y);
    }
    requestAnimationFrame(tick);
  })(performance.now());

  animate("h1 span", { y: [80, 0] }, { duration: 0.8, delay: stagger(0.12), ease: [0.2, 0.8, 0.2, 1] });
  animate(".intro > *", { y: [30, 0] }, { duration: 0.6, delay: stagger(0.1, { startDelay: 0.4 }) });

  const hero = document.querySelector(".hero");
  scroll(animate(".plan", { y: [0, 160] }, { ease: "linear" }), { target: hero, offset: ["start start", "end start"] });
  scroll(animate("h1", { y: [0, -70] }, { ease: "linear" }), { target: hero, offset: ["start start", "end start"] });

  // Hide only what is still below the screen, so nothing visible blinks.
  document.querySelectorAll(".reveal").forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.style.opacity = 0;
    inView(el, () => { animate(el, { opacity: [0, 1], y: [40, 0] }, { duration: 0.6, ease: "easeOut" }); }, { margin: "0px 0px -60px 0px" });
  });

  hover(".btn", el => { animate(el, { scale: 1.04 }); return () => animate(el, { scale: 1 }); });
  press(".btn", el => { animate(el, { scale: 0.96 }); return () => animate(el, { scale: 1 }); });
  hover(".shot", el => {
    const img = el.querySelector("img");
    animate(img, { scale: 1.03 });
    return () => animate(img, { scale: 1 });
  });
}
