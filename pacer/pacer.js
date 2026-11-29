// RUNNING PACER
// Visual style: my own colours (week 3-6 palette) on a beige background, Gill Sans like the course slides.
// The phone measures your steps with its motion sensor and plays a beat you can feel.
// FOLLOW mode: the beat follows your own step tempo (cadence).
// PUSH mode:   the beat starts at your tempo and slowly gets faster, so you run faster.
// RUN 20 mode: a 20-minute run with warm-up, two runs with walking breaks, a push and cool-down. The beat changes by itself,
//              and the phone buzzes twice and the screen flashes when a new part starts.
// BEAT and SHAPE change how the beat feels (pattern of hits and ADSR envelope),
// to test if it feels more like music than one even pulse.
//
// Open it on the phone through https (e.g. upload to bysommer.dk) with Chrome.
// Tap START once: this allows the sensors and the sound.
// Laptop test: S = fake a step (tap it in your running rhythm), SPACE start/stop,
// M mode, B next beat, A next shape, F next feel, L lock/unlock, UP/DOWN tempo, [ ] sensitivity.
// LOCK: taps are ignored while running. Hold a finger on the screen for 1 second to unlock.
//
// One beat = one step. Each beat is split in 4 small slots, so a pattern
// is 16 slots long (4 steps).
//
// References (p5.js 1.5 and p5.sound 1.0.1, the versions in the libraries folder):
// Builds on rytmeTest (tempo with millis, buttons) and adsrTest (oscillator + envelope).
// Course: Lecture 6 slides PEI_sensors_2026.pdf (motion sensor, user interaction, https)
// Font taken from the course slides (Lecture 8 and 12), colours are my own palette
//   accelerationX: https://v1.p5js.org/reference/p5/accelerationX/
//   accelerationY: https://v1.p5js.org/reference/p5/accelerationY/
//   accelerationZ: https://v1.p5js.org/reference/p5/accelerationZ/
//   sqrt(): https://v1.p5js.org/reference/p5/sqrt/
//   millis(): https://v1.p5js.org/reference/p5/millis/
//   deltaTime: https://v1.p5js.org/reference/p5/deltaTime/
//   lerp(): https://v1.p5js.org/reference/p5/lerp/
//   nf(): https://v1.p5js.org/reference/p5/nf/
//   constrain(): https://v1.p5js.org/reference/p5/constrain/
//   map(): https://v1.p5js.org/reference/p5/map/
//   round(): https://v1.p5js.org/reference/p5/round/
//   red() / green() / blue(): https://v1.p5js.org/reference/p5/red/
//   textFont(): https://v1.p5js.org/reference/p5/textFont/
//   textWidth(): https://v1.p5js.org/reference/p5/textWidth/
//   p5.Oscillator: https://v1.p5js.org/reference/p5.sound/p5.Oscillator/
//   p5.Oscillator.amp(): https://v1.p5js.org/reference/p5.Oscillator/amp/
//   p5.Oscillator.setType(): https://v1.p5js.org/reference/p5.Oscillator/setType/
//   p5.Envelope: https://v1.p5js.org/reference/p5.sound/p5.Envelope/
//   p5.Envelope.setADSR(): https://v1.p5js.org/reference/p5.Envelope/setADSR/
//   p5.Envelope.setRange(): https://v1.p5js.org/reference/p5.Envelope/setRange/
//   p5.Envelope.play(): https://v1.p5js.org/reference/p5.Envelope/play/
//   userStartAudio(): https://v1.p5js.org/reference/p5/userStartAudio/
//   floor(): https://v1.p5js.org/reference/p5/floor/
//   Array.join() (plain JavaScript): https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/join
//   mousePressed() (also runs on a tap on the phone): https://v1.p5js.org/reference/p5/mousePressed/
//   mouseReleased() (also runs when the finger lifts): https://v1.p5js.org/reference/p5/mouseReleased/
//   beginShape() / vertex(): https://v1.p5js.org/reference/p5/beginShape/
//   String.charAt() (plain JavaScript): https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/charAt
// Not p5:
//   DeviceMotionEvent.requestPermission() (iPhone): https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static
//   navigator.vibrate() (Chrome on Android only): https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate
//   navigator.wakeLock (keeps the screen on while running): https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API


