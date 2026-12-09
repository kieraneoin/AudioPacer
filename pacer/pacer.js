// RUNNING PACER - for deaf and hard-of-hearing runners
// The phone counts your steps with its motion sensor, and gives you a beat you can FEEL (vibration).
//
// Three modes (tap MODE to change):
//   FOLLOW = the beat follows your own step tempo
//   PUSH   = the beat starts at your tempo and gets a little faster every 15 seconds
//   RUN 20 = a 20-minute run: warm-up, two runs with walking breaks, a push and a cool-down
//
// More buttons:
//   BEAT     = Even, Heartbeat or Random: the pattern of buzzes
//   SETTINGS = SHAPE (Sharp or Soft buzz) and SENS - / SENS + (how hard a step must be)
//   LOCK     = the buttons stop working, so they are not pressed in the pocket. Hold 1 second to unlock.
//   The graph shows the movement of the phone, the step line, and a dot for every step.
//
// How to run: open www.bysommer.dk/pacer/ on an Android phone in Chrome, and tap START.
// Laptop test: S = a fake step (tap it in a running rhythm), SPACE = start/stop, M = mode,
//              UP/DOWN = tempo, [ and ] = how hard a step must be,
//              B = beat, A = shape, L = lock.


// Parts were expanded with AI. The AI and explained use is marked in the code
// (look for "AI:"), and the parts that are not from the lectures have a "Reference:" where they are used.

// ---------- COLOURS: this is my colours, the same as in my weekly sketches ----------
let offWhite, sage, deepSage, orangeRed, mustard, ink;   // my colours, they get a value in setup()

// ---------- VARIABLES: this is the numbers for the beat ----------
let bpm = 160;            // beats per minute = steps per minute
let running = false;      // true when the beat is playing
let beatSize = 0;         // the circle jumps up on each beat, then gets smaller
// Turned off: we use the vibration for the beat, so the tone and the ADSR are not used now
// let osc;               // the tone (From Lecture 6)
// let env;               // the shape of the beat (From Lecture 12)

// ---------- VARIABLES: this is the BEAT patterns (Even, Heartbeat, Random) ----------
// From our group version: 16 slots = 4 steps. The step is always on slot 0, 4, 8 and 12.
// Each letter is one slot:  A = strong buzz   K = buzz   k = soft buzz
//                           t = tiny buzz     T = small buzz   L = long swell   . = nothing
let patternNames = ["Even", "Heartbeat", "Random"];   // the names on the BEAT button
let patterns = [                              // a list of texts, one for each pattern
  "K...K...K...K...",     // Even: one buzz on every step
  "Ak..Ak..Ak..Ak..",     // Heartbeat: two buzzes, lub-dub
  ""                      // Random: a new random bar is made in randomBar()
];
let patternNumber = 0;    // which pattern is playing (0 = Even)
let slot = 0;             // which slot of the pattern we are on
let lastSlot = 0;         // when the last slot played (millis)

// SHAPE: Sharp and Soft come from adsrTest. With only vibration, the shape is how long the buzz is.
let shapeNames = ["Sharp", "Soft"];           // the names on the SHAPE button
let shapeMs    = [70, 130];   // ms: Sharp = a short buzz, Soft = a longer buzz
let shapeNumber = 0;                          // which shape is chosen (0 = Sharp)

// ---------- VARIABLES: this is for the screen, LOCK and the graph ----------
let showSettings = false; // true = the settings buttons are showing
let locked = false;       // true = the buttons do not work (LOCK)
let pressStart = 0;       // when the finger went down, to measure the long press
let history = [];         // the last 150 movement numbers, for the graph
let stepMarks = [];       // true where a step was found, for the graph

// ---------- VARIABLES: this is for finding your steps ----------
let threshold = 15;       // how hard a bump must be to count as a step
let aboveThreshold = false;   // true while the bump is still going on
let lastStep = 0;         // when the last step was (millis)
let cadence = 0;          // your steps per minute (0 = not running)

// ---------- VARIABLES: this is for the modes FOLLOW, PUSH and RUN 20 ----------
let mode = "FOLLOW";      // "FOLLOW", "PUSH" or "RUN 20"

// PUSH
let pushStart = 160;      // the tempo PUSH starts from
let lastPush = 0;         // when the tempo went up last time

