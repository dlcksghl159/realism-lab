export const topics = {
  access: 'Accessibility',
  motion: 'Animation & motion',
  camera: 'Camera',
  character: 'Characters',
  combat: 'Combat',
  input: 'Controls',
  world: 'Environment',
  design: 'Game design',
  feedback: 'Game feel',
  geometry: 'Geometry',
  interface: 'Interface & HUD',
  light: 'Lighting',
  material: 'Materials',
  runtime: 'Performance',
}

export const languages = {
  zh: 'Chinese',
  en: 'English',
  fr: 'French',
  de: 'German',
  ja: 'Japanese',
  ko: 'Korean',
  pt: 'Portuguese',
  ru: 'Russian',
  es: 'Spanish',
}

export const scopes = {
  abstract: 'Abstract excerpt',
  article: 'Article excerpt',
  book: 'Book excerpt',
  captions: 'Caption segment',
  report: 'Project or player report',
  talk: 'Talk overview',
  guide: 'Technical guide',
  paper: 'Paper excerpt',
}

export const guides = {
  access: 'Accessible play',
  diagnosis: 'Find the cause',
  economy: 'Resources and fair choices',
  inventory: 'Inventory and crafting',
  locale: 'Localization',
  morphs: 'Blend shapes',
  pouring: 'Liquid motion',
  stories: 'Story state',
  variety: 'Practice and variety',
  direction: 'Art direction',
  genres: 'Patterns by genre',
  strike: 'Combat rules',
  actors: 'Actor memory',
  temporal: 'Motion stability',
  camera: 'Camera placement',
  clearance: 'Moving joints',
  geometry: 'Geometry budgets',
  space: 'Scale and lighting',
  controls: 'Controls',
  environment: 'Water and weather',
  contact: 'Physical contact',
  play: 'Playable loops',
  surface: 'Materials',
  detection: 'Guard perception',
  hearing: 'Sound and captions',
  build: 'Scene construction',
  platforms: 'Moving platforms',
  stride: 'Foot placement',
  keys: 'Animation export',
  path: 'Pathfinding',
  evidence: 'Measurement',
  hud: 'HUD readability',
  impact: 'Melee contact',
  playtest: 'Playtesting',
  menus: 'Menu navigation',
  history: 'Undo and saves',
  selection: 'Target selection',
  visible: 'Picking visible objects',
  clarity: 'Reading a scene',
  levels: 'Level design',
  markers: 'Animation events',
  mirror: 'Reflections',
  miniatures: 'Miniatures and linked motion',
  teaching: 'Teaching a mechanic',
  replay: 'Replay',
  pixels: 'Sprites and pixel cameras',
  feedback: 'Impact and hitstop',
}

// The related project is a way to explore the topic. A note is a proposed test.
export const exampleArt = (path) => (path.startsWith('tea/') ? '../' : '../media/') + path

export const examples = {
  'tea/': ['Serve a cup at Yuja House', 'tea/art/house.webp'],
  'tea/?scan': ['Play with one switch', 'tea/art/house-bloom.webp'],
  'tea/?inspect': ['Inspect the tea service', 'tea/art/house-mint.webp'],
  'court/': ['Parry in The Lacquer Court', 'line/court.webp'],
  'line/': ['Play The Orchard Line', 'line/rail.webp'],
  'pick/': ['Pick a moving target', 'line/pick.webp'],
  'pixel/': ['Take the rooftop route', 'line/pixel.webp'],
  'arc/#parry': ['Move the guard window', 'impact/macro.webp'],
  'sight.html#pursuit': ['Follow a moving target', 'watch/eyes.webp'],
  'lab.html#motion': ['Inspect moving surfaces', 'motion/cover.webp'],
  'moonwinder.html#compare': ['Compare the lenses', 'moon/focus.webp'],
  'moonwinder.html#kit': ['Take apart the beetle', 'moon/open.webp'],
  'mesh.html': ['Choose which triangles to keep', 'play/triangles.webp'],
  'light.html': ['Follow light through a café', 'light/cover.webp'],
  'farwater.html#timing': ['Time a jump in Farwater', 'harbor/transfer.webp'],
  'farwater.html#compare': ['Explore the lakeshore', 'harbor/shore-b.webp'],
  'ground.html': ['Check a wheel against the floor', 'ground/mesh-lit.webp'],
  'flow.html': ['Follow the last drop', 'play/bar.webp'],
  'route/': ['Play Last Dispatch', 'route/crossing.webp'],
  'lens.html': ['Compare reflections in motion', 'lens/table-b-full-16.webp'],
  'sight.html': ['Test a guard’s view', 'watch/eyes.webp'],
  'echo.html': ['Listen for the right door', 'echo/doors.jpg'],
  'dispatch.html#camera': ['Move a camera past a sign', 'route/crossing.webp'],
  'play/': ['Play Morning Shift', 'play/bar.webp'],
  'lab.html#materials': ['Relight a material', 'desk-mapped-sm.webp'],
  'farwater.html': ['Explore moving platforms', 'harbor/transfer.webp'],
  'arc/#film': ['Watch a strike in slow motion', 'impact/angle.webp'],
  'sight.html#timing': ['Step through a sighting', 'watch/eyes.webp'],
  'flow.html#cost': ['Measure a liquid simulation', 'play/bar.webp'],
  'light.html#glass': ['Look through the gauge', 'light/dial.webp'],
  'dispatch.html#marker': ['Keep a parcel in view', 'route/backed.webp'],
  'arc/': ['Inspect a fast swing', 'impact/tile.webp'],
  'moon/': ['Play Moonwinder', 'moon/cover.webp'],
  'arc/#evidence': ['Inspect the missed hit', 'impact/chord.webp'],
  'moonwinder.html#bell': ['Move a sound by one tick', 'moon/owl.webp'],
  'timing/': ['Reproduce a missing warning', 'timing/lit.webp'],
}

