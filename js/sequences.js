/* Sequences and guided sessions.
   An item is  pose:seconds[i|o][x2|r|l]
     i = breathe in, o = breathe out, x2 = first one side then the other,
     r / l = one side only (used in flows).
   A session is a list of chapters: [chapter name, items, repeat]. */
(() => {
  const sunA = "mountain:6 raised:5i fold:5o halflift:5i plank:6o lowplank:4o updog:6i downdog:20o halflift:5i fold:5o raised:5i mountain:6o";
  const sunB = "chair:8i fold:5o halflift:5i lowplank:4o updog:5i downdog:6o warrior1:8ir lowplank:4o updog:5i downdog:6o warrior1:8il lowplank:4o updog:5i downdog:20o halflift:5i fold:5o chair:8i mountain:6o";
  const settle = "easy:40";
  Yoga.programs = [
    { id: "sun-a", kind: "sequence", flow: 1, name: "Sun Salutation A", level: 1, about: "The classic warm-up. One breath, one movement.", parts: [["Three rounds", sunA, 3]] },
    { id: "sun-b", kind: "sequence", flow: 1, name: "Sun Salutation B", level: 2, about: "Adds Chair and Warrior I to build heat.", parts: [["Two rounds", sunB, 2]] },
    { id: "moon", kind: "sequence", flow: 1, name: "Moon Salutation", level: 1, about: "A slower, sideways flow for the end of the day.", parts: [["Two rounds", "mountain:6 sidebend:7or sidebend:7ol goddess:8o star:6i triangle:10or pyramid:10or lowlunge:10ir sidelunge:10or sidelunge:10ol lowlunge:10il pyramid:10ol triangle:10ol star:6i goddess:8o sidebend:7ol sidebend:7or mountain:8", 2]] },
    { id: "cat-cow", kind: "sequence", flow: 1, name: "Cat and Cow flow", level: 1, about: "Loosens the whole spine in two minutes.", parts: [["Six rounds", "cow:6i cat:6o", 6], ["Finish", "birddog:12r birddog:12l child:20"]] },
    { id: "warriors", kind: "sequence", name: "Warrior flow", level: 2, about: "Strong, steady standing poses on each side.", parts: [["Standing", "highlunge:20x2 warrior2:25x2 reversewarrior:15x2 sideangle:20x2 triangle:20x2 downdog:25"]] },
    { id: "balance-flow", kind: "sequence", name: "Balance ladder", level: 2, about: "Each balance is a little harder than the last.", parts: [["Balances", "mountain:15 kneehug:15x2 tree:30x2 warrior3:15x2 halfmoon:15x2 dancer:15x2 fold:25"]] },
    { id: "core-flow", kind: "sequence", name: "Core strength", level: 2, about: "Short holds with rest between.", parts: [["Core", "table:15 birddog:20x2 plank:25 child:20 forearmplank:25 sideplank:15x2 child:20 halfboat:20 boat:20 bridge:25 kneeschest:25"]] },
    { id: "backbends", kind: "sequence", name: "Gentle backbends", level: 1, about: "Opens the chest after a day of sitting.", parts: [["Backbends", "cow:10 cat:10 sphinx:35 cobra:20 locust:20 child:25 bridge:30 constructive:30 kneeschest:25"]] },

    { id: "first-class", kind: "session", name: "Your first class", level: 1, about: "Simple shapes, slow pace, plenty of time to look around.", parts: [
      ["Arrive", settle + " seatedside:20x2"], ["Warm up", "table:15 cow:8 cat:8 cow:8 cat:8 child:30"],
      ["Stand", "mountain:25 raised:15 fold:20 halflift:12 mountain:15 chair:15 warrior2:25x2 triangle:20x2 tree:20x2"],
      ["Slow down", "staff:20 seatedfold:40 bridge:25 kneeschest:25 supinetwist:30x2"], ["Rest", "corpse:120"]] },
    { id: "morning", kind: "session", name: "Morning wake-up", level: 1, about: "A short practice to get warm and upright.", parts: [
      ["Wake the spine", "child:25 cow:7 cat:7 cow:7 cat:7 downdog:30"], ["Stand up", "fold:20 mountain:12 sidebend:15x2 chair:15"],
      ["Move", "lowlunge:25x2 warrior2:25x2 reversewarrior:12x2 downdog:20"], ["Set off", "fold:15 raised:10 mountain:30"]] },
    { id: "desk", kind: "session", name: "Desk break", level: 1, about: "Stay in your chair. No mat, no change of clothes.", parts: [
      ["In your chair", "chairmountain:25 chaircow:30 chairside:20x2 chairtwist:20x2 chairfold:30"], ["Beside it", "chairdog:35 standback:12 fold:20 mountain:20"]] },
    { id: "evening", kind: "session", name: "Evening wind-down", level: 1, about: "Everything close to the floor, nothing to achieve.", parts: [
      ["Soften", settle + " seatedside:25x2 easytwist:25x2"], ["Fold", "child:60 puppy:35 boundangle:50 headtoknee:40x2 seatedfold:50"],
      ["Lie back", "kneeschest:35 supinetwist:45x2 happybaby:40 legsupwall:120"], ["Rest", "corpse:180"]] },
    { id: "hips", kind: "session", name: "Open hips", level: 2, about: "Patient holds for tight hips and thighs.", parts: [
      ["Warm up", "easy:30 cow:8 cat:8 cow:8 cat:8 downdog:30"], ["Open", "lowlunge:35x2 halfsplit:30x2 lizard:35x2 goddess:25 garland:35 sidelunge:20x2"],
      ["Settle", "pigeon:60x2 boundangle:50 wideangle:50 reclinedfour:45x2"], ["Rest", "happybaby:40 corpse:150"]] },
    { id: "balance", kind: "session", name: "Steady balance", level: 2, about: "Find one still point and keep coming back to it.", parts: [
      ["Ground", "mountain:40 raised:12 fold:20 chair:20"], ["Warm up", "highlunge:20x2 warrior2:25x2 triangle:20x2"],
      ["Balance", "kneehug:20x2 tree:35x2 eagle:20x2 warrior3:15x2 halfmoon:20x2 dancer:20x2"], ["Cool down", "fold:30 child:40 seatedfold:40 supinetwist:30x2 corpse:150"]] },
    { id: "strong", kind: "session", name: "Strong flow", level: 2, about: "Sun salutations, then long standing work.", parts: [
      ["Sun Salutation A", sunA, 2, 1], ["Sun Salutation B", sunB, 1, 1],
      ["Standing", "highlunge:25x2 twistlunge:20x2 warrior1:25x2 humble:20x2 warrior2:30x2 sideangle:25x2 triangle:25x2 warrior3:15x2"],
      ["Core", "plank:30 sideplank:20x2 forearmplank:30 boat:25 halfboat:20"], ["Open", "locust:20 bow:20 bridge:30 camel:20 child:40"],
      ["Cool down", "pigeon:45x2 seatedfold:50 supinetwist:35x2 corpse:210"]] },
    { id: "full", kind: "session", name: "Full practice", level: 2, about: "A complete class: warm, stand, balance, open, rest.", parts: [
      ["Arrive", "easy:60 seatedside:20x2 cow:8 cat:8 cow:8 cat:8 thread:30x2"], ["Sun Salutation A", sunA, 3, 1], ["Sun Salutation B", sunB, 1, 1],
      ["Standing", "warrior2:30x2 reversewarrior:15x2 sideangle:25x2 triangle:30x2 pyramid:30x2 widefold:40 goddess:25"],
      ["Balance", "tree:35x2 eagle:20x2 halfmoon:20x2"], ["Strength", "plank:30 sideplank:20x2 boat:25 halfboat:20"],
      ["Backbends", "cobra:20 locust:20 bow:20 bridge:35 bridge:35 kneeschest:25"],
      ["Seated", "headtoknee:45x2 boundangle:50 wideangle:50 halffish:35x2 seatedfold:60"], ["Wind down", "happybaby:40 supinetwist:40x2 legsupwall:90"], ["Rest", "corpse:300"]] },
  ];

  /* Flattens a program into timed steps for the player. */
  Yoga.steps = program => {
    const out = [], seen = new Set();
    for (const [part, items, repeat = 1, flow = program.flow] of program.parts)
      for (let r = 0; r < repeat; r++) for (const item of items.split(/\s+/)) {
        const m = item.match(/^([a-z0-9]+):(\d+)([io])?(x2|r|l)?$/);
        if (!m || !Yoga.pose[m[1]]) throw new Error("Unknown item: " + item);
        const pose = Yoga.pose[m[1]];
        for (const side of m[4] === "x2" ? ["r", "l"] : [m[4] || ""]) {
          const fresh = !seen.has(pose.id); seen.add(pose.id);
          out.push({ pose, part, hold: +m[2], breath: m[3] || "", side, round: repeat > 1 ? [r + 1, repeat] : null,
            prep: flow ? 0 : side === "l" ? 6 : fresh ? Math.max(12, Math.ceil((pose.name + " " + pose.steps.join(" ")).split(" ").length / 2.2) + 2) : 6, talk: !flow && fresh });
        }
      }
    return out;
  };
  Yoga.seconds = program => Yoga.steps(program).reduce((n, s) => n + s.hold + s.prep, 0);
})();
