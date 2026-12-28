const $ = (s) => document.querySelector(s)
const $$ = (s) => [...document.querySelectorAll(s)]
const repo = 'https://github.com/dlcksghl159/realism-lab/blob/main/'
const guides = repo + 'skills/realism-lab/references/'
const lessons = {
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
  $('#lesson-frame').src = 'media/' + page.dataset.still + '.webp'
  $('#chapter').textContent = chapter
  $('#place').textContent =
    String(order.indexOf(id) + 1).padStart(2, '0') + ' / ' + String(order.length).padStart(2, '0')
  $('#question').textContent = title
  $('#answer').textContent = answer
  $('#prompt').textContent = id === 'controls' ? initial : '$realism-lab ' + prompt
  $('#more').firstChild.textContent = label + ' '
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
openLesson(new URLSearchParams(location.search).get('guide') || 'controls')
for (const button of $$('[data-look]'))
  button.onclick = async () => {
    const name = button.dataset.look
    for (const b of $$('[data-look]')) b.setAttribute('aria-pressed', String(b === button))
    try {
      await $('#' + name).decode()
      if (button.getAttribute('aria-pressed') !== 'true') return
      $('#showcase').dataset.mode = name
      $('#description').textContent =
        name === 'basic'
          ? 'Before. The glove is locked to the sword and the wrist folds back.'
          : 'After. The glove turns on the grip and the cuff follows the forearm.'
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
      caption.textContent = label
    }, 2400)
  }
}
const modal = $('dialog'),
  video = $('video')
$('.watch').onclick = (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || !modal.showModal) return
  event.preventDefault()
  modal.showModal()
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
