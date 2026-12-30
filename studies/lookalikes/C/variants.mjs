function changed(source, before, after) {
  const index = source.indexOf(before);
  if (index < 0 || source.indexOf(before, index + before.length) >= 0) {
    throw new Error('Expected one match for ' + before);
  }
  return source.slice(0, index) + after + source.slice(index + before.length);
}

export function variant(source, key) {
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  const restore = '    if (g.bottom) ctx.putImageData(g.bottom, 0, 0);' + eol + '    else ground(g);';
  const save = '    if (!g.bottom) g.bottom = ctx.getImageData(0, 0, width, height);';
  const cast = '    shade(g, lift);';
  switch (key) {
    case 'fault1':
      return changed(source, '    if (landed) g.beds.push(spot);', '    g.beds.push(spot);');
    case 'fault2':
      return changed(source, save + eol + cast, cast + eol + save);
    case 'alternative': {
      let result = changed(source, restore + eol + save, '    ground(g);');
      result = changed(result, '    g.bottom = null;' + eol, '');
      return changed(result, ', bottom: null', '');
    }
    case 'muted':
      return changed(source, '    ctx.globalAlpha = .46 * lift;', '    ctx.globalAlpha = .025 * lift;');
    case 'paint':
      return changed(source, '    ctx.translate(g.x, g.y);', '    ctx.translate(g.x + 35 * lift, g.y + 65 * lift);');
    default:
      throw new RangeError('Unknown build');
  }
}
