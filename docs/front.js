const $ = (s) => document.querySelector(s)
const $$ = (s) => [...document.querySelectorAll(s)]
const repo = 'https://github.com/dlcksghl159/realism-lab/blob/main/'
const guides = repo + 'skills/realism-lab/references/'
const lessons = {
  prototype: [
    'A close review',
    'What breaks in motion?',
    'Play one action at full speed with the HUD on. Trace the first place the image, control or response disagrees with what the player expects.',
    'Polish one moment in my game. Keep its rules and visual identity. Find the first problem with the image, controls or feedback at play speed. Compare one change with the original at the same camera and test a reversal.',
    guides + 'polish.md',
    'Review one moment',
  ],
  look: [
    'Art direction',
    'Where should I look next?',
    'Name the mood and one action the player must notice. Try a different arrangement of light, silhouettes and negative space at the same playable camera.',
    'Find two visual directions for the first encounter. Show both at play distance with the HUD on. Carry one through movement, a failure and the retry. Keep one counterexample where the other version works better.',
    guides + 'direction.md',
    'Compare two directions',
  ],
  screen: [
    'Interface',
    'What can I do right away?',
    'Put one real decision and its cost on screen. Design its quiet, focused, pressed and unavailable states. Test a return from the next menu with a different device.',
    'Build the first usable screen in my game. Show me the decision and its cost. Check focus, long text, one-handed navigation and the way back from an unavailable action. Capture the result at my smallest target size.',
    'frame/',
    'Inspect your own screen',
  ],
  tutorial: [
    'Learning',
    'Did the lesson transfer?',
    'Give a new move a safe first use, a different second use and a reason to choose it. Remove the prompt and look for an easier way around the lesson.',
    'Teach one action through the level layout. Build an unfamiliar follow-up without the hint and try to finish without using that action. Give me a short plan to test it with a new player.',
    guides + 'teaching.md',
    'Teach through play',
  ],
  pair: [
    'Cooperation',
    'What can only my partner do?',
    'Give each player one useful observation and one action. Test the shared decision from both roles, including time spent waiting for the other player.',
    'Sketch a two-player objective in this game. Give each role a meaningful action. Try it with voice muted, reverse the roles, then interrupt the partner carrying the essential item. State which checks need two people.',
    guides + 'genres.md#cooperative-and-online-play',
    'Compare both roles',
  ],
  speed: [
    'Level layout',
    'How far ahead can I see?',
    'Trace the fastest approach from the earliest readable bend to the apex. Leave enough room to react, turn and recover. Try it again with a rival in front.',
    'Build a bend that works at the fastest intended approach. Mark the first view of the exit, the last useful braking point and the line on a slower approach. Check the camera with tilt and zoom reduced.',
    guides + 'genres.md#racing-and-vehicles',
    'Measure an approach',
  ],
  snap: [
    '2D cameras',
    'Which position was rounded?',
    'Run the character and camera at exactly the same speed. Round their positions separately, then round the final difference. Keep the collision path fixed.',
    'Reproduce the wobble in my sprite camera. Hold a foot still on the screen. Compare rounding world positions with rounding after camera subtraction. Test a negative coordinate, a slow pan and a resize.',
    'pixel/#study',
    'Try all four grids',
  ],
  edge: [
    'Traversal',
    'Was the jump still possible?',
    'Check where a foot is drawn, where it is supported and when the camera reveals the landing. Repeat from a stop and at full speed.',
    'Test a short and a held jump on the tightest gap. Mark the takeoff window and try both ends from rest and at full speed. Report the input conditions each hint assumes.',
    'pixel/?auto&full&marks&pace=.7',
    'Run with takeoff markers',
  ],
  stamp: [
    'Readability',
    'Can one pixel do the job?',
    'Change the backing behind a small icon. Keep its center fixed, then shrink the frame and move the sampling grid one pixel. A useful outline can disappear.',
    'Compare my pickup with no border and two outline widths. Try full size and half size over the brightest frame. Explain what the measured contrast can tell us and what still needs a player.',
    'frame/',
    'Try three outlines',
  ],
  tiles: [
    '2D rendering',
    'Who owns the last pixel?',
    'Check whether two tiles agree on their shared edge when the camera pans left. Inspect the atlas border, the render scale and texture filtering separately.',
    'Trace one seam through the tile draw, atlas border and final display scale. Check a negative world position and the smallest zoom. Preserve the collision grid and show where the gap first appears.',
    guides + 'pixels.md',
    'Inspect the pixel grid',
  ],
  attachment: [
    'Sprite animation',
    'Does the bag belong to the pose?',
    'Check whether the arm, accessory and shadow follow different rounding or interpolation rules. Flip direction on the frame that changes the stance.',
    'Attach my accessory to a named anchor in each sprite pose. Compare walking, turning, landing and a mirrored frame at two zoom levels. Mark the largest unintended separation.',
    guides + 'pixels.md',
    'Keep parts together',
  ],
  hint: [
    'Touch layout',
    'Can both thumbs stay down?',
    'Touch movement and jump at the same time while approaching a ledge. Leave room for large captions, then change the device orientation during a hold.',
    'Give the touch layout a safe view of the next landing. Check two touches in both orders, a canceled gesture, a resize during a jump and a held button on resume.',
    guides + 'controls.md',
    'Check the input path',
  ],
  first: [
    'Puzzle design',
    'Can I win without it?',
    'Remove the mechanic you meant to teach from the legal moves. Look for a winning route, count the remaining exits and inspect the easiest shortcut.',
    'Check one puzzle with and without its main mechanic. Find the shortest solution, an unintended shortcut and any reachable dead end. Keep the intended difficulty explicit when revising the opening.',
    repo + 'studies/line/puzzles.md',
    'Inspect 12 openings',
  ],
  target: [
    'Picking',
    'Who gets the tap?',
    'A larger target accepts extra presses, including ones aimed at its neighbor. Compare what happens when no object is intended and when one is clearly visible.',
    'Replay direct taps, near misses and deliberate gaps on my busiest layout. Count wrong actions separately from no action. Reverse candidate order and vary the cost of a wrong choice.',
    'pick/',
    'Test crowded targets',
  ],
  costs: [
    'Interaction cost',
    'Is one big control enough?',
    'If a wagon, its icon and a rail all mean the same action, give the player a single choice. Test the same rule where a wrong move is expensive to reverse.',
    'Compare the actual selectable object and a larger region for this action. Count correct, wrong and missed choices under the same offsets. Show where increasing the cost of a wrong tap reverses the decision.',
    'orchard/#study',
    'Change the cost of a mistake',
  ],
  markers: [
    'Animation events',
    'What happened between frames?',
    'Run the move faster than the interval between its cues. Collect the markers crossed by the time span. Test pause, a reverse seek and a second loop.',
    'Trigger my movement cues exactly once through slow frames and a speed change. Compare the old and new event traces, including seek, resume and an interrupted animation.',
    repo + 'studies/line/events.md',
    'Count the missing cues',
  ],
  undo: [
    'Turn history',
    'When is a move final?',
    'Separate the committed board from the animation showing the change. Interrupt at the start, middle and end. Verify both the current state and the next legal action.',
    'Add undo and redo for one real move. Interrupt during animation, branch after undo and restart from a checkpoint. Verify board state, currency, turn counter and one-time effects.',
    guides + 'history.md',
    'Check a turn and a save',
  ],
  rails: [
    'Linked motion',
    'Can both axles follow the track?',
    'Two wheel sets on a rigid frame have a fixed separation. Fit the chord on a tight turn and verify each wheel against the surface of its own rail.',
    'Track both axles and the connecting rod on my tightest curve. Measure slip and contact at speed, then reverse across the join. Keep the real mesh and the collision proxy separate.',
    guides + 'miniatures.md',
    'Test linked parts',
  ],

  controls: null,
  interrupt: [
    'Feedback',
    'What needs a reaction first?',
    'Trigger a warning just as an interaction prompt and caption arrive. Check which action can still save the player. Reserve a visible place for it and keep the other information available.',
    'Replay two simultaneous cues on my smallest screen with captions and large text. Keep the urgent action legible. Test a long binding, a touch thumb and an interruption. Report hidden text, overlaps and response time.',
    repo + 'studies/moon/navigation.md',
    'Check simultaneous prompts',
  ],
  interaction: [
    'Interaction',
    'Is the press still pending?',
    'A short buffer can keep a press alive until landing. If the interface says “too far” on the first tick, the player can hear a failure and still pick up the item. Give the press a single outcome.',
    'Trace a Use press from just before landing to its last eligible tick. Count contradictory messages and accidental actions after pause. Report what a real miss costs in time.',
    'farwater.html?station=0&press=-3#timing',
    'Move the press through 288 timings',
  ],
  deck: [
    'Movement',
    'When did the deck stop carrying you?',
    'Log the final supported tick. At the edge, a capsule can still touch the boat after a ray from its center stops hitting. Check which system applies the last bit of motion.',
    'Walk straight off a moving platform and jump from its edge. Compare support, relative drift, departure speed and landing position across tick rates and a turn.',
    repo + 'studies/landing/transfer.md',
    'Check the last six ticks',
  ],
  loop: [
    'Game design',
    'What does the player decide first?',
    'Start at the first meaningful choice. Keep the result visible and the cost of trying again small. A new player’s first attempt can reveal a missing cue that an experienced developer never sees.',
    'Build one playable decision in this project. Make the goal, outcome and retry clear with the game’s existing art direction. Try success, failure and an interrupted attempt. Leave a short first-play test.',
    guides + 'play.md#start-with-one-decision',
    'Build and test a first loop',
  ],
  glyph: [
    'Typography',
    'Where did the letter lose detail?',
    'Compare the final display against a higher-resolution text render at the same size. Separate blur in the glyph from a blurry scale-up of the whole interface. Repeat at a different pixel density.',
    'Capture the smallest key prompt in portrait and landscape at two pixel densities. Compare font rasterization at fixed display size. Report both sharper and worse cases, and check text fit after a rebind.',
    repo + 'studies/docks/type.md',
    'See the actual lettering',
  ],
  focus: [
    'Menu navigation',
    'Where does focus return?',
    'Open a setting, change a value, cancel and close the menu. Follow the visible focus and the owner of the press at every step. Test disconnect while a stick is held.',
    'Complete the options flow using only the controller. Restore focus after Back, let a second device recover from disconnect, and check that closing the menu cannot fire a gameplay action.',
    guides + 'menus.md',
    'Try a device-only playthrough',
  ],
  hinge: [
    'Articulation',
    'Do the parts clear each other halfway?',
    'Inspect the full swing. A panel can clear a knee at both ends and still pass through it on the way. Compare two motion paths before you carve away any geometry.',
    'Check one articulated part through a complete cycle, including imported in-between poses and the return. Measure clearance with units. Keep the silhouette and recheck the nearest joint after one change.',
    'moonwinder.html?pair=hinge#compare',
    'Inspect the moving lid',
  ],
  gait: [
    'Animation',
    'Which surface owns the foot?',
    'Mark one point on the sole during stance. Track it in the deck’s coordinates while the boat turns. A foot that is perfectly still in world space can slide straight off the support.',
    'Compare speed-matched strides and a planted foot on a moving platform. Measure local slip through a straight walk and a turn. Check toe-off, a step off the edge and the knee at full extension.',
    repo + 'studies/docks/gait.md',
    'Follow a planted boot',
  ],
  skyline: [
    'Terrain',
    'Can the distant mesh serve the player?',
    'Move triangles toward the ridgeline and inspect the horizon from several new viewpoints. Then measure how far the surface moved. A convincing silhouette can hide metres of height error.',
    'Keep the terrain triangle count fixed. Compare the skyline from the landing point and two new viewpoints. Measure walkable surface errors separately before choosing the mesh.',
    repo + 'studies/docks/ridge.md',
    'Check the mountain profile',
  ],
  trees: [
    'Foliage',
    'What changes as the camera passes?',
    'Take the same two steps past a reference tree and a cheaper version. Measure where coverage changes. More layers can make one silhouette closer while the movement gets worse.',
    'Compare flat and layered foliage at the actual pixel height. Match alpha cutoffs, scrub a short pan and evaluate still coverage and frame changes separately.',
    repo + 'studies/docks/canopy.md',
    'Compare the tree masks',
  ],
  water: [
    'Water',
    'What can the reflection camera see?',
    'Color the submerged part of a pier in a diagnostic pass. The mirror camera can pick it up before its ray reaches the water. Keep shadows and the regular view intact when clipping the reflection.',
    'Check a planar reflection from low, high and oblique views. Isolate submerged geometry and confirm that a clip keeps every visible part above water. Test the regular view and shadow pass too.',
    'farwater.html?view=reflection&split=45#compare',
    'Compare both reflections',
  ],
  cost: [
    'Performance',
    'Which part of the frame got cheaper?',
    'Replay the same camera and alternate the settings. Measure GPU draw time separately from script work and presentation. A smaller window on a desktop still uses a desktop GPU.',
    'Record alternating performance samples on a repeatable game route. Compare GPU work, full frame intervals and missed budgets. Include the worst scene, the image tradeoff and any untested hardware.',
    repo + 'studies/docks/budget.md',
    'Inspect the paired timings',
  ],
  framing: [
    'Framing',
    'Can you see more than the centre?',
    'A clear ray to the spine can still leave a shoulder behind a prop. Check the projected outline as the camera turns. Watch how much warning you lose ahead when you raise the camera.',
    "Sweep the player's outline across the nearest occluder in portrait and landscape. Compare the centre ray with edge visibility. Adjust framing, then measure preview time and inspect the first obstructed frame.",
    'moonwinder.html?pair=camera#compare',
    'Compare two camera angles',
  ],
  camera: [
    'Camera',
    'Can the lens fit through the gap?',
    'A clear line to the camera can still leave a corner of the screen inside a wall. Sweep a volume that covers the near plane, then test how the view recovers when the player turns.',
    'Record an inside corner, a low doorway and a turn beside a wall. Compare a center ray with a camera sweep. Count clipped corners and time the return to normal distance.',
    'dispatch.html?pan=78#camera',
    'Inspect the doorway',
  ],
  readability: [
    'Interface',
    'Can you read the target while moving?',
    'Put the smallest label over both the brightest window and the darkest shadow. Try a stable backing, then test color, scale, focus order and large text separately.',
    'Check the HUD over bright and dark gameplay. Keep one action and one goal readable at phone size, 200% text zoom and without color. Preserve keyboard and touch controls.',
    repo + 'studies/route/wayfinding.md#can-the-words-survive-the-light',
    'Compare the text samples',
  ],
  marker: [
    'Wayfinding',
    'Where can the arrow go?',
    'Reserve the player, the parcel and the controls. Place the whole marker, including the arrow, in the space that remains. Check where it comes back after a gap.',
    'Replay one jump and a sharp turn. Keep the waypoint off my character and the controls. Count overlaps, hidden frames and abrupt moves, then show the worst transition.',
    'dispatch.html?mark=130#marker',
    'Step through the jump',
  ],
  bindings: [
    'Controls',
    'Which action owns this key?',
    'Change a binding while paused. Check the conflict notice, the prompt in the HUD and the action after a reload. Then reconnect a controller with a stick held off centre.',
    'Test binding conflicts, cancellation, reset and reconnect in this project. Update the actual control prompts. Make sure a menu press never triggers a gameplay action.',
    guides + 'controls.md',
    'Read the controls guide',
  ],
  contact: [
    'Contact',
    'What is holding the tire up?',
    'A rotating box can touch the floor long before the tire does. Measure the gap from the lowest transformed vertex. Repeat through a turn and compare the shape of the support.',
    'Find one prop that floats or sinks. Measure the signed support gap over a turn. Test a fitted shape before changing the shadow, and show the worst pose.',
    'ground.html',
    'Try the tire test',
  ],
  surface: [
    'Materials',
    'Does the light move across the metal?',
    'Hold the view fixed. Swap metalness, roughness and normal maps one at a time. Check the data texture color space and tangent frame before changing the light.',
    'Audit the material on a hero prop. Keep the camera, exposure and light fixed. Change one channel, capture the difference and recheck from a grazing angle.',
    'lab.html?scene=desk#compare',
    'Compare five pairs',
  ],
  budget: [
    'Geometry',
    'What changed at the switch?',
    'Freeze the view on both sides of the switch. Check the silhouette, the support points and the shadow. Then hold the same triangle budget and move detail toward the visible errors.',
    'Compare two mesh levels on a repeatable camera route. Check the most visible mismatch and one contact. Keep the triangle cap fixed and test a new angle after the change.',
    'mesh.html',
    'Inspect the meshes',
  ],
  deadzone: [
    'Fine aim',
    'Does a full circle survive?',
    'Move the right stick just outside its idle range. Compare the direction at the device, the binding and the camera. A dead zone applied twice can silence a whole circle.',
    'Measure drift with the stick at rest. Compare a circular and a per-axis dead zone using the same trace in my game. Count missed turns and show where an intentional diagonal first changes.',
    'look/',
    'Open Stick Check',
  ],
  aimzoom: [
    'Aim sensitivity',
    'What should stay the same?',
    'A constant turn angle feels different through a long lens. Compare a fixed turn distance and a fixed near-center pixel shift. Repeat away from the center.',
    'Compare two sensitivity rules at my widest and narrowest field of view. Test a short correction near the reticle and a fast turn to the same world target. Show the tradeoff before tuning the default.',
    guides + 'look.md#choose-a-zoom-rule',
    'Choose a zoom rule',
  ],
  delta: [
    'Pointer motion',
    'Did we integrate the same input twice?',
    'A pointer reports travel. A held stick usually asks for a rate. Replay one physical gesture and one steady hold with a different number of draws.',
    'Log pointer deltas and stick samples separately. Reproduce a turn at two draw rates with one long frame. Check total angle, peak step, paused input and the first turn after focus returns.',
    guides + 'look.md#name-the-unit-before-tuning-the-value',
    'Trace the units',
  ],
  pinch: [
    'Touch aim',
    'Which ray goes under the fingers?',
    'Track the point under the pinch center as the fingers separate and move. A changed lens and an unchanged camera direction can move the point away from the fingers.',
    'Keep the object under my pinch during a moving two-finger zoom. Try a second touch near a control, a canceled touch, a resize and a zoom limit. Check the remaining finger for an unintended swipe.',
    guides + 'look.md#keep-the-center-of-a-pinch-still',
    'Check the pinch center',
  ],
  catchup: [
    'Tick order',
    'How many times did the turn apply?',
    'Tag one event just before several physics steps share a draw. Follow the turn through simulation, camera and picking. Check the direction of a command issued on the same tick.',
    'Force three simulation steps before one draw and aim during the gap. Count applications of the input, record the direction used for the action and verify that the reticle agrees with it.',
    repo + 'studies/look/',
    'Compare turn traces',
  ],
  railaim: [
    'Movement precision',
    'When should a diagonal straighten?',
    'Try walking along a narrow ledge with a slight sideways input. The mapping that best preserves fine aim may also turn a harmless wobble into a fall.',
    'Compare two input curves on a narrow walkway and a fine camera turn. Keep the same raw trace. Record drift from the ledge and the smallest deliberate turn. Give the two actions separate settings if the evidence supports it.',
    guides + 'look.md#inspect-the-stick-at-three-places',
    'Compare the two tasks',
  ],
  doorway: [
    'Spatial audio',
    'Where can the listener go?',
    'Place an opaque wall between player and source. Rotate in place and open a second door. Compare the direct bearing with the route through the first useful opening.',
    'Trace two paths from a sound to the listener in my level. Move one door and compare the apparent direction, gain and caption. Draw the route and name the approximation.',
    'echo.html',
    'Listen at both doors',
  ],
  sync: [
    'Sound timing',
    'When did contact happen?',
    'A splash can be drawn and heard at different phases of the same animation. Locate first contact between updates. Slow the replay and listen for the change in delay.',
    'Measure a visual contact and the onset of its effect at two playback speeds. Log the event time, scheduled sample and first visible frame. Keep audio hardware latency separate.',
    repo + 'studies/reed/film/sound.md',
    'Follow the splash',
  ],
  cue: [
    'Sound events',
    'Did the playhead cross it?',
    'Test one interval that crosses two footsteps, then land on a cue and wrap the animation. Decide whether a reverse seek should emit either sound.',
    'Preserve every intended footstep across a hitch. Cover a loop boundary, a pause, a seek, an exact endpoint and a reverse traversal. Show that each audible cue fires once.',
    guides + 'markers.md#traverse-an-interval',
    'Walk the interval',
  ],
  caption: [
    'Access',
    'What is the player meant to learn?',
    'Mute the game and try to find the source. Give the caption enough information to act. Check that it cannot reveal an enemy the audio system kept hidden.',
    'Turn one essential sound into an actionable visual cue with direction and duration. Try it with the sound muted, while turning and during two overlapping events. Check that the caption obeys the same visibility rules.',
    guides + 'hearing.md#render-and-caption',
    'Design the cue',
  ],
  doorloop: [
    'Routing',
    'Is the best route stable?',
    'Walk a listener across two almost equal paths. Track how often the chosen route changes and how fast the image moves across headphones. Repeat after closing a door.',
    'Stabilize the apparent source direction near two similar openings. Count route changes during a slow crossing, then close the active route. Measure any delay before the new path takes over.',
    guides + 'hearing.md#keep-a-loop-stable',
    'Compare two routes',
  ],
  cutcue: [
    'Replays',
    'Did we replay the event or just the view?',
    'Track a contact through two camera cuts and a slow replay. Write down which crossings deserve sound and what happens to audio already playing when the replay starts.',
    'Match an effect to this retimed camera edit. Mark source time, output frame and audio sample. Test an event exactly at a cut and another one repeated from a different angle.',
    guides + 'markers.md#match-a-replay-to-a-new-camera-edit',
    'Map event times',
  ],
  expose: [
    'Photo modes',
    'Which image owns the press?',
    'Track one shutter command through aiming, animation and the next draw. Change the zoom in the same tick. Compare the clean file, the last completed view and the reason the shot counted.',
    'Build a photo mode for my game. Save the last completed draw without the HUD. Test a turn, a blink and a resize at release. Show me the saved image and the exact view used for scoring.',
    repo + 'studies/reed/shutter.md',
    'Compare 54 pairs',
  ],
  pupil: [
    'Optics',
    'What is hiding the subject?',
    'Place a thin foreground object near the subject. Change focus, then the aperture. Check narrow gaps at the edge of the frame and compare the result at the same field of view.',
    'Build a focus test for my camera. Put a bright background behind a dark subject and a narrow obstacle near the lens. Compare two apertures with fixed exposure and repeat in portrait orientation.',
    'reed/bench.html#lens',
    'Vary the aperture',
  ],
  stroke: [
    'Animation',
    'Is the motion running backwards?',
    'Compare the motion cycle with the display interval. Record the sampled phase and the visibility of a landmark. A longer shutter can soften edges while the motion still appears reversed.',
    'Test a fast repeated motion at three frame rates and on a frame with a hitch. Trace the phase of one visible point. Try a timing change and a shading change separately, then compare the result in motion.',
    repo + 'studies/reed/cadence.md',
    'Sample a wingbeat',
  ],
  spray: [
    'Particle motion',
    'What did the drop inherit?',
    'Follow one point through contact, release and a sudden camera change. Include the motion of the surface at the attachment. Check depth and drag before increasing the particle count.',
    'Make this effect separate cleanly from its moving parent. Include rotation at the release point. Freeze the object, move the camera alone and check the particle against the surface on both sides of contact.',
    'reed/film.html#spray',
    'Inspect the water',
  ],
  join: [
    'Camera cuts',
    'Did the camera jump, or did time skip?',
    'Freeze the subject clock and change only the view. Then replay the edit with the old camera on a shared clock. Inspect motion on either side as well as the cut itself.',
    'Take the hardest camera transition in this game. Compare a cut and a continuous move on identical simulation frames. Track an eye or a handle through both and check the first moment I can act again.',
    'reed/film.html#cuts',
    'Step through three cuts',
  ],
  carriers: [
    'Asset transfer',
    'Can the shape follow the turn?',
    'Follow a rigid part with a separate transform. Fit the remaining deformation and compare at times between keys. Check each side and its highlights after importing the file.',
    'Compare a single moving mesh with a grouped rig. Use the same source poses, a fixed shape budget and fresh sample times. Show the worst tip error and any flipped normals. Measure the file size and try the target reader.',
    guides + 'carrier.md',
    'Fit a moving part',
  ],
  mirror: [
    'Reflection',
    'Does the reflection meet the foot?',
    'Find a foot on a polished surface. A distant reflection can light the floor but miss the object touching it. Follow the reflected edge away from contact and compare a high, bright detail.',
    'Keep roughness, light and camera fixed. Compare a distant probe with a local reflection at a contact point and a raised edge. Check which angles got worse, off-screen objects and frame cost.',
    'moonwinder.html?pair=mirror#compare',
    'Inspect the lacquer',
  ],
  bounce: [
    'Lighting',
    'What reaches the shaded side?',
    'Fix the exposure. Test direct light, diffuse bounce and reflected detail separately. Turn the camera so a bright window leaves the screen but remains visible in a spoon.',
    'Compare one environment map with a local reflection and indirect light. Remove one contribution at a time. Show a moving edge and the worst camera angle, then check the GPU cost.',
    'lens.html',
    'Compare ten angles',
  ],
  history: [
    'Motion',
    'Which object owned that pixel?',
    'Let a blade move behind the wire guard. Stop the camera, then stop the rotor. Check which pixels keep an old sample when the foreground changes.',
    'Replay the same movement with history on and off. Compare the actor, its background and the first frame after it stops. Report ghosting and flicker separately.',
    'lab.html#motion',
    'Scrub the fan footage',
  ],
  bell: [
    'Distraction',
    'Did the sound arrive at the right time?',
    'A moving player changes both the place and time of a drop. Keep one fixed and shift the other. Inspect the path around cover, the guard’s state at each ring and the next alarm.',
    'Reproduce a missed distraction. Vary source position and tick independently. Log the path and hearing limit, then separate delivery, turning and capture. Compare with no sound across patrol phases.',
    'moonwinder.html#bell',
    'Move the bell by one tick',
  ],
  eyes: [
    'Memory',
    'What gave away the turn?',
    'Hide behind a wall and turn left. Replay with a right turn. Keep the same sounds and random seed. If the guard picks a different goal before it gets another clue, inspect which position it read.',
    'Replay two hidden exits behind the same wall. Hold cues and seed fixed. Find the first differing aim, marker, path request or body step. Check that the guard reacts when it sees me again.',
    repo + 'studies/watch/README.md#two-hidden-turns',
    'Compare two hidden turns',
  ],
  sight: [
    'Sight',
    'Where did the rays land?',
    'A railing can hide every point in a regular grid. Keep the same rails and move the points across the target. Check the view from a second angle before you keep the change.',
    'Compare a chest ray, a grid and visible surface samples at the same cover. Log complete misses with half the silhouette exposed. Rotate the view and count alert changes, too.',
    'sight.html#sight',
    'Move the sight points',
  ],
  suspicion: [
    'Detection',
    'How old was the last sighting?',
    'A meter can keep filling after a door closes. Replay the same crossing at several offsets in the guard’s sampling cycle. Watch which policy raises the alarm on an empty view.',
    'Record the last fresh observation and the first alert. Shift the sampling clock, then compare confirmation on alert with refreshing on door motion. Report missed detections and peak ray cost.',
    'sight.html#timing',
    'Slide the door timing',
  ],
  reset: [
    'Navigation',
    'Which request came back?',
    'Delay the first route until after a reset. The old target is gone, but a late reply can still start the body moving. Check the request number again where the route becomes active.',
    'Delay a path reply across a reset. Record request, return, activation and motion after reset. Reject stale replies and prove a fresh goal still works.',
    repo + 'studies/watch/moving.md',
    'Inspect a late route',
  ],
  chase: [
    'Pursuit',
    'Where does the new path start?',
    'While a path is in flight, the companion can pass its first corner. Replaying from the old start sends it backwards. Compare that with joining further along, after checking the whole body fits.',
    'Replay a moving target with delayed paths. Compare cancellation, a distance threshold, restarting and a swept join. Measure reversals, time to catch up and cuts through cover.',
    'sight.html#pursuit',
    'Race four pursuit rules',
  ],
  wager: [
    'Information',
    'Could the player know?',
    'Find two starts with the same visible clues and different winning moves. Reveal just one clue. See if it separates the two cases at the moment of commitment.',
    'Find one choice in this project that can feel like a guess. Compare the legal moves and the information the player has at commitment. Try one extra clue and replay both outcomes without a hint.',
    'teahouse/#order',
    'Choose Bori’s first cup',
  ],
  shortage: [
    'Inventory',
    'What needs to be kept?',
    'Two recipes may allow the same substitutes. Check what the group needs after a purchase. Subtracting one allowance from every bin at once can spend the same option twice.',
    'Reproduce one crafting or shopping decision that blocks the next task. Find the smallest group competing for the remaining items. Show the shortage before payment, then try an alternative and a refund.',
    guides + 'inventory.md',
    'Explain a stock conflict',
  ],
  practice: [
    'Generation',
    'What changed in the plan?',
    'Keep the first meaningful decision. Group variants that differ only by interchangeable names or order. Test how quickly the next set of levels repeats those decisions.',
    'Compare my level generator at three scales. Count unique seeds, unique play spaces and unique decisions under explicit rules. Check one false match. Compare a history-based selector with independent draws and show the change in difficulty.',
    guides + 'variety.md',
    'Build a practice cycle',
  ],
  tactic: [
    'Strategy',
    'Where does the shortcut break?',
    'Try a simple rule with visible information. Separate a strict preference for the wrong move from a tie. Keep following the rule all the way to the outcome.',
    'Write down a shortcut a player could use in this game. Compare it with checked solutions on small cases. Trace the first irreversible error. Change one constraint and show me a case that defeats the shortcut fairly.',
    repo + 'studies/tea/variety.md',
    'Look for a counterexample',
  ],
  promise: [
    'Story',
    'Who remembers the favor?',
    'Carry one small choice into a later encounter. Give the response an author, a reason to remember and a visible detail that changes. Check what happens on replay.',
    'Make one earlier choice matter in a later encounter. Keep both paths playable. Trace what the character can know, test undo and replay, then load an older save with no choice recorded.',
    guides + 'stories.md',
    'Plan a callback',
  ],
  invite: [
    'Save data',
    'When is it safe to switch?',
    'Start a shared challenge over an unfinished one. Cancel, refresh and check the actual save. Accept and refresh again. Look for lost inventory, duplicated rewards or a repeated start.',
    'Test entering an invitation or replay over an unfinished level. Compare cancel and accept through a reload, a repeated link and a bad ID. Keep the old checkpoint until the new start is accepted.',
    guides + 'history.md',
    'Protect the checkpoint',
  ],
  switch: [
    'Input access',
    'Can one button reach the ending?',
    'Walk the real route from launch through a bad choice and recovery. Include settings, reading time and exit. Check the held press when the next menu appears.',
    'Make the main route playable with one button in this project. Include failure, undo, changed settings and the last screen. Test a held press and interrupted focus. Report simulated coverage and what still needs a person.',
    'tea/?scan&still',
    'Play with Space',
  ],
  large: [
    'Text size',
    'What moves when type grows?',
    'Use the smallest target display. Increase text size, then line and word spacing. Separate the parts that should grow, stack or scroll. Keep the current action visible.',
    'Test the smallest supported display with larger text and long translated labels. Reflow one crowded screen while keeping the active value, consequence and way back together. Check keyboard and touch.',
    'tea/?read&still',
    'Open the large print view',
  ],
  paperink: [
    'Contrast',
    'Where does the image get bright?',
    'Sample the background directly under the letters. Keep the same camera, pose and wording. Try a local shadow, stronger ink or a small backing and inspect the next view too.',
    'Find a moment where moving scenery hides an instruction. Measure the background behind the glyphs if possible. Compare two local fixes at the same camera time, then retest an unedited scene and disabled controls.',
    'teahouse/#ink',
    'Flip between the two screens',
  ],
  reader: [
    'Reading',
    'Who sets the pace?',
    'Give longer text a stable reading state. Stop the scan while reading. Reveal the next section without skipping and let the player restart at the current control.',
    'Trace the longest message, scroll, skip and resume in this game. Let me control reading speed with my existing input. Check focus after opening settings, returning and finishing the last line.',
    repo + 'studies/tea/switch.md',
    'Follow the complete route',
  ],
  quiet: [
    'Motion',
    'Which cue should survive?',
    'Separate camera travel, flashing effects and time pressure. Hold the camera steady first. Check that the player can still spot the consequence, interruption and recovery.',
    'Add a reduced-motion route to one existing sequence. Keep decisions and cues intact when the camera stops or a transition is skipped. Test switching mid-action, pausing and retrying with sound off.',
    guides + 'access.md',
    'Plan a comfortable alternative',
  ],
  words: [
    'Hearing',
    'Can I act in time when muted?',
    'Identify what the sound communicates. Show the necessary cue at its original time and avoid giving away information through a wall. Check two overlapping warnings.',
    'Reproduce one timed warning with sound muted. Preserve identity, urgency and direction where relevant. Compare the time left to act, caption collisions and the behavior behind cover.',
    'echo.html',
    'Listen from both sides',
  ],
  seating: [
    'Placement',
    'What touches first?',
    'Choose the direction of placement. Project the supporting surface and the underside into the same plane. Find the first contact and recheck on the mesh the game uses.',
    'Seat a loose prop on a curved surface in this scene. Compare a pivot placement and a triangle contact fit. Show the contact from a low angle. Check the exported mesh, a simpler LOD and whether the pose could tip.',
    repo + 'studies/tea/placement.md',
    'Fit a prop to a curved dish',
  ],
  jet: [
    'Physical cues',
    'When should the splash start?',
    'Separate release, flight and arrival. Track how much has left, reached the container and remains in the air. Place the sound at contact. Try skipping the effect mid-flight.',
    'Follow one moving effect from release to impact in my game. Keep the timing of the visible path, sound and amount received consistent. Check pause, slow playback, a missed target and skipping without paying twice.',
    repo + 'studies/tea/pouring.md',
    'Follow a stream into the cup',
  ],
  fold: [
    'Blend shapes',
    'Did the normals turn inward?',
    'At one bad frame, compare imported vertex positions and surface directions. A good fit can still leave the renderer shading from a poor base mesh.',
    'Inspect a deforming object after export. Compare positions and normals in the source and target engine at the same times. Try a different base pose if appropriate. Check the nearest view, two times between keys and the cost.',
    'teahouse/#stream',
    'Examine the highlight',
  ],
  joints: [
    'Animation',
    'Which keys protect the joint?',
    'Mark matching sockets in both parts. Sample between imported keys and at full speed. Protect the times that matter and check again through a full loop.',
    'Reduce a rigid animation in this project without losing a contact. Compare all keys, automatic reduction and a few protected events in the actual destination. Report the worst gap and the frame it occurs on.',
    'bench/?camera=piston',
    'Stop the wheel at the joint',
  ],
  flare: [
    'Materials',
    'Which surface cue helps?',
    'Lock the camera, lighting and exposure. Compare a smooth surface with the small-scale detail at game distance. Make the same move under a different light.',
    'Separate color, roughness, normal detail and reflection in the material that draws the most attention. Keep exposure fixed. Show a comparison at game distance, in motion and under a second light.',
    'tea/?inspect&compare',
    'Move the material divider',
  ],
  warmup: [
    'Frame pacing',
    'What happened just this once?',
    'Measure first use on a cold start. Mark the animation, shader preparation and UI change. Try them separately and together. Include any delay moved to launch.',
    'Capture the first use and the next use of one frame hitch. Follow the worst gap into the game, UI and rendering work around it. Compare two likely causes separately. Report startup and memory costs alongside frame timing.',
    'teahouse/#timing',
    'Compare four preparations',
  ],
  swing: [
    'Hit detection',
    'What did the test sweep?',
    'Join the recorded samples. A point on a turning blade follows a curve. A straight test takes a shortcut, and even a dense series can leave a gap along the blade.',
    'Replay one attack at two sample rates and start phases. Overlay the tested shape and the actual weapon. Count missed contacts and false hits on the inside of the turn. Propose the cheapest fix that preserves the safe dodge.',
    'arc/',
    'Move the blade',
  ],
  dodge: [
    'Vulnerability',
    'What should stay safe?',
    'Draw the body in the pose the player saw. A generous search volume can find the right candidates and still accept empty space. Check which shape made the decision.',
    'Save a dodge just outside the weapon. Compare broad-phase candidates with confirmed contact, including vertical separation. Test a near hit, a near miss and the first tick after invulnerability ends.',
    'arc/?case=1438',
    'Inspect a false hit',
  ],
  double: [
    'Damage',
    'How many targets are here?',
    'An arm and a shoulder can both overlap the blade. Identify the actor across colliders. Spend the hit once, then give a second intentional beat its own activation.',
    'Log attack, actor, part and time through one damaging beat. Reverse the candidate order, add a second collider and replay after a cancel. Keep intentional multi-hit attacks working.',
    guides + 'strike.md',
    'Try the four code examples',
  ],
  graze: [
    'Precision',
    'Where did the contact move?',
    'At a shallow angle a small position change can move first contact in time. Compare the source pose, the imported values and the arithmetic on exactly the same input.',
    'Reproduce a grazing hit in the target engine. Compare the original pose with the numbers that reach collision. Separate input rounding from the query itself, and preserve any unresolved time window.',
    repo + 'studies/impact/space.md',
    'Compare the moving targets',
  ],
  many: [
    'Performance',
    'Who could actually be hit?',
    'A target outside the starting reach can run into the swing. Compare a direct test with boxes covering the movement of both sides. Time the setup too.',
    'Measure one swing against small and large groups in open and tight spaces. Compare direct checks with a filter covering the motion of both sides. Track lost hits, survivors, setup and total time.',
    repo + 'studies/impact/crowd.md',
    'Time 128 targets',
  ],
  parry: [
    'Combat timing',
    'Did the guard beat the blade?',
    'The first pose that shows overlap can arrive after a guard opens. Compare first contact with first detection. Decide what happens at an exact tie.',
    'Replay one attack with guard opening just before, on and after contact. Log hit, parry or uncertainty. Check that a late block cannot erase earlier damage, then test cancellation at the boundary.',
    'arc/#parry',
    'Move the guard',
  ],
}
const pages = $$('[data-page]')
const order = pages.map((b) => b.dataset.page)
const tabs = $$('[data-topic]')
for (const tab of tabs)
  tab.onclick = () => {
    if (tab.getAttribute('aria-pressed') === 'true') return
    openLesson(pages.find((b) => b.dataset.group === tab.dataset.topic).dataset.page, true, false)
  }
