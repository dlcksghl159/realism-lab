/** Find a concrete test in the installed texts. Shared by Node and the web reader.
 * This is a lexical index. A shared word is evidence of wording, not of relevance.
 */
export const tags = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'es', 'pt-BR', 'de', 'fr']
export function detect(text) {
  if (/[가-힣]/u.test(text)) return 'ko'
  if (/[ぁ-ヿ]/u.test(text)) return 'ja'
  if (/\p{Script=Han}/u.test(text)) return 'zh-Hans'
  return 'en'
}

export function table(body) {
  const [head, ...rows] = body.trim().split(/\r?\n/)
  const keys = head.split('\t')
  return rows.map((line) => {
    const values = line.split('\t')
    if (values.length !== keys.length || values.includes('')) throw Error('Incomplete row ' + values[0])
    return Object.fromEntries(keys.map((k, i) => [k, values[i]]))
  })
}
export function catalogue({ notes, guide, starts }, edition) {
  if (!tags.includes(edition)) throw Error('Unknown edition ' + edition)
  const local = guide.editions[edition],
    en = guide.editions.en
  const output = []
  function add(kind, id, route, translated, english, terms = '') {
    const [title, test] = translated
    const foreign = edition === 'en' ? [] : english.slice(0, 2)
    if (!title || !test || !guide.map[route]) throw Error('Incomplete field ' + kind + '/' + id)
    output.push({ key: kind + '/' + id, route, title, test, foreign, terms })
  }
  const pair = (r) => [r.title, r.test]
  const localTests = new Map(starts[edition].map((r) => [r.id, pair(r)]))
  const englishTests = new Map(starts.en.map((r) => [r.id, pair(r)]))
  for (const { id, guide, keywords } of starts.index)
    add('test', id, guide, localTests.get(id), englishTests.get(id), keywords)
  // The browser guide also has prompts that link straight to a demo.
  // Offer a nearby written guide for those prompts in the installed skill.
  const related = {
    edge: 'platforms',
    controls: 'controls',
    interrupt: 'hud',
    deadzone: 'controls',
    delta: 'look',
    pinch: 'camera',
    catchup: 'temporal',
    railaim: 'controls',
    stroke: 'temporal',
    join: 'camera',
    bounce: 'surface',
    quiet: 'access',
    flare: 'surface',
  }
  for (const [id, [, route]] of Object.entries(guide.routes))
    add('prompt', id, route || related[id], local.items[id], en.items[id])
  for (const id of Object.keys(guide.map)) add('guide', id, id, local.checks[id], en.checks[id])
  for (const r of notes) add('note', r.id, r.guide, [r.title, r.test], [r.tag, r.en], r.keywords)
  return output
}

// Keep voiced kana and composed Hangul distinct. Fold Latin accents for search.
const fold = (s) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replaceAll('ß', 'ss')
    .replace(/\p{Script=Latin}/gu, (c) => c.normalize('NFD').replace(/\p{Mark}/gu, ''))
const words =
  /[가-힣]+|[\p{Script=Hiragana}\p{Script=Katakana}ー\p{Script=Han}]+|[\p{Script=Latin}0-9]+/gu
