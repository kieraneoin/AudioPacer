// RUNNING PACER - for deaf and hard-of-hearing runners
// The phone counts your steps with its motion sensor, and gives you a beat you can FEEL (vibration).
//
// Three modes (tap MODE to change):
//   FOLLOW = the beat follows your own step tempo
//   PUSH   = the beat starts at your tempo and gets a little faster every 15 seconds
//   RUN 20 = a 20-minute run: warm-up, two runs with walking breaks, a push and a cool-down
//
// How to run: open www.bysommer.dk/pacer/ on an Android phone in Chrome, and tap START.
// Laptop test: S = a fake step (tap it in a running rhythm), SPACE = start/stop, M = mode,
//              UP/DOWN = tempo, [ and ] = how hard a step must be.
//
// In the code:
//   "From Lecture X" or "From week X" = something we learned in the course, or my own weekly sketches
//   "New" = something I added, built from what we learned
//   *** NOT FROM THE LECTURES *** = the most difficult parts, which we found somewhere else
//
// Who made what: Kieran made our first pacer (the base). My experiments were the three modes,
// FOLLOW, PUSH and RUN 20. Parts were expanded with AI. I rewrote it at beginner level,
// and used Claude (Anthropic) to help me explain and comment the code.
//
// p5.js reference (version 1.x): https://v1.p5js.org/reference/


// ---------- My colours (the same as in my weekly sketches) ----------
let offWhite, sage, deepSage, orangeRed, mustard, ink;

// ---------- The beat ----------
let bpm = 160;            // beats per minute = steps per minute
let running = false;      // true when the beat is playing
let lastBeat = 0;         // when the last beat was (millis)
let beatSize = 0;         // the circle jumps up on each beat, then gets smaller
// Turned off: we use the vibration for the beat, so the tone and the ADSR are not used now
// let osc;               // the tone (From Lecture 6)
// let env;               // the shape of the beat (From Lecture 12)

// ---------- Your steps ----------
let threshold = 15;       // how hard a bump must be to count as a step
let aboveThreshold = false;   // true while the bump is still going on
let lastStep = 0;         // when the last step was (millis)
let cadence = 0;          // your steps per minute (0 = not running)

// ---------- The modes ----------
let mode = "FOLLOW";      // "FOLLOW", "PUSH" or "RUN 20"

// PUSH
let pushStart = 160;      // the tempo PUSH starts from
let lastPush = 0;         // when the tempo went up last time

// RUN 20: one name, length and tempo for each part of the run
// New: three lists (arrays), like the lists of fruits in my week 10 sketch
// (walking is about 110-125 steps a minute, jogging 145-160, running 160-180)
let partNames   = ["Warm-up: walk", "Warm-up: jog", "Run 1", "Break: walk", "Run 2", "Break: walk", "Push", "Cool-down: jog", "Cool-down: walk"];
let partMinutes = [3, 2, 4, 1, 4, 1, 2, 1.5, 1.5];          // 20 minutes in total
let partBpm     = [120, 150, 163, 120, 165, 120, 175, 155, 115];
let runStart = 0;         // when the run started (millis)
let part = 0;             // which part of the run we are in
let speed = 1;            // 1 = real time. Set it to 10 for a 2-minute demo (for example at the expo)
let flash = 0;            // the screen flashes when a new part starts


function setup() {
  createCanvas(windowWidth, windowHeight);
  offWhite  = color(244, 239, 230);
  sage      = color(156, 175, 136);
  deepSage  = color(92, 112, 88);
  orangeRed = color(226, 88, 52);
  mustard   = color(222, 168, 74);
  ink       = color(42, 40, 37);

  // Turned off, because the beat is the vibration now. From Lecture 12: like the Envelope example
  // env = new p5.Envelope();                 // Create Envelope object
  // env.setADSR(0.005, 0.08, 0, 0.05);       // Set Attack, Decay, Sustain, Release times (Sharp: a quick hit)
  // env.setRange(0.6, 0);                    // Set gain range
  // osc = new p5.Oscillator('sine');         // from the Lecture 6 live coding
  // osc.freq(70);                            // a deep tone you can feel more than hear
  // osc.start();
  // osc.amp(env);                            // Connect oscillator amplitude to envelope
}