lessons.controls = ['chapter', 'question', 'answer', 'prompt'].map((k) => $('#' + k).textContent)
lessons.controls.push($('#more').href, $('#more').textContent.trim())
const initial = lessons.controls[3].replace(/\s+/g, ' ').trim()
function openLesson(id, link = false, scroll = true) {
  if (!Object.hasOwn(lessons, id)) return
  const [chapter, title, answer, prompt, href, label] = lessons[id]
  const page = pages[order.indexOf(id)]
  for (const b of tabs) b.setAttribute('aria-pressed', String(page.dataset.group === b.dataset.topic))
  for (const b of pages) {
    b.hidden = b.dataset.group !== page.dataset.group
    b.setAttribute('aria-pressed', String(page === b))
  }
  $('#lesson-frame').src =
    (page.dataset.group === 'capture' ? 'reed/stills/' : 'media/') + page.dataset.still + '.webp'
  $('#chapter').textContent = chapter
  $('#place').textContent =
    String(order.indexOf(id) + 1).padStart(2, '0') + ' / ' + String(order.length).padStart(2, '0')
  $('#question').textContent = title
  $('#answer').textContent = answer
  $('#prompt').textContent = id === 'controls' ? initial : '$realism-lab ' + prompt
  $('#more span').textContent = label
  $('#more').href = href
  $('[data-copy=prompt] span').textContent = 'Copy prompt'
  if (link) {
    const u = new URL(location.href)
    u.searchParams.set('guide', id)
    u.hash = 'guide'
    history.replaceState(null, '', u)
    if (
      scroll &&
      matchMedia('(max-width: 700px)').matches &&
      $('#recipe').getBoundingClientRect().bottom > innerHeight
    ) {
      $('#recipe').scrollIntoView({ block: 'nearest' })
    }
  }
}
for (const button of $$('[data-page]')) button.onclick = () => openLesson(button.dataset.page, true)
const requested = new URLSearchParams(location.search).get('guide')
openLesson(order.includes(requested) ? requested : 'prototype')
for (const button of $$('[data-look]'))
  button.onclick = async () => {
    const name = button.dataset.look
    for (const b of $$('[data-look]')) b.setAttribute('aria-pressed', String(b === button))
    try {
      await $('#' + name).decode()
      if (button.getAttribute('aria-pressed') !== 'true') return
      $('#showcase').dataset.mode = name
      $('#description').textContent = {
        basic: 'Clay. The pale bird still has separate feather edges and shadows. Reeds are in focus.',
        paint: 'Color. Look for the bright crown and the reflection in the eye. Reeds are still crisp.',
        studio: 'Lens. Focus stays on the near eye. The reeds soften to green.',
      }[name]
    } catch {
      if (button.getAttribute('aria-pressed') !== 'true') return
      const shown = $('#showcase').dataset.mode || 'studio'
      for (const b of $$('[data-look]')) b.setAttribute('aria-pressed', String(b.dataset.look === shown))
      $('#description').textContent = 'The comparison image could not be loaded.'
    }
  }