const ignored = {
  en: 'a an the and or can my we our is to on with of at in it i how for from but into when this that game games me mine his her your them you they he she us who which why what whose where are was were does did will have has would could should trying let make want need please still without while after before again same keep keeps help so there their then anymore something thing get',
  es: 'de la el los las que al un una en del como cuando se y mi para con juego',
  fr: 'de le la les et des du au sur une un peu je mon ma me faire mais dans qu avec est ce il quand par',
  'pt-BR': 'do da um uma os com no na para por o e a eu como ao quando mas se me em de',
  de: 'der die das ein eine und im in wie bei mit zu ich den dem von mein meine beim wenn ist nicht auf fur sich',
  ko: '할 때 제 게임 게임에서 어떻게 해줘 확인 다시 뒤 첫 번째 하나요 주세요 싶어요 하는데 쓰면 하고 한 더 좀 도 의 수 을 를 그 이 나 내 에 두 해',
}
function excluded(tag) {
  return new Set((ignored.en + ' ' + (ignored[tag] || '')).split(' '))
}
const groups = [
  'colour color colors colours',
  'gamepad gamepads joypad 패드 게임패드 컨트롤러 手柄 手把 mando manette',
  'thumbstick thumbsticks joystick analogico 아날로그스틱 스틱 조이스틱 摇杆 搖桿',
  'walking walk walks',
  'feet foot',
  'aim aims aiming',
  'held hold holding',
  'camera cameras cam kamera camara 카메라 镜头 鏡頭',
  'shake shaking jitter jittering tremor saccades ruckeln ruckelt 떨림 떨려요 抖动 抖動',
  'stairs stair staircase',
  'animation animations anim',
  'photo photos photograph photography',
  'flicker flickering shimmer shimmering',
  'throw throwing throws',
  'input inputs',
  'lag delay latency latencia latence atraso latenz latenzzeit retard 지연 遅延 延迟 延遲',
  'texture textures texel texels',
  'pixel pixels',
  'mip mips mipmap mipmaps',
  'sprite sprites 스프라이트 精灵 精靈',
  'tile tiles',
  'maps map',
  'fog mist',
  'light lights lighting eclairage beleuchtung iluminacion iluminacao 조명 光照',
  'reflection reflections',
  'shadow shadows schatten sombra ombre 그림자 阴影 陰影',
  'jump jumps jumping',
  'buttons button',
  'text label labels',
  'water waves wave',
  'stick sticks',
  'occlusion occluded occludes',
  'seam seams',
  'particle particles',
  'dithering dither 디더링',
  'sound audio son som 소리 声音 聲音',
  'screen display monitor pantalla bildschirm tela ecran 화면 屏幕 螢幕',
  'caption captions subtitles legendas subtitulos untertitel 자막 字幕',
  'keyboard teclado tastatur clavier 키보드 键盘 鍵盤',
  'mouse souris maus raton 포인터 마우스 鼠标 滑鼠',
  'material materials materiau 재질 材质 材質',
  'deadzone 데드존 死区 死區',
  'scope 조준경 瞄镜 瞄鏡',
  'gpu 그래픽카드',
  'fov 시야각',
  'bluetooth 블루투스',
  'hud 헤드업디스플레이',
]
const aliases = new Map()
for (const group of groups) {
  const options = fold(group).split(' ')
  for (const item of options) aliases.set(item, options[0])
}
const ko = /^[가-힣]/u
const cj = /^[\p{Script=Hiragana}\p{Script=Katakana}ー\p{Script=Han}]/u
const cleanKorean = (word) => {
  const verb = word.match(
    /^(꽂|뽑|놓|끊|앉|닿|잡|밟|찍|읽|밀|닫|열|쏘|먹|멎|막|눌렀)(?:는|으면|으면요|을|아도|어도|고|거나|습니다|아|어|지|아야|어야)$/u,
  )
  if (verb) return verb[1]
  const root = word.replace(
    /(에서는|에서는요|이라도|이라고|이라서|하고|으로|에서|까지|처럼|에도|이랑|이나|부터|에게|이죠|이가|은|는|이|가|을|를|로|의|에|와|과|도|만)$/u,
    '',
  )
  return root.length >= 2 ? root : word
}
function single(word) {
  return ko.test(word) ? cleanKorean(word) : word
}
function* related(root) {
  const alias = aliases.get(root)
  if (!alias) return
  yield ['=' + alias, 0.86]
  if (alias === 'thumbstick' || alias === 'gamepad') yield ['~pad', 0.45]
}
function* units(word, indexing, common) {
  // Bigram coverage for unspaced text. A single Han query can also find a title.
  if (cj.test(word)) {
    const a = Array.from(word)
    if (indexing || a.length === 1) for (const c of a) if (/\p{Script=Han}/u.test(c)) yield [c, 1]
    for (let i = 1; i < a.length; i++) {
      const part = a[i - 1] + a[i]
      yield [part, 1]
      if (indexing) yield* related(part)
    }
    return
  }
  const root = single(word)
  if (common.has(root) || /^[0-9]+$/.test(root)) return
  yield [root, 1]
  yield* related(root)
  // Prefixes catch inflections while excluding an interior match like 스틱 in 플라스틱.
  if (indexing && ko.test(root))
    for (let n = 2; n < Math.min(8, root.length); n++) yield [root.slice(0, n), 0.64]
  if (/^[a-z]{5,}$/u.test(root)) {
    if (root.endsWith('s')) yield [root.slice(0, -1), 0.72]
    if (root.length >= 7) yield ['+' + root.slice(0, 5), 0.55]
  }
}
function queryTerms(text, common) {
  const result = new Map()
  for (const word of (fold(text).match(words) || []).slice(0, 64)) {
    const parts = [...units(word, false, common)]
    // All alternatives for a single word can contribute at most once.
    if (!cj.test(word)) {
      if (parts.length) result.set(parts[0][0], parts)
    } else for (const [part, weight] of parts) result.set(part, [[part, weight], ...related(part)])
  }
  return result
}
function* pairs(tokens, common) {
  for (let j = 1; j < tokens.length; j++) {
    const a = single(tokens[j - 1])
    const b = single(tokens[j])
    if (a.length >= 2 && b.length >= 2 && !common.has(a) && !common.has(b)) yield a + ' ' + b
  }
}
export function index(rows, edition = 'en') {
  const common = excluded(edition)
  const adjacent = new Map()
  const postings = new Map()
  const known = new Set()
  for (const [i, row] of rows.entries()) {
    if (known.has(row.key)) throw Error('Duplicate ' + row.key)
    known.add(row.key)
    const fields = [
      [row.title, 1],
      [row.test, 0.62],
      [row.terms, 0.72],
      [row.foreign[0], 0.88],
      [row.foreign[1], 0.52],
    ]
    for (const [field, weight] of fields) {
      if (!field) continue
      const tokens = fold(field).match(words) || []
      for (const pair of pairs(tokens, common)) {
        if (!adjacent.has(pair)) adjacent.set(pair, new Set())
        adjacent.get(pair).add(i)
      }
      for (const token of new Set(tokens)) {
        for (const [key, w] of units(token, true, common)) {
          let list = postings.get(key)
          if (!list) postings.set(key, (list = new Map()))
          list.set(i, Math.max(list.get(i) || 0, weight * w))
        }
      }
    }
  }
  return function search(text, limit = 3) {
    const request = text.slice(0, 400)
    const terms = queryTerms(request, common)
    const scores = new Map()
    for (const [part, options] of terms) {
      const best = new Map()
      for (const [key, weight] of options) {
        const found = postings.get(key)
        if (!found) continue
        const rarity = 1 + Math.log((rows.length + 1) / (found.size + 1))
        for (const [i, w] of found) {
          const points = rarity * Math.min(weight, w)
          if (points > (best.get(i) || 0)) best.set(i, points)
        }
      }
      for (const [i, points] of best) {
        let score = scores.get(i)
        if (!score) scores.set(i, (score = { i, total: 0, matched: [] }))
        score.total += points
        score.matched.push(part)
      }
    }
    // Give an unbroken pair a single bonus. Repetition never compounds it.
    const near = new Set()
    for (const pair of pairs((fold(request).match(words) || []).slice(0, 64), common))
      for (const i of adjacent.get(pair) || []) near.add(i)
    const ranked = [...scores.values()]
    for (const r of ranked) r.total *= (1 + r.matched.length / terms.size) * (near.has(r.i) ? 1.4 : 1)
    ranked.sort((a, b) => b.total - a.total || a.i - b.i)
    return ranked.slice(0, limit).map(({ i, matched }) => {
      const { key, route, title, test } = rows[i]
      return { key, route, title, test, matched }
    })
  }
}
