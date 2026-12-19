/* The pose library. One pose per line:
   id | name | Sanskrit | level 1-3 | figure | body areas | care codes | steps separated by ;

   Figure: view / torso / head / near arm / far arm / near leg / far leg / options
   - view: s = seen from the side, facing right. f = facing the camera.
   - Every number is a direction in degrees: 0 right, 90 up, 180 left, 270 down.
   - torso = lower,upper spine. arm = upper,forearm,hand. leg = thigh,shin,foot.
   - "=" copies the limb before it. "~" mirrors it. 90*.5 draws a limb at half length
     (pointing towards the camera), and the camera check skips that limb.
   - In an f view, "near" is the limb on the left of the picture.
   - options: x = no camera check: too folded to read, or unsafe to look at a screen in (inversions)
              2 = has two sides       t = twist, so ignore which way the chest faces
              a = hands can rest anywhere, so arms are not checked
              H = hands at the heart are fine too     U = arms overhead are fine too
              g:hand,foot = turn the figure until both touch the floor
              chair / chairR / wall / block = prop
   The camera targets are read from the same numbers, so a good drawing is a good check. */
Yoga.care = {
  k: "Sore knees: bend less, or put a folded blanket under the knee.",
  n: "Neck trouble: keep your gaze level or down, and never press weight into your head.",
  w: "Sore wrists: come down to your forearms or make fists.",
  b: "Lower back trouble: keep the movement small and bend your knees.",
  p: "High blood pressure, glaucoma or a recent eye problem: skip this one unless your doctor has cleared it.",
  s: "Shoulder trouble: keep your elbows bent and stay below the point of strain.",
  g: "Pregnant: skip this one or ask a prenatal teacher for a variation.",
  a: "Unsteady on your feet: practise within reach of a wall or chair.",
  t: "Learn this one with an experienced teacher beside you. The camera cannot spot you.",
};
Yoga.groups = [
["Standing", `
mountain|Mountain|Tadasana|1|f/90/90/260,266/~/268,270/~/H|posture, legs||Stand with your feet hip-width apart.;Spread your weight evenly across both feet.;Let your arms rest by your sides, palms forward.;Grow tall through the top of your head.
raised|Raised Hands|Urdhva Hastasana|1|f/90/90/102,94/~/268,270/~/|shoulders, side body|s|Stand tall with both feet grounded.;Breathe in and sweep your arms overhead.;Keep your shoulders away from your ears.
fold|Standing Forward Fold|Uttanasana|1|s/-48,-82/-92/275,262/=/272,270/=/|hamstrings, back|bp|Hinge forward from your hips.;Bend your knees as much as you like.;Let your head and arms hang heavy.
halflift|Half Lift|Ardha Uttanasana|1|s/4,6/8/238,244/=/271,270/=/|back, hamstrings|b|From a forward fold, place your hands on your shins.;Lift your chest until your back is long and flat.;Look at the floor just ahead of you.
chair|Chair|Utkatasana|1|s/64,60/62/66,66/=/-28,246/=/H|thighs, back|k|Stand with your feet together or hip-width.;Bend your knees and sit back as if into a chair.;Reach your arms up beside your ears.;Keep your weight in your heels.
warrior1|Warrior I|Virabhadrasana I|1|s/88,91/92/89,89/=/-10,270/215,212,335/2 H|legs, shoulders|ks|Step one foot far back and turn it out slightly.;Bend your front knee over the ankle.;Turn your hips and chest to the front.;Reach both arms up.
warrior2|Warrior II|Virabhadrasana II|1|f/90/90/180,180/~/216,212/-10,270/2|legs, hips, shoulders|k|Step your feet wide and turn the front foot out.;Bend your front knee over the ankle.;Stretch your arms level with your shoulders.;Look out over your front hand.
reversewarrior|Reverse Warrior|Viparita Virabhadrasana|1|f/104,118/124/222,216/104,112/216,212/-10,270/2|side body, legs|kb|From Warrior II, keep your front knee bent.;Slide your back hand lightly down your back leg.;Sweep your front arm up and over.
sideangle|Extended Side Angle|Utthita Parsvakonasana|2|f/36,34/36/38,36/288,272/216,212/-10,270/2|side body, hips, legs|kn|From Warrior II, lean out over your front thigh.;Rest your forearm on the thigh, or your hand on the floor.;Reach your top arm over your ear in one long line.
triangle|Triangle|Trikonasana|1|f/8,6/8/90,90/270,270/238,238/302,302/2|hamstrings, side body|bn|Step your feet wide with both legs straight.;Reach over your front leg, then tip from the hip.;Rest your lower hand on your shin or a block.;Lift your top arm straight up.
revtriangle|Revolved Triangle|Parivrtta Trikonasana|3|f/6,4/6/272,270/90,90/238,238/302,302/2 t|hamstrings, spine|bga|From a shorter triangle stance, square your hips.;Reach the opposite hand to your front shin or a block.;Turn your chest open and lift your other arm.
widefold|Wide-Legged Forward Fold|Prasarita Padottanasana|2|f/270*.75/270*.8/262*.8,276*.8/~/240,240/~/x|hamstrings, inner legs|bp|Step your feet wide, toes facing forward.;Hinge from your hips with a long back.;Rest your hands on the floor or a block.;Let your head hang.
pyramid|Pyramid|Parsvottanasana|2|s/-32,-46/-55/330,232,0/=/300,300,0/240,240,-20/2|hamstrings|bp|Step one foot back about a leg's length.;Keep both legs long and hips level.;Fold over your front leg with a long spine.
highlunge|High Lunge|Ashta Chandrasana|1|s/90,92/92/89,90/=/-12,270/212,207,290/2 H|legs, hip flexors|k|Step one foot far back and stay on the ball of it.;Bend your front knee over the ankle.;Lift your chest and reach your arms up.
twistlunge|Twisted Lunge|Parivrtta Anjaneyasana|2|s/34,30/35/275,270/90,90/-12,270/212,207,290/2 t|spine, legs|kbg|From a high lunge, put one hand down inside your front foot.;Press back through your back heel.;Turn your chest and lift your other arm.
humble|Humble Warrior|Baddha Virabhadrasana|2|s/-12,-30/-48/132,118/=/-10,270/215,212,335/2|hips, shoulders|ks|From Warrior I, clasp your hands behind you.;Fold your chest down inside your front knee.;Let your head hang and lift your hands.
goddess|Goddess|Utkata Konasana|1|f/90/90/180,90/~/202,268/~/H U|inner thighs, hips|k|Step your feet wide and turn your toes out.;Bend your knees out over your toes.;Lift your arms, elbows bent to a right angle.
star|Five-Pointed Star|Utthita Tadasana|1|f/90/90/180,180/~/242,242/~/|whole body||Step your feet wide.;Stretch your arms out at shoulder height.;Reach out through your hands, feet and head.
sidebend|Standing Side Bend|Parsva Urdhva Hastasana|1|f/82,62/54/64,48/54,46/268,270/~/2|side body|b|Stand tall and reach your arms up.;Press down through both feet.;Lean to one side without tipping forward.
standback|Standing Backbend|Anuvittasana|2|s/100,120/132/122,128/=/262,266/=/|front body|bn|Stand tall and reach your arms up.;Lift your chest first, then lean it back a little.;Keep your legs strong and your neck long.
garland|Garland Squat|Malasana|2|s/74,82/86/295,42/=/24,242/=/|hips, ankles|k|Stand with your feet a little wider than your hips.;Squat down, heels on the floor or a blanket.;Press your palms together and lift your chest.
sidelunge|Side Lunge|Skandasana|2|f/90/90/248,22/~/200,200/16,254/2|inner thighs, hips|k|Step your feet very wide.;Bend one knee deeply and keep the other leg straight.;Bring your palms together at your chest.
revchair|Revolved Chair|Parivrtta Utkatasana|2|s/38,32/34/278,70/=/-28,246/=/2 t|spine, thighs|kbg|Sit back into Chair with your palms together.;Hook one elbow outside the opposite knee.;Keep your knees level as you turn your chest.`],
["Balancing", `
tree|Tree|Vrksasana|1|f/90/90/112,72/~/270,270/318,184,262/2 H|balance, hips|ak|Stand on one leg and fix your gaze on a still point.;Place your other foot on your calf or inner thigh, not the knee.;Reach your arms up, palms together.
eagle|Eagle|Garudasana|2|f/90/90/310,82/230,98/262,276/238*.8,262*.85/2 x|balance, shoulders, hips|ak|Bend your knees and cross one thigh over the other.;Wrap your arms, same-side arm underneath.;Lift your elbows and sink your hips.
dancer|Dancer|Natarajasana|3|s/58,62/66/18,18/196,196/270,270/188,75,40/2|balance, thighs, chest|ab|Stand on one leg and hold your other foot behind you.;Press that foot into your hand so it lifts.;Reach your other arm forward.
warrior3|Warrior III|Virabhadrasana III|2|s/3,3/5/2,2/=/270,270/180,180,262/2|balance, back, legs|ab|From a high lunge, shift your weight onto your front foot.;Tip forward as your back leg lifts.;Make one long line from your hands to your heel.
airplane|Airplane|Dekasana|2|s/5,8/12/186,184/=/270,270/180,180,262/2|balance, back|ab|Balance on one leg with your body level.;Sweep your arms back beside your hips.;Look at the floor ahead of you.
halfmoon|Half Moon|Ardha Chandrasana|2|f/0,0/2/90,90/270,270/180,180/270,270/2 block|balance, hips|an|From Triangle, bend your front knee and place your hand down.;Lift your back leg to hip height.;Stack your hips and reach your top arm up.
revhalfmoon|Revolved Half Moon|Parivrtta Ardha Chandrasana|3|s/0,0/0/90,90/270,270/270,270/180,180,262/2 t block|balance, spine|abg|From Warrior III, put the opposite hand on the floor or a block.;Keep your hips level.;Turn your chest and lift your other arm.
handtotoe|Hand to Big Toe|Utthita Hasta Padangusthasana|3|s/80,80/85/-14,-14/236,340/270,270/29,29,110/2|balance, hamstrings|a|Stand on one leg and draw the other knee up.;Hold your big toe or a strap around the foot.;Straighten the lifted leg as far as it goes.
standsplit|Standing Split|Urdhva Prasarita Eka Padasana|3|s/-64,-84/-95/338,216,0/=/270,270/114,114,114/2|hamstrings, balance|abp|From a forward fold, put both hands down.;Lift one leg behind you as high as is easy.;Let your head hang.
kneehug|Standing Knee Hug|Tadasana Pavanamuktasana|1|s/90/90/292,328/=/270,270/40,262/2|balance, hips|a|Stand on one leg.;Draw your other knee in towards your chest.;Hold your shin and stand tall.
paradise|Bird of Paradise|Svarga Dvijasana|3|f/90/90/235,330*.8/300,70/270,270/62,62,62/2 x|balance, hamstrings, hips|at|From a bound side angle, step your back foot in.;Come up slowly to stand on one leg.;Straighten the lifted leg if it goes.`],
["Kneeling", `
table|Tabletop|Bharmanasana|1|s/11,11/4/270,270,0/=/270,180,180/=/|wrists, core|wk|Come to your hands and knees.;Put your wrists under your shoulders and knees under your hips.;Keep your back long and level.
cat|Cat|Marjaryasana|1|s/45,-20/-62/270,270,0/=/270,180,180/=/|spine|wk|From Tabletop, breathe out.;Press the floor away and round your back up.;Let your head hang.
cow|Cow|Bitilasana|1|s/-20,42/52/270,270,0/=/270,180,180/=/|spine, chest|wk|From Tabletop, breathe in.;Let your belly soften down.;Lift your chest and your gaze.
birddog|Bird Dog|Dandayamana Bharmanasana|1|s/11,11/4/270,270,0/6,4/270,180,180/178,178,262/2|core, balance|wk|From Tabletop, reach one arm forward.;Stretch the opposite leg straight back.;Keep your hips level.
thread|Thread the Needle|Parsva Balasana|1|s/-14,-44/-28/190,180/20,-38/272,180,180/=/2 x|upper back, shoulders|kn|From Tabletop, slide one arm under your chest.;Rest that shoulder and the side of your head down.;Stretch your other arm forward.
child|Child's Pose|Balasana|1|s/8,-16/-22/-8,0/=/346,181,180/=/x|back, hips|k|Kneel and sit back towards your heels.;Fold forward and rest your forehead down.;Stretch your arms ahead or rest them by your sides.
puppy|Puppy|Uttana Shishosana|1|s/-22,-34/-30/-10,2,0/=/268,180,180/=/|shoulders, upper back|ks|From Tabletop, walk your hands forward.;Keep your hips above your knees.;Let your chest sink towards the floor.
lowlunge|Low Lunge|Anjaneyasana|1|s/90,96/96/94,94/=/-3,270/245,182,180/2 H|hip flexors, thighs|k|Step one foot forward and lower your back knee.;Let your hips sink forward.;Lift your chest and reach your arms up.
halfsplit|Half Split|Ardha Hanumanasana|1|s/24,4/-4/292,268/=/330,330,65/270,180,180/2|hamstrings|k|From a low lunge, shift your hips back over your knee.;Straighten your front leg, toes up.;Fold forward with a long back.
lizard|Lizard|Utthan Pristhasana|2|s/-8,-12/0/268,0/=/-2,268/210,205,290/2|hips|k|From a lunge, bring both hands inside your front foot.;Lower to your forearms if that is comfortable.;Press back through your back heel.
gate|Gate|Parighasana|1|f/72,52/48/62,42/318,324/270,270*.15/331,331/2|side body|k|Kneel and stretch one leg out to the side.;Slide your lower hand along that leg.;Reach your top arm over your ear.
thunderbolt|Thunderbolt|Vajrasana|1|s/90/90/292,330/=/352,181,180/=/ a|ankles, posture|k|Kneel with your knees together.;Sit back on your heels.;Rest your hands on your thighs and sit tall.
hero|Hero|Virasana|2|s/90/90/295,338/=/0,181,180/=/ a|thighs, ankles|k|Kneel with your knees together and feet apart.;Sit between your feet, on a block if you need it.;Rest your hands on your thighs.
pigeon|Pigeon|Eka Pada Rajakapotasana prep|2|s/84,96/94/296,268,0/=/2*.8,184*.6/186,181,180/2|hips|k|From Downward Dog, bring one knee forward behind your wrist.;Stretch your other leg straight back.;Put a cushion under your hip if it floats.;Lift your chest, or fold forward to rest.
camel|Camel|Ustrasana|2|s/118,172/205/272,268/=/272,180,180/=/|front body, thighs|bnk|Kneel with your knees hip-width.;Put your hands on your lower back and lift your chest.;Reach back for your heels only if it feels easy.`],
["Seated", `
easy|Easy Seat|Sukhasana|1|f/90/90/244,222/~/194,346/~/ a|posture, hips||Sit cross-legged, on a cushion if your knees ride high.;Rest your hands on your knees.;Sit tall and soften your shoulders.
lotus|Lotus|Padmasana|3|f/90/90/244,222/~/190,8/~/x|hips, posture|k|Sit with your legs crossed.;Place each foot on the opposite thigh.;Come out at once if you feel it in your knees.
staff|Staff|Dandasana|1|s/90/90/266,268,0/=/0,0,82/=/ a|posture, hamstrings|b|Sit with your legs straight in front of you.;Press your hands down beside your hips.;Sit tall, on a cushion if your back rounds.
seatedfold|Seated Forward Fold|Paschimottanasana|1|s/44,8/-6/-12,-12/=/0,0,82/=/|hamstrings, back|b|Sit with your legs out in front.;Hinge from your hips with a long back.;Hold your shins, ankles or a strap.;Bend your knees if your back rounds.
headtoknee|Head to Knee|Janu Sirsasana|1|s/46,14/2/-14,-14/=/0,0,82/14*.6,196*.6/2|hamstrings, back|bk|Stretch one leg out and bend the other.;Rest the bent leg's foot against your inner thigh.;Fold along your straight leg.
boundangle|Bound Angle|Baddha Konasana|1|f/90/90/250,296/~/190,348/~/ a|inner thighs, hips|k|Sit and bring the soles of your feet together.;Let your knees fall open.;Hold your feet and sit tall.
wideangle|Wide-Angle Seat|Upavistha Konasana|2|f/90/90/244,250/~/196,194/~/ a|inner legs|b|Sit with your legs wide apart.;Keep your kneecaps pointing up.;Sit tall, or walk your hands forward.
halffish|Half Lord of the Fishes|Ardha Matsyendrasana|2|s/90/90/318,60/232,262,180/60,266/0*.8,184*.7/2 x|spine, hips|bg|Sit and cross one foot over the other leg.;Hug the raised knee with your opposite arm.;Put your other hand behind you and turn.
easytwist|Easy Seated Twist|Parivrtta Sukhasana|1|f/90/90/302,325/292,272/194,346/~/2 t|spine|bg|Sit cross-legged and tall.;Place one hand on the opposite knee.;Put your other hand behind you and turn gently.
cowface|Cow Face|Gomukhasana|3|f/90/90/248,100/72,252/200,340/340,200/2 x|shoulders, hips|ks|Sit and stack one knee over the other.;Reach one arm up and one behind your back.;Bend both elbows towards a clasp, or hold a strap.
heron|Heron|Krounchasana|3|s/90/90/338,48/=/58,58,130/0,181,180/2|hamstrings|k|Sit with one leg folded back, the other foot down.;Hold your front foot or a strap.;Straighten that leg up in front of you.
seatedside|Seated Side Bend|Parsva Sukhasana|1|f/76,56/50/62,38/300,322/194,346/~/2|side body||Sit cross-legged.;Put one hand on the floor beside you.;Reach your other arm up and over.
tortoise|Tortoise|Kurmasana|3|s/18,-12/-18/-34,0/=/28,-28,0/=/x|hips, back|bg|Sit with your legs wide and knees bent.;Slide your arms out under your knees.;Fold forward and slowly lengthen your legs.
splits|Splits|Hanumanasana|3|s/90/90/90,90/=/0,0,60/180,180,180/2|hamstrings, hip flexors|bk|From Half Split, slide your front heel forward.;Put blocks under your hands to carry your weight.;Stop well before any sharp pull.
kingpigeon|King Pigeon|Eka Pada Rajakapotasana|3|s/98,124/150/140,230/=/2*.8,184*.6/188,84,60/2 x|hips, front body|bkt|From Pigeon, bend your back knee.;Hold the back foot with one hand or a strap.;Lift your chest before you lean back.`],
["Strength", `
plank|Plank|Phalakasana|1|s/16,16/14/268,268,0/=/196,196,288/=/g:hand,foot|core, arms|w|From Tabletop, step both feet back.;Put your shoulders over your wrists.;Make one line from your head to your heels.
lowplank|Low Plank|Chaturanga Dandasana|2|s/4,4/4/186,270,0/=/184,184,286/=/g:hand,foot|arms, core|ws|From Plank, shift slightly forward.;Bend your elbows close to your ribs.;Lower halfway, or bring your knees down first.
forearmplank|Forearm Plank|Phalakasana II|1|s/6,6/6/270,0/=/186,186,288/=/g:elbow,foot|core|s|Rest on your forearms, elbows under shoulders.;Step your feet back.;Keep your hips level with your shoulders.
sideplank|Side Plank|Vasisthasana|2|f/24,24/24/90,90/272,270,0/204,204/204,204/2 g:handB,footB|core, arms|ws|From Plank, roll onto one hand and the edge of one foot.;Stack your feet, or lower the bottom knee.;Lift your hips and reach your top arm up.
downdog|Downward-Facing Dog|Adho Mukha Svanasana|1|s/-48,-46/-62/-43,-43,0/=/251,250,-12/=/g:hand,foot|hamstrings, shoulders|wp|From Tabletop, tuck your toes and lift your hips.;Press your hands down and lengthen your back.;Keep your knees bent if your back rounds.
dolphin|Dolphin|Ardha Pincha Mayurasana|2|s/-46,-54/-75/282,0/=/250,250,-12/=/g:elbow,foot|shoulders, hamstrings|sp|From Tabletop, lower your forearms to the floor.;Tuck your toes and lift your hips.;Press your forearms down and keep your head clear.
threelegdog|Three-Legged Dog|Eka Pada Adho Mukha Svanasana|2|s/-48,-46/-62/-43,-43,0/=/251,250,-12/133,133,133/2 g:hand,foot|hamstrings, shoulders|wp|From Downward Dog, lift one leg behind you.;Keep your hips level.;Press evenly through both hands.
boat|Boat|Paripurna Navasana|2|s/120,114/108/352,352/=/42,42,60/=/|core|b|Sit with your knees bent and lean back a little.;Lift your feet, shins level with the floor.;Reach your arms forward and straighten your legs if you can.
halfboat|Half Boat|Ardha Navasana|1|s/138,122/112/350,350/=/20,20,40/=/|core|b|Sit with your legs out and lean back halfway.;Draw your belly in and round your lower back slightly.;Lift your feet a little way off the floor.
crow|Crow|Bakasana|3|s/-12,-20/12/258,276,0/=/316,190,205/=/|arms, core|w|Squat and put your hands flat on the floor.;Rest your knees high on your upper arms.;Look ahead and shift forward until your feet float.
firefly|Firefly|Tittibhasana|3|s/52,44/55/262,264,0/=/12,12,60/=/x|arms, hamstrings|wt|Squat with your hands behind your feet.;Work your shoulders under your knees.;Sit back on your arms and straighten your legs.
upplank|Upward Plank|Purvottanasana|2|s/157,157/172/272,270,180/=/-23,-23,-30/=/g:hand,foot|front body, arms|wn|From Staff, put your hands behind your hips.;Press down and lift your hips.;Point your toes to the floor.
reversetable|Reverse Tabletop|Ardha Purvottanasana|1|s/170,168/172/272,270,180/=/2,270/=/|shoulders, hips|wn|Sit with your feet flat and hands behind you.;Press down and lift your hips level.;Keep your neck long.
peacock|Peacock|Mayurasana|3|s/4,4/8/222,286,180/=/182,180,180/=/|arms, core|wgt|Kneel and put your hands down, fingers pointing back.;Rest your belly on your elbows.;Lean forward until your legs lift.`],
["Backbends", `
cobra|Cobra|Bhujangasana|1|s/16,50/72/206,288,0/=/180,180,180/=/|spine, chest|bg|Lie on your belly with your hands under your shoulders.;Press your feet down and lift your chest.;Keep your elbows bent and close.
updog|Upward-Facing Dog|Urdhva Mukha Svanasana|2|s/36,76/84/270,270,0/=/188,184,180/=/|chest, front body|wbg|From your belly, press your hands down.;Straighten your arms and lift your thighs off the floor.;Draw your shoulders back.
sphinx|Sphinx|Salamba Bhujangasana|1|s/10,46/72/262,0/=/180,180,180/=/|spine, chest|g|Lie on your belly.;Put your forearms down, elbows under shoulders.;Lift your chest and lengthen your neck.
locust|Locust|Salabhasana|1|s/8,28/30/186,182/=/170,168,168/=/|back, legs|bg|Lie on your belly with your arms by your sides.;Lift your chest, arms and legs.;Look down to keep your neck long.
bow|Bow|Dhanurasana|2|s/32,74/84/172,172/=/160,62,40/=/|front body|bg|Lie on your belly and bend your knees.;Hold your ankles or a strap.;Kick your feet into your hands to lift your chest.
bridge|Bridge|Setu Bandha Sarvangasana|1|s/206,216/186/0,0/=/10,262,0/=/|hips, back|n|Lie on your back with your knees bent.;Press your feet down and lift your hips.;Keep your knees hip-width and look straight up.
wheel|Wheel|Urdhva Dhanurasana|3|s/158,206/250/262,268,180/=/-22,255,0/=/|front body, shoulders|wbn|Lie on your back, knees bent, hands by your ears.;Press up to the top of your head and pause.;Straighten your arms as far as is comfortable.
fish|Fish|Matsyasana|2|s/158,166/218/304,2/=/0,0,50/=/|chest, throat|nb|Lie on your back with your forearms under you.;Press your elbows down and lift your chest.;Let your head just brush the floor.
reclinedhero|Reclined Hero|Supta Virasana|3|s/178,180/180/5,2/=/0,181,180/=/x|thighs, front body|kb|From Hero, lean back onto your hands.;Lower to your elbows, then onto cushions.;Stop wherever your knees stay quiet.`],
["Upside down", `
legsupwall|Legs up the Wall|Viparita Karani|1|s/180,180/180/2,2/=/89,90,30/=/wall a|rest, legs||Sit sideways to a wall, then swing your legs up it.;Rest your back and head on the floor.;Let your arms be heavy.
shoulderstand|Shoulderstand|Salamba Sarvangasana|3|s/266,258/184/4,128/=/90,90,80/=/x|shoulders, core|npt|Lie with folded blankets under your shoulders.;Roll your hips up and support your back with your hands.;Keep your head still and never turn it.
plow|Plow|Halasana|3|s/268,256/182/2,0/=/222,224,280/=/x|back, shoulders|npb|From Shoulderstand, lower your feet overhead.;Rest your toes on the floor or a chair.;Keep your head still.
headstand|Headstand|Sirsasana|3|s/270/270/288,196/=/90,90,90/=/x|shoulders, core|nptg|Set your forearms down and clasp your hands.;Cup your head lightly, weight in your forearms.;Walk your feet in and lift your legs slowly.
forearmstand|Forearm Stand|Pincha Mayurasana|3|s/270/300/270,0/=/90,90,90/=/x|shoulders, balance|sptg|Set your forearms down, shoulder-width apart.;Walk your feet in from Dolphin.;Lift one leg at a time, near a wall.
handstand|Handstand|Adho Mukha Vrksasana|3|s/270/292/270,270,0/=/90,90,90/=/x|arms, balance|wptg|Put your hands down near a wall.;Look between your hands.;Kick up gently until your heels touch the wall.`],
["Resting", `
corpse|Corpse|Savasana|1|s/180,180/180/-2,0/=/0,0,70/=/x a|rest||Lie on your back with your feet apart.;Rest your arms a little away from you, palms up.;Let your breath settle and do nothing at all.
constructive|Constructive Rest|Savasana variation|1|s/180,180/180/2,2/=/58,302,0/=/ a|rest, back||Lie on your back with your knees bent.;Let your knees lean together.;Rest your hands on your belly or by your sides.
kneeschest|Knees to Chest|Apanasana|1|s/180,180/180/42,12/=/122,20,60/=/|lower back|g|Lie on your back.;Hug both knees towards your chest.;Rock gently from side to side if you like.
happybaby|Happy Baby|Ananda Balasana|1|s/180,180/180/72,72/=/148,92,10/=/|hips, lower back|kg|Lie on your back and draw your knees in wide.;Hold the outsides of your feet or your shins.;Let your lower back rest heavy.
supinetwist|Reclined Twist|Supta Matsyendrasana|1|s/180,180/180/178,180/4,0/48*.8,-52*.8/=/2 x|spine, hips|bg|Lie on your back and draw one knee in.;Guide it across your body.;Stretch your arms wide and rest your shoulders down.
reclinedbound|Reclined Bound Angle|Supta Baddha Konasana|1|s/180,180/180/-2,0/=/32*.7,-34*.7/=/x|hips, rest|k|Lie on your back with the soles of your feet together.;Let your knees fall open onto cushions.;Rest your hands on your belly.
reclinedtoe|Reclined Hand to Toe|Supta Padangusthasana|1|s/180,180/180/46,46/4,0/100,100,20/0,0,82/2|hamstrings||Lie on your back with a strap around one foot.;Straighten that leg towards the ceiling.;Keep your other leg long and heavy.
reclinedfour|Reclined Figure Four|Supta Kapotasana|1|s/180,180/180/34,34/=/96,14,60/74*.8,200*.5/2 x|hips|k|Lie on your back with your knees bent.;Cross one ankle over the opposite thigh.;Draw both legs in towards you.
crocodile|Crocodile|Makarasana|1|s/2,10/2/-28,172/=/180,180,180/=/x|rest, back|g|Lie on your belly.;Rest your forehead on your stacked hands.;Let your breath move your lower back.`],
["With a chair", `
chairmountain|Seated Mountain|Tadasana on a chair|1|s/90/90/288,340/=/0,270/=/chair a|posture||Sit near the front of a steady chair.;Put your feet flat, hip-width apart.;Grow tall and rest your hands on your thighs.
chaircow|Seated Cat and Cow|Marjaryasana on a chair|1|s/82,112/108/286,340/=/0,270/=/chair a|spine|b|Sit tall with your hands on your knees.;Breathe in and lift your chest.;Breathe out and round your back.
chairfold|Seated Chair Fold|Uttanasana on a chair|1|s/12,-28/-50/276,268/=/0,270/=/chair|back|bp|Sit with your feet wide and flat.;Slide your hands down your shins.;Let your head hang, then roll up slowly.
chairtwist|Chair Twist|Bharadvajasana on a chair|1|f/90/90/300,322/290,275/262*.4,270/~/chair 2 t x|spine|bg|Sit tall with both feet flat.;Put one hand on the opposite knee.;Hold the chair back and turn gently.
chairside|Chair Side Bend|Parsva Urdhva Hastasana on a chair|1|f/78,58/52/64,42/286,276/262*.4,270/~/chair 2|side body||Sit with both hips heavy.;Hold the seat with one hand.;Reach your other arm up and over.
chairdog|Chair Half Dog|Ardha Uttanasana with a chair|1|s/-4,-6/-6/2,2/=/270,270/=/chairR|back, shoulders|s|Stand behind a steady chair and hold its back.;Walk your feet back until they are under your hips.;Press your hips away and lengthen your back.`],
];
Yoga.poses = [];
for (const [group, text] of Yoga.groups)
  for (const row of text.trim().split("\n")) {
    const [id, name, sanskrit, level, fig, areas, care, steps] = row.split("|");
    Yoga.poses.push({ id, name, sanskrit, level: +level, fig, areas, group,
      care: [...care].map(c => Yoga.care[c]).filter(Boolean), steps: steps.split(";"),
      sides: /(^| )2( |$)/.test(fig.split("/")[7] || "") ? 2 : 1 });
  }
Yoga.pose = Object.fromEntries(Yoga.poses.map(p => [p.id, p]));
