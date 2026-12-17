/* ===========================================================
   purr-wave.js: Chapter 1.
   Draws a picture of the purr's sound wave and plays it.
   The picture is calculated with maths (it is not recorded).
   =========================================================== */
(function () {
  const canvas = document.getElementById("waveCanvas");
  const g = canvas.getContext("2d");
  const slider = document.getElementById("rateSlider");
  const rateValue = document.getElementById("rateValue");
  const comment = document.getElementById("rateComment");
  const playBtn = document.getElementById("purrPlayBtn");
  const arrow = document.getElementById("breathArrow");

  const WINDOW = 0.2;   // seconds of sound shown on the graph
  let rate = 25;
  let purr = null;
  let playing = false;

  // A fixed list of random numbers, so the "noise" in the picture
  // doesn't flicker every frame.
  const NOISE = Array.from({ length: 2000 }, () => Math.random() * 2 - 1);

  function describe(f) {
    if (f < 15) return "Slow enough to hear separate clicks. This is what a purr is made of.";
    if (f <= 32) return "This is the real purr zone. The clicks blur into a rumble.";
    if (f <= 60) return "Faster than a real cat. It starts to sound like a motor.";
    return "Way too fast for a purr. Now it's a buzzy voice instead.";
  }

  function draw() {
    const W = canvas.width, H = canvas.height, mid = H / 2;
    g.clearRect(0, 0, W, H);

    // centre line
    g.strokeStyle = "rgba(43,33,25,0.15)";
    g.beginPath(); g.moveTo(0, mid); g.lineTo(W, mid); g.stroke();

    // Each burst starts loud and fades away. tau controls how fast it fades.
    const period = 1 / rate;
    const tau = period / 7;
    g.strokeStyle = "#e0853a";
    g.lineWidth = 2;
    g.beginPath();
    for (let x = 0; x < W; x++) {
      const t = (x / W) * WINDOW;               // time at this pixel
      const sinceBurst = t % period;            // time since the last burst
      const env = Math.exp(-sinceBurst / tau);  // fading envelope
      const y = mid - env * NOISE[x % NOISE.length] * (H * 0.42);
      x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();

    // little teal ticks at the start of every burst, so they're easy to count
    g.fillStyle = "#2f8f83";
    let n = 0;
    for (let t = 0; t < WINDOW - 1e-9; t += period) {
      const x = (t / WINDOW) * W;
      g.fillRect(x, H - 10, 3, 10);
      n++;
    }

    g.fillStyle = "#2b2119";
    g.font = "600 22px 'JetBrains Mono', monospace";
    g.fillText(n + " bursts in 0.2 s → " + rate + " per second", 14, 30);
  }

  function update() {
    rate = Number(slider.value);
    rateValue.textContent = rate;
    comment.textContent = describe(rate);
    if (purr) purr.setRate(rate);
    draw();
  }

  slider.addEventListener("input", update);

  // Preset buttons (Real cat / Slow it down / Speed it up)
  document.querySelectorAll("#ch1 [data-rate]").forEach(btn => {
    btn.addEventListener("click", () => {
      slider.value = btn.dataset.rate;
      update();
      if (!playing) playBtn.click();
    });
  });

  playBtn.addEventListener("click", () => {
    PurrAudio.turnOn();                 // switch sound on if it was off
    if (!purr) purr = PurrAudio.createPurr();
    playing = !playing;
    purr.setRate(rate);
    purr.setLevel(playing ? 0.9 : 0);
    playBtn.textContent = playing ? "Stop" : "Play this purr";
  });

  // Breathing arrow: follows the real sound if it's playing,
  // otherwise just a clock that goes in and out.
  function breathLoop(now) {
    const phase = purr ? purr.breathPhase() : Math.sin(now / 1000 * 2 * Math.PI * 0.35);
    arrow.textContent = phase >= 0 ? "out ↑" : "in ↓";
    requestAnimationFrame(breathLoop);
  }
  requestAnimationFrame(breathLoop);

  // Redraw once fonts have loaded so the label uses the right font.
  if (document.fonts) document.fonts.ready.then(draw);
  update();
})();
