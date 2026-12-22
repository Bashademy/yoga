# OpenYog

Free, open-source yoga in the browser: 159 illustrated poses, 8 sequences, 8 guided sessions, free practice that recognises your pose, a private practice diary, sequences you can share as a link, and live alignment guidance from your camera. No account, no ads, no server. Video never leaves the device.

## Run it

The camera only works on `localhost` or an `https` address.

- **On Windows:** double-click `start.bat` (needs Python or Node.js). Keep its window open while you use the app.
- **On any computer:** open a terminal in this folder, run `python3 -m http.server 8000` (or `npx serve`), and visit http://localhost:8000.
- **Online, no code:** drag this folder onto your project's deploy area on Netlify. Move the `data` folder out first: it is for training files and must not be published.
- **Online, with GitHub:** push this folder to a repository's `main` branch, then choose Settings > Pages > Source > Deploy from a branch, and pick `main` and `/ (root)`. Every push publishes the app.

There is no build step and nothing to install.

## Make it yours

`js/config.js` holds the app name, your Ko-fi (or other support page) address and your source code address. Colours are at the top of `css/style.css`.

## How it works

| File | What it does |
| --- | --- |
| `js/poses.js` | The pose library, one line per pose |
| `js/sequences.js` | Sequences and sessions, written as `pose:seconds` |
| `js/figure.js` | Draws a pose from its line |
| `js/align.js` | Compares a person with a pose and picks one gentle cue |
| `js/recognise.js` | Names the pose you are in, and measures how long and how steadily you hold it |
| `js/camera.js` | Camera and MediaPipe Pose, running on the device |
| `js/player.js` | Practice screen: timer, voice, guidance |
| `js/app.js` | Pages and navigation |

Each pose is a short line of limb directions. The same numbers draw the figure and set the camera targets, so the picture and the guidance cannot drift apart.

## Add a pose

Add one line to `js/poses.js` (the format is explained at the top of the file), then run `node tests/run.mjs`. The tests check that it draws, that a perfect copy of it passes in both directions, and that simply standing still does not.

## How well it works

Measured on 192 photos from a public yoga set, 12 photos of each of 8 poses in each half. The app had to pick the pose out of the 85 it could check then, using the small model that phones run. The settings were tuned on half A only.

| | Half A (tuned on) | Half B (held back) |
| --- | --- | --- |
| Right pose named first | 90 of 96 | 87 of 96 |
| Right pose in the top three | 96 of 96 | 93 of 96 |
| Sure enough to say a name | 89, of which 86 right | 81, of which 79 right |

Read these with care: only 8 poses were tested, photos in the two halves may show the same people, and still photos are not live practice. The photos are not included here. Steadiness labels and joint angles have not been checked against lab equipment.

## What the camera can't do

- It checks limb and torso angles in 102 of 159 poses. The other 57 are too tangled to read, not tested yet, or inversions where looking at a screen is unsafe. They use voice and timer, and your body lines still show except upside down.
- Free practice chooses between 86 poses. The poses marked `r` in `js/poses.js` are left out until they have been tested on photos.
- Child's Pose: 15 of 16 side-on photos were accepted with the phone model. Its angles were set from the same photos, so expect a little less in real use.

## Messages from users

The Contact page sends its form to Netlify. Once, in the Netlify project, open Forms, choose Enable form detection, then publish again. Add your email under form notifications. To show an email or WhatsApp button as well, fill in `contactEmail` or `whatsappUrl` in `js/config.js`. Those are public.
- It cannot see twists, breath, effort or pain.
- Tracking is strongest when it sees you move into a pose. If it locks on to something that is not a body, it lets go and looks again.

## Safety

OpenYog is not medical advice. The instructions and cautions should be reviewed by a qualified yoga teacher before you promote the app widely. Corrections are very welcome.

## Licence

MIT. Bundled MediaPipe files are Apache 2.0 and the Anek Latin font is under the SIL Open Font License.
