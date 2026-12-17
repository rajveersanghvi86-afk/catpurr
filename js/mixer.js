/* ===========================================================
   mixer.js: Chapter 4, the "breakfast purr".
   Mix a high cry into a low purr and see/hear the difference.
   The picture is a simple "spectrum": low pitches on the left,
   high pitches on the right, and the height shows how loud each one is.
   =========================================================== */
(function () {
  const $ = id => document.getElementById(id);
  const canvas = $("mixCanvas"), g = canvas.getContext("2d");
  const slider = $("crySlider"), playBtn = $("mixPlayBtn"), comment = $("mixComment");
  let cry = 0, purr = null, playing = false;

  const MAX_HZ = 1200;
  const xOf = (hz, W) => 30 + (hz / MAX_HZ) * (W - 50);

  function draw() {
    const W = canvas.width, H = canvas.height, base = H - 30;
    g.clearRect(0, 0, W, H);

    // axis
    g.strokeStyle = "rgba(43,33,25,0.3)";
    g.beginPath(); g.moveTo(30, base); g.lineTo(W - 20, base); g.stroke();
    g.fillStyle = "#6b5a4a";
    g.font = "13px 'JetBrains Mono', monospace";
    [0, 200, 400, 600, 800, 1000].forEach(hz => g.fillText(hz + " Hz", xOf(hz, W) - 14, H - 8));

    // The purr: lots of low peaks at 25, 50, 75... Hz, getting quieter.
    g.fillStyle = "#2f8f83";
    for (let k = 1; k * 25 < 400; k++) {
      const h = (base - 20) * Math.exp(-k / 3.2);
      g.fillRect(xOf(k * 25, W) - 2, base - h, 4, h);
    }
    g.fillText("purr", xOf(40, W), 22);

    // The cry: a peak around 420 Hz plus its overtones, scaled by the slider.
    if (cry > 0) {
      g.fillStyle = "#c2416b";
      [420, 840].forEach((hz, i) => {
        const h = (base - 30) * cry * (i === 0 ? 0.85 : 0.4);
        // draw a little hill (the wobble spreads it out)
        g.beginPath();
        g.moveTo(xOf(hz - 50, W), base);
        g.quadraticCurveTo(xOf(hz, W), base - h * 2, xOf(hz + 50, W), base);
        g.fill();
      });
      g.fillText("hidden cry", xOf(380, W), 22);
    }
  }

  slider.addEventListener("input", () => {
    cry = Number(slider.value) / 100;
    $("cryValue").textContent = slider.value;
    if (purr) purr.setCry(cry);
    comment.textContent = "";
    document.querySelectorAll("#urgencyRow .btn").forEach(b => b.classList.remove("selected"));
    draw();
  });

  playBtn.addEventListener("click", () => {
    PurrAudio.turnOn();
    if (!purr) { purr = PurrAudio.createPurr(); purr.setRate(26); }
    playing = !playing;
    purr.setLevel(playing ? 0.9 : 0);
    purr.setCry(cry);
    playBtn.textContent = playing ? "Stop" : "Play";
  });

  document.querySelectorAll("#urgencyRow .btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#urgencyRow .btn").forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
      const u = Number(btn.dataset.u);
      if (cry < 0.2 && u === 1) comment.textContent = "Same as the study: a plain purr sounds calm and pleasant.";
      else if (cry >= 0.5 && u >= 2) comment.textContent = "That's what McComb's listeners felt too. The more cry, the more urgent it sounds.";
      else if (cry >= 0.5 && u === 1) comment.textContent = "Interesting, you're hard to manipulate! Most people in the study rated purrs with a cry as more urgent.";
      else if (cry < 0.2 && u > 1) comment.textContent = "Hmm, there's barely any cry in there. Try sliding it up and comparing.";
      else comment.textContent = "Somewhere in the middle. Try the two extremes (0% and 100%) back to back.";
    });
  });

  if (document.fonts) document.fonts.ready.then(draw);
  draw();
})();
