import { variant } from './variants.mjs';

export function challenges(clean) {
  function edit(js, from, to) {
    const parts = js.split(from);
    if (parts.length !== 2) throw new Error('Expected one match for ' + from);
    return parts[0] + to + parts[1];
  }
  const dot = 'oval(35, 1, 3.7, 3.7, ivory);';
  const arc = "path('M5 -36 C16 -42 37 -25 37 -11 C37 -5 31 -4 28 -10 Q22 -25 6 -28 C1 -29 0 -34 5 -36Z', ivory);";
  const bitmap = edit(clean, "const g = canvas.getContext('2d',", `const buffer = new OffscreenCanvas(canvas.width, canvas.height);
  const front = canvas.getContext('bitmaprenderer');
  const g = buffer.getContext('2d',`);

  return [
    {
      name: 'localSun', pass: true,
      js: edit(variant(clean, 'fault1'), 'drawGlass(sun);', 'drawGlass(sun * koi.face);')
    },
    {
      name: 'insetDot', pass: true,
      js: edit(clean, dot, 'oval(22, -8, 3.7, 3.7, ivory);')
    },
    {
      name: 'bitmapWindow', pass: true,
      js: edit(bitmap, 'flightPanel();',
        'flightPanel();\n    front.transferFromImageBitmap(buffer.transferToImageBitmap());')
    },
    {
      name: 'singleStroke', pass: false,
      js: edit(edit(clean, dot, ''), '37 -11 C37 -5 31 -4 28 -10', '37 1 C37 5 31 5 28 -3')
    },
    {
      name: 'roundSpot', pass: false,
      js: edit(clean, arc, 'oval(23, -23, 10, 10, ivory);')
    },
    {
      name: 'missingCheekDot', pass: false,
      js: edit(clean, 'oval(62, 23, 3.5, 3, ivory);', '')
    }
  ];
}
