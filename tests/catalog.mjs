/** Retrieval regressions. These queries guided tuning and are not an independent user study. */
import { readFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { search } from '../docs/library/edition.js'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import {
  index,
  find,
  topics,
  scopes,
  languages,
  guides,
  examples,
  prompt,
} from '../docs/library/catalog.js'

const rows = index(JSON.parse(readFileSync(new URL('../docs/notebook.json', import.meta.url))))
const expected = [
  ['art direction', 'p651 p652 p654 p655'],
  ['연출', 'p651 p652 p654 p655 p660'],
  ['협동', 'p671 p688 p689 p690'],
  ['multiplayer', 'p685 p688 p699 p700'],
  ['racing', 'p534 p672 p679 p685 p692 p693'],
  ['dialogue', 'n160 p694 p697 p698'],
  ['typography', 'p603 p663 p665'],
  ['전략', 'p465 p680 p682 p683'],
  ['co-op', 'p671 p688 p689 p690'],
  ['레이싱', 'p534 p672 p679 p685 p692 p693'],
  ['estrategia', 'p465 p680 p682 p683'],
  ['pixel art', 'p639 p647 p648 p650'],
  ['픽셀아트', 'p639 p647 p648 p650'],
  ['camera snap', 'p640'],
  ['Undo', 'p410 p422 p442 p483'],
  ['저장', 'p442 p444 p485 p486'],
  ['sprites', 'p642 p646 p648'],
  ['picking', 'p416 p427 p429 p437'],
  ['puzzle', 'p459 p469 p406 n168'],
  ['leaf', 'n151 n155 p544 p548'],
  ['UI', 'p331 p332 p341 p342 p343 p385 p390'],
  ['HUD', 'p331 p332 p341 p342 p343 p375'],
  ['guard timing', 'p303 p304 p313 p364 p376 p382'],
  ['AI', 'n26 n46 n80 n100 n101'],
  ['IK', 'n16 n45 n107 v38 q279 q280'],
  ['foot sliding', 'n45 n86 n107 v38 q279'],
  ['hit stop', 'p324 p325 p326 p380'],
  ['hitbox', 'p302 p314 p315 p366'],
  ['cancel window', 'p301 p303 p364 p382'],
  ['camera collision', 'n78 n164 n165 n181'],
  ['Unity CCD', 'p316'],
  ['godot overlap', 'p309 p315 p317'],
  ['UE5', 'n178 q263 q279 q291 q292 q298 p305'],
  ['FOV', 'n181 n26 n164 n166'],
  ['WiReLess EarBuDs_xyz000', ''],
  ['VRR', 'p335 p338'],
  ['frame pacing', 'q252 q264 p335 p336 p338 p339 p340'],
  ['hitch aiming', 'p340'],
  ['buffered jump', 'p355'],
  ['deadzone', 'p348 p349 p350 n56'],
  ['mobile layout', 'p332 p343 p367'],
  ['gamepad', 'p337 p348 p349 p350 p351 p362 p373'],
  ['game feel', 'p320 p323 p353 p356 p357'],
  ['tutorial', 'p344 p345 p346 p360'],
  ['accessibility', 'p327 p328 p329 p352 p359 p362 p374 p383 p384 p388'],
  ['stealth audio', 'n30 n121 n125 p383'],
  ['PBR', 'v20 v21 q265 q266 q267 q269 q270'],
  ['TAA', 'q241 q242 q243 q244 q247 q248 q249 q250 q251'],
  ['normal mapping', 'n34 n126 v27 v28'],
  ['reflection', 'v1 v3 v18 v34 v35 n24 n94 n97 q293'],
  ['foliage', 'n113 n134 n151 n155 v15 v16 v22 v23'],
  ['water', 'n40 n66 n95 n96 n98 n99 n104 n115 n147 n148 v1 v17 v36 q297'],
  ['low health', 'p341'],
  ['controller remap', 'p329 p362 p373'],
  ['button prompts', 'p329 p362 p373'],
  ['저세상개발자', 'n0 n2 n6 n4'],
  ['타격감', 'p320 p321 p322 p323 p324 p325 p326 p330'],
  ['조작감', 'p337 p347 p348 p349 p350 p356 p367'],
  ['카메라', 'n4 n5 n14 n31 n47 n53 n56 n78 n145 n164 n165 n166 n174 n181'],
  ['게임패드', 'p337 p348 p349 p350 p351 p362 p373'],
  ['피격 판정', 'p302 p314 p315 p366'],
  ['ヒットストップ', 'p324 p325 p326 p380'],
  ['打击感', 'p378 p379 p380 p381 p382'],
  ['daltonismo', 'p385 p377'],
  ['barrierefreiheit', 'p327 p328 p329 p352 p359 p362 p374 p383 p384 p388'],
]
const extra = [
  '건설',
  '멀티',
  '아트디렉션',
  '구도',
  'アート',
  '构图',
  '협력',
  '타이포그래피',
  '赛车',
  'erzählung',
  'cooperativo',
  'histoire',
  'palette',
  '스토리',
  '대화',
  'colors',
  '전술',
  'narrative',
  'Foot sliding',
  'alex tardif',
  'Goldmetal',
  'Knee',
  'gamepad analog',
  'microfacet',
  'WPI',
  'Jeosesang Developer',
  'unreal engine',
  'Unity',
  'camera lead',
  'survey',
  'skin',
  'eye',
  'blink',
  'framerate',
  'dead zone',
  'hitstop',
  'fov',
  'jeu',
  'luz',
  'P364',
  'p376',
  'q260',
  'V20',
  'v38',
  'n45',
  'q261',
  'U.I.',
  'controls',
  '한글',
  '翼',
  '카메라',
  '유니티',
  'レンズ',
  'Sébastien',
  'Cloth',
  'skin shading',
  'water reflection',
  '!9#-k',
  '저세상개발자',
  '상태',
  'press aiming',
  '도트',
  '실행취소',
  '저장',
  'ドット絵',
  '像素',
  'セーブ',
  'selección',
  'sauvegarde',
  'Rätsel',
  'gamepads',
  'sprites',
  '메뉴',
  '植生',
]
const queries = [...new Set([...expected.map((r) => r[0]), ...extra])]
const skill = fileURLToPath(new URL('../skills/realism-lab', import.meta.url))
const python = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3')
const lookup = JSON.parse(
  execFileSync(
    python,
    [
      '-BS',
      '-X',
      'utf8',
      '-c',
      'from scripts.notes import read_notes,find,original\nimport json,sys\nrows=read_notes()\nprint(json.dumps([[[r["id"] for r in f(rows,q)] for f in (original,find)] for q in json.load(sys.stdin)]))',
    ],
    { cwd: skill, input: JSON.stringify(queries), maxBuffer: 4 << 20 },
  ),
)
for (const [i, q] of queries.entries())
  assert.deepEqual(
    [find(rows, { q }), search(rows, { q })].map((list) => list.map((r) => r.id)),
    lookup[i],
    q,
  )
for (const [q, choices] of expected) {
  const ids = find(rows, { q })
    .slice(0, 4)
    .map((r) => r.id)
  if (!choices) assert.deepEqual(ids, [])
  else
    assert.ok(
      ids.some((id) => choices.split(' ').includes(id)),
      q + ' ' + ids.join(','),
    )
}
for (const row of rows) {
  assert.ok(
    topics[row.topic] &&
      languages[row.lang] &&
      scopes[row.kind] &&
      guides[row.guide] &&
      examples[row.related],
    row.id,
  )
  assert.equal(find(rows, { q: row.id })[0]?.id, row.id)
  assert.equal(prompt(row).startsWith('$realism-lab '), true)
  assert.ok(prompt(row).includes('references/' + row.guide + '.md'))
  assert.ok(prompt(row).includes(row.en))
  assert.ok(existsSync(new URL('../docs/media/' + examples[row.related][1], import.meta.url)))
}
for (const [prop, values] of [
  ['topic', topics],
  ['lang', languages],
  ['kind', scopes],
  ['guide', guides],
  ['related', examples],
]) {
  assert.deepEqual([...new Set(rows.map((r) => r[prop]))].sort(), Object.keys(values).sort())
}
console.log(
  rows.length,
  'prompts and references,',
  expected.length,
  'curated searches,',
  queries.length,
  'Python/JS matches',
)