// RUN 20: one name, length and tempo for each part of the run
// New: three lists (arrays), like the lists of fruits in my week 10 sketch
// AI: my first plan for the run was very bad (not a run anyone could do), so I used AI
//     to make a plausible 20-minute run: the parts, how long they are and their tempo.
// (walking is about 110-125 steps a minute, jogging 145-160, running 160-180)
let partNames   = ["Warm-up: walk", "Warm-up: jog", "Run 1", "Break: walk", "Run 2", "Break: walk", "Push", "Cool-down: jog", "Cool-down: walk"];   // what each part is called
let partMinutes = [3, 2, 4, 1, 4, 1, 2, 1.5, 1.5];          // 20 minutes in total
let partBpm     = [120, 150, 163, 120, 165, 120, 175, 155, 115];   // the tempo in each part
let runStart = 0;         // when the run started (millis)
let part = 0;             // which part of the run we are in
let speed = 1;            // 1 = real time. Set it to 10 for a 2-minute demo (for example at the expo)
let flash = 0;            // the screen flashes when a new part starts


// ---------- SETUP: this runs once, when the sketch starts ----------
function setup() {
  createCanvas(windowWidth, windowHeight);    // the whole phone screen
  offWhite  = color(244, 239, 230);           // background
  sage      = color(156, 175, 136);           // green
  deepSage  = color(92, 112, 88);             // dark green
  orangeRed = color(226, 88, 52);             // orange-red
  mustard   = color(222, 168, 74);            // yellow
  ink       = color(42, 40, 37);              // almost black

  // Turned off, because the beat is the vibration now. From Lecture 12: like the Envelope example
  // env = new p5.Envelope();                 // Create Envelope object
  // env.setADSR(0.005, 0.08, 0, 0.05);       // Set Attack, Decay, Sustain, Release times (Sharp: a quick hit)
  // env.setRange(0.6, 0);                    // Set gain range
  // osc = new p5.Oscillator('sine');         // from the Lecture 6 live coding
  // osc.freq(70);                            // a deep tone you can feel more than hear
  // osc.start();
  // osc.amp(env);                            // Connect oscillator amplitude to envelope

  patterns[2] = randomBar();                  // the first random bar
}


// ---------- DRAW: this runs every frame (60 times a second) and does step 1 to 4 ----------
function draw() {
  background(offWhite);                       // paint over the last frame
  readSensor();                               // 1. look for steps
  updateTempo();                              // 2. find the tempo for the mode
  playBeat();                                 // 3. buzz the beat
  drawScreen();                               // 4. draw everything
}


// ---------- 1. STEPS: this finds your steps with the motion sensor ----------

// From Lecture 6: the motion sensor tells how fast the phone speeds up in x, y and z.

function readSensor() {
  // AI: the idea comes from our first version of the pacer.
  // I made it simpler: a step = a bump that goes over a line.

  // How much the phone moves, in all 3 directions together.
  // Like Pythagoras: the length of the movement
  // Reference: https://v1.p5js.org/reference/p5/sqrt/
  let move = sqrt(accelerationX * accelerationX + accelerationY * accelerationY + accelerationZ * accelerationZ);
  let foundStep = false;                      // for the graph: did we find a step in this frame?

  // Rule 1: over the line = a step. But only once per bump, and not faster than every 250 ms.
  if (move > threshold && aboveThreshold == false && millis() - lastStep > 250) {
    step();                                   // count the step
    aboveThreshold = true;                    // we are inside a bump now
    foundStep = true;                         // a dot on the graph
  }

  // Rule 2: under the line again = the bump is over, ready for the next step
  if (move < threshold) {
    aboveThreshold = false;
  }

  // No steps for 2 seconds = you are not running
  if (millis() - lastStep > 2000) {           // 2000 ms = 2 seconds
    cadence = 0;                              // 0 = you are not running
  }
  // *** end of NOT FROM THE LECTURES ***


  // New: save the movement for the graph. Only keep the last 150.
  history.push(move);                      // push() adds to the end of the list, like in my week 10 sketch
  stepMarks.push(foundStep);                  // and if it was a step
  if (history.length > 150) {                 // more than 150?
    // Reference: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/shift
    history.shift();                       // shift() takes the first one away
    stepMarks.shift();                        // the same for the steps
  }
}

