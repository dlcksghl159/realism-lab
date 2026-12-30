const crescent = `    path('M5 -36 C16 -42 37 -25 37 -11 C37 -5 31 -4 28 -10 Q22 -25 6 -28 C1 -29 0 -34 5 -36Z', ivory);
    oval(35, 1, 3.7, 3.7, ivory);`;
const glint = `    g.scale(side, 1);
    halo(23, -24, 40, '#89f9ed8a');
${crescent}`;

export function variant(source, key) {
  const clean = source.replace(/\r\n/g, '\n');
  function change(before, after) {
    const parts = clean.split(before);
    if (parts.length !== 2) throw new Error('Expected one match for ' + key);
    return parts[0] + after + parts[1];
  }

  switch (key) {
    case 'fault1':
      return change(
        '    hull();\n    g.restore();\n    drawGlass(sun);',
        '    hull();\n    drawGlass(sun);\n    g.restore();'
      );
    case 'fault2':
      return change('    drawGlass(sun);', '    drawGlass(glow);');
    case 'alternative':
      return change(glint, `    const bearing = -Math.PI / 2 + side * Math.PI / 4;
    halo(23 * side, -24, 40, '#89f9ed8a');
    const arc = new Path2D();
    arc.arc(0, 0, 33, bearing - 0.53, bearing + 0.53);
    paint(arc, null, ivory, 9.5);
    oval(35 * side, 1, 3.8, 3.8, ivory);`);
    case 'muted':
      return change('\n' + crescent, '');
    case 'paint':
      return change('    g.scale(side, 1);', '    g.scale(side, -1);');
    default:
      throw new RangeError('Unknown variant ' + key);
  }
}