// ---------- Tempo ----------

let bpm = 160;            // beats per minute = steps per minute
let running = false;
let nextSlotTime = 0;     // time in ms when the next slot plays
let slot = 0;             // which of the 16 slots we are on
let beatFlash = 0;        // size of the circle, jumps up on each step beat

// ---------- Modes ----------

let mode = "FOLLOW";      // "FOLLOW", "PUSH" or "RUN 20"

// Push settings
let pushEvery = 15000;    // ms between each tempo increase
let pushStepSize = 2;     // BPM added each time
let pushMax = 16;         // stop after this many BPM above the start
let pushStartBpm = 160;
let lastPush = 0;
let waitingForRunner = false;

// RUN 20: the plan, in steps per minute (walking is about 110-125, easy jogging 145-160, running 160-180)
// Each part goes slowly from "from" to "to" BPM.
// Breaks are walking parts with a slow beat, so you keep moving and the beat tells you when to run again.
let plan = [
  { name: "Warm-up: walk",     minutes: 3,   from: 115, to: 125 },
  { name: "Warm-up: easy jog", minutes: 2,   from: 145, to: 158 },
  { name: "Run 1",             minutes: 4,   from: 160, to: 165 },
  { name: "Break: walk",       minutes: 1,   from: 120, to: 120 },
  { name: "Run 2",             minutes: 4,   from: 162, to: 168 },
  { name: "Break: walk",       minutes: 1,   from: 120, to: 120 },
  { name: "Push",              minutes: 2,   from: 172, to: 178 },
  { name: "Cool-down: jog",    minutes: 1.5, from: 160, to: 150 },
  { name: "Cool-down: walk",   minutes: 1.5, from: 125, to: 110 }
];
let programSpeed = 1;     // 1 = real time. Set to 10 for a 2-minute demo (e.g. at the expo)
let programTime = 0;      // ms of the run so far (only counts while running)
let phaseIndex = -1;      // which part of the plan we are in
let programDone = false;
let phaseFlash = 0;       // screen flash when a new part starts

// ---------- Step detection ----------

let threshold = 15;       // how hard the phone must shake to count as a step
let aboveThreshold = false;
let minStepGap = 250;     // ms, a step can not come faster than this (= 240 steps/min)
let lastStep = 0;         // time of the last step in ms
let stepGaps = [];        // the last time gaps between steps
let cadence = 0;          // measured steps per minute (0 = not running)
let history = [];         // the last movement values, for the graph
let stepMarks = [];       // true where a step was found, for the graph

// ---------- Sound ----------

// Kick = the low hit on the step. Tick = a higher, short hit between the steps.
let kickOsc, kickEnv;
let tickOsc, tickEnv;

// Beat patterns, 16 slots (4 steps). The step is always on slot 0, 4, 8, 12.
// A = accent kick (strong), K = kick, k = soft kick, t = tick, T = strong tick, . = nothing
// L = long swell (a slow ADSR that rises and fades, like a pad in music)
let patternNames = ["Even", "Accent", "Heartbeat", "Kick + tick", "Groove", "Song"];
let patterns = [
  "K...K...K...K...",   // one even pulse on every step (what we had before)
  "A...K...K...K...",   // first step of 4 is stronger, like the 1 in music
  "Ak..Ak..Ak..Ak..",   // double hit: lub-dub
  "K.t.K.t.K.t.K.t.",   // tick between the steps (off-beat)
  "A.t.K.ttA.t.K.tT",   // mix: accents, ticks and small fills
  ""                    // Song: made from the parts below in setup()
];

// ---------- Song ----------
// A "song" made only of our own hits and ADSR shapes, felt more than heard.
// Like music it has parts: quiet intro, verse, a build-up, a big chorus, a break and an outro.
// Each line is one bar (4 steps). The step is still always on slot 0, 4, 8, 12.
let songParts = [
  { name: "Intro",    bars: ["K...k...K...k...", "K...k...K...k..."] },
  { name: "Verse",    bars: ["A...K.t.K...K.t.", "A...K.t.K...K.t.", "A...K.t.K...K.t.", "A...K.t.K.t.K.tt"] },
  { name: "Build-up", bars: ["K.t.K.t.K.t.K.tt", "K.ttK.ttK.ttK.tT"] },
  { name: "Chorus",   bars: ["L.t.K.tkA.t.K.tk", "A.t.K.tkA.t.K.tT", "L.t.K.tkA.t.K.tk", "A.tkA.tkA.tkA.tT"] },
  { name: "Break",    bars: ["A...k...k...k...", "L...k...k...k..."] },
  { name: "Outro",    bars: ["K...K...k...k...", "K...k...k...k..."] }
];
let songBarNames = [];    // the part name for each bar, to show on screen
let patternIndex = 0;

