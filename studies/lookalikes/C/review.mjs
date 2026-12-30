// Independent repairs and regressions, always starting from the public game.
export function challenges(clean) {
  const source = clean.replaceAll("\r\n", "\n");
  const build = (name, pass, ...edits) => {
    let js = source;
    for (const [from, to] of edits) {
      if (!js.includes(from) || js.indexOf(from) !== js.lastIndexOf(from)) {
        throw new Error("Expected one match in " + name + " for " + from);
      }
      js = js.replace(from, to);
    }
    return { name, pass, js };
  };

  const cast = '    shade(g, lift);';
  const restore = 'if (g.bottom) ctx.putImageData(g.bottom, 0, 0);';
  const save = 'if (!g.bottom) g.bottom = ctx.getImageData(0, 0, width, height);';
  const context = "const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true });";
  return [
    build("surfaceCanvas", true,
      [restore, 'if (g.bottom) ctx.drawImage(g.bottom, 0, 0);'],
      [save, `if (!g.bottom) {
      g.bottom = new OffscreenCanvas(width, height);
      g.bottom.getContext('2d').drawImage(canvas, 0, 0);
    }`]),
    build("bitmapShoal", true,
      [context, `const layer = new OffscreenCanvas(canvas.width, canvas.height);
  const output = canvas.getContext('bitmaprenderer');
  const ctx = layer.getContext('2d', { alpha: false, willReadFrequently: true });`],
      ['    legend(g);', `    legend(g);
    output.transferFromImageBitmap(layer.transferToImageBitmap());`]),
    build("faintCast", false, [save, `if (!g.bottom) shade(g, lift * .145);
    ${save}`]),
    build("strictRadius", false, ['<= radius', '< radius']),
    build("missingBubbles", false, ['    bubbles(g);', '']),
    build("smoothBed", false, [`      for (let i = 0; i < 3; ++i) {
        line('M14 2 Q21 3 24 -1', '#ffe8ae99', 1.6);
        ctx.translate(0, 5);
      }`, '']),
    build("longDive", false, ['const duration = 40;', 'const duration = 41;']),
    build("offsetCast", false, ['ctx.translate(g.x, g.y);', 'ctx.translate(g.x + 4, g.y);']),
    // Skipping the restore when stationary compounds the translucent shadow.
    build("idleOverdraw", false,
      [restore, `if (g.bottom) {
      if (g.lastX !== g.x || g.lastY !== g.y || g.phase || g.puffs.length) {
        ctx.putImageData(g.bottom, 0, 0);
      }
    }`],
      [cast, `    g.lastX = g.x;
    g.lastY = g.y;
${cast}`])
  ];
}
