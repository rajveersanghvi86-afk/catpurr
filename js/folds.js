/* ===========================================================
   folds.js: Chapter 2, the vocal fold puzzle.

   Toy model of how fast vocal folds flap (based on how a guitar
   string works):

        frequency = C × √( tightness ÷ mass ) ÷ length

   - longer folds     → slower → lower sound
   - heavier folds    → slower → lower sound (this is what the pads do!)
   - looser folds     → slower → lower sound
   C is just a number picked so a cat-sized fold with no pads makes
   about 600 Hz, which is a typical meow pitch.
   =========================================================== */
(function () {
  const C = 3000;
  const CAT_LENGTH = 5; // mm, roughly cat-sized in this toy model

  const $ = id => document.getElementById(id);
  const canvas = $("foldCanvas"), g = canvas.getContext("2d");
  const lengthSlider = $("lengthSlider"), tensionSlider = $("tensionSlider"), padSlider = $("padSlider");
  const unlock = $("unlockLength");
  const freqOut = $("foldFreq"), marker = $("freqMarker"), comment = $("foldComment");
  const playBtn = $("foldPlayBtn"), slowNote = $("slowNote"), padLabel = $("padLabel");

  let freq = 600;
  let phase = 0;          // where the folds are in their open/close cycle
  let tone = null, playing = false;
  let padsUnlocked = false, solved = false;

  // The frequency bar uses a "log scale": each step right MULTIPLIES the
  // frequency, which is how our ears hear pitch.
  const BAR_MIN = 15, BAR_MAX = 1500;
  const toBar = f => (Math.log(f / BAR_MIN) / Math.log(BAR_MAX / BAR_MIN)) * 100;
  function placeZone(sel, lo, hi) {
    const el = document.querySelector(sel);
    el.style.left = toBar(lo) + "%";
    el.style.width = (toBar(hi) - toBar(lo)) + "%";
  }
  placeZone(".purr-zone", 20, 30);
  placeZone(".human-zone", 85, 180);   // typical adult male speaking pitch
  placeZone(".meow-zone", 400, 1200);  // typical meow pitch

  function compute() {
    const L = Number(lengthSlider.value);
    const T = Number(tensionSlider.value) / 100;
    const pad = Number(padSlider.value);
    return C * Math.sqrt(T / (1 + pad)) / L;
  }

  function update() {
    const L = Number(lengthSlider.value);
    const T = Number(tensionSlider.value);
    const pad = Number(padSlider.value);
    freq = compute();

    $("lengthValue").textContent = L;
    $("tensionValue").textContent = T;
    $("padValue").textContent = pad === 0 ? "none" : pad < 50 ? "small" : pad < 110 ? "medium" : "big";
    freqOut.textContent = freq < 100 ? freq.toFixed(1) : Math.round(freq);
    marker.style.left = Math.max(0, Math.min(99, toBar(freq))) + "%";
    if (tone) tone.setFreq(freq);

    // Once the visitor has tried loosening the folds (or cheated),
    // reveal the third control: the pads.
    if (!padsUnlocked && (T <= 30 || unlock.checked)) {
      padsUnlocked = true;
      padSlider.disabled = false;
      padLabel.classList.remove("locked");
    }

    const inPurrZone = freq >= 20 && freq <= 30;
    const catSized = L <= CAT_LENGTH;

    if (inPurrZone && catSized) {
      comment.textContent = "You did it! A cat-sized voice box, purring at " + freq.toFixed(1) + " Hz. The secret was the extra weight.";
      if (!solved) { solved = true; $("padReveal").hidden = false; }
    } else if (inPurrZone && !catSized) {
      comment.textContent = "That works, but this throat is far too big for a 4 kg cat. Turn off the cheat and try again.";
    } else if (freq < 20) {
      comment.textContent = "Too low now! Bring it back up into the green purr zone.";
    } else if (pad > 0) {
      comment.textContent = "Heavier folds flap more slowly. Keep going…";
    } else if (unlock.checked && L > 15) {
      comment.textContent = "Even a human-sized voice box only gets down to about 60 Hz. And it wouldn't fit in a cat! Something else is needed.";
    } else if (T <= 30) {
      comment.textContent = "Looser folds are lower, but you're stuck above " + Math.round(C * Math.sqrt(0.2) / L) + " Hz. Loosening alone can't do it. A new slider just unlocked…";
    } else {
      comment.textContent = "Try loosening the folds first.";
    }

    slowNote.textContent = "Animation slowed way down. The real folds would flap " +
      (freq < 100 ? freq.toFixed(1) : Math.round(freq)) + " times per second.";
  }

  unlock.addEventListener("change", () => {
    lengthSlider.disabled = !unlock.checked;
    $("lengthLock").textContent = unlock.checked ? "cheat mode" : "locked to cat size";
    if (!unlock.checked) lengthSlider.value = CAT_LENGTH;
    update();
  });
  [lengthSlider, tensionSlider, padSlider].forEach(s => s.addEventListener("input", update));

  playBtn.addEventListener("click", () => {
    PurrAudio.turnOn();
    if (!tone) tone = PurrAudio.createTone();
    playing = !playing;
    tone.setFreq(freq);
    tone.setLevel(playing ? 1 : 0);
    playBtn.textContent = playing ? "Stop" : "Hear these folds";
  });

  // ---------- Drawing: looking down the throat at the two folds ----------
  function draw(dt) {
    const W = canvas.width, H = canvas.height, cx = W / 2, cy = H / 2;
    const L = Number(lengthSlider.value);
    const pad = Number(padSlider.value);
    const foldH = 40 + L * 11;   // how tall the folds look (longer folds = taller)
    const foldW = 120;           // how wide each fold looks

    // Speed of the animation: real speeds are far too fast to see,
    // so we map 5–1500 Hz onto 0.4–3.5 flaps per second.
    const visHz = 0.4 + 3.1 * Math.max(0, Math.min(1, Math.log(freq / 5) / Math.log(1500 / 5)));
    phase += dt * visHz * 2 * Math.PI;
    const open = Math.max(0, Math.sin(phase)); // 0 = shut, 1 = wide open
    const gap = open * 26;

    g.clearRect(0, 0, W, H);

    // the airway (dark hole)
    g.fillStyle = "#4a2230";
    g.beginPath(); g.ellipse(cx, cy, foldW + 30, foldH / 2 + 30, 0, 0, Math.PI * 2); g.fill();

    // draw one fold on each side (side = -1 for left, +1 for right)
    for (const side of [-1, 1]) {
      g.fillStyle = "#f1b8b0";
      g.beginPath();
      const steps = 30;
      // inner (middle) edge bulges apart when open, in a lens shape
      for (let i = 0; i <= steps; i++) {
        const k = i / steps;
        const y = cy - foldH / 2 + k * foldH;
        const x = cx + side * (2 + gap * Math.sin(Math.PI * k));
        i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.lineTo(cx + side * foldW, cy + foldH / 2);
      g.lineTo(cx + side * foldW, cy - foldH / 2);
      g.closePath();
      g.fill();
      g.strokeStyle = "#c98078"; g.lineWidth = 2; g.stroke();

      // the pad: a darker blob inside the fold that grows with the slider
      if (pad > 0) {
        const r = 6 + Math.sqrt(pad / 150) * 26;
        g.fillStyle = "rgba(122,46,62,0.75)";
        g.beginPath();
        g.ellipse(cx + side * (gap * 0.8 + 18 + r * 0.6), cy, r * 0.7, Math.min(r * 1.3, foldH / 2 - 6), 0, 0, Math.PI * 2);
        g.fill();
      }
    }

    // puffs of air escaping when the folds open
    if (open > 0.3) {
      g.fillStyle = "rgba(255,255,255," + (open * 0.6).toFixed(2) + ")";
      for (let i = 0; i < 4; i++) {
        g.beginPath(); g.arc(cx + (i - 1.5) * 4, cy - 10 + i * 7, 2.5, 0, Math.PI * 2); g.fill();
      }
    }

    g.fillStyle = "#2b2119";
    g.font = "15px 'JetBrains Mono', monospace";
    g.fillText(open > 0.05 ? "open: air puffs through" : "shut", 12, 24);
    if (pad > 0) g.fillText("dark blobs = pads", 12, H - 14);
  }

  let last = performance.now();
  function loop(now) {
    draw(Math.min(0.05, (now - last) / 1000));
    last = now;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  update();

  // ---------- Prediction: does a voice box with no brain purr? ----------
  const result = $("predictResult");
  document.querySelectorAll("#predictBox [data-guess]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#predictBox [data-guess]").forEach(b => {
        b.classList.remove("selected", "right", "wrong");
        if (b.dataset.guess === "yes") b.classList.add("right");
      });
      if (btn.dataset.guess !== "yes") btn.classList.add("wrong");
      result.innerHTML = (btn.dataset.guess === "yes" ? "<b>Correct!</b> " : "<b>Surprise!</b> ") +
        "All eight voice boxes purred, at normal cat purring speeds, with no brain attached. " +
        "Air plus the heavy, padded folds was enough to keep them flapping by themselves. " +
        "This doesn't prove the brain plays no part. In a living cat, the muscles may help keep the rhythm. " +
        "But it shows the old story was incomplete.";
    });
  });
})();
