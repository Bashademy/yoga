/* The pose library. One pose per line:
   id | name | Sanskrit | level 1-3 | figure | body areas | care codes | steps separated by ;

   Figure: view / torso / head / near arm / far arm / near leg / far leg / options
   - view: s = seen from the side, facing right. f = facing the camera.
   - Every number is a direction in degrees: 0 right, 90 up, 180 left, 270 down.
   - torso = lower,upper spine. arm = upper,forearm,hand. leg = thigh,shin,foot.
   - "=" copies the limb before it. "~" mirrors it. 90*.5 draws a limb at half length
     (pointing towards the camera), and the camera check skips that limb.
   - In an f view, "near" is the limb on the left of the picture.
   - options: x = no camera check: too tangled to read, not yet tested, or unsafe to look at a screen in (inversions)
              2 = has two sides       t = twist, so ignore which way the chest faces
              a = hands can rest anywhere, so arms are not checked
              H = hands at the heart are fine too     U = arms overhead are fine too
              g:hand,foot = turn the figure until both touch the floor
              r = left out of the Free practice guesses (rare, or not yet tested on photos)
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
revchair|Revolved Chair|Parivrtta Utkatasana|2|s/38,32/34/278,70/=/-28,246/=/2 t|spine, thighs|kbg|Sit back into Chair with your palms together.;Hook one elbow outside the opposite knee.;Keep your knees level as you turn your chest.
bigtoe|Big Toe|Padangusthasana|1|s/-48,-78/-88/300,228/=/272,270/=/r|hamstrings, back|bp|Stand with your feet hip-width apart and fold from your hips.;Take hold of your big toes, bending your knees as much as you need.;Lengthen your back, then let your elbows widen as you fold.
gorilla|Gorilla|Padahastasana|2|s/-52,-84/-94/268,254/=/272,270/=/r|hamstrings, wrists|bp|Fold forward with soft knees.;Lift your toes and slide your palms under the soles of your feet.;Let your head hang and lean gently towards your toes.
halflotusfold|Half Lotus Forward Fold|Ardha Baddha Padmottanasana|3|s/-46,-78/-90/284,266/=/270,270/310*.8,170*.6,180/2 r x|hips, hamstrings, balance|kbpa|Stand tall and place one foot high on the other thigh. Stop if your knee complains.;Fold forward slowly over your standing leg.;Rest your fingertips on the floor or on blocks.
revsideangle|Revolved Side Angle|Parivrtta Parsvakonasana|2|s/38,34/38/278,270/42,40/-10,270/212,208,290/2 t r|spine, legs, balance|kbga|From a high lunge, bring your palms together at your heart.;Turn and take one elbow or hand to the outside of your front knee.;Press back through your heel and reach your top arm over your ear.
figurefourchair|Standing Figure Four|Eka Pada Utkatasana|2|s/56,52/56/292,62/=/-25,248/-14*.75,262*.35,0/2 r x|hips, balance, thighs|ka|Stand on one leg and cross the other ankle above your knee.;Keep the lifted foot flexed.;Sit back slowly with your palms together.`],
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
paradise|Bird of Paradise|Svarga Dvijasana|3|f/90/90/235,330*.8/300,70/270,270/62,62,62/2 x|balance, hamstrings, hips|at|From a bound side angle, step your back foot in.;Come up slowly to stand on one leg.;Straighten the lifted leg if it goes.
revhandtotoe|Revolved Hand to Big Toe|Parivrtta Hasta Padangusthasana|3|s/84,85/88/-4,-2/178,180/270,270/14,14,96/2 t r|balance, hamstrings, spine|ab|Stand on one leg and hold the outside of your lifted foot with the opposite hand.;Lengthen the lifted leg only as far as your back stays tall.;Turn your chest and reach your other arm behind you.
toestand|Toe Stand|Padangusthasana on the toes|3|s/88,90/90/300,58/=/-8,232,300/-14*.75,190*.7,180/2 r x|balance, ankles, hips|ka|From Tree with your foot high on the thigh, fold and bring your hands to the floor.;Bend your standing knee and lower until you sit on that heel.;Lift one hand, then both, to your heart.`],
["Kneeling", `
table|Tabletop|Bharmanasana|1|s/11,11/4/270,270,0/=/270,180,180/=/|wrists, core|wk|Come to your hands and knees.;Put your wrists under your shoulders and knees under your hips.;Keep your back long and level.
cat|Cat|Marjaryasana|1|s/45,-20/-62/270,270,0/=/270,180,180/=/|spine|wk|From Tabletop, breathe out.;Press the floor away and round your back up.;Let your head hang.
cow|Cow|Bitilasana|1|s/-20,42/52/270,270,0/=/270,180,180/=/|spine, chest|wk|From Tabletop, breathe in.;Let your belly soften down.;Lift your chest and your gaze.
birddog|Bird Dog|Dandayamana Bharmanasana|1|s/11,11/4/270,270,0/6,4/270,180,180/178,178,262/2|core, balance|wk|From Tabletop, reach one arm forward.;Stretch the opposite leg straight back.;Keep your hips level.
thread|Thread the Needle|Parsva Balasana|1|s/-14,-44/-28/190,180/20,-38/272,180,180/=/2 x|upper back, shoulders|kn|From Tabletop, slide one arm under your chest.;Rest that shoulder and the side of your head down.;Stretch your other arm forward.
child|Child's Pose|Balasana|1|s/0,-16/-24/-10,0/=/332,182,180/=/a|back, hips|k|Kneel and sit back towards your heels.;Fold forward and rest your forehead down.;Stretch your arms ahead or rest them by your sides.
puppy|Puppy|Uttana Shishosana|1|s/-22,-34/-30/-10,2,0/=/268,180,180/=/|shoulders, upper back|ks|From Tabletop, walk your hands forward.;Keep your hips above your knees.;Let your chest sink towards the floor.
lowlunge|Low Lunge|Anjaneyasana|1|s/90,96/96/94,94/=/-3,270/245,182,180/2 H|hip flexors, thighs|k|Step one foot forward and lower your back knee.;Let your hips sink forward.;Lift your chest and reach your arms up.
halfsplit|Half Split|Ardha Hanumanasana|1|s/24,4/-4/292,268/=/330,330,65/270,180,180/2|hamstrings|k|From a low lunge, shift your hips back over your knee.;Straighten your front leg, toes up.;Fold forward with a long back.
lizard|Lizard|Utthan Pristhasana|2|s/-8,-12/0/268,0/=/-2,268/210,205,290/2|hips|k|From a lunge, bring both hands inside your front foot.;Lower to your forearms if that is comfortable.;Press back through your back heel.
gate|Gate|Parighasana|1|f/72,52/48/62,42/318,324/270,270*.15/331,331/2|side body|k|Kneel and stretch one leg out to the side.;Slide your lower hand along that leg.;Reach your top arm over your ear.
thunderbolt|Thunderbolt|Vajrasana|1|s/90/90/292,330/=/352,181,180/=/ a|ankles, posture|k|Kneel with your knees together.;Sit back on your heels.;Rest your hands on your thighs and sit tall.
hero|Hero|Virasana|2|s/90/90/295,338/=/0,181,180/=/ a|thighs, ankles|k|Kneel with your knees together and feet apart.;Sit between your feet, on a block if you need it.;Rest your hands on your thighs.
pigeon|Pigeon|Eka Pada Rajakapotasana prep|2|s/84,96/94/296,268,0/=/2*.8,184*.6/186,181,180/2|hips|k|From Downward Dog, bring one knee forward behind your wrist.;Stretch your other leg straight back.;Put a cushion under your hip if it floats.;Lift your chest, or fold forward to rest.
camel|Camel|Ustrasana|2|s/118,172/205/272,268/=/272,180,180/=/|front body, thighs|bnk|Kneel with your knees hip-width.;Put your hands on your lower back and lift your chest.;Reach back for your heels only if it feels easy.
lion|Lion|Simhasana|1|s/82,80/80/296,334/=/352,181,180/=/a r|face, throat, chest||Kneel and sit on your heels with your hands on your knees.;Breathe in through your nose.;Open your mouth wide, stretch out your tongue and breathe out with a long, soft roar.
tiger|Tiger|Vyaghrasana|1|s/-8,28/46/270,270,0/=/270,180,180/168,62,30/2 r|back, thighs, core|kw|Start on your hands and knees.;Lift one leg behind you and bend the knee.;Lift your chest and look ahead without squeezing your lower back.
rabbit|Rabbit|Sasangasana|2|s/-4,-50/-40/184,180/=/292,181,180/=/r x|back, neck|npk|From Child's Pose, hold your heels.;Tuck your chin and rest the top of your head lightly on the floor.;Lift your hips and round your back, keeping most weight in your legs.
anklestretch|Ankle Stretch|Vajrasana variation|2|s/100,98/96/264,262,180/=/24,203,180/=/r|ankles, shins|k|Kneel and sit on your heels with the tops of your feet down.;Place your hands beside or behind you.;Lean back a little and lift your knees, only as far as your ankles are happy.
horse|Horse|Vatayanasana|3|s/88,90/90/300,58/=/-4,268/262*.95,170*.45,180/2 r x|hips, ankles, balance|ka|Fold one leg into half lotus, with your hands down for support.;Lower that knee to a folded blanket and stand on your other foot.;Rise slowly and bring your hands to your heart.
kingpigeontwo|King Pigeon II|Eka Pada Rajakapotasana II|3|s/98,124/150/140,232/=/-3,270/238,102,110/2 r x|front of the hips, chest, thighs|kbst|Start in a low lunge with your back shin upright, near a wall if you like.;Take hold of your back foot, or loop a strap around it.;Lift your chest first, then let your head move towards your foot.
littlethunderbolt|Little Thunderbolt|Laghu Vajrasana|3|s/158,212/238/350,334/=/284,180,180/=/r x|front body, thighs, core|kbnt|Kneel with your knees hip-width apart and your hands on your thighs.;Press your hips forward and lift your chest.;Lean back only as far as you can return with steady breath.
fullpigeon|Full Pigeon|Kapotasana|3|s/150,220/286/272,-15/=/266,180,180/=/r x|front body, shoulders|kbnst|Warm up with Camel and Bridge first.;Kneel, lift your chest and lean back slowly.;Take your hands, then your forearms, to the floor behind you near your feet.`],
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
kingpigeon|King Pigeon|Eka Pada Rajakapotasana|3|s/98,124/150/140,230/=/2*.8,184*.6/188,84,60/2 x|hips, front body|bkt|From Pigeon, bend your back knee.;Hold the back foot with one hand or a strap.;Lift your chest before you lean back.
bharadvaja|Bharadvaja's Twist|Bharadvajasana I|1|f/90/90/302,322/292,272/206,345*.8/204*.7,188*.8/2 t r x|spine, hips|kbg|Sit with both knees bent and your feet to one side.;Keep both sides of your seat heavy, with a blanket under one hip if it lifts.;Grow tall and turn away from your feet.
firelog|Fire Log|Agnistambhasana|2|f/90/90/244,230/~/186,2/354,176/r x|outer hips|k|Sit with one shin in front of you, knee bent to a square.;Stack your other shin on top, ankle over knee.;Flex both feet. Put a blanket under the top knee if it floats.
marichione|Marichi's Pose I|Marichyasana I|2|s/60,42/32/-18,-14/=/58,262/0,0,82/2 r|hamstrings, back, hips|kb|Sit with one leg long and the other foot planted near your seat.;Lean forward inside the bent knee.;Hold your long leg or foot, or clasp your hands behind your back.
marichithree|Marichi's Pose III|Marichyasana III|2|s/90/90/318,60/232,262,180/58,262/0,0,82/2 t r|spine, shoulders|bg|Sit with one leg long and the other foot planted near your seat.;Turn towards your bent knee and place your hand behind you.;Hook your other elbow outside the knee, or simply hug it.
noose|Noose|Pasasana|3|s/60,54/60/292,200/225,300*.8/24,242/=/2 t r x|spine, ankles, shoulders|kbgs|Squat with your feet together and your heels down or on a blanket.;Turn your chest to one side and take your opposite arm outside your knees.;Stay with palms together. Binding your arms is optional.
revheadtoknee|Revolved Head to Knee|Parivrtta Janu Sirsasana|2|f/54,24/12/40,2/330,332/194*.9,352*.9/346,344/2 t r|side body, hamstrings|kb|Sit wide with one leg long and the other knee bent.;Lean sideways over your long leg and rest your lower arm inside it.;Turn your chest up and reach your top arm over your ear.
archer|Archer|Akarna Dhanurasana|3|s/95,92/92/200,24/-26,-22/58,126,120/0,0,82/2 r x|hips, hamstrings, arms|kb|Sit with both legs long and hold your big toes.;Bend one knee and draw that foot back towards your ear.;Keep your chest lifted and your other leg long.
halflotusseated|Half Lotus Seated Fold|Ardha Baddha Padma Paschimottanasana|3|s/44,10/-4/-12,-12/=/0,0,82/14*.7,188*.7,180/2 r x|hips, hamstrings|kb|Sit with one leg long and place the other foot high on that thigh.;Stop here if you feel anything in your knee.;Fold forward over your long leg.
threelimb|Three-Limbed Forward Fold|Triang Mukha Eka Pada Paschimottanasana|2|s/44,8/-6/-12,-12/=/0,0,82/0,181,180/2 r|hamstrings, thighs|kb|Sit with one leg long and fold the other shin back beside your hip.;Sit on a blanket if you tip to one side.;Fold forward with a long back.
cradle|Rock the Baby|Hindolasana|2|s/94,92/92/304,14/=/40,166*.5,150/0,0,82/2 r x|outer hips|k|Sit tall with one leg long.;Lift your other shin and cradle it with both arms.;Rock it slowly from side to side.
widesplits|Wide Splits|Samakonasana|3|f/90/90/244,256/~/181,180/~/a r|inner thighs, hamstrings|k|Sit in a wide-angle seat with your hands down for support.;Slide your heels apart little by little, toes pointing up.;Stop well before any sharp feeling near the knees or groin.`],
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
peacock|Peacock|Mayurasana|3|s/4,4/8/222,286,180/=/182,180,180/=/|arms, core|wgt|Kneel and put your hands down, fingers pointing back.;Rest your belly on your elbows.;Lean forward until your legs lift.
eightpoint|Eight Point|Ashtanga Namaskara|2|s/-12,-26/0/152,288,0/=/222,183,290/=/r x|arms, chest, back|wbn|From Plank, lower your knees to the floor.;Keep your hips lifted and your elbows close to your ribs.;Lower your chest and chin between your hands.
wildthing|Wild Thing|Camatkarasana|3|s/165,188/215/272,270,180/170,185/-20,-80/-38,-40,-10/2 r x|chest, shoulders, front of the hips|wsb|Start in Side Plank or Three-Legged Dog.;Step your top foot behind you onto the ball of the foot.;Lift your hips and reach your free arm over your head.
pendant|Pendant|Lolasana|3|s/42,12/8/268,268,0/=/-16,190,200/=/r x|arms, core|ws|Kneel with your ankles crossed and your hands beside your knees, on blocks if you have them.;Press down, round your back and draw your knees up.;Lift your feet for a breath, then rest.
scale|Scale|Tolasana|3|f/90/90/262,270/~/168,356/~/r x|arms, core, hips|wsk|Sit in Lotus or with your shins crossed.;Place your hands beside your hips, on blocks if you have them.;Press down and lift your seat and legs together.
rooster|Rooster|Kukkutasana|3|f/90/90/264,270/~/142,336/~/r x|arms, core, hips|wskt|Only try this if Lotus is easy for you.;Slide your hands through the space behind your knees.;Press down and lift off the floor.
sidecrow|Side Crow|Parsva Bakasana|3|s/0,-12/12/250,280,0/=/334*.8,162,160/=/2 t r x|arms, core, spine|wsb|Squat with your knees together and twist to one side.;Place both hands down with the outside of one thigh on your upper arm.;Lean forward until your feet grow light.
eightangle|Eight-Angle|Astavakrasana|3|f/90*.5/90*.6/232,292/308,248/12*.8,-6/4*.6,-2*.9/2 r x|arms, core, hips|wskt|Sit and take one knee high over the same shoulder.;Plant both hands and hook your ankles together.;Lean forward, bend your elbows and stretch both legs to the side.
shoulderpress|Shoulder-Pressing|Bhujapidasana|3|f/90*.6/90*.7/248,284/~/158,322/~/r x|arms, core, hips|wst|Fold in a squat and bring your shoulders inside your knees.;Place your hands flat behind your feet.;Sit your thighs on your upper arms and cross your ankles as they lift.
elephanttrunk|Elephant's Trunk|Eka Hasta Bhujasana|3|s/84,82/84/268,268,0/=/42,-14,20/4,4,60/2 r x|arms, core, hamstrings|ws|Sit and hook one knee over the same shoulder.;Place your hands beside your hips and keep your other leg long.;Press down and lift your seat, then your long leg.
flyingpigeon|Flying Pigeon|Eka Pada Galavasana|3|s/-8,-14/14/256,276,0/=/320*.8,190*.35,180/158,158,160/2 r x|arms, core, hips|wskt|From Standing Figure Four, fold and plant your hands.;Rest your crossed shin across your upper arms.;Lean forward until your back foot lifts, then stretch it behind you.
koundinyaone|Koundinya's Pose I|Eka Pada Koundinyanasana I|3|s/8,2/16/212,274,0/=/-14*.8,16,20/164,162,160/2 t r x|arms, core, spine|wsbt|Start from Side Crow.;Lean forward with your elbows bent like Low Plank.;Scissor your legs apart, one forward and one back.
koundinyatwo|Koundinya's Pose II|Eka Pada Koundinyanasana II|3|s/6,2/16/210,274,0/=/14,8,10/174,174,175/2 r x|arms, core, hamstrings|wst|From a deep lunge, take your front shoulder under your front knee.;Bend your elbows like Low Plank and lean forward.;Lift your back leg, then stretch your front leg out.`],
["Backbends", `
cobra|Cobra|Bhujangasana|1|s/16,50/72/206,288,0/=/180,180,180/=/|spine, chest|bg|Lie on your belly with your hands under your shoulders.;Press your feet down and lift your chest.;Keep your elbows bent and close.
updog|Upward-Facing Dog|Urdhva Mukha Svanasana|2|s/36,76/84/270,270,0/=/188,184,180/=/|chest, front body|wbg|From your belly, press your hands down.;Straighten your arms and lift your thighs off the floor.;Draw your shoulders back.
sphinx|Sphinx|Salamba Bhujangasana|1|s/10,46/72/262,0/=/180,180,180/=/|spine, chest|g|Lie on your belly.;Put your forearms down, elbows under shoulders.;Lift your chest and lengthen your neck.
locust|Locust|Salabhasana|1|s/8,28/30/186,182/=/170,168,168/=/|back, legs|bg|Lie on your belly with your arms by your sides.;Lift your chest, arms and legs.;Look down to keep your neck long.
bow|Bow|Dhanurasana|2|s/32,74/84/172,172/=/160,62,40/=/|front body|bg|Lie on your belly and bend your knees.;Hold your ankles or a strap.;Kick your feet into your hands to lift your chest.
bridge|Bridge|Setu Bandha Sarvangasana|1|s/206,216/186/0,0/=/10,262,0/=/|hips, back|n|Lie on your back with your knees bent.;Press your feet down and lift your hips.;Keep your knees hip-width and look straight up.
wheel|Wheel|Urdhva Dhanurasana|3|s/158,206/250/262,268,180/=/-22,255,0/=/|front body, shoulders|wbn|Lie on your back, knees bent, hands by your ears.;Press up to the top of your head and pause.;Straighten your arms as far as is comfortable.
fish|Fish|Matsyasana|2|s/158,166/218/304,2/=/0,0,50/=/|chest, throat|nb|Lie on your back with your forearms under you.;Press your elbows down and lift your chest.;Let your head just brush the floor.
reclinedhero|Reclined Hero|Supta Virasana|3|s/178,180/180/5,2/=/0,181,180/=/x|thighs, front body|kb|From Hero, lean back onto your hands.;Lower to your elbows, then onto cushions.;Stop wherever your knees stay quiet.
snake|Snake|Sarpasana|1|s/14,38/46/186,180/=/180,180,180/=/r|back, chest|b|Lie on your front and clasp your hands behind your back.;Stretch your knuckles towards your feet.;Lift your chest and keep your feet down.
halffrog|Half Frog|Ardha Bhekasana|2|s/14,46/66/262,0/165,238/180,180,180/179,28,10/2 r|front of the thighs, chest|kb|Lie on your front, resting on your forearms.;Bend one knee and take hold of that foot.;Guide your heel gently towards your outer hip.
frog|Frog|Bhekasana|3|s/20,48/64/165,232/=/179,24,10/=/r x|front of the thighs, chest, ankles|kbs|Lie on your front and practise Half Frog on each side first.;Bend both knees and hold your feet.;Press your feet down gently as your chest lifts.
halfbow|Half Bow|Ardha Dhanurasana|2|s/26,62/76/18,10/172,172/180,180,180/160,64,40/2 r|front of the thighs, chest|kb|Lie on your front and reach one arm ahead.;Bend your opposite knee and hold that foot.;Kick your foot into your hand to lift your chest and thigh.
twofootstaff|Two-Footed Inverted Staff|Dwi Pada Viparita Dandasana|3|s/158,212/262/255,5/=/-28,-28,-20/=/r x|front body, shoulders|bnpt|Begin in Wheel.;Lower one forearm at a time to the floor and clasp your hands behind your head.;Walk your feet away until your legs are long.`],
["Upside down", `
legsupwall|Legs up the Wall|Viparita Karani|1|s/180,180/180/2,2/=/89,90,30/=/wall a|rest, legs||Sit sideways to a wall, then swing your legs up it.;Rest your back and head on the floor.;Let your arms be heavy.
shoulderstand|Shoulderstand|Salamba Sarvangasana|3|s/266,258/184/4,128/=/90,90,80/=/x|shoulders, core|npt|Lie with folded blankets under your shoulders.;Roll your hips up and support your back with your hands.;Keep your head still and never turn it.
plow|Plow|Halasana|3|s/268,256/182/2,0/=/222,224,280/=/x|back, shoulders|npb|From Shoulderstand, lower your feet overhead.;Rest your toes on the floor or a chair.;Keep your head still.
headstand|Headstand|Sirsasana|3|s/270/270/288,196/=/90,90,90/=/x|shoulders, core|nptg|Set your forearms down and clasp your hands.;Cup your head lightly, weight in your forearms.;Walk your feet in and lift your legs slowly.
forearmstand|Forearm Stand|Pincha Mayurasana|3|s/270/300/270,0/=/90,90,90/=/x|shoulders, balance|sptg|Set your forearms down, shoulder-width apart.;Walk your feet in from Dolphin.;Lift one leg at a time, near a wall.
handstand|Handstand|Adho Mukha Vrksasana|3|s/270/292/270,270,0/=/90,90,90/=/x|arms, balance|wptg|Put your hands down near a wall.;Look between your hands.;Kick up gently until your heels touch the wall.
tripod|Tripod Headstand|Sirsasana II|3|s/270/270/5,268,0/=/90,90,90/=/r x|shoulders, core, balance|npgt|Place the top of your head and both hands down in a triangle.;Walk your feet in until your hips are over your head.;Press into your hands so your neck carries as little as possible.
scorpion|Scorpion|Vrschikasana|3|s/280,262/320/270,0/=/72,-22,-40/=/r x|shoulders, back, balance|npgbt|Only try this if Forearm Stand is steady for you.;Lift your chest forward between your arms.;Bend your knees and let your feet float towards your head.
deafman|Knees to Ears|Karnapidasana|3|s/255,222/182/5,2/=/238,183,180/=/r x|back, neck|npg|Come into Plow with your shoulders on a folded blanket.;Bend your knees towards the floor beside your ears.;Keep your head still and breathe softly.
supineangle|Wide-Legged Plow|Supta Konasana|3|s/268,256/182/184,181/=/222*.85,224*.85,280/=/r x|back, hamstrings|npg|Come into Plow with your shoulders on a folded blanket.;Walk your feet wide apart.;Hold your big toes if they are easy to reach.`],
["Resting", `
corpse|Corpse|Savasana|1|s/180,180/180/-2,0/=/0,0,70/=/x a|rest||Lie on your back with your feet apart.;Rest your arms a little away from you, palms up.;Let your breath settle and do nothing at all.
constructive|Constructive Rest|Savasana variation|1|s/180,180/180/2,2/=/58,302,0/=/ a|rest, back||Lie on your back with your knees bent.;Let your knees lean together.;Rest your hands on your belly or by your sides.
kneeschest|Knees to Chest|Apanasana|1|s/180,180/180/42,12/=/122,20,60/=/|lower back|g|Lie on your back.;Hug both knees towards your chest.;Rock gently from side to side if you like.
happybaby|Happy Baby|Ananda Balasana|1|s/180,180/180/72,72/=/148,92,10/=/|hips, lower back|kg|Lie on your back and draw your knees in wide.;Hold the outsides of your feet or your shins.;Let your lower back rest heavy.
supinetwist|Reclined Twist|Supta Matsyendrasana|1|s/180,180/180/178,180/4,0/48*.8,-52*.8/=/2 x|spine, hips|bg|Lie on your back and draw one knee in.;Guide it across your body.;Stretch your arms wide and rest your shoulders down.
reclinedbound|Reclined Bound Angle|Supta Baddha Konasana|1|s/180,180/180/-2,0/=/32*.7,-34*.7/=/x|hips, rest|k|Lie on your back with the soles of your feet together.;Let your knees fall open onto cushions.;Rest your hands on your belly.
reclinedtoe|Reclined Hand to Toe|Supta Padangusthasana|1|s/180,180/180/46,46/4,0/100,100,20/0,0,82/2|hamstrings||Lie on your back with a strap around one foot.;Straighten that leg towards the ceiling.;Keep your other leg long and heavy.
reclinedfour|Reclined Figure Four|Supta Kapotasana|1|s/180,180/180/34,34/=/96,14,60/74*.8,200*.5/2 x|hips|k|Lie on your back with your knees bent.;Cross one ankle over the opposite thigh.;Draw both legs in towards you.
crocodile|Crocodile|Makarasana|1|s/2,10/2/-28,172/=/180,180,180/=/x|rest, back|g|Lie on your belly.;Rest your forehead on your stacked hands.;Let your breath move your lower back.
reversecorpse|Reverse Corpse|Advasana|1|s/2,2/2/0,0/=/180,180,180/=/a r x|whole body||Lie on your front with your legs relaxed.;Stretch your arms ahead of you.;Rest your forehead down, or turn your head halfway through.
legraise|Raised Legs|Supta Dandasana|1|s/180,180/180/0,0/=/88,88,20/=/r|hamstrings, core|b|Lie on your back with your arms by your sides.;Lift both legs towards the ceiling, knees soft if you need.;Keep your lower back heavy on the floor.
sidelegraise|Side-Reclining Leg Lift|Anantasana|2|f/0,10/25/140,130/5,125/106,106,106/180,181,181/2 r x|hamstrings, balance|n|Lie on one side and rest your head in your hand.;Steady yourself with your other hand in front of you.;Lift your top leg. Hold the big toe if you can reach it.
reclinedstraddle|Reclined Wide Legs|Supta Samakonasana|2|s/180,180/180/0,0/=/74,74,40/106,106,60/r x|inner thighs, hamstrings||Lie on your back and lift both legs.;Let them open wide to the sides.;Support your outer thighs with your hands and let your weight do the work.`],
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
