
let oscillator;

function setup() {
  createCanvas(windowWidth, windowHeight);

  oscillator = new p5.Oscillator('sine');
  oscillator.amp(0);
  oscillator.start();
}

function draw() {
  background(20);

  fill(255);
  textAlign(CENTER, CENTER);

  textSize(30);
  text("VIBRATION SOUNDS", width/2, 70);

  textSize(18);
  text("Press F, G or H to create vibrations",
       width/2, 120);

  textSize(24);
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