// ADSR shapes for the kick (times in seconds, sustain is a level 0-1)
// Sharp and Soft are from adsrTest, Punch is new: fast start, short body.
let shapeNames = ["Sharp", "Soft", "Punch"];
let shapes = [
  { a: 0.005, d: 0.08, s: 0.0, r: 0.05, vib: 70 },
  { a: 0.06,  d: 0.1,  s: 0.3, r: 0.15, vib: 130 },
  { a: 0.002, d: 0.15, s: 0.2, r: 0.1,  vib: 90 }
];
let shapeIndex = 0;

// FEEL: the sound of the kick, depending on what plays it.
// A phone speaker can't play deep bass (below about 200 Hz), so 70 Hz almost disappears on a phone.
// Phone = a tone the phone speaker can play, Buzz = rough square wave that makes the phone buzz,
// Bass = deep 70 Hz for an external speaker or headphones against the body.
// Silent = no sound at all, only the phone's vibration motor (Android) and the screen.
// The phone speaker can only make you feel something by playing a sound, so Phone and Buzz are loud.
let feelNames = ["Silent", "Phone", "Buzz", "Bass"];
let feels = [
  { freq: 70,  type: 'sine', silent: true },
  { freq: 180, type: 'triangle' },
  { freq: 250, type: 'square' },
  { freq: 70,  type: 'sine' }
];
let feelIndex = 0;

let buttons = [];
let locked = false;       // when true, taps on the buttons are ignored
let showSettings = false; // true = the settings buttons are showing
let screenLayout;         // y positions for everything, from makeLayout()
let pressStart = 0;       // when the finger went down, to measure a long press
let lastKeyStep = 0;

// Colours and font from the course slides:
// My own colours (same palette as week 3-6), on a beige background
let offWhite, sage, deepSage, orangeRed, mustard, ink;


function setup() {
  createCanvas(windowWidth, windowHeight);
  offWhite  = color(244, 239, 230);   // beige background
  sage      = color(156, 175, 136);
  deepSage  = color(92, 112, 88);
  orangeRed = color(226, 88, 52);
  mustard   = color(222, 168, 74);
  ink       = color(42, 40, 37);       // text
  textFont('"Gill Sans", "Gill Sans MT", Calibri, sans-serif');  // the slides use Gill Sans

  // Kick: low sine tone, the envelope controls its volume (like adsrTest)
  kickEnv = new p5.Envelope();
  kickOsc = new p5.Oscillator('sine');
  kickOsc.amp(kickEnv);
  kickOsc.start();
  setFeel(0);
  setShape(0);

  // Tick: higher triangle tone with a very short envelope
  tickEnv = new p5.Envelope();
  tickEnv.setADSR(0.002, 0.05, 0.0, 0.04);   // a bit longer, so it is easier to notice
  tickOsc = new p5.Oscillator('triangle');
  tickOsc.freq(400);
  tickOsc.amp(tickEnv);
  tickOsc.start();

  // Put the song parts together into one long pattern (16 slots per bar)
  let allBars = [];
  for (let part of songParts) {
    for (let bar of part.bars) {
      allBars.push(bar);
      songBarNames.push(part.name);
    }
  }
  patterns[5] = allBars.join("");

  makeButtons();
}


function draw() {
  background(offWhite);

  readSensor();
  updateTempo();
  playBeat();
  drawScreen();

  // Holding UP/DOWN keeps changing the tempo
  if (keyIsPressed && millis() - lastKeyStep > 400) {
    if (keyCode === UP_ARROW) changeBpm(5);
    if (keyCode === DOWN_ARROW) changeBpm(-5);
    lastKeyStep = millis();
  }
}


