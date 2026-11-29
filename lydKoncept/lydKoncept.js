// lydKoncept: first prototype for the group concept (vibration for deaf and hard-of-hearing runners)
// Holding F, G or H plays a low, medium or high tone on a speaker held against the body.
//
// References (p5.js 1.x, the version in the libraries folder):
//   p5.Oscillator: https://v1.p5js.org/reference/p5.sound/p5.Oscillator/
//   p5.Oscillator.freq(): https://v1.p5js.org/reference/p5.Oscillator/freq/
//   p5.Oscillator.amp(): https://v1.p5js.org/reference/p5.Oscillator/amp/
//   p5.Oscillator.start(): https://v1.p5js.org/reference/p5.Oscillator/start/
//   userStartAudio(): https://v1.p5js.org/reference/p5/userStartAudio/
//   keyPressed(): https://v1.p5js.org/reference/p5/keyPressed/
//   keyReleased(): https://v1.p5js.org/reference/p5/keyReleased/
//   textFont(): https://v1.p5js.org/reference/p5/textFont/
//   textWidth(): https://v1.p5js.org/reference/p5/textWidth/


let oscillator;

// Font from the course slides (Lecture 8 and 12)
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

  oscillator = new p5.Oscillator('sine');
  oscillator.amp(0);
  oscillator.start();
}

function draw() {
  background(offWhite);

  fill(ink);
  textAlign(CENTER, CENTER);

  textSize(30);
  drawTitle("VIBRATION ", "Sounds", 70);

  textSize(18);
  text("Press F, G or H to create vibrations",
       width/2, 120);

  textSize(24);
  fill(orangeRed);   // the keys to press
  text("F - Low vibration (80 Hz)", width/2, 200);
  text("G - Medium vibration (180 Hz)", width/2, 250);
  text("H - High vibration (400 Hz)", width/2, 300);
}

function keyPressed() {

  // Activate audio after user interaction
  userStartAudio();

  if (key === 'f' || key === 'F') {
    oscillator.freq(80);
    oscillator.amp(0.5, 0.05);
  }

  if (key === 'g' || key === 'G') {
    oscillator.freq(180);
    oscillator.amp(0.5, 0.05);
  }

  if (key === 'h' || key === 'H') {
    oscillator.freq(400);
    oscillator.amp(0.5, 0.05);
  }
}

function keyReleased() {
  oscillator.amp(0, 0.1);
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
