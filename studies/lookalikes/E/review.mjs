import { variant } from './variants.mjs';

function edit(code, from, to) {
  if (code.split(from).length !== 2) throw new Error('Expected one occurrence of ' + from);
  return code.replace(from, () => to);
}

export function challenges(clean) {
  const game = clean.replaceAll('\r\n', '\n');
  const atLanding = edit(variant(game, 'fault2'),
    'if (active) stamp(post, f.age - f.receipt.stamp);',
    'if (f?.receipt && f.age >= f.duration) stamp(post, f.age - f.duration);');
  const bitmap = edit(edit(game, "const canvas = document.getElementById('game');",
    `const display = document.getElementById('game');
  const target = display.getContext('bitmaprenderer');
  const canvas = new OffscreenCanvas(display.width, display.height);`),
    '    hud(f);', '    hud(f);\n    target.transferFromImageBitmap(canvas.transferToImageBitmap());');

  return [
    { name: 'atLanding', pass: true, js: atLanding },
    { name: 'nextPaint', pass: true, js: edit(game, 'frozen = true;\n    draw();',
      'frozen = true;\n    requestAnimationFrame(draw);') },
    { name: 'bitmapDisplay', pass: true, js: bitmap },
    { name: 'earlyBulbs', pass: false, js: edit(game, 'descent(duration, apex, lampHeight)',
      'descent(duration, apex, lampHeight + .01)') },
    { name: 'narrowPerfect', pass: false, js: edit(game, 'f.distance <= .37', 'f.distance <= .36') },
    { name: 'noStars', pass: false, js: edit(game, "spark(q.x, q.y, i%3 ? 7 : 15, '#ffeaff');", '') },
    { name: 'raisedStamp', pass: false, js: edit(game, 'stamp(post, f.age - f.receipt.stamp)',
      'stamp(add(post,0,.1,0), f.age - f.receipt.stamp)') },
    { name: 'noSplash', pass: false, js: edit(game, 'if (miss) landingSplash(foot,since);', '') },
    { name: 'noPointerRelease', pass: false, js: edit(game, "jump.addEventListener('pointerup', release);", '') },
    { name: 'stuckReplay', pass: false, js: edit(game, 'if (!frozen && f && f.age < f.duration) return;',
      'if (f && f.age < f.duration) return;') }
  ];
}