const aliases = {
  'Jeosesang Developer': '저세상개발자',
  Goldmetal: '골드메탈',
  'Unity Korea': '유니티 코리아',
  'Unreal Engine KR': '언리얼 엔진',
}
const fold = (s) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
const translations = new Map(
  Object.entries({
    아트: 'art',
    아트디렉션: 'art direction',
    디렉션: 'direction',
    색: 'color',
    색감: 'palette',
    연출: 'art direction',
    분위기: 'atmosphere',
    구도: 'composition',
    실루엣: 'silhouette',
    협동: 'co op',
    멀티플레이: 'multiplayer',
    멀티: 'multiplayer',
    레이싱: 'racing',
    건설: 'construction',
    스토리: 'story',
    대화: 'dialogue',
    전략: 'strategy',
    전술: 'tactics',
    타이포그래피: 'typography',
    내러티브: 'narrative',
    캐릭터: 'character',
    작화: 'art direction',
    팔레트: 'palette',
    アート: 'art',
    物語: 'story',
    レース: 'racing',
    協力: 'co op',
    多人: 'multiplayer',
    赛车: 'racing',
    构图: 'composition',
    estrategia: 'strategy',
    histoire: 'story',
    erzahlung: 'narrative',
    cooperativo: 'co op',
    coop: 'co op',
    타격감: 'impact feedback',
    조작감: 'controls feel',
    조작: 'controls',
    카메라: 'camera',
    색각: 'colorblind',
    전투: 'combat',
    밀리: 'melee',
    칼: 'weapon',
    경고: 'warning',
    화면: 'screen',
    입력: 'input',
    공격: 'attack',
    히트스톱: 'hitstop',
    히트박스: 'hitbox',
    피격: 'hurtbox',
    판정: 'collision',
    충돌: 'collision',
    게임패드: 'gamepad',
    가드: 'guard',
    패링: 'parry',
    스텝: 'foot',
    점프: 'jump',
    물: 'water',
    조명: 'light',
    반사: 'reflection',
    그림자: 'shadow',
    재질: 'material',
    접근성: 'accessibility',
    프레임: 'frame',
    끊김: 'stutter',
    최적화: 'performance',
    시야: 'vision',
    소리: 'sound',
    애니메이션: 'motion',
    튜토리얼: 'tutorial',
    가독성: 'legibility',
    버튼: 'button',
    배치: 'layout',
    얼굴: 'face',
    유니티: 'unity',
    언리얼: 'unreal',
    고도: 'godot',
    픽셀: 'pixel',
    도트: 'pixel art',
    도트게임: 'pixel art',
    픽셀아트: 'pixel art',
    타일맵: 'tilemap',
    도트그래픽: 'pixel art',
    스프라이트: 'sprite',
    멀미: 'motion sickness',
    저장: 'save',
    불러오기: 'load',
    세이브: 'save',
    선택: 'selection',
    탭: 'touch',
    터치: 'touch',
    클릭: 'click',
    퍼즐: 'puzzle',
    실행취소: 'undo',
    되돌리기: 'undo',
    레벨디자인: 'level design',
    레벨: 'level',
    증기: 'steam',
    나뭇잎: 'leaf',
    수면: 'water',
    풀: 'grass',
    기차: 'train',
    축소모형: 'miniature',
    미니어처: 'miniature',
    기차역: 'station',
    물결: 'water',
    스팀: 'steam',
    입문: 'tutorial',
    반복: 'loop',
    스냅: 'snap',
    테스트: 'test',
    관성: 'inertia',
    ピクセル: 'pixel',
    ドット絵: 'pixel art',
    パズル: 'puzzle',
    パーティクル: 'particle',
    セーブ: 'save',
    像素: 'pixel',
    保存: 'save',
    拼图: 'puzzle',
    seleccion: 'selection',
    sauvegarde: 'save',
    enigme: 'puzzle',
    rätsel: 'puzzle',
    speichern: 'save',
    tactil: 'touch',
    sprites: 'sprite',
    mips: 'mip',
    puzzles: 'puzzle',
    cameras: 'camera',
    saves: 'save',
    gamepads: 'gamepad',
    controllers: 'controller',
    collisions: 'collision',
    tilesets: 'tileset',
    rpgs: 'rpg',
    ヒットストップ: 'hitstop',
    カメラ: 'camera',
    操作感: 'controls feel',
    打撃感: 'impact feedback',
    打击感: 'impact feedback',
    镜头: 'camera',
    光照: 'light',
    daltonismo: 'colorblind',
    accesibilidad: 'accessibility',
    acessibilidade: 'accessibility',
    accessibilite: 'accessibility',
    barrierefreiheit: 'accessibility',
    steuerung: 'controls',
    controles: 'controls',
    framerate: 'frame rate',
    hitboxes: 'hitbox',
    deadzone: 'deadzone',
  }).map(([key, value]) => [fold(key), value]),
)
function strength(word, r) {
  if (word === r.id) return 1000
  if (r.title.includes(word)) return 6
  if (r.keys.includes(word)) return 4
  if (r.body.includes(word)) return 2
  if (word.length >= 4) {
    if (r.title.some((v) => v.includes(word))) return 3
    if (r.keys.some((v) => v.includes(word)) || r.body.some((v) => v.includes(word))) return 1
  }
  return 0
}
export const featured = ['p340', 'p957', 'p639', 'p998', 'p364', 'p922', 'p632', 'n45']

