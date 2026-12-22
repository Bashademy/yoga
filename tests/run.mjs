/* Run with: node tests/run.mjs   (no packages needed) */
import fs from "node:fs"; import vm from "node:vm"; import assert from "node:assert";
for (const f of ["config", "poses", "figure", "align", "recognise", "sequences"]) vm.runInThisContext(fs.readFileSync(new URL(`../js/${f}.js`, import.meta.url), "utf8"));
const S = globalThis.Yoga, tracked = S.poses.filter(p => S.target(p).tracked);

assert.equal(new Set(S.poses.map(p => p.id)).size, S.poses.length, "pose ids are unique");
for (const p of S.poses) { assert(p.steps.length >= 2 && p.name && p.areas, p.id); assert(!/NaN|undefined/.test(S.svg(p.fig)), p.id + " draws"); }

/* Every tracked pose, copied exactly, must score full marks: both ways round. */
for (const p of tracked) for (const mirror of [false, true]) {
  const r = S.align(S.landmarksFrom(S.joints(S.parse(p.fig)), { mirror }), p);
  assert(r.good && r.score > .99, `${p.id} mirror=${mirror} scored ${r.score}`);
}
/* Standing still in Mountain must not pass for any other tracked pose except its near twins. */
const still = S.landmarksFrom(S.joints(S.parse(S.pose.mountain.fig)));
const passes = tracked.filter(p => p.id !== "mountain" && S.align(still, p).good).map(p => p.id);
assert.deepEqual(passes, [], "Mountain passes as " + passes);

/* Known mistakes must produce the right words. */
const cue = (id, fig) => S.align(S.landmarksFrom(S.joints(S.parse(fig))), S.pose[id]).cue;
const w2 = S.pose.warrior2.fig;
assert.equal(cue("warrior2", w2.replace("/~/216", "/-35,-35/216")), "Lift your left arm a little");
assert.match(cue("warrior2", w2.replace("-10,270", "-38,-85")), /Sink your hips|Bend your left knee/);
assert.equal(cue("mountain", S.pose.mountain.fig.replace("90/90", "60/60")), "Grow taller through your spine");
assert.match(cue("plank", "s/-30,-10/14/268,268,0/=/196,196,288/=/"), /Lift your chest/);
assert.equal(S.align(S.landmarksFrom(S.joints(S.parse(w2))), S.pose.triangle).cue, "Tip over to the side from your hip");
const hidden = still.map((p, i) => i > 24 ? { ...p, visibility: 0 } : p);
assert.equal(S.align(hidden, S.pose.mountain).seen, false);

/* Recognition: every figure should be named as itself, or as a pose of nearly the same shape. */
const body = (fig, o) => S.landmarksFrom(S.joints(S.parse(fig)), o), mixed = [];
for (const p of tracked.filter(p => !S.target(p).rare)) { const r = S.identify(body(p.fig)); if (r[0].pose !== p) { mixed.push(`${p.name} as ${r[0].pose.name}`); assert(r.slice(0, 5).some(q => q.pose === p) , p.id + " is not in its own top five"); } }
assert(mixed.length <= 8, "mixed up: " + mixed.join("; "));
assert(S.believable(still) > .9); assert.equal(S.believable(null), 0);
assert(S.believable(still.map((p, i) => i === 25 || i === 26 ? { ...p, y: p.y + .4 } : p)) < .7, "impossible legs are doubted");

/* Common arm variations are accepted and recognised, not corrected. */
for (const [id, arms] of [["goddess", "240,12/300,168"], ["goddess", "100,80/80,100"], ["tree", "240,12/300,168"], ["warrior1", "290,60/="]]) {
  const f = S.pose[id].fig.split("/"); [f[3], f[4]] = arms.split("/"); const lm = body(f.join("/"));
  assert(S.align(lm, S.pose[id]).good, id + " with " + arms); assert.equal(S.identify(lm)[0].pose.id, id);
}

/* Over time: it stays quiet while you move, names the pose once you settle, and notices a change. */
{ const r = S.recogniser(); let t = 0, out; const go = (fig, n, shake = 0) => { for (let k = 0; k < n; k++) { const lm = body(fig).map(q => ({ ...q, x: q.x + (k % 2 ? shake : -shake) })); out = r.push(lm, 1, t += 80); } };
  go(w2, 30, .02); assert.equal(out.pose, null, "silent while moving");
  go(w2, 30); assert.equal(out.pose?.id, "warrior2"); go(S.pose.triangle.fig, 40); assert.equal(out.pose?.id, "triangle"); }

/* Holds: a swaying body reads as less steady, and uneven knees are reported. */
{ const run = (amp, fig = w2) => { const h = S.hold(); for (let k = 0; k < 120; k++) { const lm = body(fig).map(q => ({ ...q, x: q.x + Math.sin(k / 4) * amp })); h.add(lm, 1, k * 80, S.align(lm, S.pose.warrior2).checks); } return h.result(); };
  assert.equal(S.steady(run(0).sway), "Very steady"); assert.equal(S.steady(run(.01).sway), "Some wobble");
  assert.equal(run(0).seconds, 10);
  const d = S.sides(run(0), run(0, w2.replace("-10,270", "-30,-85"))); assert.equal(d.joint, "knee"); assert.equal(S.sides(run(0), run(0)), null); }
if (mixed.length) console.log("Near twins, named as each other from a drawing: " + mixed.join("; ") + "\n");

for (const p of S.programs) { const s = S.seconds(p); assert(s > 60); console.log(p.kind.padEnd(9), p.name.padEnd(22), Math.round(s / 60) + " min", S.steps(p).length + " steps"); }
console.log(`\n${S.poses.length} poses, ${tracked.length} with camera guidance. All checks passed.`);
