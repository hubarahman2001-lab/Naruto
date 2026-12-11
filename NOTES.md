# Notes
- Built: Shinobi Seals. Plain scripts (fx.js for the effects, app.js for hands, sound and the casting logic). Hand tracking is MediaPipe Hands, loaded when you press "Use my camera".
- Test: open index.html, choose "Use mouse or finger", tap a talisman at the bottom to see a jutsu, or pick one and press and hold on the screen.
- Hand signs were tested with pretend hands only. Not tested with a real camera yet. Rasengan forms between two palms; holding it adds wind blades (Rasenshuriken).

- Glow (bloom), charge-up ring with ready burst, hit-stop + slow-mo on release. Test: pick a jutsu, hold; release with mouse.

- Fixed a freeze after releasing a jutsu (the ready-burst read the hand position after release). The animation loop now also survives any single-frame error.

- Rasengan now forms only between two open palms, and Fireball only between two fists. The orb sits in the gap, sizes to it, and energy lines connect it to each hand. Test with the camera: hold two palms apart.

- Pushing your hands toward the camera (they suddenly look bigger) sets off the jutsu as a bigger explosion with a flash and shake. Test: charge Rasengan or Fireball, then thrust both hands at the camera.

- Wind blades (Rasenshuriken) now grow when you slowly bring a charged Rasengan closer to your face, not on a timer. A fast thrust at the camera still explodes it.

- Added: soft glow around your real hands, seal combo (fist, open palm, two fingers within a few seconds sets off a big vortex), drifting clouds and leaves when there is no camera, lingering trails on thrown jutsu, phone vibration on charge and release, and a camera button that saves a picture (my-jutsu.png).
