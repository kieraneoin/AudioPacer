# ADSR — a tool we can use

ADSR is an *envelope*. It describes how a sound (or a vibration) changes in strength over time, from when it starts until it stops:

- **Attack:** how fast it goes from nothing to full strength. Short = sharp, like a drum hit. Long = soft, swelling.
- **Decay:** how fast it drops from the peak down to the sustain level.
- **Sustain:** the level it stays at while the note is held. This is a strength, not a time.
- **Release:** how fast it fades to nothing when the note ends.

```
strength
  │   /\
  │  /  \______
  │ /          \
  │/            \
  └─A──D───S────R──→ time
```

## Why it matters for us

- Without an envelope our pulses are almost just on/off. ADSR lets us shape each pulse, so the beat can feel like different "shapes of music": a sharp kick, a soft bass, a long pad.
- A short attack probably makes the beat easier to feel and follow. A soft attack may feel calmer but less precise.
- **Sound sensitivity:** a softer attack and a lower peak may be more comfortable for sensory-sensitive users. The envelope can be one of the adjustable settings.
- **Body rhythms:** a heartbeat is a double beat (lub-dub) with a strong and a weaker hit. We can recreate it with two hits close together and test if it feels natural or confusing. This is the *Heartbeat* pattern in `pacer`.

## Phone vs. speaker

- A speaker can use the full ADSR shape, because we control the volume continuously.
- The phone's vibration motor can only switch on and off (`navigator.vibrate([on, off, on, …])`). It can't fade. So the phone can do rhythm but not shape. In `pacer`, each shape only changes how long the phone vibrates.

## The shapes in our sketches

Times in seconds, sustain is a level from 0 to 1.

| Shape | Attack | Decay | Sustain | Release | Used in |
|---|---|---|---|---|---|
| Sharp | 0.005 | 0.08 | 0.0 | 0.05 | adsrTest, pacer |
| Soft | 0.12 | 0.1 | 0.3 | 0.15 | adsrTest |
| Soft | 0.06 | 0.1 | 0.3 | 0.15 | pacer (shorter attack) |
| Long | 0.03 | 0.15 | 0.6 | 0.4 | adsrTest |
| Punch | 0.002 | 0.15 | 0.2 | 0.1 | pacer |

At 170 BPM one beat is about 0.35 s. A shape longer than that (like *Long*) runs into the next beat.

## In p5.js (p5.sound 1.0.1)

```js
let env = new p5.Envelope();
env.setADSR(0.01, 0.1, 0.3, 0.2); // attack, decay (s), sustain level (0–1), release (s)
env.setRange(0.8, 0);             // peak level, end level
oscillator.amp(env);              // the envelope now controls the volume
env.play();                       // one full pulse (call this on each beat)
```
