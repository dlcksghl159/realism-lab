const $ = (s) => document.querySelector(s)
const $$ = (s) => [...document.querySelectorAll(s)]
const repo = 'https://github.com/dlcksghl159/realism-lab/blob/main/'
const guides = repo + 'skills/realism-lab/references/'
const lessons = {
  controls: null,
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
}
const order = Object.keys(lessons)
lessons.controls = ['chapter', 'question', 'answer', 'prompt'].map((k) => $('#' + k).textContent)
lessons.controls.push($('#more').href, $('#more').textContent.trim())
const initial = lessons.controls[3].replace(/\s+/g, ' ').trim()
function openLesson(id, link = false) {
  if (!Object.hasOwn(lessons, id)) return
  const [chapter, title, answer, prompt, href, label] = lessons[id]
  for (const button of $$('[data-page]'))
    button.setAttribute('aria-pressed', String(id === button.dataset.page))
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
          ? 'Uniform fill replaces local bounce, reflections and occlusion.'
          : 'Local light, reflection, occlusion and atmosphere enabled.'
    } catch {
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