for (const button of $$('[data-copy]')) {
  let timer
  const caption = button.querySelector('span'),
    label = caption.textContent
  button.onclick = async () => {
    clearTimeout(timer)
    const element = $('#' + button.dataset.copy)
    try {
      await navigator.clipboard.writeText(element.innerText.trim())
      caption.textContent = 'Copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(element)
      const selection = getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      caption.textContent = 'Text selected. Use Copy.'
    }
    timer = setTimeout(() => {
      if (caption.textContent === 'Copied' || caption.textContent === 'Text selected. Use Copy.')
        caption.textContent =
          button.dataset.copy === 'command' &&
          $('[data-install=terminal]').getAttribute('aria-pressed') === 'true'
            ? 'Copy command'
            : label
    }, 2400)
  }
}
const codexCommand = $('#command').textContent.trim().replace(/\s+/g, ' ')
const codexHelp = $('#method').textContent
$('#command').textContent = codexCommand
for (const button of $$('[data-install]'))
  button.onclick = () => {
    const cli = button.dataset.install === 'terminal'
    for (const el of $$('[data-install]')) el.setAttribute('aria-pressed', String(el === button))
    $('#command').textContent = cli
      ? 'npx skills add https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab --agent codex'
      : codexCommand
    $('#method').textContent = cli
      ? 'Run from your project root with Node 22.20 or later. Change the agent flag for another client.'
      : codexHelp
    $('[data-copy=command] span').textContent = cli ? 'Copy command' : 'Copy install prompt'
  }
