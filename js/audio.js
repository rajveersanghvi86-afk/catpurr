/* ===========================================================
   audio.js: all the sounds on this page are made here, with code.
   We use the Web Audio API, which is built into every browser.

   How a fake purr is built:
     1. Start with "white noise" (random hiss, like a radio between stations).
     2. Chop it into short bursts, ~25 bursts per second. Each burst is
        like one snap of the vocal folds.
     3. Muffle it with a low-pass filter so it sounds like it's coming from
        inside a furry chest.
     4. Make it swell and fade slowly, like breathing in and out.
   =========================================================== */

const PurrAudio = (function () {
  let ctx = null;        // the AudioContext (the browser's sound engine)
  let master = null;     // one volume knob that everything goes through
  let enabled = false;   // is the sound switch on?
  const listeners = [];  // functions to call when sound is turned on/off

  // Make the sound engine. Browsers only allow this after a click/tap.
  function ensureContext() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = enabled ? 0.9 : 0;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function setEnabled(on) {
    enabled = on;
    if (on) ensureContext();
    if (master) master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.05);
    listeners.forEach(fn => fn(on));
  }

  // A 2-second buffer of random numbers between -1 and 1 = white noise.
  function makeNoiseBuffer() {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  // A "shaper curve" turns a sawtooth wave (a ramp from -1 up to 1, over and
  // over) into a sharp click that quickly fades: loud at the start of each
  // cycle, quiet by the end. That's our burst shape.
  function makeBurstCurve() {
    const n = 1024;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1;  // -1 .. 1 (the sawtooth's value)
      const phase = (x + 1) / 2;        // 0 .. 1 (how far through the cycle)
      curve[i] = Math.exp(-phase * 7);  // fast decay
    }
    return curve;
  }

  /* createPurr() builds one purr "instrument" and returns controls for it:
       setRate(hz)   bursts per second
       setLevel(v)   volume from 0 to 1
       setCry(v)     how much hidden "cry" is mixed in (0 to 1), for chapter 4
       breathPhase() a number from -1 to 1 telling which way the cat is breathing */
  function createPurr() {
    ensureContext();
    const t0 = ctx.currentTime;
    const BREATH_HZ = 0.35; // about one breath cycle every 3 seconds

    // 1. noise
    const noise = ctx.createBufferSource();
    noise.buffer = makeNoiseBuffer();
    noise.loop = true;

    // 3. muffle: keep the low frequencies, cut the hiss
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 700;
    // a gentle bump around 120 Hz adds a chesty rumble
    const chest = ctx.createBiquadFilter();
    chest.type = "peaking";
    chest.frequency.value = 120;
    chest.gain.value = 9;

    // 2. the burst chopper: a sawtooth at the purr rate, bent into clicks,
    //    controls the volume of the noise
    const burstGain = ctx.createGain();
    burstGain.gain.value = 0;
    const pulseOsc = ctx.createOscillator();
    pulseOsc.type = "sawtooth";
    pulseOsc.frequency.value = 25;
    const shaper = ctx.createWaveShaper();
    shaper.curve = makeBurstCurve();
    pulseOsc.connect(shaper);
    shaper.connect(burstGain.gain);

    // 4. breathing: a very slow wave makes the volume swell and dip
    const breathGain = ctx.createGain();
    breathGain.gain.value = 0.75;
    const breathLfo = ctx.createOscillator();
    breathLfo.frequency.value = BREATH_HZ;
    const breathDepth = ctx.createGain();
    breathDepth.gain.value = 0.25;
    breathLfo.connect(breathDepth);
    breathDepth.connect(breathGain.gain);

    // overall volume of this purr
    const level = ctx.createGain();
    level.gain.value = 0;

    noise.connect(lowpass);
    lowpass.connect(chest);
    chest.connect(burstGain);
    burstGain.connect(breathGain);
    breathGain.connect(level);
    level.connect(master);

    // The hidden "cry" (chapter 4): a higher, whiny tone with a wobble
    // (vibrato), muffled a bit so it sits inside the purr.
    const cryOsc = ctx.createOscillator();
    cryOsc.type = "sawtooth";
    cryOsc.frequency.value = 420;
    const vibrato = ctx.createOscillator();
    vibrato.frequency.value = 5.5;
    const vibratoDepth = ctx.createGain();
    vibratoDepth.gain.value = 14;
    vibrato.connect(vibratoDepth);
    vibratoDepth.connect(cryOsc.frequency);
    // the cry slides up and down in pitch with each breath, like a little "mew"
    const cryGlide = ctx.createGain();
    cryGlide.gain.value = 60;
    breathLfo.connect(cryGlide);
    cryGlide.connect(cryOsc.frequency);
    const cryFilter = ctx.createBiquadFilter();
    cryFilter.type = "bandpass";
    cryFilter.frequency.value = 900;
    cryFilter.Q.value = 0.9;
    const cryGain = ctx.createGain();
    cryGain.gain.value = 0;
    cryOsc.connect(cryFilter);
    cryFilter.connect(cryGain);
    cryGain.connect(breathGain);

    [noise, pulseOsc, breathLfo, cryOsc, vibrato].forEach(n => n.start());

    // setTargetAtTime glides smoothly to a new value instead of jumping,
    // which avoids ugly clicks in the speaker.
    return {
      setRate(hz) { pulseOsc.frequency.setTargetAtTime(hz, ctx.currentTime, 0.03); },
      setLevel(v) { level.gain.setTargetAtTime(v, ctx.currentTime, 0.08); },
      setCry(v) { cryGain.gain.setTargetAtTime(v * 0.12, ctx.currentTime, 0.05); },
      breathPhase() { return Math.sin(2 * Math.PI * BREATH_HZ * (ctx.currentTime - t0)); }
    };
  }

  /* createTone() is a simple buzzing voice for the vocal fold experiment.
     A sawtooth wave sounds buzzy like a real voice. At very low rates
     (20–30 Hz) you can hear the separate clicks, just like "vocal fry". */
  function createTone() {
    ensureContext();
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = 600;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1800;
    const level = ctx.createGain();
    level.gain.value = 0;
    osc.connect(filter);
    filter.connect(level);
    level.connect(master);
    osc.start();
    return {
      setFreq(hz) { osc.frequency.setTargetAtTime(hz, ctx.currentTime, 0.03); },
      setLevel(v) { level.gain.setTargetAtTime(v * 0.18, ctx.currentTime, 0.05); }
    };
  }

  // Wire up the sound switch button in the top corner.
  document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("soundToggle");
    btn.addEventListener("click", () => {
      setEnabled(!enabled);
      btn.setAttribute("aria-pressed", String(enabled));
      btn.querySelector(".label").textContent = enabled ? "Sound on" : "Sound off";
    });
  });

  return {
    ensureContext,
    createPurr,
    createTone,
    isEnabled: () => enabled,
    turnOn: () => { if (!enabled) document.getElementById("soundToggle").click(); },
    onChange: fn => listeners.push(fn)
  };
})();
