# Audio pacer

A running pacer for deaf and hard-of-hearing runners. Like tempo-matched running music, it gives the runner a beat to step to — but the beat is meant to be **felt**: through a speaker held against the body, through the phone's vibration, and through visuals.

Group project for the PEI programming course (ITU, autumn 2026), built in p5.js (1.5) with p5.sound (1.0.1), run in Processing's p5.js mode.

The sketches share one look: a beige background with ink text, orange-red for highlights, mustard and sage for details, and Gill Sans, the font from the course slides.

## The sketches

The sketches are in the order we made them. Each one builds on the one before.

| Sketch | What it does | What it tests |
|---|---|---|
| [`lydKoncept`](lydKoncept) | Hold F, G or H to play a low, medium or high tone (80 / 180 / 400 Hz). | Which frequency is easiest to feel through a speaker against the body. |
| [`rytmeTest`](rytmeTest) | Plays pulses at a set tempo (BPM), with buttons for phone and keys for laptop. Vibrates on Android. | Can a pulse be followed as a running rhythm? Speaker vs. phone vibration. |
| [`adsrTest`](adsrTest) | The same pulses, shaped with an ADSR envelope (Sharp / Soft / Long), with a graph of the shape. | Which pulse shape is easiest to feel and step in time with. |
| [`pacer`](pacer) | Measures the runner's steps with the phone's motion sensor and sets the beat from them. | Follow mode, push mode, and beats that feel more like music. |

### `pacer` in short

- **Step detection:** `accelerationX/Y/Z` become one movement value. Each bump over a threshold is a step, and the average of the last 8 gaps gives steps per minute. The **SENS − / +** buttons set the threshold.
- **FOLLOW mode:** the beat eases towards the runner's own tempo.
- **PUSH mode:** the beat starts at the runner's tempo and adds +2 BPM every 15 s (max +16). It waits if the runner falls more than 6 BPM behind.
- **BEAT:** 5 patterns — Even, Accent, Heartbeat (lub-dub), Kick + tick, Groove. The step is always on the main beat.
- **SHAPE:** ADSR shapes for the kick — Sharp, Soft (from `adsrTest`) and Punch.

## How to run

**Laptop:** open a sketch folder in Processing (p5.js mode) and press Run. In `pacer`, press **S** in a running rhythm to fake steps.

**Phone:** the sensors only work over **https**. Upload the sketch folder (with its `libraries` folder) to a web server and open it in Chrome. Tap START once to allow sound and sensors.

- Vibration (`navigator.vibrate`) only works in Chrome on Android. On iPhone the beat is sound only.
- iPhone asks for motion permission on the first tap.

## Notes

- [Supervision notes](docs/supervision-notes.md) — what we got from supervision and want to test
- [ADSR](docs/adsr.md) — what the envelope is and why we use it
- [Test plan](docs/test-plan.md) — the tests we want to run with the sketches
- [Status and next steps](docs/status.md)

## Sources

- p5.js 1.x reference: https://v1.p5js.org/reference/
- p5.sound: `p5.Oscillator`, `p5.Envelope` — https://v1.p5js.org/reference/p5.sound/p5.Envelope/
- Course slides: Lecture 5 (p5.sound setup), Lecture 6 (*Reading sensors on the phone*)
- MDN: `navigator.vibrate()`, `DeviceMotionEvent.requestPermission()`, Screen Wake Lock API

Each sketch lists the exact references it uses at the top of its `.js` file.
