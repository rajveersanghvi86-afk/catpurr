/* ===========================================================
   healing.js: Chapter 5, "Can a purr heal bones?"
   A chart comparing the frequencies in cat purrs with the
   frequencies that von Muggenthaler reported as best for bone
   strength in vibration studies (best: 25 and 50 Hz;
   second best: 100 and 200 Hz).
   Move the pointer over the chart to read off a frequency.
   =========================================================== */
(function () {
  const $ = id => document.getElementById(id);
  const canvas = $("healCanvas"), g = canvas.getContext("2d");
  const showPurr = $("showPurrBand"), showBone = $("showBoneBand");
  let hoverHz = null;

  const MAX = 220;
  const xOf = hz => 30 + (hz / MAX) * (canvas.width - 60);
  const hzOf = x => ((x - 30) / (canvas.width - 60)) * MAX;

  function draw() {
    const W = canvas.width, H = canvas.height, base = H - 34;
    g.clearRect(0, 0, W, H);
    g.font = "14px 'JetBrains Mono', monospace";

    // purr band (25–150 Hz)
    if (showPurr.checked) {
      g.fillStyle = "rgba(47,143,131,0.25)";
      g.fillRect(xOf(25), 30, xOf(150) - xOf(25), base - 30);
      g.fillStyle = "#2f8f83";
      g.fillText("cat purr frequencies", xOf(30), 22);
    }

    // bone frequencies: tall bars = "best", short bars = "second best"
    if (showBone.checked) {
      [[25, 1], [50, 1], [100, 0.55], [200, 0.55]].forEach(([hz, s]) => {
        const h = (base - 40) * s;
        g.fillStyle = "#c2416b";
        g.fillRect(xOf(hz) - 4, base - h, 8, h);
      });
      g.fillStyle = "#c2416b";
      g.fillText("bone-strength frequencies", xOf(150), 48);
    }

    // axis + labels
    g.strokeStyle = "rgba(43,33,25,0.35)";
    g.beginPath(); g.moveTo(30, base); g.lineTo(W - 30, base); g.stroke();
    g.fillStyle = "#6b5a4a";
    [0, 25, 50, 100, 150, 200].forEach(hz => g.fillText(hz, xOf(hz) - 8, H - 12));

    // the readout under the pointer
    if (hoverHz !== null && hoverHz >= 0 && hoverHz <= MAX) {
      const x = xOf(hoverHz);
      g.strokeStyle = "#2b2119";
      g.setLineDash([4, 4]);
      g.beginPath(); g.moveTo(x, 30); g.lineTo(x, base); g.stroke();
      g.setLineDash([]);
      const inPurr = hoverHz >= 25 && hoverHz <= 150;
      const nearBone = [25, 50, 100, 200].some(b => Math.abs(b - hoverHz) < 4);
      const msg = Math.round(hoverHz) + " Hz" + (inPurr ? " · in a purr" : "") + (nearBone ? " · good for bones" : "");
      g.fillStyle = "#2b2119";
      g.fillText(msg, Math.min(x + 8, W - 260), base - 8);
    }
  }

  canvas.addEventListener("pointermove", e => {
    const r = canvas.getBoundingClientRect();
    hoverHz = hzOf((e.clientX - r.left) * (canvas.width / r.width));
    draw();
  });
  canvas.addEventListener("pointerleave", () => { hoverHz = null; draw(); });
  showPurr.addEventListener("change", draw);
  showBone.addEventListener("change", draw);

  // "How sure should we be?" buttons
  document.querySelectorAll("#evidenceRow .btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#evidenceRow .btn").forEach(b => b.classList.remove("selected", "right", "wrong"));
      const e = btn.dataset.e;
      btn.classList.add(e === "maybe" ? "right" : "wrong");
      $("evidenceComment").textContent =
        e === "maybe" ? "Good thinking. The frequencies overlap, which is a real clue, but no experiment has shown purring actually heals a cat's bones."
        : e === "proven" ? "Careful! Lots of websites say this, but nobody has proven it. Matching frequencies is a clue, not proof."
        : "Too harsh! The overlap is real and worth testing. It just hasn't been proven yet.";
    });
  });

  if (document.fonts) document.fonts.ready.then(draw);
  draw();
})();
