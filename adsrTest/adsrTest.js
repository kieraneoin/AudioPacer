// ADSR TEST
// Plays vibration pulses at a running tempo (BPM) with different envelope shapes,
// to test which pulse shape is easiest to feel and step in time with.
//
// Keys: SPACE start/stop, 1/2/3 shape, F/G/H frequency, UP/DOWN tempo.
//
// Sources:
// - p5.Envelope reference and example (p5.sound 1.x, the version in our libraries folder):
//   https://archive.p5js.org/reference/#/p5.Envelope
// - setADSR() reference: https://p5js.org/reference/p5.Envelope/setADSR/
// - p5.Oscillator reference: https://archive.p5js.org/reference/#/p5.Oscillator
// - p5.Envelope.setRange(): https://v1.p5js.org/reference/p5.Envelope/setRange/
// - p5.Envelope.play(): https://v1.p5js.org/reference/p5.Envelope/play/
// - millis(): https://v1.p5js.org/reference/p5/millis/
// - line(): https://v1.p5js.org/reference/p5/line/
// - textFont(): https://v1.p5js.org/reference/p5/textFont/
// - textWidth(): https://v1.p5js.org/reference/p5/textWidth/
// - Builds on our first sketch lydKoncept (oscillator with 80/180/400 Hz).
//
// ADSR = Attack, Decay, Sustain, Release:
// - Attack:  seconds to go from silent to full volume
// - Decay:   seconds to fall from full volume down to the sustain level
// - Sustain: the level it stays at (0-1), not a time
// - Release: seconds to fade from the sustain level to silent


// ---------- Envelope settings (same setup as the reference example) ----------

// Envelope levels: peak volume and end volume
let attackLevel = 0.8;
let releaseLevel = 0;

// Envelope times in seconds (sustain is a level from 0 to 1)
let attackTime = 0.005;
let decayTime = 0.08;
let susPercent = 0.0;
let releaseTime = 0.05;

// Font from the course slides (Lecture 8 and 12)
// My own colours (same palette as week 3-6), on a beige background
let offWhite, sage, deepSage, orangeRed, mustard, ink;

let env;
let osc;


// ---------- Test settings ----------

let shapeName = "Sharp";
let freq = 80;        // 80 Hz is felt more than heard
let bpm = 160;        // about a normal running cadence (steps per minute)
let running = false;
let lastBeat = 0;     // time of the last pulse in ms

let circleSize = 40;
let shrink = 15;      // how fast the circle gets smaller after a pulse


function setup() {
  createCanvas(windowWidth, windowHeight);
  offWhite  = color(244, 239, 230);   // beige background
  sage      = color(156, 175, 136);
  deepSage  = color(92, 112, 88);
  orangeRed = color(226, 88, 52);
  mustard   = color(222, 168, 74);
  ink       = color(42, 40, 37);       // text
  textFont('"Gill Sans", "Gill Sans MT", Calibri, sans-serif');  // the slides use Gill Sans

  // Create the envelope and give it the ADSR values
  env = new p5.Envelope();
  env.setADSR(attackTime, decayTime, susPercent, releaseTime);
  env.setRange(attackLevel, releaseLevel);

  // Oscillator makes the tone, the envelope controls its volume
  osc = new p5.Oscillator('sine');
  osc.amp(env);
  osc.freq(freq);
  osc.start();
}


function draw() {
  background(offWhite);

  // Time between beats in ms: 60000 ms in a minute divided by beats per minute
  let interval = 60000 / bpm;

  // Play a pulse when it is time for the next beat
  if (running && millis() - lastBeat >= interval) {
    lastBeat = millis();
    env.play();
    circleSize = 160;   // circle jumps big on each pulse
  }

  // Text
  fill(ink);
  noStroke();
  textAlign(CENTER, CENTER);

  textSize(30);
  drawTitle("ADSR ", "Test", 60);

  textSize(18);
  text("SPACE start/stop   1/2/3 shape   F/G/H frequency   UP/DOWN tempo",
       width/2, 105);

  textSize(24);
  text("Shape: " + shapeName + "   |   " + freq + " Hz   |   " + bpm + " BPM   |   " +
       (running ? "Running" : "Stopped"), width/2, 160);

  drawGraph();

  // Circle shrinks back after the pulse
  circleSize = circleSize - shrink;
  if (circleSize < 40) {
    circleSize = 40;
  }

  noStroke();
  fill(orangeRed);
  circle(width/2, 470, circleSize);
}


