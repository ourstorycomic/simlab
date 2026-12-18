# Phone bottle controller

The default phone workflow now combines the computer webcam's palm position with the phone's calibrated orientation. Pair the phone, choose **Bắt đầu điều khiển**, allow motion access and the computer webcam, then hold the large bottle illustration. Moving the phone-holding hand raises/translates the vessel; tilting the phone changes its angle. Release the illustration to stop pouring and put the vessel down. Regripping establishes a new relative anchor at its current location.

The webcam processes frames locally. No camera frames are sent through the pairing channel. The channel carries orientation, explicit hold/release and existing lab actions. The webcam does not infer a phone's absolute position or depth; the palm moves the vessel horizontally/vertically in the workbench plane. Keep wrist and finger knuckles visible. Occlusion can prevent hand detection. Marker tracking, touch control and experimental acceleration estimates remain available under Settings.

During this workflow hand signs cannot open the chemical cabinet, dwell-select a reagent or activate the tutor microphone. Gesture voice input requires a separate, unchecked-by-default opt-in and is suspended while a paired phone is sending motion. Manual hold-to-talk remains available.

## Guards

- Holding the illustration requires fresh motion, laptop feedback and a healthy connection. Camera modes additionally require a tracked palm/marker.
- A held bottle locks its hand identity; the other hand cannot acquire it. Implausible one-frame jumps are rejected.
- A stale camera pose stops manipulation; reacquisition cannot resume that grip until release. A stopped phone signal places the vessel down and stops flow.
- Signed tilt, mouth alignment, rim clearance and source/receiver capacity still gate all transfer. Existing volume conservation and table collision constraints remain in use.
- Phone control uses SVG instead of a second WebGL scene. The hand model prefers GPU inference with CPU fallback; marker decoding only runs in marker mode.

## Validation

`npm test` includes `test:phone:hand`: palm translation/lift, stable depth, identity lock, jump rejection, tracking loss/regrip, sensor store transport, signed orientation, valid transfer, release/stale signal guards, rendered grip anchor and accessible mobile handle.

Also run `npm run typecheck`, `npm run lint`, `npm run build`, `npm run test:phone:http` with `SIMLAB_TEST_URL` pointing at the local server, and `npm run test:realtime:live` for the public pairing transport.

Interactive local browser checks: actual pairing between lab and controller tabs, touch drag plus held pour and release, settings disable the grip, phone-triggered webcam startup, microphone gesture opt-in initially unchecked, and no page overflow at 375×667 or 320×568. These do **not** replace a physical Android/iPhone + webcam test; real occlusion, camera permissions, sensor direction and frame rate must be checked with those devices.
