// RUNNING PACER - for deaf and hard-of-hearing runners
// The phone counts your steps with its motion sensor, and gives you a beat you can FEEL (vibration).
//
// Three modes (tap MODE to change):
//   FOLLOW = the beat follows your own step tempo
//   PUSH   = the beat starts at your tempo and gets a little faster every 15 seconds
//   RUN 20 = a 20-minute run: warm-up, two runs with walking breaks, a push and a cool-down
//
// More buttons:
//   BEAT     = Even, Heartbeat or Song: the pattern of buzzes
//   SETTINGS = SHAPE (Sharp or Soft buzz) and SENS - / SENS + (how hard a step must be)
//   LOCK     = the buttons stop working, so they are not pressed in the pocket. Hold 1 second to unlock.
//   The graph shows the movement of the phone, the step line, and a dot for every step.
//
// How to run: open www.bysommer.dk/pacer/ on an Android phone in Chrome, and tap START.
// Laptop test: S = a fake step (tap it in a running rhythm), SPACE = start/stop, M = mode,
//              UP/DOWN = tempo, [ and ] = how hard a step must be,
//              B = beat, A = shape, L = lock.
//
// In the code:
//   "From Lecture X" or "From week X" = something we learned in the course, or my own weekly sketches
//   "New" = something I added, built from what we learned
//   *** NOT FROM THE LECTURES *** = the most difficult parts, which we found somewhere else
//
// Who made what: Kieran made our first pacer (the base). My experiments were the three modes,
// FOLLOW, PUSH and RUN 20. BEAT, SETTINGS, LOCK and the graph come from our group version.
// Parts were expanded with AI. I rewrote it at beginner level,
// and used Claude (Anthropic) to help me explain and comment the code.
//
// p5.js reference (version 1.x): https://v1.p5js.org/reference/


// ---------- My colours (the same as in my weekly sketches) ----------
let offWhite, sage, deepSage, orangeRed, mustard, ink;

// ---------- The beat ----------
let bpm = 160;            // beats per minute = steps per minute
let running = false;      // true when the beat is playing
let beatSize = 0;         // the circle jumps up on each beat, then gets smaller
// Turned off: we use the vibration for the beat, so the tone and the ADSR are not used now
// let osc;               // the tone (From Lecture 6)
// let env;               // the shape of the beat (From Lecture 12)

// ---------- BEAT: the patterns ----------
// From our group version: 16 slots = 4 steps. The step is always on slot 0, 4, 8 and 12.
// Each letter is one slot:  A = strong buzz   K = buzz   k = soft buzz
//                           t = tiny buzz     T = small buzz   L = long swell   . = nothing
let patternNames = ["Even", "Heartbeat", "Song"];
let patterns = [
  "K...K...K...K...",     // Even: one buzz on every step
  "Ak..Ak..Ak..Ak..",     // Heartbeat: two buzzes, lub-dub
  ""                      // Song: made from the bars below, in setup()
];
// The Song: like music it has parts (intro, verse, build-up, chorus, break, outro).
// Each string is one bar of 16 slots.
let songBars = [
  "K...k...K...k...", "K...k...K...k...",                                          // intro
  "A...K.t.K...K.t.", "A...K.t.K...K.t.", "A...K.t.K...K.t.", "A...K.t.K.t.K.tt",  // verse
  "K.t.K.t.K.t.K.tt", "K.ttK.ttK.ttK.tT",                                          // build-up
  "L.t.K.tkA.t.K.tk", "A.t.K.tkA.t.K.tT", "L.t.K.tkA.t.K.tk", "A.tkA.tkA.tkA.tT",  // chorus
  "A...k...k...k...", "L...k...k...k...",                                          // break
  "K...K...k...k...", "K...k...k...k..."                                           // outro
];
let patternNumber = 0;    // which pattern is playing (0 = Even)
let slot = 0;             // which slot of the pattern we are on
let lastSlot = 0;         // when the last slot played (millis)

// SHAPE: Sharp and Soft come from adsrTest. With only vibration, the shape is how long the buzz is.
let shapeNames = ["Sharp", "Soft"];
let shapeMs    = [70, 130];   // ms: Sharp = a short buzz, Soft = a longer buzz
let shapeNumber = 0;

