import { variant } from './variants.mjs';

export function challenges(clean) {
  clean = clean.replace(/\r\n/g, '\n');
  function edit(js, from, to) {
    const parts = js.split(from);
    if (parts.length !== 2) throw new Error('Expected one match for ' + from);
    return parts[0] + to + parts[1];
  }
  const exact = edit(variant(clean, 'fault1'), 'pickups[0] === pickups[1]', 'span === 0');
  const wave = '14 + elapsed * 4 - i * 48';
  const bitmap = edit(clean, 'const g = canvas.getContext("2d",', `const buffer = new OffscreenCanvas(canvas.width, canvas.height);
  const front = canvas.getContext("bitmaprenderer");
  const g = buffer.getContext("2d",`);
  return [
    { name: 'exactSpan', pass: true, js: exact },
    {
      name: 'nextFrame', pass: true,
      js: edit(exact, 'apply(action);\n    draw();', 'apply(action);\n    requestAnimationFrame(draw);')
    },
    {
      name: 'fasterSonar', pass: true,
      js: edit(clean, wave, '14 + elapsed * 5 - i * 48')
    },
    {
      name: 'bitmapProbe', pass: true,
      js: edit(bitmap, 'consolePanel(sampleInstrument(faces));',
        'consolePanel(sampleInstrument(faces));\n    front.transferFromImageBitmap(buffer.transferToImageBitmap());')
    },
    {
      name: 'decimalRounding', pass: false,
      js: edit(clean, '(Math.round(span / 10) / 10).toFixed(1)', '(span / 100).toFixed(1)')
    },
    {
      name: 'feedReopens', pass: false,
      js: edit(clean, 'Math.max(0, remaining - shoulder)', 'remaining - shoulder')
    },
    {
      name: 'bytePickups', pass: false,
      js: edit(clean, 'Float64Array', 'Uint8Array')
    },
    {
      name: 'swappedIcons', pass: false,
      js: edit(clean, 'path(sent ? "M-9', 'path(!sent ? "M-9')
    },
    {
      name: 'expiringResult', pass: false,
      js: edit(clean, 'if (run.pulse) {', 'if (run.pulse && run.tick - run.pulse.tick <= 240) {')
    },
    {
      name: 'staticSonar', pass: false,
      js: edit(edit(clean, wave, '110 - i * 48'),
        'radius <= 0 || radius >= 380', 'radius <= 0 || elapsed * 4 >= 380')
    },
    {
      name: 'missingSonar', pass: false,
      js: edit(clean, 'g.lineWidth = 4;\n          g.stroke();', '')
    }
  ];
}