// ---------- Step detection ----------

// The motion sensor gives how fast the phone speeds up in x, y and z.
// When you run, the phone gets a hard bump on every step.
function readSensor() {
  // One number for how much the phone moves, in all directions together
  let move = sqrt(accelerationX * accelerationX +
                  accelerationY * accelerationY +
                  accelerationZ * accelerationZ);

  // A step = the movement goes over the threshold.
  // It must drop again before the next step can count, so one bump = one step.
  let isStep = false;
  if (!aboveThreshold && move > threshold && millis() - lastStep > minStepGap) {
    registerStep();
    aboveThreshold = true;
    isStep = true;
  }
  if (move < threshold * 0.6) {
    aboveThreshold = false;
  }

  // Save for the graph (keep the last 150 values)
  history.push(move);
  stepMarks.push(isStep);
  if (history.length > 150) {
    history.shift();
    stepMarks.shift();
  }

  // No steps for 2 seconds = not running
  if (millis() - lastStep > 2000) {
    cadence = 0;
    stepGaps = [];
  }
}

function registerStep() {
  let now = millis();
  let gap = now - lastStep;
  lastStep = now;

  if (gap < 1500) {
    stepGaps.push(gap);
    if (stepGaps.length > 8) stepGaps.shift();   // only the last 8 steps
  }

  // Average time between steps -> steps per minute
  if (stepGaps.length >= 3) {
    let sum = 0;
    for (let g of stepGaps) sum = sum + g;
    let average = sum / stepGaps.length;
    cadence = 60000 / average;
  }
}


// ---------- Tempo: follow or push ----------

function updateTempo() {
  if (mode === "FOLLOW") {
    // The beat moves slowly towards your tempo (easing, from week 4)
    if (cadence > 0) {
      bpm = bpm + (cadence - bpm) * 0.03;
    }
  }

  if (mode === "PUSH" && running) {
    if (millis() - lastPush > pushEvery) {
      lastPush = millis();

      // Only go faster if the runner keeps up (or if there is no sensor, e.g. on the laptop)
      let keepingUp = (cadence === 0) || (cadence >= bpm - 6);
      if (keepingUp && bpm < pushStartBpm + pushMax) {
        bpm = bpm + pushStepSize;
        waitingForRunner = false;
      } else if (!keepingUp) {
        waitingForRunner = true;   // wait until the runner has caught up
      }
    }
  }

  if (mode === "RUN 20") {
    updateProgram();
  }

  bpm = constrain(bpm, 60, 200);
}


// ---------- RUN 20 ----------

function updateProgram() {
  let totalMinutes = 0;
  for (let p of plan) totalMinutes = totalMinutes + p.minutes;

  // The clock only runs while the beat is playing
  if (running && !programDone) {
    programTime = programTime + deltaTime * programSpeed;
  }

  // Done after the last part
  let minutesNow = programTime / 60000;
  if (minutesNow >= totalMinutes) {
    if (!programDone) {
      programDone = true;
      running = false;
      vibrate([500, 200, 500]);
      phaseFlash = 1;
    }
    return;
  }

  // Find the part we are in, and how far into it we are (0 to 1)
  let start = 0;
  for (let i = 0; i < plan.length; i++) {
    let p = plan[i];
    if (minutesNow < start + p.minutes) {
      let amount = (minutesNow - start) / p.minutes;
      bpm = lerp(p.from, p.to, amount);

      // A new part: buzz twice and flash the screen
      if (i !== phaseIndex) {
        phaseIndex = i;
        if (programTime > 0) {
          vibrate([300, 150, 300]);
          phaseFlash = 1;
        }
      }
      return;
    }
    start = start + p.minutes;
  }
}

// Time left in the current part, as m:ss
function timeLeftInPhase() {
  let start = 0;
  for (let i = 0; i < phaseIndex; i++) start = start + plan[i].minutes;
  let msLeft = (start + plan[phaseIndex].minutes) * 60000 - programTime;
  return formatTime(msLeft / programSpeed);
}

function formatTime(ms) {
  let seconds = max(0, floor(ms / 1000));
  return floor(seconds / 60) + ":" + nf(seconds % 60, 2);
}

function resetProgram() {
  programTime = 0;
  phaseIndex = -1;
  programDone = false;
}