function draw() {
  background(offWhite);
  readSensor();
  updateTempo();
  playBeat();
  drawScreen();
}


// ---------- 1. Your steps ----------

// From Lecture 6: the motion sensor tells how fast the phone speeds up in x, y and z.
// When you run, the phone gets a bump on every step.
function readSensor() {
  // *** NOT FROM THE LECTURES ***
  // Finding a step in the sensor numbers was the hardest part. It comes from our first
  // version of the pacer (Kieran's base, expanded with AI), and sqrt() from the p5.js reference.

  // one number for how much the phone moves, in all directions together (p5.js reference: sqrt)
  let move = sqrt(accelerationX * accelerationX + accelerationY * accelerationY + accelerationZ * accelerationZ);

  // a step = the movement goes over the line. It must go under again before the next step counts.
  if (move > threshold && aboveThreshold == false && millis() - lastStep > 250) {   // and at least 250 ms since the last step
    step();
    aboveThreshold = true;
  }
  if (move < threshold * 0.6) {             // well under the line, so one shaky bump does not count twice
    aboveThreshold = false;
  }

  // no steps for 2 seconds = you are not running
  if (millis() - lastStep > 2000) {
    cadence = 0;
  }
  // *** end of NOT FROM THE LECTURES ***
}

// One step: the time since the last step gives your steps per minute
// From week 7: the same idea as my tap BPM (60000 / the time between taps)
function step() {
  let gap = millis() - lastStep;           // ms since the last step
  lastStep = millis();
  if (gap < 1500) {
    let now = 60000 / gap;                 // like my BPM in week 7: 60000 ms in a minute / the time of one step
    if (cadence == 0) cadence = now;
    cadence = cadence + (now - cadence) * 0.3;   // the easing from week 4, so one odd step does not jump the number
  }
}


// ---------- 2. The tempo ----------

function updateTempo() {
  // FOLLOW (my experiment): the beat slowly moves towards your tempo
  // From Lecture 4: the easing from the starter code
  if (mode == "FOLLOW" && cadence > 0) {
    bpm = bpm + (cadence - bpm) * 0.03;
  }

  // PUSH (my experiment): every 15 seconds the beat gets 2 faster, at most 16 faster than where it started
  // From Lecture 4: millis() as a timer
  if (mode == "PUSH" && running) {
    if (millis() - lastPush > 15000 && bpm < pushStart + 16) {
      bpm = bpm + 2;
      lastPush = millis();
    }
  }

  // RUN 20 (my experiment): find the part of the run we are in, and use its tempo
  // New: a for loop (From Lecture 3) that adds up the minutes of the parts
  if (mode == "RUN 20" && running) {
    let minutes = (millis() - runStart) / 60000 * speed;   // how long we have run
    let start = 0;                                         // where the part starts
    let newPart = partNames.length;                        // = done, if we are past the last part
    for (let i = 0; i < partNames.length; i++) {
      if (minutes >= start && minutes < start + partMinutes[i]) {
        newPart = i;
      }
      start = start + partMinutes[i];
    }

    if (newPart != part) {                 // a new part has started
      part = newPart;
      vibrate([300, 150, 300]);            // buzz twice
      flash = 255;                         // and flash the screen, so you can see it too
    }
    if (part < partNames.length) {
      bpm = partBpm[part];
    } else {
      running = false;                     // the run is done
    }
  }

  bpm = constrain(bpm, 60, 200);           // (p5.js reference: constrain)
}


// ---------- 3. The beat ----------

// From week 11: one beat every 60000 / bpm milliseconds
function playBeat() {
  if (running && millis() - lastBeat > 60000 / bpm) {
    lastBeat = millis();
    // env.play();                         // turned off: one short, deep pulse (Lecture 12)
    vibrate(70);                           // and a short buzz on the phone
    beatSize = 1;
  }
}

// *** NOT FROM THE LECTURES ***
// From a tutorial: the phone vibrates. It only works in Chrome on Android.
// We struggled a lot to get this to work.
// It can be one number (ms) or a list, like [300, 150, 300] = buzz, pause, buzz.
function vibrate(ms) {
  if (navigator.vibrate) {
    navigator.vibrate(ms);
  }
}


// ---------- 4. The screen ----------