// One step: the time since the last step gives your steps per minute
// From week 7: the same idea as my tap BPM (60000 / the time between taps)
function step() {
  let gap = millis() - lastStep;           // ms since the last step
  lastStep = millis();                        // remember when this step was
  if (gap < 1500) {                           // over 1.5 seconds is not running, so skip it
    let now = 60000 / gap;                 // like my BPM in week 7: 60000 ms in a minute / the time of one step
    if (cadence == 0) cadence = now;          // the first step: start from this number
    cadence = cadence + (now - cadence) * 0.3;   // the easing from week 4, so one odd step does not jump the number
  }
}


// ---------- 2. TEMPO: this sets the tempo of the beat for FOLLOW, PUSH and RUN 20 ----------

function updateTempo() {
  // FOLLOW (my experiment): the beat slowly moves towards your tempo
  // From Lecture 4: the easing from the starter code
  if (mode == "FOLLOW" && cadence > 0) {      // only when you are running
    bpm = bpm + (cadence - bpm) * 0.03;       // move 3 % of the way to your tempo each frame
  }

  // PUSH (my experiment): every 15 seconds the beat gets 2 faster, at most 16 faster than where it started
  // From Lecture 4: millis() as a timer
  if (mode == "PUSH" && running) {            // only while the beat plays
    if (millis() - lastPush > 15000 && bpm < pushStart + 16) {   // 15 seconds since the last time, and not too fast yet
      bpm = bpm + 2;                          // 2 faster
      lastPush = millis();                    // remember when
    }
  }

  // RUN 20 (my experiment): find the part of the run we are in, and use its tempo
  // New: a for loop (From Lecture 3) that adds up the minutes of the parts
  if (mode == "RUN 20" && running) {          // only while the run is on
    let minutes = (millis() - runStart) / 60000 * speed;   // how long we have run
    let start = 0;                                         // where the part starts
    let newPart = partNames.length;                        // = done, if we are past the last part
    for (let i = 0; i < partNames.length; i++) {   // go through all 9 parts
      if (minutes >= start && minutes < start + partMinutes[i]) {   // is the time inside this part?
        newPart = i;                          // yes: this is the part we are in
      }
      start = start + partMinutes[i];         // the next part starts where this one ends
    }

    if (newPart != part) {                 // a new part has started
      part = newPart;                         // remember the new part
      vibrate([300, 150, 300]);            // buzz twice
      flash = 255;                         // and flash the screen, so you can see it too
    }
    if (part < partNames.length) {            // still a part left
      bpm = partBpm[part];                    // use the tempo of this part
    } else {
      running = false;                     // the run is done
    }
  }

  bpm = constrain(bpm, 60, 200);           // (p5.js reference: constrain)
}


// ---------- 3. BEAT: this plays the beat, slot by slot, and tells the phone to vibrate ----------

// From week 11: one beat every 60000 / bpm milliseconds.
// New: each beat is cut into 4 slots, so a pattern can buzz between the steps.
function playBeat() {
  if (running && millis() - lastSlot > 60000 / bpm / 4) {
    lastSlot = millis();                      // remember when this slot played
    let pattern = patterns[patternNumber];    // the pattern that is chosen
    if (slot >= pattern.length) {             // the end of the bar
      slot = 0;                               // start the bar again
      if (patternNumber == 2) {               // Random: make a new random bar every time
        patterns[2] = randomBar();
        pattern = patterns[2];
      }
    }
    // Reference: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/charAt
    playLetter(pattern.charAt(slot));      // charAt() gives the letter at that place
    if (slot % 4 == 0) beatSize = 1;       // slot 0, 4, 8, 12 = the step: the circle jumps
    slot = slot + 1;                          // go to the next slot
  }
}