// Progress bar for the whole run, with a small line where each part starts
function drawProgram(y) {
  let left = 40;
  let w = width - 80;
  let totalMinutes = 0;
  for (let p of plan) totalMinutes = totalMinutes + p.minutes;

  noFill();
  stroke(sage);
  rect(left, y, w, 8, 4);
  noStroke();
  fill(orangeRed);
  rect(left, y, w * min(programTime / (totalMinutes * 60000), 1), 8, 4);

  stroke(deepSage);
  let start = 0;
  for (let p of plan) {
    let x = left + w * start / totalMinutes;
    line(x, y - 3, x, y + 11);
    start = start + p.minutes;
  }
  noStroke();
}


// ---------- Playing the beat ----------

function playBeat() {
  if (!running) return;

  // If the sketch was paused (phone screen off), start again from now
  if (millis() - nextSlotTime > 200) {
    nextSlotTime = millis();
  }

  // Time for one slot: one beat in ms divided by 4 slots
  let slotLength = 60000 / bpm / 4;

  if (millis() >= nextSlotTime) {
    let p = patterns[patternIndex];
    slot = slot % p.length;                      // in case the pattern just changed
    playSlot(p.charAt(slot));
    if (slot % 4 === 0) beatFlash = 1;           // the step beat

    slot = (slot + 1) % p.length;                // 16 slots, or many more for the Song
    nextSlotTime = nextSlotTime + slotLength;    // adding keeps the tempo even
  }
}

function playSlot(hit) {
  let shape = shapes[shapeIndex];
  let silent = feels[feelIndex].silent;   // Silent: only vibrate, no sound

  // Every normal kick uses the SHAPE the user picked
  if (hit === 'A' || hit === 'K' || hit === 'k') {
    kickEnv.setADSR(shape.a, shape.d, shape.s, shape.r);
  }

  if (hit === 'A') {
    kickEnv.setRange(0.9, 0);
    if (!silent) kickEnv.play();
    vibrate(shape.vib);
  }
  if (hit === 'K') {
    kickEnv.setRange(0.6, 0);
    if (!silent) kickEnv.play();
    vibrate(shape.vib);
  }
  if (hit === 'k') {
    kickEnv.setRange(0.3, 0);
    if (!silent) kickEnv.play();
    vibrate(40);
  }
  if (hit === 't') {
    tickEnv.setRange(0.5, 0);
    if (silent) vibrate(15);       // a tiny buzz instead of the tick sound
    else tickEnv.play();
  }
  if (hit === 'T') {
    tickEnv.setRange(0.8, 0);
    if (silent) vibrate(30);
    else tickEnv.play();
  }
  if (hit === 'L') {
    // Long swell: slow attack, high sustain, long release
    kickEnv.setADSR(0.12, 0.15, 0.6, 0.35);
    kickEnv.setRange(0.8, 0);
    if (!silent) kickEnv.play();
    // The motor can't fade, so the swell is short buzzes that get longer: weak to strong
    vibrate([20, 40, 40, 30, 80, 20, 140]);
  }
}


// Phone vibration (only Chrome on Android, iPhone ignores it)
function vibrate(ms) {
  if (navigator.vibrate) navigator.vibrate(ms);
}


// ---------- Screen ----------