function drawScreen() {
  noStroke();
  textAlign(CENTER, CENTER);

  // the title
  fill(ink);
  textSize(22);
  text("Running pacer", width / 2, 30);

  // the beat and your tempo
  textSize(44);
  text(round(bpm), width * 0.28, 90);
  if (cadence > 0) text(round(cadence), width * 0.72, 90);
  else text("-", width * 0.72, 90);
  fill(deepSage);
  textSize(12);
  text("BEAT (per minute)", width * 0.28, 122);
  text("YOU (steps per minute)", width * 0.72, 122);

  // what the mode is doing
  fill(ink);
  textSize(14);
  text(modeInfo(), width / 2, 160);

  // the circle that jumps on each beat
  let size = 80 + beatSize * 70;
  if (running) fill(orangeRed);
  else fill(sage);
  circle(width / 2, height / 2, size);
  beatSize = beatSize * 0.9;

  // the two buttons at the bottom
  drawButton("MODE: " + mode, height - 140);
  if (running) drawButton("STOP", height - 80);
  else drawButton("START", height - 80);

  // New: the screen flashes when a new part of RUN 20 starts (for people who can not hear a signal)
  // From Lecture 3: the 4th number in fill() makes it see-through
  if (flash > 0) {
    fill(222, 168, 74, flash);             // mustard, see-through
    rect(0, 0, width, height);
    flash = flash - 3;
  }
}

// A short line about what the mode is doing
function modeInfo() {
  if (mode == "FOLLOW") return "Follow: the beat follows your steps";
  if (mode == "PUSH") return "Push: from " + pushStart + " up to " + (pushStart + 16);
  if (mode == "RUN 20") {
    if (running == false) return "20 minute run: tap START";
    if (part < partNames.length) return partNames[part];
    return "Done! 20 minutes. Well run.";
  }
}

// From week 7: a button that goes across the screen, like my start screen
function drawButton(label, y) {
  stroke(ink);
  strokeWeight(1);
  fill(offWhite);
  rect(20, y, width - 40, 50, 4);
  noStroke();
  fill(ink);
  textSize(16);
  text(label, width / 2, y + 25);
}


// ---------- Taps and keys ----------

function mousePressed() {
  userStartAudio();                        // sound is only allowed after a tap
  if (mouseY > height - 140 && mouseY < height - 90) nextMode();       // the MODE button
  if (mouseY > height - 80 && mouseY < height - 30) startStop();       // the START / STOP button
}

function touchStarted() {
  mousePressed();
  return false;                            // stops the page from scrolling (p5.js reference: touchStarted)
}

// From Lecture 4: like the keyboard starter code
function keyPressed() {
  userStartAudio();
  if (key == " ") startStop();
  if (key == "s" || key == "S") step();    // a fake step, to test on the laptop
  if (key == "m" || key == "M") nextMode();
  if (keyCode == UP_ARROW) bpm = bpm + 5;
  if (keyCode == DOWN_ARROW) bpm = bpm - 5;
  if (key == "[") threshold = threshold + 2;   // a step must be harder
  if (key == "]") threshold = threshold - 2;   // a step can be softer
}


// ---------- Helpers ----------

function startStop() {
  running = !running;                      // ! turns true into false, and false into true
  if (running) {
    lastBeat = millis();
    pushStart = round(bpm);                // PUSH starts from the tempo you have now
    if (cadence > 0) pushStart = round(cadence);
    if (mode == "PUSH") bpm = pushStart;
    lastPush = millis();
    runStart = millis();                   // RUN 20 starts from the beginning
    part = -1;
    keepScreenOn();
  }
}

function nextMode() {
  if (mode == "FOLLOW") mode = "PUSH";
  else if (mode == "PUSH") mode = "RUN 20";
  else mode = "FOLLOW";

  // PUSH and RUN 20 start from the moment you choose them
  pushStart = round(bpm);
  lastPush = millis();
  runStart = millis();
  part = -1;
}

// *** NOT FROM THE LECTURES ***
// Keeps the phone screen on while running, so the sketch does not stop in the pocket.
// From MDN (Screen Wake Lock API). Not something we had in the course.
function keepScreenOn() {
  if (navigator.wakeLock) {
    navigator.wakeLock.request("screen").catch(function() {});   // if the phone says no, just carry on
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