// ---------- The screen ----------
let showSettings = false; // true = the settings buttons are showing
let locked = false;       // true = the buttons do not work (LOCK)
let pressStart = 0;       // when the finger went down, to measure the long press
let history = [];         // the last 150 movement numbers, for the graph
let stepMarks = [];       // true where a step was found, for the graph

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

  // The Song is all the bars after each other, as one long pattern (p5.js reference: join)
  patterns[2] = join(songBars, "");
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
  let foundStep = false;

  // a step = the movement goes over the line. It must go under again before the next step counts.
  if (move > threshold && aboveThreshold == false && millis() - lastStep > 250) {   // and at least 250 ms since the last step
    step();
    aboveThreshold = true;
    foundStep = true;
  }
  if (move < threshold * 0.6) {             // well under the line, so one shaky bump does not count twice
    aboveThreshold = false;
  }

  // no steps for 2 seconds = you are not running
  if (millis() - lastStep > 2000) {
    cadence = 0;
  }
  // *** end of NOT FROM THE LECTURES ***

  // New: save the movement for the graph. Only keep the last 150.
  history.push(move);                      // push() adds to the end of the list (p5.js reference)
  stepMarks.push(foundStep);
  if (history.length > 150) {
    history.shift();                       // shift() takes the first one away (JavaScript, not from the lectures)
    stepMarks.shift();
  }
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

// From week 11: one beat every 60000 / bpm milliseconds.
// New: each beat is cut into 4 slots, so a pattern can buzz between the steps.
function playBeat() {
  if (running && millis() - lastSlot > 60000 / bpm / 4) {
    lastSlot = millis();
    let pattern = patterns[patternNumber];
    if (slot >= pattern.length) slot = 0;  // start the pattern again (or after changing BEAT)
    playLetter(pattern.charAt(slot));      // charAt() gives the letter at that place (p5.js / JavaScript)
    if (slot % 4 == 0) beatSize = 1;       // slot 0, 4, 8, 12 = the step: the circle jumps
    slot = slot + 1;
  }
}