function drawScreen() {
  let L = screenLayout;
  textAlign(CENTER, CENTER);
  noStroke();

  // Title like the slides: key word in orange-red capitals, the rest in ink
  textSize(22);
  let word1 = "RUNNING ";
  let word2 = "Pacer";
  let titleX = width / 2 - textWidth(word1 + word2) / 2;
  textAlign(LEFT, CENTER);
  fill(orangeRed);
  text(word1, titleX, L.title);
  fill(ink);
  text(word2, titleX + textWidth(word1), L.title);
  textAlign(CENTER, CENTER);

  // Beat tempo and your tempo
  textSize(44);
  text(round(bpm), width * 0.28, L.numbers);
  text(cadence > 0 ? round(cadence) : "-", width * 0.72, L.numbers);
  textSize(12);
  fill(deepSage);
  text("BEAT (BPM)", width * 0.28, L.numbers + 32);
  text("YOU (steps/min)", width * 0.72, L.numbers + 32);

  // Mode info (short, so it fits on small phones)
  fill(ink);
  textSize(14);
  let info = "Follow: the beat follows your steps";
  if (mode === "PUSH") {
    let left = round((pushEvery - (millis() - lastPush)) / 1000);
    info = "Push: " + pushStartBpm + " to " + (pushStartBpm + pushMax);
    if (running) info = info + "  |  faster in " + max(left, 0) + " s";
    if (waitingForRunner) info = "Push: waiting for you to catch up";
  }
  if (mode === "RUN 20") {
    info = "20 min run: press START";
    if (phaseIndex >= 0) info = plan[phaseIndex].name + "  |  " + timeLeftInPhase() + " left";
    if (programDone) info = "Done! 20 minutes. Well run.";
    drawProgram(L.info + 16);
  }
  fill(ink);
  text(info, width / 2, L.info);

  if (showSettings) {
    drawSettingsHint();
  } else {
    // Circle that jumps on each step beat (never bigger than the space it has)
    let size = L.circleMax * (0.55 + beatFlash * 0.45);
    beatFlash = max(beatFlash - 0.08, 0);
    noStroke();
    fill(running ? orangeRed : sage);
    circle(width / 2, L.circle, size);
  }

  drawPattern(L.dots);
  drawGraph(L.graphTop, L.graphH);
  drawButtons();

  // The whole screen flashes when a new part starts (for people who can't hear a signal)
  if (phaseFlash > 0) {
    noStroke();
    fill(red(mustard), green(mustard), blue(mustard), phaseFlash * 160);
    rect(0, 0, width, height);
    phaseFlash = max(phaseFlash - 0.01, 0);
  }
}

// Where everything goes on the screen. Worked out from the top and the bottom,
// so nothing overlaps on small phones. Runs in setup() and when the window changes size.
function makeLayout() {
  let L = {};
  L.title = 28;
  L.numbers = 74;
  L.info = 132;
  L.buttonH = 42;
  L.gap = 8;
  // Buttons: 3 rows at the bottom (the last one a bit taller)
  L.buttonsTop = height - (3 * L.buttonH + 2 * L.gap + 10) - 14;
  // The graph sits above the buttons, the dots above the graph
  L.graphH = constrain((L.buttonsTop - 160) * 0.28, 36, 80);
  L.graphTop = L.buttonsTop - 22 - L.graphH;
  L.dots = L.graphTop - 12;
  // The circle gets the space that is left between the info line and the dots
  let top = L.info + 30;
  let bottom = L.dots - 30;
  L.circle = (top + bottom) / 2;
  L.circleMax = constrain(bottom - top, 20, 130);
  screenLayout = L;
}

// When SETTINGS is open, the circle is replaced by a short explanation
function drawSettingsHint() {
  let L = screenLayout;
  fill(deepSage);
  textSize(13);
  text("SETTINGS: change shape, feel and sensitivity below.", width / 2, L.circle - 10);
  text("Watch the graph while you tap SENS - / +.", width / 2, L.circle + 10);
}

// Shows the pattern: big dots = kicks, small dots = ticks, the current slot is orange-red
function drawPattern(y) {
  let p = patterns[patternIndex];
  let gap = min(18, (width - 40) / 16);
  let left = width / 2 - 7.5 * gap;

  // The Song is many bars long: show the bar that is playing, and its part name
  let lastSlot = (slot + p.length - 1) % p.length;
  let bar = floor(lastSlot / 16);
  if (p.length > 16) {
    noStroke();
    fill(deepSage);
    textSize(12);
    text(songBarNames[bar] + "  |  bar " + (bar + 1) + " of " + songBarNames.length, width / 2, y - 14);
  }

  for (let i = 0; i < 16; i++) {
    let hit = p.charAt(bar * 16 + i);
    let d = 3;
    if (hit === 'A') d = 12;
    if (hit === 'K') d = 9;
    if (hit === 'k') d = 6;
    if (hit === 't' || hit === 'T') d = 5;
    if (hit === 'L') d = 14;
    let current = running && bar * 16 + i === lastSlot;
    fill(current ? orangeRed : (i % 4 === 0 ? ink : sage));
    circle(left + i * gap, y, d);
  }
}

