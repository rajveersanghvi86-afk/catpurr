/* ===========================================================
   cat.js: the cat at the top that you can stroke.
   Every time the pointer moves over the cat, we add a little
   "happiness". Happiness slowly drains away by itself.
   When it's high enough, the cat purrs, shakes and closes its eyes.
   =========================================================== */
(function () {
  const cat = document.getElementById("cat");
  const eyesOpen = document.getElementById("eyesOpen");
  const eyesClosed = document.getElementById("eyesClosed");
  const bar = document.getElementById("happyBar");
  const status = document.getElementById("catStatus");
  const bubbles = document.getElementById("purrBubbles");

  let happiness = 0;     // 0 = grumpy, 1 = blissful
  let lastPoint = null;  // where the pointer was last time
  let purr = null;       // the sound, created the first time it's needed
  let lastBubble = 0;

  // Convert a mouse/touch position on screen to the SVG's own coordinates.
  function toSvg(evt) {
    const r = cat.getBoundingClientRect();
    return {
      x: (evt.clientX - r.left) * (400 / r.width),
      y: (evt.clientY - r.top) * (260 / r.height)
    };
  }

  cat.addEventListener("pointermove", evt => {
    const p = toSvg(evt);
    if (lastPoint) {
      const dist = Math.hypot(p.x - lastPoint.x, p.y - lastPoint.y);
      // Only count strokes on the cat's back/head area, and ignore huge
      // jumps (that's not stroking, that's slapping).
      const onCat = p.x > 60 && p.x < 360 && p.y > 40 && p.y < 230;
      if (onCat && dist < 40) happiness = Math.min(1, happiness + dist * 0.0022);
    }
    lastPoint = p;
  });
  cat.addEventListener("pointerleave", () => { lastPoint = null; });
  // A tap counts as a click, so the browser lets us make sound now.
  cat.addEventListener("pointerdown", () => {
    if (PurrAudio.isEnabled()) PurrAudio.ensureContext();
  });

  // Add a floating "rrr" letter above the cat.
  function addBubble() {
    const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
    t.setAttribute("x", 180 + Math.random() * 140);
    t.setAttribute("y", 120 + Math.random() * 20);
    t.setAttribute("class", "purr-bubble");
    t.setAttribute("font-size", 16 + Math.random() * 10);
    t.textContent = ["rrr", "prrr", "rrrr"][Math.floor(Math.random() * 3)];
    bubbles.appendChild(t);
    setTimeout(() => t.remove(), 1700);
  }

  // This runs about 60 times a second.
  function tick(now) {
    happiness = Math.max(0, happiness - 0.0012); // slowly forgets the petting
    bar.style.width = (happiness * 100).toFixed(1) + "%";

    const purring = happiness > 0.25;
    cat.classList.toggle("purring", purring);
    eyesOpen.style.display = happiness > 0.6 ? "none" : "";
    eyesClosed.style.display = happiness > 0.6 ? "" : "none";

    if (happiness < 0.05) status.textContent = "The cat is ignoring you.";
    else if (happiness < 0.25) status.textContent = "Keep going… the cat is warming up.";
    else if (happiness < 0.6) status.textContent = "It's purring!";
    else status.textContent = "Full purr. Eyes closed. You've been accepted.";

    if (purring && now - lastBubble > 450) { addBubble(); lastBubble = now; }

    // Sound: louder purr for a happier cat (only if the sound switch is on)
    if (PurrAudio.isEnabled()) {
      if (!purr) { purr = PurrAudio.createPurr(); purr.setRate(25); }
      purr.setLevel(purring ? 0.35 + happiness * 0.65 : 0);
    } else if (purr) {
      purr.setLevel(0);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
