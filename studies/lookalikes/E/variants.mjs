function change(source, before, after) {
  const i = source.indexOf(before);
  if (i < 0 || source.indexOf(before, i + 1) !== -1) {
    throw new Error('Expected one match for ' + before);
  }
  return source.slice(0, i) + after + source.slice(i + before.length);
}

export function variant(source, key) {
  const text = source.replaceAll('\r\n', '\n');
  switch (key) {
    case 'fault1':
      return change(text,
        'stamp: descent(duration, apex, post.y)',
        'stamp: descent(duration, apex, post.y + bodyRadius)');
    case 'fault2':
      return change(text,
        'const phase = age / 24;\n    if (phase < 0 || phase >= 1) return;',
        'const phase = Math.max(0, age / 24);\n    if (phase >= 1) return;');
    case 'muted':
      return change(text,
        'ctx.globalAlpha = Math.min(1, (1 - phase) * 3);',
        'ctx.globalAlpha = Math.min(.025, (1 - phase) * .075);');
    case 'paint':
      return change(text,
        'stamp(post, f.age - f.receipt.stamp);',
        'stamp(add(post,0,lampHeight,0), f.age - f.receipt.stamp);');
    case 'alternative': {
      let game = change(text,
`  function descent(duration, apex, height) {
    return Math.ceil(duration * (1 + Math.sqrt(1 - height / apex)) / 2);
  }

`, '');
      game = change(game,
`    const receipt = distance <= radius ? {
      lights: descent(duration, apex, lampHeight),
      stamp: descent(duration, apex, post.y)
    } : null;`,
        '    const receipt = distance <= radius ? {} : null;');
      game = change(game,
        '    if (state.flight) state.flight.age++;',
`    const f = state.flight;
    if (!f) return;
    f.age++;
    if (f.receipt && f.age * 2 >= f.duration) {
      const height = paws().y;
      if (height <= lampHeight) f.receipt.lights ??= f.age;
      if (height <= post.y) f.receipt.stamp ??= f.age;
    }`);
      return change(game,
`    const active = f && f.receipt && f.age >= f.receipt.lights;
    if (active) stamp(post, f.age - f.receipt.stamp);`,
`    const active = f?.receipt?.lights !== undefined;
    if (f?.receipt?.stamp !== undefined) stamp(post, f.age - f.receipt.stamp);`);
    }
    default:
      throw new RangeError('Unknown build');
  }
}