// Graph of the movement: ink line = movement, mustard line = threshold, orange-red dots = steps
function drawGraph(top, h) {
  let left = 20;
  let w = width - 40;
  let bottom = top + h;
  let maxValue = threshold * 3;

  noFill();
  stroke(sage);
  rect(left, top, w, h);

  stroke(ink);
  beginShape();
  for (let i = 0; i < history.length; i++) {
    let x = map(i, 0, 149, left, left + w);
    let y = map(min(history[i], maxValue), 0, maxValue, bottom, top);
    vertex(x, y);
  }
  endShape();

  let yThreshold = map(threshold, 0, maxValue, bottom, top);
  stroke(mustard);
  line(left, yThreshold, left + w, yThreshold);

  noStroke();
  fill(orangeRed);
  for (let i = 0; i < stepMarks.length; i++) {
    if (stepMarks[i]) circle(map(i, 0, 149, left, left + w), top + 6, 6);
  }

  fill(deepSage);
  textSize(12);
  textAlign(LEFT, TOP);
  text("movement  |  sensitivity " + threshold, left, bottom + 4);
  textAlign(CENTER, CENTER);
}


// ---------- Buttons ----------

function makeButtons() {
  makeLayout();
  let L = screenLayout;
  buttons = [];
  let gap = L.gap;
  let h = L.buttonH;
  let w = min(160, (width - 30) / 2);
  let left = width / 2 - w - gap / 2;
  let right = width / 2 + gap / 2;
  let half = (w - gap) / 2;
  let y = L.buttonsTop;

  // Main screen: only the buttons you need while running
  buttons.push({ id: "mode", group: "main", x: left, y: y, w: w, h: h, action: toggleMode });
  buttons.push({ id: "beat", group: "main", x: right, y: y, w: w, h: h, action: nextPattern });
  // Settings screen: the same places, other buttons
  buttons.push({ id: "shape", group: "settings", x: left, y: y, w: w, h: h, action: nextShape });
  buttons.push({ id: "feel", group: "settings", x: right, y: y, w: w, h: h, action: nextFeel });

  y = y + h + gap;
  buttons.push({ id: "settings", group: "main", x: left, y: y, w: w, h: h, action: () => showSettings = true });
  buttons.push({ id: "lock", group: "main", x: right, y: y, w: w, h: h, action: () => locked = true });
  buttons.push({ id: "sens-", group: "settings", x: left, y: y, w: half, h: h, action: () => changeThreshold(-2) });
  buttons.push({ id: "sens+", group: "settings", x: left + half + gap, y: y, w: half, h: h, action: () => changeThreshold(2) });
  buttons.push({ id: "done", group: "settings", x: right, y: y, w: w, h: h, action: () => showSettings = false });

  y = y + h + gap;
  buttons.push({ id: "start", group: "both", x: left, y: y, w: 2 * w + gap, h: h + 10, action: toggleRunning });
}

// Only the buttons for the screen that is showing (main or settings)
function visibleButtons() {
  let list = [];
  for (let b of buttons) {
    if (b.group === "both") list.push(b);
    if (b.group === "main" && !showSettings) list.push(b);
    if (b.group === "settings" && showSettings) list.push(b);
  }
  return list;
}

function buttonLabel(b) {
  if (b.id === "mode") return "MODE: " + mode;
  if (b.id === "beat") return "BEAT: " + patternNames[patternIndex];
  if (b.id === "shape") return "SHAPE: " + shapeNames[shapeIndex];
  if (b.id === "feel") {
    if (feels[feelIndex].silent) return "FEEL: Silent";
    return "FEEL: " + feelNames[feelIndex] + " " + feels[feelIndex].freq + " Hz";
  }
  if (b.id === "lock") return "LOCK";
  if (b.id === "settings") return "SETTINGS";
  if (b.id === "done") return "DONE";
  if (b.id === "sens-") return "SENS -";
  if (b.id === "sens+") return "SENS +";
  if (b.id === "start") return running ? "STOP" : "START";
}