export function index(notes) {
  return notes.map((r) => ({
    ...r,
    kind: r.scope === 'clip' || r.scope === 'krclip' ? 'captions' : r.scope,
    title: fold([r.tag, r.source, aliases[r.source] || ''].join(' ')).split(' '),
    keys: fold([r.topic, r.keywords || ''].join(' ')).split(' '),
    body: fold([r.guide, r.en].join(' ')).split(' '),
  }))
}

export function find(rows, { q = '', topic = '', lang = '', scope = '' } = {}) {
  const needle = fold(q)
  const words = needle ? needle.split(' ').flatMap((w) => (translations.get(w) || w).split(' ')) : []
  const preferred = /[가-힣]/u.test(q)
    ? 'ko'
    : /[ぁ-ヿ]/u.test(q)
      ? 'ja'
      : /[一-鿿]/u.test(q)
        ? 'zh'
        : null
  const matches = []
  for (const r of rows) {
    if ((topic && r.topic !== topic) || (scope && r.kind !== scope) || (lang && r.lang !== lang))
      continue
    const scores = words.map((w) => strength(w, r))
    if (scores.includes(0)) continue
    let score = scores.reduce((sum, n) => sum + n, 0)
    if (
      words.length > 1 &&
      (' ' + r.keys.slice(1).join(' ') + ' ').includes(' ' + words.join(' ') + ' ')
    )
      score += 4
    if (words.length && preferred === r.lang) score += 4
    if (!words.length && !topic && !lang && !scope) {
      const i = featured.indexOf(r.id)
      if (i >= 0) score = featured.length - i
    }
    matches.push([score, r])
  }
  return matches.sort((a, b) => b[0] - a[0]).map((p) => p[1])
}

export function prompt(r) {
  return (
    '$realism-lab Use field note ' +
    r.id +
    ' (' +
    r.tag +
    ') in my game. Start with the installed skill guide at references/' +
    r.guide +
    '.md. ' +
    r.en +
    ' Match the engine and controls already in the project. Compare one change against the original on the same route. Report what you observed, what remains untested and how I can repeat it.'
  )
}
