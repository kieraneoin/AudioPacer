// Rhythm test: plays short vibration pulses at a set tempo (BPM).
// Works with mouse, touch (phone) and keyboard.
// Keys: SPACE start/stop, F/G/H frequency, UP/DOWN or +/- tempo (hold to keep changing).
//
// References (p5.js 1.x, the version in the libraries folder):
// Builds on lydKoncept (same oscillator and frequencies).
//   p5.Oscillator: https://v1.p5js.org/reference/p5.sound/p5.Oscillator/
//   p5.Oscillator.freq(): https://v1.p5js.org/reference/p5.Oscillator/freq/
//   p5.Oscillator.amp(): https://v1.p5js.org/reference/p5.Oscillator/amp/
//   p5.Oscillator.start(): https://v1.p5js.org/reference/p5.Oscillator/start/
//   millis(): https://v1.p5js.org/reference/p5/millis/
//   userStartAudio(): https://v1.p5js.org/reference/p5/userStartAudio/
//   mousePressed(): https://v1.p5js.org/reference/p5/mousePressed/
//   keyIsPressed: https://v1.p5js.org/reference/p5/keyIsPressed/
//   constrain(): https://v1.p5js.org/reference/p5/constrain/
//   textFont(): https://v1.p5js.org/reference/p5/textFont/
//   textWidth(): https://v1.p5js.org/reference/p5/textWidth/
// Not p5:
//   navigator.vibrate() (Chrome on Android only): https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate


let oscillator;

// Font from the course slides (Lecture 8 and 12)
// My own colours (same palette as week 3-6), on a beige background
let offWhite, sage, deepSage, orangeRed, mustard, ink;

let freqs = [80, 180, 400];
let freqNames = ["Low", "Medium", "High"];
let freqIndex = 0;

let bpm = 160;          // pulses per minute
let running = false;
let lastBeat = 0;       // time of the last pulse in ms
let pulseLength = 100;  // how long each pulse lasts in ms

let buttons = [];
let lastKeyStep = 0;    // time of the last tempo change from a held key

function setup() {
  createCanvas(windowWidth, windowHeight);
  offWhite  = color(244, 239, 230);   // beige background
  sage      = color(156, 175, 136);
  deepSage  = color(92, 112, 88);
  orangeRed = color(226, 88, 52);
  mustard   = color(222, 168, 74);
  ink       = color(42, 40, 37);       // text
  textFont('"Gill Sans", "Gill Sans MT", Calibri, sans-serif');  // the slides use Gill Sans

  oscillator = new p5.Oscillator('sine');
  oscillator.freq(freqs[freqIndex]);
  oscillator.amp(0);
  oscillator.start();

  makeButtons();
}

function draw() {
  background(offWhite);

  let interval = 60000 / bpm;       // time between pulses in ms
  let sinceBeat = millis() - lastBeat;

  // Start a new pulse when it is time
  if (running && sinceBeat >= interval) {
    lastBeat = millis();
    sinceBeat = 0;
    oscillator.amp(0.6, 0.01);

    // Phone vibration (only Chrome on Android)
    if (navigator.vibrate) navigator.vibrate(pulseLength);
  }

  // Stop the pulse after its length
  let pulseOn = running && sinceBeat < pulseLength;
  if (!pulseOn) oscillator.amp(0, 0.02);

  // Circle that flashes on each pulse
  noStroke();
  fill(pulseOn ? orangeRed : sage);
  circle(width / 2, height * 0.32, pulseOn ? 180 : 120);

  // Text
  fill(ink);
  textAlign(CENTER, CENTER);
  textSize(28);
  drawTitle("RHYTHM ", "Test", 50);
  textSize(20);
  text(bpm + " BPM  |  " + freqNames[freqIndex] + " (" + freqs[freqIndex] + " Hz)",
       width / 2, height * 0.32 + 120);

  drawButtons();

  // Holding a tempo key keeps changing the tempo
  if (keyIsPressed && millis() - lastKeyStep > 400) {
    if (keyCode === UP_ARROW || key === '+') changeBpm(5);
    if (keyCode === DOWN_ARROW || key === '-') changeBpm(-5);
    lastKeyStep = millis();
  }

  // Key hint
  fill(deepSage);
  textSize(14);
  text("SPACE start/stop   F/G/H frequency   UP/DOWN or +/- tempo",
       width / 2, height - 30);
}

// ---------- Buttons ----------

function makeButtons() {
  buttons = [];
  let w = min(110, (width - 40) / 3);
  let h = 50;
  let gap = 10;
  let left = width / 2 - (3 * w + 2 * gap) / 2;
  let y1 = height * 0.62;
  let y2 = y1 + h + gap;
  let y3 = y2 + h + gap;

  // Frequency row
  for (let i = 0; i < 3; i++) {
    buttons.push({ label: freqNames[i], x: left + i * (w + gap), y: y1, w: w, h: h,
                   action: () => setFreq(i) });
  }
  // Tempo row
  buttons.push({ label: "- 5", x: left, y: y2, w: w, h: h, action: () => changeBpm(-5) });
  buttons.push({ label: "+ 5", x: left + 2 * (w + gap), y: y2, w: w, h: h, action: () => changeBpm(5) });
  // Start/stop
  buttons.push({ label: "START / STOP", x: left, y: y3, w: 3 * w + 2 * gap, h: h,
                 action: toggleRunning });
}

function drawButtons() {
  textSize(16);
  for (let b of buttons) {
    let active = (b.label === freqNames[freqIndex]) ||
                 (b.label === "START / STOP" && running);
    // Thin outline, like the minimal slides
    fill(active ? orangeRed : offWhite);   // selected button is filled orange-red
    stroke(ink);
    rect(b.x, b.y, b.w, b.h, 4);
    noStroke();
    fill(active ? offWhite : ink);
    text(b.label, b.x + b.w / 2, b.y + b.h / 2);
  }
}

function mousePressed() {
  userStartAudio();  // audio needs a user action before it can play
  for (let b of buttons) {
    if (mouseX > b.x && mouseX < b.x + b.w && mouseY > b.y && mouseY < b.y + b.h) {
      b.action();
    }
  }
  return false;  // prevents double events on phones
}

// ---------- Keyboard ----------

function keyPressed() {
  userStartAudio();
  if (key === ' ') toggleRunning();
  if (key === 'f' || key === 'F') setFreq(0);
  if (key === 'g' || key === 'G') setFreq(1);
  if (key === 'h' || key === 'H') setFreq(2);
  if (keyCode === UP_ARROW || key === '+') changeBpm(5);
  if (keyCode === DOWN_ARROW || key === '-') changeBpm(-5);
  lastKeyStep = millis();  // wait before repeating while held
  return false;  // stops the page from scrolling
}

// ---------- Helpers ----------

function setFreq(i) {
  freqIndex = i;
  oscillator.freq(freqs[i]);
}

function changeBpm(step) {
  bpm = constrain(bpm + step, 60, 200);
}

function toggleRunning() {
  running = !running;
  lastBeat = millis() - 60000 / bpm;  // first pulse plays right away
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  makeButtons();
}

// Title like the course slides: key word in orange-red capitals, the rest in ink
function drawTitle(word1, word2, y) {
  let x = width / 2 - textWidth(word1 + word2) / 2;
  textAlign(LEFT, CENTER);
  fill(orangeRed);
  text(word1, x, y);
  fill(ink);
  text(word2, x + textWidth(word1), y);
  textAlign(CENTER, CENTER);
}