// One letter of the pattern = one buzz. From our group version.
function playLetter(letter) {
  let ms = shapeMs[shapeNumber];           // Sharp or Soft
  if (letter == "A") vibrate(ms + 40);     // strong: a longer buzz
  if (letter == "K") vibrate(ms);          // normal
  if (letter == "k") vibrate(40);          // soft
  if (letter == "T") vibrate(30);          // small
  if (letter == "t") vibrate(15);          // tiny
  if (letter == "L") vibrate([20, 40, 40, 30, 80, 20, 140]);   // a swell: short buzzes that get longer
  // "." = nothing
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

  // the circle that jumps on each beat, in the space between the text and the graph
  let size = 80 + beatSize * 70;
  if (running) fill(orangeRed);
  else fill(sage);
  circle(width / 2, (170 + height - 330) / 2, size);
  beatSize = beatSize * 0.9;

  drawPattern(height - 320);               // the 16 slots of the pattern
  drawGraph(height - 295, 70);             // the movement graph

  // the buttons at the bottom: the main screen, or the settings screen
  let half = (width - 50) / 2;             // two buttons side by side
  if (showSettings == false) {
    drawButton("MODE: " + mode, 20, height - 190, half);
    drawButton("BEAT: " + patternNames[patternNumber], 30 + half, height - 190, half);
    drawButton("SETTINGS", 20, height - 130, half);
    drawButton("LOCK", 30 + half, height - 130, half);
  } else {
    drawButton("SHAPE: " + shapeNames[shapeNumber], 20, height - 190, width - 40);
    drawButton("SENS -", 20, height - 130, (half - 10) / 2);
    drawButton("SENS +", 30 + (half - 10) / 2, height - 130, (half - 10) / 2);
    drawButton("DONE", 30 + half, height - 130, half);
  }
  if (running) drawButton("STOP", 20, height - 70, width - 40);
  else drawButton("START", 20, height - 70, width - 40);

  // LOCK: cover the buttons and say how to unlock
  if (locked) {
    fill(244, 239, 230, 250);              // almost solid off-white (From Lecture 3: see-through)
    rect(0, height - 200, width, 200);
    fill(ink);
    textSize(18);
    text("LOCKED", width / 2, height - 130);
    fill(deepSage);
    textSize(13);
    text("Hold a finger on the screen for 1 second to unlock", width / 2, height - 100);
  }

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

// From week 7: a button, like my start screen. x and y = top left corner, w = how wide
function drawButton(label, x, y, w) {
  stroke(ink);
  strokeWeight(1);
  fill(offWhite);
  rect(x, y, w, 50, 4);                    // 4 = round corners (p5.js reference: rect)
  noStroke();
  fill(ink);
  textSize(14);
  text(label, x + w / 2, y + 25);          // the text in the middle of the button
}

// New: is the finger inside this button?
function inside(x, y, w) {
  return mouseX > x && mouseX < x + w && mouseY > y && mouseY < y + 50;
}

// New: the 16 slots of the pattern as dots, like the 4 beats in my week 13 sketch.
// A bigger letter = a bigger dot. The slot that is playing is orange-red.
function drawPattern(y) {
  let pattern = patterns[patternNumber];
  let bar = floor((slot - 1) / 16);        // the Song is long: show the bar that is playing
  if (bar < 0) bar = 0;
  for (let i = 0; i < 16; i++) {
    let letter = pattern.charAt(bar * 16 + i);
    let d = 3;                             // "." = a tiny dot
    if (letter == "A" || letter == "L") d = 13;
    if (letter == "K") d = 9;
    if (letter == "k") d = 6;
    if (letter == "t" || letter == "T") d = 5;
    fill(sage);
    if (i % 4 == 0) fill(ink);             // the steps are dark
    if (running && bar * 16 + i == slot - 1) fill(orangeRed);   // the slot that is playing
    circle(width / 2 - 7.5 * 18 + i * 18, y, d);
  }
}

// *** NOT FROM THE LECTURES ***
// The graph of the movement. beginShape() and vertex() are from the p5.js reference.
// Dark line = the movement, mustard line = the step line, orange-red dots = the steps.
function drawGraph(top, h) {
  noFill();
  stroke(sage);
  strokeWeight(1);
  rect(20, top, width - 40, h);            // the frame
  stroke(ink);
  beginShape();                            // one line through all the points
  for (let i = 0; i < history.length; i++) {
    let x = map(i, 0, 149, 20, width - 20);                        // From Lecture 9: map()
    let y = map(min(history[i], 60), 0, 60, top + h, top);        // big movement = high
    vertex(x, y);
  }
  endShape();
  let lineY = map(threshold, 0, 60, top + h, top);
  stroke(mustard);
  line(20, lineY, width - 20, lineY);      // the step line (SENS moves it)
  noStroke();
  fill(orangeRed);
  for (let i = 0; i < stepMarks.length; i++) {
    if (stepMarks[i]) circle(map(i, 0, 149, 20, width - 20), top + 6, 6);
  }
}
// *** end of NOT FROM THE LECTURES ***


// ---------- Taps and keys ----------

function mousePressed() {
  userStartAudio();                        // sound is only allowed after a tap
  pressStart = millis();                   // for the long press to unlock
  if (locked) return;                      // LOCK: the buttons do nothing

  let half = (width - 50) / 2;
  if (showSettings == false) {
    if (inside(20, height - 190, half)) nextMode();                       // MODE
    if (inside(30 + half, height - 190, half)) nextPattern();             // BEAT
    if (inside(20, height - 130, half)) showSettings = true;              // SETTINGS
    if (inside(30 + half, height - 130, half)) locked = true;             // LOCK
  } else {
    if (inside(20, height - 190, width - 40)) nextShape();                // SHAPE
    if (inside(20, height - 130, (half - 10) / 2)) threshold = threshold + 2;                 // SENS -: a step must be harder
    if (inside(30 + (half - 10) / 2, height - 130, (half - 10) / 2)) threshold = threshold - 2;   // SENS +: a step can be softer
    if (inside(30 + half, height - 130, half)) showSettings = false;      // DONE
  }
  if (inside(20, height - 70, width - 40)) startStop();                   // START / STOP
  threshold = constrain(threshold, 3, 40);
}

// New: a long press (1 second or more) unlocks the buttons
function mouseReleased() {
  if (locked && millis() - pressStart >= 1000) {
    locked = false;
  }
}

function touchEnded() {
  mouseReleased();
  return false;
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
  if (key == "b" || key == "B") nextPattern();
  if (key == "a" || key == "A") nextShape();
  if (key == "l" || key == "L") locked = !locked;
  threshold = constrain(threshold, 3, 40);
}


// ---------- Helpers ----------

function startStop() {
  running = !running;                      // ! turns true into false, and false into true
  if (running) {
    lastSlot = millis();
    slot = 0;
    pushStart = round(bpm);                // PUSH starts from the tempo you have now
    if (cadence > 0) pushStart = round(cadence);
    if (mode == "PUSH") bpm = pushStart;
    lastPush = millis();
    runStart = millis();                   // RUN 20 starts from the beginning
    part = -1;
    keepScreenOn();
  }
}

// BEAT: the next pattern. After the last one, start at the first again.
function nextPattern() {
  patternNumber = patternNumber + 1;
  if (patternNumber >= patterns.length) patternNumber = 0;
  slot = 0;
}

// SHAPE: Sharp or Soft
function nextShape() {
  shapeNumber = shapeNumber + 1;
  if (shapeNumber >= shapeNames.length) shapeNumber = 0;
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