function drawButtons() {
  textSize(14);
  let list = visibleButtons();
  for (let b of list) {
    let active = (b.id === "start" && running) || (b.id === "done");
    // Thin outline, like the minimal slides
    strokeWeight(1);
    fill(active ? orangeRed : offWhite);   // active button is filled orange-red
    stroke(ink);
    rect(b.x, b.y, b.w, b.h, 4);
    noStroke();
    fill(active ? offWhite : ink);
    text(buttonLabel(b), b.x + b.w / 2, b.y + b.h / 2);
  }

  // When locked: cover the buttons and show how to unlock
  if (locked) {
    let first = list[0];
    let last = list[list.length - 1];
    noStroke();
    fill(red(offWhite), green(offWhite), blue(offWhite), 245);   // almost solid beige
    rect(0, first.y - 6, width, last.y + last.h - first.y + 12);
    fill(ink);
    textSize(18);
    text("LOCKED", width / 2, first.y + 30);
    fill(deepSage);
    textSize(13);
    text("Hold a finger on the screen for 1 second to unlock", width / 2, first.y + 58);
  }
}

function mousePressed() {
  allowSensorsAndSound();
  pressStart = millis();
  if (locked) return false;   // ignore taps while locked

  for (let b of visibleButtons()) {
    if (mouseX > b.x && mouseX < b.x + b.w && mouseY > b.y && mouseY < b.y + b.h) {
      b.action();
      return false;           // only one button per tap
    }
  }
  return false;  // stops the page from scrolling and double events on phones
}

// A long press (1 second or more) unlocks the screen
function mouseReleased() {
  if (locked && millis() - pressStart >= 1000) {
    locked = false;
  }
  return false;
}


// ---------- Keyboard (laptop test) ----------

function keyPressed() {
  allowSensorsAndSound();
  if (key === ' ') toggleRunning();
  if (key === 's' || key === 'S') registerStep();    // fake a step
  if (key === 'm' || key === 'M') toggleMode();
  if (key === 'b' || key === 'B') nextPattern();
  if (key === 'a' || key === 'A') nextShape();
  if (key === 'f' || key === 'F') nextFeel();
  if (key === 'l' || key === 'L') locked = !locked;
  if (key === '[') changeThreshold(-2);
  if (key === ']') changeThreshold(2);
  if (keyCode === UP_ARROW) changeBpm(5);
  if (keyCode === DOWN_ARROW) changeBpm(-5);
  lastKeyStep = millis();
  return false;
}


// ---------- Helpers ----------

// Browsers only allow sound and sensors after the user taps or presses a key
function allowSensorsAndSound() {
  userStartAudio();
  if (typeof DeviceMotionEvent !== "undefined" &&
      typeof DeviceMotionEvent.requestPermission === "function") {
    DeviceMotionEvent.requestPermission();   // needed on iPhone
  }
}

function toggleRunning() {
  running = !running;
  if (running && programDone) resetProgram();   // start a new 20 min run
  if (running) {
    slot = 0;
    nextSlotTime = millis();
    startPush();
    // Keep the screen on, so the sketch keeps running in the pocket
    if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {});
  }
}

function toggleMode() {
  if (mode === "FOLLOW") {
    mode = "PUSH";
    startPush();
  } else if (mode === "PUSH") {
    mode = "RUN 20";
    resetProgram();
  } else {
    mode = "FOLLOW";
  }
}

// Push starts from the tempo you run right now
function startPush() {
  if (cadence > 0) bpm = cadence;
  bpm = round(bpm);
  pushStartBpm = bpm;
  lastPush = millis();
  waitingForRunner = false;
}

function nextPattern() {
  patternIndex = (patternIndex + 1) % patterns.length;
}

function nextFeel() {
  setFeel((feelIndex + 1) % feels.length);
}

function setFeel(i) {
  feelIndex = i;
  kickOsc.setType(feels[i].type);
  kickOsc.freq(feels[i].freq);
}

function nextShape() {
  setShape((shapeIndex + 1) % shapes.length);
}

function setShape(i) {
  shapeIndex = i;
  let s = shapes[i];
  kickEnv.setADSR(s.a, s.d, s.s, s.r);
}

function changeBpm(step) {
  bpm = constrain(round(bpm) + step, 60, 200);
  if (mode === "PUSH") pushStartBpm = bpm;
}

function changeThreshold(step) {
  threshold = constrain(threshold + step, 3, 40);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  makeButtons();
}
