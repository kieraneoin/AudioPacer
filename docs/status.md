# Status and next steps

Last updated: 29 November 2026.

## Works

- `pacer` was tested in a browser with simulated motion at 170 steps/min. It measured 170, and the beat followed to 170.
- PUSH mode went up in steps of +2 and waited when the simulated runner slowed down to about 143.
- All four sketches pass a JavaScript syntax check.

## Not tested yet

- `pacer` on a real phone while running. Step detection and the SENS default (15) still need tuning on a real run.
- How the beats and shapes feel (see the [test plan](test-plan.md)).

## Known issues

- **PUSH keeps going up when the runner stops.** With no steps, the cadence is 0. That is treated as "keeping up" so the laptop test works, but on the phone it also happens when the runner stops.
- **Beat and steps are not in sync.** FOLLOW matches the tempo, not the timing, so a beat can land between steps.
- **Timing comes from `draw()`.** At 60 frames per second a hit can be up to about 16 ms late.
- **iPhone has no vibration.** `navigator.vibrate()` only works in Chrome on Android.

## Next

1. Run test on real phones: Android with vibration, iPhone with sound.
2. Start the beat on a real step (sync the phase, not just the tempo).
3. Fix PUSH when the runner stops.
4. Write down the test results.
