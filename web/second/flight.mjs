/** For the playable edition only. Lookalikes F and its original test remain frozen. */
export function finishFlash(source) {
  let js = source
  for (const [before, after] of [
    ['sailing: false, shot: null', 'sailing: false, shot: null, age: 12'],
    ['else run.shot = run.tick;', 'else { run.shot = run.tick; run.age = 0; }'],
    ['function step() {', 'function step() {\n    if (run.age < 12) run.age++;'],
    ['if (shot && tick - stop < 12)', 'if (shot && run.age < 12)'],
    ['(tick - stop) / 12', 'run.age / 12'],
    ['if (!frozen && run.sailing)', 'if (!frozen && (run.sailing || run.age < 12))'],
  ]) {
    if (js.split(before).length !== 2) throw Error('Check the flight source at ' + before)
    js = js.replace(before, after)
  }
  return js
}
/** Preserve the time since the last presented frame on an ordinary view swap.
 * Resume a held replay from its last visible tick. A new run gets no leftover time. */
export function keepPace(source) {
  let js = source
  const substitutions = [
    [
      '    frozen = false;\n    previous = performance.now();\n    press(code);',
      [
        '    const before = run;',
        '    const start = !run.sailing && code === "Space";',
        '    press(code);',
        '    if (frozen || start || before !== run) {',
        '      previous = Math.round(performance.now() * 1000);',
        '      credit = 0;',
        '    }',
        '    frozen = false;',
      ].join('\n'),
    ],
    [
      '  function animate(now) {',
      '  function animate(now) {\n    now = Math.max(previous, Math.round(now * 1000));',
    ],
    [
      'credit += Math.max(0, Math.min(now - previous, 250)) * 60 / 1000;',
      'credit += Math.min(now - previous, 250000) * 60;',
    ],
    ['if (credit >= 1) {', 'if (credit >= 1000000) {'],
    ['while (credit >= 1) {', 'while (credit >= 1000000) {'],
    ['          credit--;', '          credit -= 1000000;'],
  ]
  for (const [a, b] of substitutions) {
    if (js.split(a).length !== 2) throw Error('Check the timing of the launch at ' + a)
    js = js.replace(a, b)
  }
  return js
}

export const playableFlight = (source) => keepPace(finishFlash(source))