const modal = $('dialog'),
  video = $('video')
const cc = $('#cc')
const subtitle = $('video track')
function showCaptionSetting() {
  cc.setAttribute('aria-pressed', String(subtitle.track?.mode === 'showing'))
}
if (subtitle.track && video.textTracks && subtitle.readyState !== 3) {
  cc.hidden = false
  cc.onclick = () => {
    subtitle.track.mode = subtitle.track.mode === 'showing' ? 'disabled' : 'showing'
    showCaptionSetting()
  }
  video.textTracks.addEventListener('change', showCaptionSetting)
  subtitle.addEventListener('error', () => {
    cc.hidden = true
    $('#problem').hidden = false
  })
  showCaptionSetting()
}
video.addEventListener('error', () => {
  if (modal.open && video.getAttribute('src')) $('#problem').hidden = false
})
$('.watch').onclick = (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || !modal.showModal) return
  event.preventDefault()
  modal.showModal()
  $('#problem').hidden = !cc.hidden
  video.src = event.currentTarget.href
  video.play().catch(() => {})
}
$('#dismiss').onclick = () => modal.close()
modal.onclick = (e) => {
  if (e.target === modal) modal.close()
}
modal.onclose = () => {
  video.pause()
  video.removeAttribute('src')
  video.load()
}
// A scrollable shelf keeps the game links reachable with touch, keyboard or a pointer.
const rail = $('#rail')
const ends = () => {
  $('#back').setAttribute('aria-disabled', String(rail.scrollLeft < 2))
  $('#forward').setAttribute(
    'aria-disabled',
    String(rail.scrollWidth - rail.clientWidth - rail.scrollLeft <= 2),
  )
}
const games = $$('.game')
function browse(step) {
  const pitch = games[1].offsetLeft - games[0].offsetLeft
  const count = Math.max(1, Math.floor(rail.clientWidth / pitch))
  rail.scrollBy({
    left: step * count * pitch,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}
$('#back').onclick = () => browse(-1)
$('#forward').onclick = () => browse(1)
rail.addEventListener('scroll', ends, { passive: true })
new ResizeObserver(ends).observe(rail)
ends()