// Draws the shape of one pulse, so we can see what we are testing
function drawGraph() {
  let left = width/2 - 250;
  let top = 210;
  let w = 500;
  let h = 140;
  let bottom = top + h;

  // How many pixels one second takes up (the graph shows 0.6 seconds)
  let scale = w / 0.6;

  // Box around the graph
  noFill();
  stroke(sage);
  rect(left, top, w, h);

  // The four corner points of the envelope
  let x1 = left + attackTime * scale;   // end of attack (top)
  let x2 = x1 + decayTime * scale;      // end of decay (sustain level)
  let x3 = x2 + releaseTime * scale;    // end of release (silent)
  let ySus = bottom - susPercent * h;

  // Draw the envelope as three lines: attack, decay, release
  stroke(ink);
  strokeWeight(2);
  line(left, bottom, x1, top);
  line(x1, top, x2, ySus);
  line(x2, ySus, x3, bottom);
  strokeWeight(1);

  // Orange line where the next beat starts.
  // If the shape goes past this line, the pulses overlap and blur together.
  let beatX = left + (60 / bpm) * scale;
  if (beatX < left + w) {
    stroke(orangeRed);
    line(beatX, top, beatX, bottom);
  }

  // Labels
  noStroke();
  fill(deepSage);
  textSize(14);
  textAlign(LEFT, TOP);
  text("A " + attackTime + "   D " + decayTime + "   S " + susPercent +
       "   R " + releaseTime, left, bottom + 8);
  textAlign(RIGHT, TOP);
  fill(orangeRed);
  text("next beat", beatX, bottom + 8);
  textAlign(CENTER, CENTER);
}


function keyPressed() {

  // Activate audio after user interaction (browsers block sound until then)
  userStartAudio();

  // Start or stop the pulses
  if (key === ' ') {
    running = !running;
    lastBeat = millis() - 60000 / bpm;  // first pulse plays right away
  }

  // Sharp: fast attack, no sustain, short release - like a drum hit
  if (key === '1') {
    shapeName = "Sharp";
    attackTime = 0.005;
    decayTime = 0.08;
    susPercent = 0.0;
    releaseTime = 0.05;
    shrink = 15;
  }

  // Soft: slower attack, low sustain, medium release - swells in and out
  if (key === '2') {
    shapeName = "Soft";
    attackTime = 0.12;
    decayTime = 0.1;
    susPercent = 0.3;
    releaseTime = 0.15;
    shrink = 6;
  }

  // Long: high sustain, long release - like a bass tone
  if (key === '3') {
    shapeName = "Long";
    attackTime = 0.03;
    decayTime = 0.15;
    susPercent = 0.6;
    releaseTime = 0.4;
    shrink = 3;
  }

  // Give the envelope the new values
  env.setADSR(attackTime, decayTime, susPercent, releaseTime);

  // Frequency: low, medium, high (same as lydKoncept)
  if (key === 'f' || key === 'F') freq = 80;
  if (key === 'g' || key === 'G') freq = 180;
  if (key === 'h' || key === 'H') freq = 400;
  osc.freq(freq);

  // Tempo up/down in steps of 5, kept between 60 and 200 BPM
  if (keyCode === UP_ARROW) bpm = min(bpm + 5, 200);
  if (keyCode === DOWN_ARROW) bpm = max(bpm - 5, 60);

  return false;  // stops the page from scrolling
}


function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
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