// New: a random bar of 16 slots for the Random beat.
// The step (slot 0, 4, 8, 12) is always a buzz, so the runner can keep the tempo.
// Between the steps: a soft buzz, a tiny buzz or nothing ("." twice = nothing is more likely).
// random() with a list picks one thing from the list. Like random() in my week 3 sketch.
// Reference: https://v1.p5js.org/reference/p5/random/
function randomBar() {
  let bar = "";                               // start with an empty text
  for (let i = 0; i < 16; i++) {              // 16 slots
    if (i % 4 == 0) bar = bar + "K";          // the step: a buzz
    else bar = bar + random(["k", "t", ".", "."]);   // between the steps: random
  }
  return bar;                                 // give the new bar back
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

// ---------- VIBRATION: this is the only place that makes the phone buzz ----------
// Use of AI and tutorial
// From a tutorial: the phone vibrates. It only works in Chrome on Android.
// We struggled a lot to get this to work so we followed this tutorial:
// Reference: "Vibrate mobile devices with JavaScript - The Vibration API", dcode, YouTube:
//            https://www.youtube.com/watch?v=lNdniJ7BVJ0
// Reference: https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate
//
// Like the tutorial, vibrate(ms) takes:
//   one number  = one buzz, like vibrate(1000) in the tutorial = 1 second
//   a list      = a pattern: buzz, pause, buzz, ... like [300, 100, 300, 100, 300] in the tutorial.
//                 We use it for RUN 20: [300, 150, 300] = buzz, pause, buzz.
function vibrate(ms) {
  // New: the check is not in the tutorial. Without it the sketch stops with an error, this was made with AI as I did not understand why it didn't work for me :(.
  // on a laptop or an iPhone, because they have no navigator.vibrate.
  if (navigator.vibrate) {
    navigator.vibrate(ms);                    // the same line as in the tutorial
  }
}


// ---------- 4. SCREEN: this draws everything you see ----------

// AI: the layout of the screen (where the numbers, the circle, the dots, the graph and the
//     buttons are, and how big they are) is made from our own Figma sketch.
//     I used AI to help turn the sketch into code. The colours are my own, from my weekly sketches.
function drawScreen() {
  noStroke();                                 // no outline
  // Reference: https://v1.p5js.org/reference/p5/textAlign/
  textAlign(CENTER, CENTER);                  // x and y are the middle of the text

  // the title
  fill(ink);                                  // dark text
  textSize(22);
  text("Running pacer", width / 2, 30);       // the title at the top

  // the beat and your tempo
  textSize(44);                               // big numbers
  text(round(bpm), width * 0.28, 90);         // the beat, round() takes away the decimals
  if (cadence > 0) text(round(cadence), width * 0.72, 90);
  else text("-", width * 0.72, 90);   // "-" = no steps right now
  fill(deepSage);
  textSize(12);
  text("BEAT (per minute)", width * 0.28, 122);   // small text under the number
  text("YOU (steps per minute)", width * 0.72, 122);

  // what the mode is doing
  fill(ink);                                  // dark text
  textSize(14);
  text(modeInfo(), width / 2, 160);           // a short line about the mode

  // the circle that jumps on each beat, in the space between the text and the graph
  let size = 80 + beatSize * 70;              // 80 normally, up to 150 on a beat
  if (running) fill(orangeRed);               // orange-red when it plays
  else fill(sage);                            // green when it is stopped
  circle(width / 2, (170 + height - 330) / 2, size);   // in the middle of the empty space
  beatSize = beatSize * 0.9;                  // a bit smaller every frame

  drawPattern(height - 320);               // the 16 slots of the pattern
  drawGraph(height - 295, 70);             // the movement graph

  // the buttons at the bottom: the main screen, or the settings screen
  let half = (width - 50) / 2;             // two buttons side by side
  if (showSettings == false) {                // the main screen
    drawButton("MODE: " + mode, 20, height - 190, half);   // left
    drawButton("BEAT: " + patternNames[patternNumber], 30 + half, height - 190, half);   // right
    drawButton("SETTINGS", 20, height - 130, half);
    drawButton("LOCK", 30 + half, height - 130, half);
  } else {
    drawButton("SHAPE: " + shapeNames[shapeNumber], 20, height - 190, width - 40);   // one wide button
    drawButton("SENS -", 20, height - 130, (half - 10) / 2);   // two small buttons
    drawButton("SENS +", 30 + (half - 10) / 2, height - 130, (half - 10) / 2);
    drawButton("DONE", 30 + half, height - 130, half);   // back to the main screen
  }
  if (running) drawButton("STOP", 20, height - 70, width - 40);   // the big button at the bottom
  else drawButton("START", 20, height - 70, width - 40);

  // LOCK: cover the buttons and say how to unlock
  if (locked) {                               // only when LOCK is on
    fill(244, 239, 230, 250);              // almost solid off-white (From Lecture 3: see-through)
    rect(0, height - 200, width, 200);        // covers the buttons
    fill(ink);                                // dark text
    textSize(18);
    text("LOCKED", width / 2, height - 130);
    fill(deepSage);
    textSize(13);
    text("Hold a finger on the screen for 1 second to unlock", width / 2, height - 100);
  }

  // New: the screen flashes when a new part of RUN 20 starts (for people who can not hear a signal)
  // From Lecture 3: the 4th number in fill() makes it see-through
  if (flash > 0) {                            // only while it is flashing
    fill(222, 168, 74, flash);             // mustard, see-through
    rect(0, 0, width, height);                // the whole screen
    flash = flash - 3;                        // a bit weaker every frame
  }
}

// A short line about what the mode is doing
function modeInfo() {
  if (mode == "FOLLOW") return "Follow: the beat follows your steps";   // return = give this text back
  if (mode == "PUSH") return "Push: from " + pushStart + " up to " + (pushStart + 16);
  if (mode == "RUN 20") {
    if (running == false) return "20 minute run: tap START";
    if (part < partNames.length) return partNames[part];   // the name of the part we are in
    return "Done! 20 minutes. Well run.";     // after the last part
  }
}

// From week 7: a button, like my start screen. x and y = top left corner, w = how wide
function drawButton(label, x, y, w) {
  stroke(ink);                                // dark outline
  strokeWeight(1);                            // thin
  fill(offWhite);                             // light inside
  rect(x, y, w, 50, 4);                    // 4 = round corners (p5.js reference: rect)
  noStroke();                                 // no outline
  fill(ink);                                  // dark text
  textSize(14);
  text(label, x + w / 2, y + 25);          // the text in the middle of the button
}

// New: is the finger inside this button?
function inside(x, y, w) {
  if (mouseX > x && mouseX < x + w && mouseY > y && mouseY < y + 50) {
    return true;                           // yes, the finger is on the button
  }
  return false;                            // no
}

// New: the 16 slots of the pattern as dots, like the 4 beats in my week 13 sketch.
// A bigger letter = a bigger dot. The slot that is playing is orange-red.
function drawPattern(y) {
  let pattern = patterns[patternNumber];      // the pattern that is chosen
  for (let i = 0; i < 16; i++) {              // 16 dots
    let letter = pattern.charAt(i);           // the letter for this dot (charAt, see playBeat)
    let d = 3;                             // "." = a tiny dot
    if (letter == "A" || letter == "L") d = 13;   // || means or. Strong = big
    if (letter == "K") d = 9;
    if (letter == "k") d = 6;
    if (letter == "t" || letter == "T") d = 5;
    fill(sage);                               // green
    if (i % 4 == 0) fill(ink);             // the steps are dark
    if (running && i == slot - 1) fill(orangeRed);   // the slot that is playing
    circle(width / 2 - 7.5 * 18 + i * 18, y, d);   // 18 pixels between the dots, in the middle
  }
}

// *** NOT FROM THE LECTURES ***
// The graph of the movement.
// Reference: https://v1.p5js.org/reference/p5/beginShape/ and https://v1.p5js.org/reference/p5/vertex/
// Dark line = the movement, mustard line = the step line, orange-red dots = the steps.
function drawGraph(top, h) {
  noFill();                                   // only lines
  stroke(sage);
  strokeWeight(1);                            // thin
  rect(20, top, width - 40, h);            // the frame
  stroke(ink);                                // dark outline
  beginShape();                            // one line through all the points
  for (let i = 0; i < history.length; i++) {  // one point for each movement number
    let x = map(i, 0, 149, 20, width - 20);                        // From Lecture 9: map()
    let y = map(constrain(history[i], 0, 60), 0, 60, top + h, top);        // big movement = high
    vertex(x, y);                             // a point on the line
  }
  endShape();                                 // the line is done
  let lineY = map(threshold, 0, 60, top + h, top);   // where the step line is
  stroke(mustard);                            // yellow
  line(20, lineY, width - 20, lineY);      // the step line (SENS moves it)
  noStroke();                                 // no outline
  fill(orangeRed);                            // orange-red
  for (let i = 0; i < stepMarks.length; i++) {
    if (stepMarks[i] == true) {
      let x = map(i, 0, 149, 20, width - 20);
      circle(x, top + 6, 6);
    }
  }
}
// *** end of NOT FROM THE LECTURES ***


// ---------- TAPS AND KEYS: this is what happens when you tap a button or press a key ----------

function mousePressed() {
  userStartAudio();                        // sound is only allowed after a tap
  pressStart = millis();                   // for the long press to unlock
  if (locked) return;                      // LOCK: the buttons do nothing

  let half = (width - 50) / 2;                // half the screen, minus the space between
  if (showSettings == false) {                // the main screen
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
  threshold = constrain(threshold, 3, 40);    // keep it between 3 and 40
}

// New: a long press (1 second or more) unlocks the buttons
function mouseReleased() {
  if (locked && millis() - pressStart >= 1000) {   // held for 1 second or more
    locked = false;                           // unlock
  }
}

function touchEnded() {
  mouseReleased();                            // the phone does the same as the mouse
  return false;                               // stops the page from scrolling
}

// Reference: https://v1.p5js.org/reference/p5/touchStarted/
function touchStarted() {
  mousePressed();                             // the phone does the same as the mouse
  return false;                            // stops the page from scrolling
}

// From Lecture 4: like the keyboard starter code
function keyPressed() {
  userStartAudio();                           // the browser needs a tap first
  if (key == " ") startStop();                // space
  if (key == "s" || key == "S") step();    // a fake step, to test on the laptop
  if (key == "m" || key == "M") nextMode();
  if (keyCode == UP_ARROW) bpm = bpm + 5;     // faster
  if (keyCode == DOWN_ARROW) bpm = bpm - 5;   // slower
  if (key == "[") threshold = threshold + 2;   // a step must be harder
  if (key == "]") threshold = threshold - 2;   // a step can be softer
  if (key == "b" || key == "B") nextPattern();
  if (key == "a" || key == "A") nextShape();
  if (key == "l" || key == "L") locked = true;   // lock (hold the mouse 1 second to unlock)
  threshold = constrain(threshold, 3, 40);    // keep it between 3 and 40
}


// ---------- HELPERS: this is small functions the buttons use (start, stop, next mode ...) ----------

function startStop() {
  if (running == false) running = true;    // start
  else running = false;                    // stop
  if (running) {                              // it just started
    lastSlot = millis();                      // remember when this slot played
    slot = 0;                                 // start the pattern from the beginning
    pushStart = round(bpm);                // PUSH starts from the tempo you have now
    if (cadence > 0) pushStart = round(cadence);   // or from your steps, if you run
    if (mode == "PUSH") bpm = pushStart;
    lastPush = millis();                      // remember when
    runStart = millis();                   // RUN 20 starts from the beginning
    part = -1;                                // -1 = no part yet
    keepScreenOn();
  }
}

// BEAT: the next pattern. After the last one, start at the first again.
function nextPattern() {
  patternNumber = patternNumber + 1;          // the next pattern
  if (patternNumber >= patterns.length) patternNumber = 0;   // after the last, start at 0
  slot = 0;                                   // start the pattern from the beginning
}

// SHAPE: Sharp or Soft
function nextShape() {
  shapeNumber = shapeNumber + 1;
  if (shapeNumber >= shapeNames.length) shapeNumber = 0;
}

function nextMode() {
  if (mode == "FOLLOW") mode = "PUSH";        // FOLLOW, PUSH, RUN 20, and round again
  else if (mode == "PUSH") mode = "RUN 20";
  else mode = "FOLLOW";

  // PUSH and RUN 20 start from the moment you choose them
  pushStart = round(bpm);                     // PUSH starts from the tempo now
  lastPush = millis();                        // remember when
  runStart = millis();                        // RUN 20 starts from the beginning
  part = -1;                                  // -1 = no part yet
}

// *** NOT FROM THE LECTURES ***
// Keeps the phone screen on while running, so the sketch does not stop in the pocket.
// Not something we had in the course.
// Reference: https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API
function keepScreenOn() {
  if (navigator.wakeLock) {                   // only if the phone can do it
    navigator.wakeLock.request("screen").catch(function() {});   // if the phone says no, just carry on
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);    // if the phone turns, fit the screen again
}
